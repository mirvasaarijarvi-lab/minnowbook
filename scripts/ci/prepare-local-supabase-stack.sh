#!/usr/bin/env bash
# Prepare one Cross-Tenant RLS matrix leg's local Supabase stack.
#
# Legs used to share supabase/config.toml's project_id and host ports
# 54321-54324. On a reused runner that left 54322 bound, and `fuser -k`
# during cleanup could take down the job before any log was uploaded.
#
#   patch     Rewrite project_id and this leg's ports into supabase/config.toml
#             and export DB_PORT / API_PORT for later steps.
#   cleanup   supabase stop, remove this project's containers/networks/volumes,
#             then wait until 54321-54324 and this leg's ports are free.
#   diagnose  Print `docker ps -a` and the current port holders.
#   classify-start-failure <file>
#             Exit 10 when supabase start output is a config error so the
#             workflow does not retry it as a port clash.
#
# Required env for patch/cleanup/diagnose: SUPABASE_PROJECT_ID, SUPABASE_PORT_BASE.
# Optional: STARTUP_LOG (appended as well as stdout), GITHUB_ENV (patch only).
#
# Mailpit is excluded from `supabase start`, so this script does not write
# [inbucket] or [local_smtp]. CLI 3.5.0 rejects [inbucket] and will not bind
# an SMTP port while mailpit is excluded.
set -euo pipefail

mode="${1:-}"

log() {
  printf '%s\n' "$*"
  if [ -n "${STARTUP_LOG:-}" ]; then
    printf '%s\n' "$*" >> "${STARTUP_LOG}"
  fi
}

sync_log() {
  if [ -n "${STARTUP_LOG:-}" ] && [ -f "${STARTUP_LOG}" ]; then
    sync "${STARTUP_LOG}" 2>/dev/null || true
  fi
}

# A config parse failure must not be retried. Port clashes still say
# "address already in use" and do not mention config.toml.
classify_start_failure() {
  local file="${1:-}"
  local text=""
  if [ -n "${file}" ]; then
    if [ ! -f "${file}" ]; then
      log "classify-start-failure: missing log ${file}"
      exit 2
    fi
    text=$(cat "${file}")
  else
    text=$(cat)
  fi
  # Do not pipe to grep -q: with pipefail a SIGPIPE can hide a real match.
  local matches
  matches=$(printf '%s\n' "${text}" | grep -E 'config\.toml|no longer supported|invalid config|failed to parse|unknown field|unknown key' || true)
  if [ -n "${matches}" ]; then
    log "supabase start exited on a config error, not a port clash; not retrying"
    local line
    while IFS= read -r line; do
      [ -n "${line}" ] || continue
      log "config error: ${line}"
    done <<< "${matches}"
    sync_log
    exit 10
  fi
  exit 0
}

if [ "${mode}" = "classify-start-failure" ]; then
  classify_start_failure "${2:-}"
fi

project_id="${SUPABASE_PROJECT_ID:?SUPABASE_PROJECT_ID is required}"
port_base="${SUPABASE_PORT_BASE:?SUPABASE_PORT_BASE is required}"

api_port=$((port_base + 21))
db_port=$((port_base + 22))
studio_port=$((port_base + 23))
analytics_port=$((port_base + 27))
pooler_port=$((port_base + 29))
shadow_port=$((port_base + 20))

# Canonical Supabase ports plus this leg's own block. 54321-54324 are the
# shared defaults that collided; the leg ports are what `supabase start` binds
# after patch. Mailpit is excluded, so 54324 is only watched as a leftover
# default, not published by this leg.
read -r -a watch_ports <<< "54321 54322 54323 54324 ${api_port} ${db_port} ${studio_port} ${analytics_port} ${pooler_port} ${shadow_port}"

# Run a command and copy stdout/stderr into the step log and STARTUP_LOG.
run_log() {
  local output
  output=$("$@" 2>&1 || true)
  if [ -n "${output}" ]; then
    log "${output}"
  fi
}

config_orig="supabase/config.toml.ci-orig"
config_path="supabase/config.toml"
port_marker="# BEGIN ci-leg-ports"

patch_config() {
  if [ ! -f "${config_path}" ] && [ ! -f "${config_orig}" ]; then
    log "supabase/config.toml is missing; cannot assign a per-leg project id"
    exit 1
  fi
  if [ ! -f "${config_orig}" ]; then
    cp "${config_path}" "${config_orig}"
  fi
  cp "${config_orig}" "${config_path}"
  if ! grep -q '^project_id = ' "${config_path}"; then
    log "supabase/config.toml has no project_id"
    exit 1
  fi
  # Drop a previous generated block if the pristine copy ever gained one.
  if grep -q "^${port_marker}$" "${config_path}"; then
    sed -i "/^${port_marker}$/,\$d" "${config_path}"
  fi
  sed -i "s/^project_id = .*/project_id = \"${project_id}\"/" "${config_path}"
  cat >> "${config_path}" <<EOF

${port_marker}
# Runtime-only ports for this CI leg. Not committed.
[api]
port = ${api_port}

[db]
port = ${db_port}
shadow_port = ${shadow_port}

[db.pooler]
port = ${pooler_port}

[studio]
port = ${studio_port}

[analytics]
port = ${analytics_port}
EOF
  log "patched project_id=${project_id} api=${api_port} db=${db_port} studio=${studio_port} shadow=${shadow_port} pooler=${pooler_port} analytics=${analytics_port}"
  if [ -n "${GITHUB_ENV:-}" ]; then
    {
      echo "DB_PORT=${db_port}"
      echo "API_PORT=${api_port}"
      echo "SUPABASE_PROJECT_ID=${project_id}"
      echo "SUPABASE_PORT_BASE=${port_base}"
    } >> "${GITHUB_ENV}"
  fi
}

default_project_id() {
  local source_file="${config_orig}"
  if [ ! -f "${source_file}" ]; then
    source_file="${config_path}"
  fi
  sed -n 's/^project_id = "\(.*\)"/\1/p' "${source_file}" | head -n 1
}

remove_ids() {
  local id
  for id in "$@"; do
    [ -n "${id}" ] || continue
    log "docker rm -f ${id}"
    docker rm -f "${id}" || true
  done
}

collect_ids() {
  # shellcheck disable=SC2016
  docker ps -aq "$@" 2>/dev/null || true
}

remove_project_resources() {
  local pid="$1"
  [ -n "${pid}" ] || return 0
  log "removing containers, networks, and volumes for project ${pid}"
  local ids=()
  local id
  while IFS= read -r id; do
    [ -n "${id}" ] && ids+=("${id}")
  done < <(collect_ids --filter "label=com.supabase.cli.project=${pid}")
  while IFS= read -r id; do
    [ -n "${id}" ] && ids+=("${id}")
  done < <(collect_ids --filter "label=com.docker.compose.project=${pid}")
  while IFS= read -r id; do
    [ -n "${id}" ] && ids+=("${id}")
  done < <(collect_ids --filter "name=${pid}")
  if [ "${#ids[@]}" -gt 0 ]; then
    # Deduplicate while preserving order.
    local seen=" "
    local unique=()
    for id in "${ids[@]}"; do
      case "${seen}" in
        *" ${id} "*) ;;
        *)
          seen="${seen}${id} "
          unique+=("${id}")
          ;;
      esac
    done
    remove_ids "${unique[@]}"
  fi
  local volume network
  while IFS= read -r volume; do
    [ -n "${volume}" ] || continue
    log "docker volume rm ${volume}"
    docker volume rm -f "${volume}" || true
  done < <(docker volume ls -q --filter "name=${pid}" 2>/dev/null || true)
  while IFS= read -r network; do
    [ -n "${network}" ] || continue
    log "docker network rm ${network}"
    docker network rm "${network}" || true
  done < <(docker network ls -q --filter "name=${pid}" 2>/dev/null || true)
}

remove_containers_on_watch_ports() {
  local ports_csv id bindings
  ports_csv=$(IFS=,; echo "${watch_ports[*]}")
  while IFS= read -r id; do
    [ -n "${id}" ] || continue
    bindings=$(docker inspect --format '{{json .HostConfig.PortBindings}}' "${id}" 2>/dev/null || echo 'null')
    if printf '%s' "${bindings}" | node -e '
      const fs = require("fs");
      let bindings = {};
      try {
        bindings = JSON.parse(fs.readFileSync(0, "utf8")) || {};
      } catch {
        process.exit(1);
      }
      const wanted = new Set(process.argv[1].split(",").map(Number));
      const hit = Object.values(bindings).flat().some((binding) => {
        return wanted.has(Number(binding && binding.HostPort));
      });
      process.exit(hit ? 0 : 1);
    ' "${ports_csv}"; then
      log "removing container ${id} published on a watched host port (PortBindings, not the container-port filter)"
      docker rm -f "${id}" || true
    fi
  done < <(docker ps -aq 2>/dev/null || true)
}

port_is_busy() {
  local port="$1"
  local listeners=""
  # Capture instead of piping to grep -q: with pipefail, grep -q can SIGPIPE
  # ss and look like "not busy" while a listener is still there.
  listeners=$(ss -H -ltn "sport = :${port}" 2>/dev/null || true)
  if [ -n "${listeners}" ]; then
    return 0
  fi
  if command -v sudo >/dev/null 2>&1; then
    listeners=$(sudo ss -H -ltn "sport = :${port}" 2>/dev/null || true)
    if [ -n "${listeners}" ]; then
      return 0
    fi
  fi
  if command -v lsof >/dev/null 2>&1; then
    listeners=$(lsof -nP -iTCP:"${port}" -sTCP:LISTEN 2>/dev/null || true)
    if [ -n "${listeners}" ]; then
      return 0
    fi
    if command -v sudo >/dev/null 2>&1; then
      listeners=$(sudo lsof -nP -iTCP:"${port}" -sTCP:LISTEN 2>/dev/null || true)
      if [ -n "${listeners}" ]; then
        return 0
      fi
    fi
  fi
  return 1
}

print_holders() {
  local port="$1"
  log "-- listeners on :${port} --"
  run_log ss -ltnp "sport = :${port}"
  if command -v sudo >/dev/null 2>&1; then
    run_log sudo ss -ltnp "sport = :${port}"
  fi
  if command -v lsof >/dev/null 2>&1; then
    run_log lsof -nP -iTCP:"${port}" -sTCP:LISTEN
    if command -v sudo >/dev/null 2>&1; then
      run_log sudo lsof -nP -iTCP:"${port}" -sTCP:LISTEN
    fi
  fi
}

kill_holders() {
  local port="$1"
  local pids="" pid args
  if command -v lsof >/dev/null 2>&1; then
    pids=$(sudo lsof -nP -tiTCP:"${port}" -sTCP:LISTEN 2>/dev/null || lsof -nP -tiTCP:"${port}" -sTCP:LISTEN 2>/dev/null || true)
  fi
  for pid in ${pids}; do
    case "${pid}" in
      ""|*[!0-9]*) continue ;;
    esac
    if [ "${pid}" -eq "$$" ] || [ "${pid}" -eq "${PPID}" ]; then
      continue
    fi
    args=$(ps -p "${pid}" -o args= 2>/dev/null || echo unknown)
    case "${args}" in
      *Runner.Worker*|*Runner.Listener*|*actions-runner*)
        log "refusing to kill runner pid ${pid} (${args}) on :${port}"
        continue
        ;;
    esac
    log "killing listener pid ${pid} on :${port}: ${args}"
    sudo kill "${pid}" 2>/dev/null || kill "${pid}" 2>/dev/null || true
  done
}

wait_for_ports() {
  local deadline=$((SECONDS + 30))
  local port busy
  while true; do
    busy=0
    for port in "${watch_ports[@]}"; do
      if port_is_busy "${port}"; then
        busy=1
        print_holders "${port}"
        kill_holders "${port}"
      fi
    done
    if [ "${busy}" -eq 0 ]; then
      log "ports free: ${watch_ports[*]}"
      return 0
    fi
    if [ "${SECONDS}" -ge "${deadline}" ]; then
      log "ports still busy after 30s: ${watch_ports[*]}"
      diagnose
      return 1
    fi
    sleep 1
  done
}

stop_host_postgres() {
  if command -v sudo >/dev/null 2>&1; then
    sudo systemctl stop postgresql 2>/dev/null || true
  fi
  if command -v pg_lsclusters >/dev/null 2>&1; then
    local ver name rest
    while read -r ver name rest; do
      [ -n "${ver}" ] || continue
      sudo pg_ctlcluster "${ver}" "${name}" stop --mode=immediate 2>/dev/null || true
    done < <(pg_lsclusters -h 2>/dev/null || true)
  fi
}

diagnose() {
  log "===== docker ps -a ====="
  run_log docker ps -a
  log "===== port holders ====="
  local port
  for port in "${watch_ports[@]}"; do
    print_holders "${port}"
  done
  sync_log
}

cleanup() {
  log "cleanup project=${project_id} ports=${watch_ports[*]}"
  supabase stop --no-backup || true
  stop_host_postgres
  remove_project_resources "${project_id}"
  local original
  original=$(default_project_id || true)
  if [ -n "${original}" ] && [ "${original}" != "${project_id}" ]; then
    remove_project_resources "${original}"
  fi
  remove_containers_on_watch_ports
  wait_for_ports
}

case "${mode}" in
  patch) patch_config ;;
  cleanup) cleanup ;;
  diagnose) diagnose ;;
  *)
    echo "usage: $0 patch|cleanup|diagnose|classify-start-failure" >&2
    exit 2
    ;;
esac
