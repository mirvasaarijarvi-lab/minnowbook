#!/usr/bin/env bash
# Dedicated CI runners only. Docker's publish filter matches container ports,
# not HostPort, so inspect bindings to find 54322:5432 mappings correctly.
# Do not kill listeners with fuser: that can take down the runner before
# the step log is uploaded.
set -euo pipefail

# The stack's host ports sit inside Linux's ephemeral range (32768-60999), so
# an outbound connection, such as an image pull, can be handed 54322 as its
# source port and block the database from binding it for as long as that
# connection stays open. Reserve the range before anything pulls images.
sudo sysctl -w net.ipv4.ip_local_reserved_ports=54321-54328 >/dev/null ||
  echo "::warning::Could not reserve local-stack ports from ephemeral use"

mapfile -t containers < <(docker ps -aq)
for container in "${containers[@]}"; do
  bindings=$(docker inspect --format '{{json .HostConfig.PortBindings}}' "$container")
  if node -e '
    const bindings = JSON.parse(process.argv[1]) || {};
    const conflict = Object.values(bindings).flat().some(binding => {
      const port = Number(binding?.HostPort);
      return port >= 54321 && port <= 54328;
    });
    process.exit(conflict ? 0 : 1);
  ' "$bindings"; then
    echo "Removing CI container with a conflicting local-stack host port: $container"
    docker rm -f "$container"
  fi
done