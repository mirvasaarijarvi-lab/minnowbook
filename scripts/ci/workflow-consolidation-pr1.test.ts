import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { load } from "js-yaml";

const read = (path: string) => readFileSync(path, "utf8");

type Workflow = {
  name?: string;
  on?: {
    workflow_run?: { workflows?: string[] };
  };
  jobs?: Record<
    string,
    {
      name?: string;
      needs?: string | string[];
      strategy?: {
        matrix?: { include?: Array<{ label?: string; command?: string }> };
      };
      steps?: Array<{ name?: string; run?: string }>;
    }
  >;
};

const workflowName = (file: string) =>
  (load(read(`.github/workflows/${file}`)) as Workflow).name;

describe("PR 1 workflow consolidation", () => {
  it("removes the standalone live-cap workflow and keeps the trigger filename", () => {
    expect(
      existsSync(".github/workflows/reservation-type-limit-live.yml"),
    ).toBe(false);
    expect(existsSync(".github/workflows/tier-trigger-tests.yml")).toBe(true);
  });

  it("runs psql and live cap suites on one boot and isolates leftover state", () => {
    const workflow = load(
      read(".github/workflows/tier-trigger-tests.yml"),
    ) as Workflow;
    const job = workflow.jobs?.["trigger-tests"];
    const steps = job?.steps ?? [];
    const names = steps.map((step) => step.name);

    expect(job?.name).toBe("Reservation type limit trigger");
    expect(workflow.jobs?.["live-cap-status"]?.name).toBe(
      "Reservation-type cap (live Postgres)",
    );
    expect(workflow.jobs?.["live-cap-status"]?.needs).toBe("trigger-tests");

    const sql = names.indexOf("Run SQL trigger tests");
    const isolation = names.indexOf(
      "Verify psql suite left no leftover tenant state",
    );
    const live = names.indexOf("Run live reservation-type cap tests");
    expect(sql).toBeGreaterThan(-1);
    expect(isolation).toBeGreaterThan(sql);
    expect(live).toBeGreaterThan(isolation);

    const isolationRun = steps[isolation]?.run ?? "";
    expect(isolationRun).toContain("tier-test-%");
    expect(isolationRun).toContain("lim-%");
    expect(steps[live]?.run).toContain("vitest.live.config.ts");
  });

  it("shrinks the local RLS matrix to core and storage without dropping coverage", () => {
    const workflow = load(
      read(".github/workflows/cross-tenant-rls-local.yml"),
    ) as Workflow;
    const include =
      workflow.jobs?.["rls-local"]?.strategy?.matrix?.include ?? [];
    expect(include.map((leg) => leg.label)).toEqual(["core", "storage"]);
    expect(include.map((leg) => leg.command)).toEqual([
      "test:rls-report:core",
      "test:rls-report:storage",
    ]);

    const pkg = JSON.parse(read("package.json")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts["test:rls-report:storage"]).toContain(
      "src/test/security/cross-tenant-storage.test.ts",
    );
    expect(pkg.scripts["test:rls-report:storage"]).not.toContain(" -t ");
    expect(pkg.scripts["test:rls-report:core"]).toContain(
      "src/test/security/cross-tenant-rls.test.ts",
    );
  });

  it("points ci-leak-check at the exact workflow name fields", () => {
    const leak = load(read(".github/workflows/ci-leak-check.yml")) as Workflow;
    const watched = leak.on?.workflow_run?.workflows ?? [];
    expect(watched).toEqual([
      workflowName("tier-trigger-tests.yml"),
      workflowName("e2e.yml"),
      workflowName("cross-tenant-rls.yml"),
      workflowName("cross-tenant-storage-adversarial.yml"),
    ]);
    expect(watched).toEqual([
      "SQL Trigger Tests",
      "E2E Tests",
      "Cross-Tenant RLS (Live Mode)",
      "Cross-Tenant Storage RLS (Adversarial)",
    ]);
  });

  it("does not leave stale filename references in workflows or CI scripts", () => {
    const roots = [".github/workflows", "scripts/ci"];
    const leftovers: string[] = [];
    for (const root of roots) {
      for (const file of readdirSync(root)) {
        if (!/\.(ya?ml|ts|mjs|sh)$/.test(file)) continue;
        const path = `${root}/${file}`;
        const text = read(path);
        if (
          text.includes("reservation-type-limit-live.yml") &&
          file !== "tier-trigger-tests.yml" &&
          file !== "workflow-consolidation-pr1.test.ts"
        ) {
          leftovers.push(path);
        }
      }
    }
    expect(leftovers).toEqual([]);
  });
});
