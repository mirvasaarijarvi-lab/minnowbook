# Combined security review, December 22, 2026

## Preserved baseline

This review starts from main aa61fb994c387416546545a7fd915cbcf4c43ccf. All existing tracked files are preserved unchanged. The only addition is this review record; the security fixes and dependency updates are already on main, not new code changes in this PR.

## Superseded PR

PR #200 updates @lovable.dev/email-js to 0.20.1. Main already includes its manifest requirement, both lockfile resolutions and refreshed inventories through merged PR #201, along with the compatible ^0.20.0 backend import. Do not copy #200's older lockfiles or inventories over current main: that would lose later security updates.

## Recent security fixes retained

- srvx 1.0.11 with a 1.0.9 security minimum (47f2049f).
- seroval 1.8.9 with updated floor and regression coverage (843e5e20).
- glob 15.0.9 with the folder-name regression and a 15.0.5 minimum (7b942603).
- Owner/admin-only worked-hours changes, permission-scoped staff reads, manager-only discount-code reads, blocked access-code self-redemption, and checked recipients for test digests (aa61fb99).
- All earlier application, database, backend and CI security fixes inherited from main, including merged PR #201.

## Verification

On the unchanged baseline, manifest agreement, dependency floors and GitHub Action versions pass. The selected security, matcher, serialization and staffing suites pass: 124 tests across 21 files. The latest platform build entry reports build OK.

Fresh GitHub checks on this review PR remain required. These checks do not constitute a signed-in browser test or a new live-email delivery test.

## Unresolved items are not silently fixed

xmlbuilder2 remains pending the decision to force a version outside its parent's supported range or wait for TanStack. fs-extra remains blocked by unzipper's exact dependency pin. The previously reported live authorization-audit failure and booking-price permission decision are outside this consolidation.

## Release handling

No auto-merge or publication is authorized. This PR replaces obsolete #200 as a review point, not as a second application of changes already merged. Backend deployment state must be checked separately before claiming release completion.
