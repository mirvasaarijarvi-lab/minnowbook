import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";

const directories: string[] = [];
afterEach(() => {
  for (const directory of directories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function run(failRemoval = false) {
  const directory = mkdtempSync(join(tmpdir(), "stack-ports-"));
  directories.push(directory);
  const calls = join(directory, "calls");
  writeFileSync(calls, "");
  writeFileSync(
    join(directory, "docker"),
    `#!/usr/bin/env bash
set -eu
case "$1" in
  ps) printf 'database\nstopped\nunrelated\n' ;;
  inspect)
    case "\${@: -1}" in
      database) echo '{"5432/tcp":[{"HostIp":"0.0.0.0","HostPort":"54322"}]}' ;;
      stopped) echo '{"80/tcp":[{"HostIp":"::","HostPort":"54321"}]}' ;;
      unrelated) echo '{"54322/tcp":[{"HostIp":"0.0.0.0","HostPort":"15432"}]}' ;;
    esac ;;
  rm) echo "\${@: -1}" >> "$CALLS"; exit "$FAIL_REMOVAL" ;;
  *) exit 2 ;;
esac
`,
    { mode: 0o755 },
  );
  writeFileSync(
    join(directory, "sudo"),
    '#!/usr/bin/env bash\necho "$*" >> "$SUDO_CALLS"\nexit 0\n',
    { mode: 0o755 },
  );
  const sudoCalls = join(directory, "sudo-calls");
  writeFileSync(sudoCalls, "");
  const result = spawnSync(
    "bash",
    [resolve("scripts/ci/free-local-stack-ports.sh")],
    {
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${directory}:${process.env.PATH}`,
        CALLS: calls,
        SUDO_CALLS: sudoCalls,
        FAIL_REMOVAL: failRemoval ? "1" : "0",
      },
    },
  );
  return {
    ...result,
    removed: readFileSync(calls, "utf8").trim().split("\n"),
    sudo: readFileSync(sudoCalls, "utf8"),
  };
}

describe("local stack host-port cleanup", () => {
  it("removes running and stopped containers mapped to reserved host ports, not unrelated container ports", () => {
    const result = run();
    expect(result.status).toBe(0);
    expect(result.removed).toEqual(["database", "stopped"]);
  });

  it("reserves the stack ports so outbound connections cannot take them", () => {
    expect(run().sudo).toContain(
      "sysctl -w net.ipv4.ip_local_reserved_ports=54321-54328",
    );
  });

  it("fails when a conflicting container cannot be removed", () => {
    const result = run(true);
    expect(result.status).toBe(1);
    expect(result.removed).toEqual(["database"]);
  });

  it.each([
    ".github/workflows/cross-tenant-rls-local.yml",
    ".github/workflows/tier-trigger-tests.yml",
  ])(
    "%s frees host ports before the first start and survives failed attempts",
    (workflow) => {
      const text = readFileSync(resolve(workflow), "utf8");
      const step = text.slice(
        text.indexOf("- name: Start local Supabase stack"),
      );
      const cleanup = step.indexOf("bash scripts/ci/free-local-stack-ports.sh");
      const firstStart = step.search(/^\s*(if |until )?supabase start /m);
      expect(cleanup).toBeGreaterThan(-1);
      expect(firstStart).toBeGreaterThan(cleanup);
      expect(step.slice(0, firstStart)).toContain("set +e");
      expect(step.slice(0, firstStart)).not.toMatch(/^\s*fuser /m);
    },
  );
});
