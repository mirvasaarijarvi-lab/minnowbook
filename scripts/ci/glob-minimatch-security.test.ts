import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { glob } from "glob";
import { escape, minimatch } from "minimatch";
import { bunInstalledVersions } from "./bun-installed-versions.mjs";
import { describe, expect, it } from "vitest";

// This filesystem compatibility probe deliberately exercises the Node entry,
// unlike payroll's in-memory browser-bundle round trips.
const ExcelJS: typeof import("exceljs") = createRequire(import.meta.url)(
  "exceljs",
);

describe("filesystem matcher security and compatibility", () => {
  it("locks only patched glob and minimatch releases", async () => {
    const lock = JSON.parse(
      await readFile(path.resolve("package-lock.json"), "utf8"),
    );
    for (const [name, floor] of [
      ["glob", [15, 0, 5]],
      ["minimatch", [11, 0, 19]],
    ] as const) {
      const versions = Object.entries(lock.packages)
        .filter(
          ([key]) =>
            key.endsWith(`/node_modules/${name}`) ||
            key === `node_modules/${name}`,
        )
        .map(([, entry]) => (entry as { version: string }).version);
      versions.push(
        ...bunInstalledVersions(
          await readFile(path.resolve("bun.lock"), "utf8"),
          name,
          process.cwd(),
        ).map((entry: { version: string }) => entry.version),
      );
      expect(versions.length).toBeGreaterThan(0);
      for (const version of versions) {
        const parts = version.split(".").map(Number);
        expect(parts[0]).toBe(floor[0]);
        expect(parts[1] * 100000 + parts[2]).toBeGreaterThanOrEqual(
          floor[1] * 100000 + floor[2],
        );
      }
    }
  });

  it("does not reuse a matcher poisoned by inherited defaults", () => {
    for (const mode of ["defaults", "options"]) {
      const output = execFileSync(
        process.execPath,
        [
          "--input-type=module",
          "-e",
          `
        import { minimatch } from "minimatch";
        const evil = JSON.parse('{"__proto__":{"nocase":true},"braceExpandMax":5}');
        const mode = ${JSON.stringify(mode)};
        if (mode === "defaults") minimatch.defaults(evil)("A", "a");
        else minimatch.defaults({ dot: true })("A", "a", evil);
        console.log(JSON.stringify(minimatch("A", "a", mode === "defaults" ? {braceExpandMax:5} : {dot:true,braceExpandMax:5})));
      `,
        ],
        { encoding: "utf8", timeout: 10000 },
      );
      expect(JSON.parse(output)).toBe(false);
    }
  });

  it("keeps non-finite and null recursion limits separate in the cache", () => {
    const output = execFileSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `
      import { minimatch } from "minimatch";
      const filename = Array(205).fill("a").join("/") + "/end";
      const pattern = Array(205).fill("**/a").join("/") + "/end";
      minimatch(filename, pattern, {maxGlobstarRecursion:Infinity});
      const before = minimatch(filename, pattern, {maxGlobstarRecursion:null});
      const after = minimatch(filename, pattern, {maxGlobstarRecursion:null});
      console.log(JSON.stringify({before, after}));
    `,
      ],
      { encoding: "utf8", timeout: 10000 },
    );
    expect(JSON.parse(output)).toEqual({ before: false, after: false });
  });

  it("preserves absolute exclusions under brace and POSIX backslash roots", async () => {
    const base = await mkdtemp(path.join(tmpdir(), "glob-ignore-"));
    try {
      for (const name of ["safe", "a{7,8}", "a\\b"]) {
        const root = path.join(base, name);
        await mkdir(path.join(root, "private"), { recursive: true });
        await writeFile(path.join(root, "keep.txt"), "public");
        await writeFile(path.join(root, "skip.log"), "private");
        await writeFile(path.join(root, "private", "token.txt"), "private");
        for (const windowsPathsNoEscape of [false, true]) {
          const files = await glob("/**/*", {
            cwd: root,
            root,
            ignore: ["/skip.log", "/private/**"],
            windowsPathsNoEscape,
            nodir: true,
          });
          expect(files.map((file) => path.basename(file))).toEqual([
            "keep.txt",
          ]);
        }
      }
    } finally {
      await rm(base, { recursive: true, force: true });
    }
  });

  it("refuses traversal when the cancellation signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort(new Error("Traversal cancelled"));
    await expect(
      glob("**/*", { cwd: tmpdir(), signal: controller.signal }),
    ).rejects.toThrow("Traversal cancelled");
  });

  it("preserves positive and negative filename matching", () => {
    expect(minimatch("reports/booking.xlsx", "**/*.xlsx")).toBe(true);
    expect(minimatch("reports/booking.txt", "**/*.xlsx")).toBe(false);
  });

  it("escaped wildcard characters match only their literal input", () => {
    for (const literal of ["[abc]", "[", "]", "*", "?", "a[b]*?.xlsx"]) {
      const pattern = escape(literal);
      expect(minimatch(literal, pattern)).toBe(true);
      expect(minimatch("unrelated.xlsx", pattern)).toBe(false);
    }
  });

  it("preserves spreadsheet export and import through the updated dependencies", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "matcher-export-"));
    try {
      const file = path.join(dir, "booking.xlsx");
      const workbook = new ExcelJS.Workbook();
      workbook.addWorksheet("Bookings").addRow(["Test booking", 42]);
      await writeFile(file, await workbook.xlsx.writeBuffer());
      const restored = new ExcelJS.Workbook();
      await restored.xlsx.readFile(file);
      expect(
        restored.getWorksheet("Bookings")?.getRow(1).getCell(1).value,
      ).toBe("Test booking");
      expect(
        restored.getWorksheet("Bookings")?.getRow(1).getCell(2).value,
      ).toBe(42);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("treats special characters in folder names literally when pruning children (GHSA-ph72-6qx5-m2gq)", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "glob-child-"));
    try {
      for (const name of ["a[b]", "ab", "plain", "x{y,z}", "xy"]) {
        await mkdir(path.join(dir, name, "sub"), { recursive: true });
        await writeFile(path.join(dir, name, "child.txt"), "c");
        await writeFile(path.join(dir, name, "sub", "deep.txt"), "d");
      }
      const found = await glob("*/", {
        cwd: dir,
        includeChildMatches: false,
        posix: true,
      });
      expect(found.sort()).toEqual(
        ["a[b]", "ab", "plain", "x{y,z}", "xy"].sort(),
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
