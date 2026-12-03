import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { bunInstalledVersions } from "./bun-installed-versions.mjs";

const require = createRequire(import.meta.url);
const escape = require("cross-spawn/lib/util/escape") as {
  batchCommand: (value: string) => string;
  batchArgument: (value: string) => string;
};
const spawn = require("cross-spawn") as {
  sync: (
    command: string,
    args: string[],
    options: { encoding: string },
  ) => { status: number | null; stdout: string; error?: Error | null };
};

describe("cross-spawn Windows batch command security", () => {
  it("keeps every npm and Bun resolution at the patched 7.1.2 floor", () => {
    const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
    const npmVersions = Object.entries(lock.packages)
      .filter(([key]) => key.endsWith("node_modules/cross-spawn"))
      .map(([, entry]) => (entry as { version: string }).version);
    const bunVersions = bunInstalledVersions(
      readFileSync("bun.lock", "utf8"),
      "cross-spawn",
      process.cwd(),
    ).map((entry: { version: string }) => entry.version);
    for (const versions of [npmVersions, bunVersions]) {
      expect(versions.length).toBeGreaterThan(0);
      for (const version of versions) {
        const [major = 0, minor = 0, patch = 0] = version
          .split(".")
          .map(Number);
        expect(major).toBe(7);
        expect(minor * 100000 + patch).toBeGreaterThanOrEqual(100002);
      }
    }
  });

  it("rejects command separators that cannot be escaped for Windows batch files", () => {
    for (const value of ["safe\rwhoami", "safe\nwhoami"]) {
      expect(() => escape.batchCommand(value)).toThrow(TypeError);
      expect(() => escape.batchArgument(value)).toThrow(TypeError);
    }
  });

  it("keeps batch quotes balanced and interrupts environment expansion", () => {
    expect(escape.batchArgument('hello" & whoami')).toBe('"hello"" & whoami"');
    expect(escape.batchArgument("%PATH%")).toBe('"%%cd:~,%PATH%%cd:~,%"');
    expect(escape.batchCommand("%PATH%.cmd")).toBe(
      '"%%cd:~,%PATH%%cd:~,%.cmd"',
    );
  });

  it("preserves normal process execution and literal argument round trips", () => {
    const literal = 'hello" & whoami %PATH%';
    const result = spawn.sync(
      process.execPath,
      ["-e", "process.stdout.write(process.argv[1])", literal],
      { encoding: "utf8" },
    );
    expect(result.error ?? null).toBeNull();
    expect(result.status).toBe(0);
    expect(result.stdout).toBe(literal);
  });
});
