import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { describe, expect, it } from "vitest";
import { bunInstalledVersions } from "./bun-installed-versions.mjs";

const require = createRequire(import.meta.url);
const JSZip = require("jszip");
const unzipper = require("unzipper");

describe("unzipper Zip Slip security", () => {
  it("keeps every npm and Bun resolution at the patched 0.12.4 floor", async () => {
    const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
    const versions = Object.entries(lock.packages)
      .filter(([key]) => /(?:^|\/)node_modules\/unzipper$/.test(key))
      .map(([, entry]) => (entry as { version: string }).version);
    versions.push(
      ...bunInstalledVersions(
        await readFile("bun.lock", "utf8"),
        "unzipper",
        process.cwd(),
      ).map((entry: { version: string }) => entry.version),
    );
    expect(versions.length).toBeGreaterThanOrEqual(2);
    for (const version of versions) {
      const [major = 0, minor = 0, patch = 0] = version.split(".").map(Number);
      expect(major * 1000000 + minor * 1000 + patch).toBeGreaterThanOrEqual(
        12004,
      );
    }
  });

  for (const api of ["Extract", "Open.buffer"] as const) {
    it(`${api} blocks sibling-prefix traversal and preserves safe entries`, async () => {
      const root = await mkdtemp(path.join(tmpdir(), "unzipper-security-"));
      const destination = path.join(root, "dest");
      try {
        const zip = new JSZip();
        zip.file("nested/safe.txt", "safe content");
        zip.file("../dest-evil/escaped.txt", "unsafe content");
        zip.file("..\\dest-evil\\windows.txt", "unsafe content");
        zip.file("../outside.txt", "unsafe content");
        const bytes: Buffer = await zip.generateAsync({ type: "nodebuffer" });
        if (api === "Extract") {
          const extractor = unzipper.Extract({ path: destination });
          const completion = extractor.promise();
          Readable.from([bytes]).pipe(extractor);
          await completion;
        } else {
          const directory = await unzipper.Open.buffer(bytes);
          await directory.extract({ path: destination });
        }
        expect(
          await readFile(path.join(destination, "nested/safe.txt"), "utf8"),
        ).toBe("safe content");
        for (const file of [
          "dest-evil/escaped.txt",
          "dest-evil/windows.txt",
          "outside.txt",
        ]) {
          await expect(access(path.join(root, file))).rejects.toMatchObject({
            code: "ENOENT",
          });
        }
      } finally {
        await rm(root, { recursive: true, force: true });
      }
    });
  }
});
