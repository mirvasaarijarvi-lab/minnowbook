#!/usr/bin/env node
/**
 * Verifies that the npm lockfile resolves security-critical packages to
 * versions at or above a documented floor.
 *
 * Why this exists: `package.json` uses semver ranges in the `overrides`
 * block (e.g. `"js-yaml": ">=4.2.0"`), but the version actually used
 * by `npm ci` / `bun install --frozen-lockfile` is whatever the
 * committed lockfile resolves to. A stale lockfile can silently pin a
 * vulnerable version even after the override floor has been raised.
 *
 * This script reads `package-lock.json`, finds every install of each
 * floor-tracked package (including nested copies), and fails CI if any
 * resolution is below the documented minimum. It also asserts that the
 * `overrides` floor in `package.json` is at least the tracked minimum,
 * so the two never drift apart.
 *
 * To track a new package, add an entry to FLOORS below with the CVE /
 * advisory reference so future contributors understand the constraint.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bunInstalledVersions } from "./bun-installed-versions.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");

/**
 * Minimum installed version for each tracked package.
 * Bump these when a new patched release ships.
 */
const FLOORS = {
  glob: {
    min: "15.0.5",
    reason:
      "GHSA-ph72-6qx5-m2gq (unescaped directory names in child-match ignore), GHSA-hp5p-9wvv-f553, GHSA-c2rc-mfgr-7g6v (absolute ignore bypasses)",
  },
  unzipper: {
    min: "0.12.4",
    reason:
      "GHSA-2756-j7rr-9464 (sibling-prefix Zip Slip arbitrary file write)",
  },
  seroval: {
    min: "1.9.8",
    reason:
      "GHSA-973r-whhp-p5hg (denial of service), GHSA-hvvj-998m-q27w (thenable function reference on deserialization), GHSA-mc89-mjgg-27f6, GHSA-pvcv-37fw-hmv7, GHSA-q868-9w96-9j6p; prior seroval injection and denial-of-service advisories",
  },
  "seroval-plugins": {
    min: "1.7.8",
    reason: "AIKIDO-2026-363572, AIKIDO-2026-468160, AIKIDO-2026-574852",
  },
  unstorage: {
    min: "2.0.0-alpha.11",
    reason:
      "GHSA-2xh8-rx79-g84q (path traversal), GHSA-wwj3-fjp3-wfmc (prefixStorage namespace escape), GHSA-f334-rqgm-fqwm (authorize key mismatch)",
  },
  // Each entry locks in the patched floor for a security-critical
  // dependency. Bump `min` whenever a new patched release ships and
  // refresh lockfiles in the same commit.
  "js-yaml": { min: "4.2.0", reason: "CVE-2026-53550 (merge-key DoS)" },
  dompurify: {
    // Explicit lower bound matches the `package.json` overrides entry
    // (`"dompurify": ">=3.4.7"`) so transitive resolutions can never
    // drop below the first hook-pollution patch. The `denied` list
    // below additionally blocks every published version still affected
    // by GHSA-cmwh-pvxp-8882 (fixed in 3.4.11), so in practice only
    // 3.4.11+ resolves cleanly.
    min: "3.4.7",
    reason:
      "DOMPurify mXSS / sanitizer bypasses; GHSA-cmwh-pvxp-8882 permanent hook pollution (fixed in 3.4.11). package.json overrides pin >=3.4.7 as the absolute floor.",
    denied: [
      "3.0.0",
      "3.0.1",
      "3.0.2",
      "3.0.3",
      "3.0.4",
      "3.0.5",
      "3.0.6",
      "3.0.7",
      "3.0.8",
      "3.0.9",
      "3.0.10",
      "3.0.11",
      "3.0.12",
      "3.0.13",
      "3.1.0",
      "3.1.1",
      "3.1.2",
      "3.1.3",
      "3.1.4",
      "3.1.5",
      "3.1.6",
      "3.1.7",
      "3.2.0",
      "3.2.1",
      "3.2.2",
      "3.2.3",
      "3.2.4",
      "3.2.5",
      "3.2.6",
      "3.3.0",
      "3.4.0",
      "3.4.1",
      "3.4.2",
      "3.4.3",
      "3.4.4",
      "3.4.5",
      "3.4.6", // pre-hook-pollution patch
      "3.4.7",
      "3.4.8",
      "3.4.9",
      "3.4.10", // pre-GHSA-cmwh-pvxp-8882 patch (3.4.11)
    ],
  },
  tldts: {
    min: "7.6.1",
    reason: "AIKIDO-2026-453894 (wildcard public suffix misclassification)",
  },
  "tldts-core": {
    min: "7.6.1",
    reason: "AIKIDO-2026-453894 (wildcard public suffix misclassification)",
  },
  srvx: {
    min: "1.0.9",
    reason:
      "GHSA-w2h4-3wg9-55gj, GHSA-9wvx-gmp5-6r74 (request URL and host misinterpretation)",
  },
  ws: {
    min: "8.23.0",
    reason:
      "AIKIDO-2026-844803 (unbounded automatic pong queue), tiny fragments DoS",
  },
  esbuild: { min: "0.28.1", reason: "esbuild Deno binary integrity advisory" },
  "cross-spawn": {
    min: "7.1.2",
    reason: "GHSA-ghv9-86vm-4v8m (Windows batch command injection)",
  },
  "form-data": {
    min: "4.0.6",
    reason: "form-data header injection (CR/LF/quote)",
  },
  "@remix-run/router": {
    min: "1.23.2",
    reason: "react-router open-redirect via // paths",
  },
  minimatch: {
    min: "11.0.23",
    reason:
      "GHSA-69rp-mmxg-f33g (matcher transition cache growth); required by patched glob 15; GHSA-2mvf-44v5-7m6v, GHSA-49wm-jrhm-7jr8 (matcher cache integrity); GHSA-cf2h-pxjq-68xw (quadratic compilation), GHSA-c859-jr93-m5j4 (literal escaping), GHSA-hqmv-qgp3-jx75 (pattern cache exhaustion)",
  },
  "@isaacs/nonrecursive-glob-match": {
    min: "1.1.11",
    reason: "GHSA-69rp-mmxg-f33g (matcher transition cache growth)",
  },
  "brace-expansion": { min: "5.0.5", reason: "brace-expansion ReDoS" },
  picomatch: { min: "4.0.4", reason: "picomatch ReDoS" },
  browserslist: {
    min: "4.24.4",
    reason: "browserslist regex DoS in transitive consumers",
  },
  postcss: {
    min: "8.4.31",
    reason:
      "GHSA-7fh5-64p2-3v2j (PostCSS line return parsing) / GHSA-qx2v-qp2m-jg93",
  },
  semver: {
    min: "5.7.3",
    minByMajor: { 6: "6.3.2", 7: "7.8.6" },
    reason: "GHSA-rfgr-cjwv-66j6 (range parsing ReDoS)",
  },
  "react-router": {
    min: "6.30.1",
    reason: "GHSA-9jcx-v3wj-wh4m + GHSA-2j2x-hqr9-3h42 (open redirect)",
  },
};

/**
 * Compare two semver strings. Returns negative if a < b, 0 if equal,
 * positive if a > b. Pre-release tags are treated as lower than the
 * matching release (good enough for floor comparison).
 */
function compareSemver(a, b) {
  const parse = (v) => {
    const [core, pre] = String(v).split("-", 2);
    const parts = core.split(".").map((n) => parseInt(n, 10) || 0);
    while (parts.length < 3) parts.push(0);
    return { parts, pre: pre ?? null };
  };
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < 3; i += 1) {
    if (pa.parts[i] !== pb.parts[i]) return pa.parts[i] - pb.parts[i];
  }
  if (pa.pre === pb.pre) return 0;
  if (pa.pre === null) return 1;
  if (pb.pre === null) return -1;
  return pa.pre < pb.pre ? -1 : 1;
}

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, rel), "utf8"));
}

/**
 * Read an optional lockfile. Bun (`bun.lock`) is this repo's source of
 * truth, so `package-lock.json` may be absent entirely; treat that as
 * an empty npm lockfile rather than a hard failure. The bun.lock scan
 * below still enforces every floor.
 */
function readOptionalJson(rel) {
  const abs = path.join(repoRoot, rel);
  if (!fs.existsSync(abs)) return { packages: {} };
  return JSON.parse(fs.readFileSync(abs, "utf8"));
}

function findInstalledVersions(lockfile, pkgName) {
  const found = [];
  const packages = lockfile.packages ?? {};
  for (const [key, meta] of Object.entries(packages)) {
    // Lockfile keys look like "" (root), "node_modules/js-yaml",
    // "node_modules/foo/node_modules/js-yaml", etc.
    if (
      key === `node_modules/${pkgName}` ||
      key.endsWith(`/node_modules/${pkgName}`)
    ) {
      if (meta && typeof meta.version === "string") {
        found.push({ path: key || "<root>", version: meta.version });
      }
    }
  }
  return found;
}

/**
 * Extract the minimum version expressed by a simple semver range.
 * Supports `=x.y.z`, `x.y.z`, `>=x.y.z`, `^x.y.z`, `~x.y.z`. Returns
 * null for ranges we cannot statically interpret (e.g. `*`, alias
 * specs like `$dompurify`, git URLs).
 */
function rangeMinimum(range) {
  if (typeof range !== "string") return null;
  const trimmed = range.trim();
  const m = trimmed.match(/^(?:>=|=|\^|~)?\s*(\d+\.\d+\.\d+(?:-[\w.]+)?)$/);
  return m ? m[1] : null;
}

const pkgJson = readJson("package.json");
const lock = readOptionalJson("package-lock.json");

const errors = [];
const summary = [];

for (const [name, { min, minByMajor, reason, denied }] of Object.entries(
  FLOORS,
)) {
  // 1. Lockfile resolutions (this is what actually gets installed).
  const installs = findInstalledVersions(lock, name);
  // 1b. Bun lockfile (`bun.lock`) — this repo uses
  //     `bun install --frozen-lockfile` in CI, so the bun lockfile is
  //     just as authoritative as `package-lock.json`. Parse the
  //     text-format lockfile with a regex tuned for entries shaped like
  //     `"pkg": ["pkg@1.2.3", ...]` (works for scoped names too).
  const bunLockPath = path.join(repoRoot, "bun.lock");
  if (fs.existsSync(bunLockPath)) {
    const bunText = fs.readFileSync(bunLockPath, "utf8");
    try {
      installs.push(...bunInstalledVersions(bunText, name, repoRoot));
    } catch (error) {
      errors.push(`${name}: ${error.message}`);
    }
  }
  if (installs.length === 0) {
    summary.push(`  ${name}: not present in lockfile (skipping)`);
    continue;
  }
  for (const { path: where, version } of installs) {
    // A package installed in several majors has one patched release per
    // major line, so a single minimum would let a newer major slip through.
    const floor = minByMajor?.[parseInt(version, 10)] ?? min;
    if (compareSemver(version, floor) < 0) {
      errors.push(
        `${name}@${version} at ${where} is below the required floor ${floor} (${reason})`,
      );
    }
    if (Array.isArray(denied) && denied.includes(version)) {
      errors.push(
        `${name}@${version} at ${where} is on the known-vulnerable denylist (${reason})`,
      );
    }
  }

  // 2. Override floor in package.json (defense in depth: prevents the
  //    next `npm install` from silently downgrading the resolution).
  const overrideRange = pkgJson.overrides?.[name];
  const overrideMin = rangeMinimum(overrideRange);
  if (overrideRange && overrideMin && compareSemver(overrideMin, min) < 0) {
    errors.push(
      `package.json overrides["${name}"] = "${overrideRange}" allows versions below ${min} (${reason})`,
    );
  }

  const versions = [...new Set(installs.map((i) => i.version))].join(", ");
  summary.push(`  ${name}: floor ${min}, installed ${versions}`);
}

console.log("Security-floor check (lockfile vs documented minimums):");
for (const line of summary) console.log(line);

if (errors.length > 0) {
  console.error("");
  console.error("Lockfile drift detected:");
  for (const err of errors) console.error(`  - ${err}`);
  console.error("");
  console.error("Fix: bump the override in package.json, then run");
  console.error("  npm install --package-lock-only --ignore-scripts");
  console.error("  bun install");
  console.error("and commit the refreshed lockfiles.");
  process.exit(1);
}

console.log("\nAll tracked packages are at or above their security floor.");
