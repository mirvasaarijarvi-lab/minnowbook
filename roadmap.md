# December 23 email rendering

- [x] Replace the email renderer and umbrella package with supported React rendering and standalone layout elements; domutils removed from both locks, inventories refreshed. Rendering and delivery tests, all six authenticated Chromium previews, unauthorized-preview refusal, lockfile/floor/format checks and the unchanged production audit gate pass. No real email sent, publishing or merging performed; fresh GitHub checks remain unverified.

# December 21 PR #201

- [x] Fix minimatch GHSA-69rp-mmxg-f33g (matcher cache memory growth): both locks resolve minimatch 11.0.28 (minimum 11.0.23) with its matching engine at 1.1.13, inventories refreshed. The report's memory growth could not be reproduced in the sandbox, so no behaviour test was added; the minimum-version test guards it.
- [x] Fix glob GHSA-ph72-6qx5-m2gq: both locks resolve glob 15.0.9 (minimum 15.0.5) with minimatch 11.0.19 and path-scurry 4.1.4, inventories refreshed, regression test added. minimatch 11.0.21 waits on the 24 hour new-release guard.
- [x] Open draft PR #201 from main 16b44888 superseding #199 (codeql-action 4.39.7, with action-versions.json synced) and #200 (email-js 0.20.1, edge-function import moved to ^0.20.0). Twelve files differ from main; all saved Lovable work and today's four security fixes are on main already. Local lockfile, floor, action-version, build and 324 targeted tests pass.
- [ ] Confirm #201's GitHub checks before any merge; #199 and #200 stay open until then. Waits on GitHub and the owner.
- [ ] After #201 merges, republish the eight email-sending backend functions so they run on email-js 0.20.1. Waits on the merge.

# December 19 PR #197

- [x] Open draft PR #197 from main 3d2ff406 with 39 same-major package updates (Radix, lucide-react 1.94.0, vite 8.4.4, prettier 3.10.3 and others), rolldown ~1.5.0 and postcss ^8.5.35 overrides; seven files differ from main. Query 5.104.2 and jest-dom 7.0.1 held. Workflow token needed no file change. Local lockfile, floor, audit and build checks pass; 2904 unit tests pass.
- [ ] Confirm #197's GitHub checks before any merge. Waits on GitHub and the owner.
- [ ] reservation-authorization-audit (live database test, skipped in CI) fails on saved main: it flags the restrictive second-factor policy on reservations as unscoped. Waits on the owner's decision to adjust the audit.
- [x] Aikido srvx GHSA-w2h4-3wg9-55gj and GHSA-9wvx-gmp5-6r74: override moved to ^1.0.11 in both locks, floor 1.0.9 added, inventories refreshed. GitHub checks not yet seen.
- [x] Aikido seroval GHSA-hvvj-998m-q27w: pinned 1.8.9 in both locks, floor and lock test raised, inventories refreshed. GitHub checks not yet seen.
- [ ] Aikido xmlbuilder2 GHSA-7qmv-6496-jrh4 and GHSA-7pwv-gqm6-8hc6 need 5.1.4, but the latest TanStack build plugin still declares ^4.0.3; only its unused build-time sitemap writer loads it. Waiting on the owner: force 5.1.4 or wait for TanStack.
- [ ] fs-extra 11.3.6 still blocked by unzipper 0.12.5's exact 11.3.1 pin.

# December 16 PR #196

- [x] Resolve #196's four inventory conflicts by joining it with main 36eab2ff; still only lucide-react 1.90.0 across seven files. Not merged.
- [x] "Reservation type limit trigger" failed twice on #196 (first run and a plain rerun) because host port 54322 was already in use before any cleanup; identical tool versions passed on main minutes earlier. Likely an outbound connection holding the port as its source. All three local-stack workflows now reserve 54321 to 54328 from ephemeral use; the trigger workflow also uses the shared HostPort cleanup before the first start and lists port holders on failure. Regression-tested (5 tests). With the fix on #196 (commit 98113975) the check passes once; a single pass does not prove an intermittent fault is gone.
- [ ] Confirm the remaining #196 checks pass before any merge; #196 is still a draft. Waits on GitHub and the owner.

# December 16 audit failure

- [x] Fix scheduled dependency audit #1849: semver range-parsing ReDoS (GHSA-rfgr-cjwv-66j6). Both lockfiles resolve 6.3.2 and 7.8.6 within existing ranges, a per-major security floor is enforced, inventories refreshed. Remove seven expired react-router/postcss waivers that matched nothing installed. Local run of the same gate: 0 blocking, 0 waived, 0 expired. Fresh GitHub run unverified; nothing published or merged.

# Combined December 14 PR

- [x] Assemble #193 package updates and #192 action pins on current main, retain compatible jest-dom 7.0.1 from #189, patch seroval/glob/minimatch, and preserve all 1,549 saved files.
- [x] Verify focused security/export tests, lockfiles, action pins and inventory; 338 targeted tests, isolated preview build and typecheck pass. Correct initial CI lockfile metadata drift using pinned Bun 1.3.14; repeated regeneration and frozen dry-run pass.
- [ ] Verify all required checks on combined draft PR #194's final commit before any merge or closure.
- [ ] fs-extra 11.3.6 update is blocked: latest unzipper 0.12.5 pins 11.3.1 exactly; retain the finding without bypassing the declaring range.
- [x] Keep original PRs open and unmerged; no publishing or auto-merge.

# Dependency sync

- [x] Fix December 9's preview failure from ExcelJS's unused Node archive/S3 import without downgrading unzipper. App builds and in-memory workbook tests use ExcelJS's browser bundle; filesystem probes retain the Node entry. All 15 payroll, location-scope, matcher and extraction regressions pass, targeted lint passes, and fresh preview builds report OK. Home opens with HTTP 200 and no page errors. Read the payroll download path and all ExcelJS/archive consumers; no backend job or database consumer exists. Records, permissions and settings unchanged; nothing published or merged.

- [x] Fix December 9's unzipper Zip Slip audit failure with 0.12.5 and a 0.12.4 minimum override/floor in both lockfiles; refresh inventories. Both extraction APIs reject sibling-prefix traversal, spreadsheet round trips and Query pins pass (12 tests), and the unchanged production audit gate reports zero blockers/waivers. Lint, formatting, lockfile consistency and preview build pass. Fresh GitHub checks remain unverified; nothing published or merged.

- [x] Address December 3's blocked cross-spawn security job: public main and local settings already configure Bun and track both lockfiles, unlike the failed npm job's evidence. Update ESLint's only cross-spawn resolution from 7.0.6 to 7.1.2 within its existing range in both lockfiles, refresh inventories and enforce a patched floor. All 13 targeted regressions, lint, lockfile consistency and the full npm audit gate pass; native Windows execution and a fresh GitHub security-update job remain unverified. Dependabot refresh/sync code follows the existing Bun plus npm-lock rule and is unchanged. Local picomatch risk remains open; nothing published or merged.

- [x] Fix the three minimatch advisories shown on December 3: both lockfiles resolve 11.0.10 with a minimum security floor of 11.0.8, inventories refreshed, and all 13 matcher/export/Query-pin regressions pass. The unchanged moderate production audit gate reports zero blockers and no minimatch advisory remains in the full audit. Local picomatch risk remains open; full GitHub checks not run. Nothing published or merged.

- [x] Assemble draft PR #171 from main a99fa3a6 with all four manifest updates from #170 and all 1,530 saved Lovable files through November 22. Final head 5ffac301 changes only the manifest, both lockfiles and four SBOM/checksum files; every app, database, workflow and security-test file matches saved main. Preserve Query/core 5.104.2, ws 8.23.0, seroval 1.7.9, seroval-plugins 1.7.8 and the local picomatch mitigation. Fresh compatible resolutions are user-event 14.6.13, lucide-react 1.74.0, panels 4.24.1 and typescript-eslint 8.73.0. Assembly, lockfile hygiene, floors and all 31 focused regressions pass; the temporary branch-only workflow is restored byte-for-byte. #170 remains open; nothing merged or published.
- [ ] Review all 20 required checks on #171's final head before any merge or closure of #170. Blocked on external GitHub completion: initial final-head read has five successful checks, five skipped, 35 queued/running and no failures. No auto-merge enabled.

- [x] Review GitHub Actions frequency on November 22: all eight existing scheduled workflows are security-related and remain unchanged. Keep all required checks on pushes/PRs; move only the six-job offer OS/Node compatibility matrix to Monday 07:43 UTC or manual dispatch. Register stale-result coverage and regression-test event gating. Actual GitHub billing and cash savings remain unverified; platform-only failures may surface up to a week later.

- [x] Patch AIKIDO-2026-844803: raise the ws override and both lockfile resolutions to 8.23.0, refresh security inventories, and enforce the automatic-pong security floor. Add deterministic server/client queue-cap, queue-drain and real WebSocket round-trip regressions. Fresh external Aikido results remain unverified; no publishing or merging requested.

- [x] Request PR #166 recreation from the permanent Query hold and verify replacement #167 at 4430465c. Dependabot closed #166 without merging at 15:57:23 UTC and created #167 with only the five intended updates: cloud-auth-js 1.3.0, Playwright 1.65.1, DOMPurify 3.4.18, lucide-react 1.73.0 and hmr-gate 1.8.3. Actual manifest and every npm/Bun Query/core resolution remain 5.104.2; permanent bot holds and the four-test guard are inherited from main. Posted explicit exclusion documentation for 5.106.1's dashboard loop and unverified 5.105.3. Current diff is package.json (5 additions/5 deletions) and bun.lock (13/13), with no Query or app-code changes. Neither PR merged; #167 auto-merge is null.
- [ ] Verify #167's automatic npm lock/SBOM refresh and subsequent required checks. Initial head 4430465c still changes only package.json and bun.lock; npm lock/SBOM synchronization has not yet appeared, so do not treat it as merge-ready. Isolated corrected #166 copy regenerated cleanly, but was not uploaded after Dependabot supplied replacement #167.

- [x] Fix the CI Offers timeout at its source (November 17). Reproduced both failures in an isolated copy with Query 5.106.1: the pending-requests badge count came back as NaN from an unknown total, and newer Query sees NaN as changed on every check, looping the sidebar. All backend counts now go through toCount; with it, all nine Offers tests pass on 5.106.1 and on the pinned 5.104.2 preview. Also removed the yaml import that stopped PR #167's unit run before browser tests. Pin kept until a deliberate upgrade; nothing merged.
- [x] Trace Offers navigation on November 17: button selector, owner permissions and dashboard state switch are correct; Sidebar itself has no render-time setter, but its overlapping Query observers expose the previously reproduced snapshot update loop. Current preview uses verified Query/core 5.104.2 and both reported tests pass (2/2), followed by all nine Offers/Kitchen browser tests and four new dependency-hold regressions. Real signed-in Offers/Reservations/Offers navigation has no page errors. Add persistent Dependabot holds for Query/core and tests enforcing exact 5.104.2 manifest plus every npm/Bun resolution. No timeout increases, quarantine, app navigation rewrite, dependency install, publishing or merging. Existing PR #166 still proposes unverified 5.105.3 at 8cf263d9; this local protection does not claim that PR's browser checks passed.

- [x] Exercise signed-in subscription refresh on November 17, 2026: real service returns HTTP 200 with subscribed=false; desktop and 390px phone controls show no active subscription rather than false restoration. A simulated 503 shows verification failure; retry against the real service clears it. No page errors or phone overflow; all 22 checkout, restoration and business-billing regression tests pass. Localhost CORS refusal is harness-only; browser requests were sent with the permitted preview Origin and only CORS response headers adapted, not response bodies. No app code, billing records, charges, deployment, publishing or merging changed.
- [ ] Verify genuine paid subscription restoration and paid-access readback. Blocked on a real or authorized Stripe test subscription bound to a business: database read found no businesses with linked Stripe customer/subscription IDs, and current signed-in account's real verification found no customer. Simulated replies cannot establish paid restoration. Hosted check-subscription logs use the older implementation rather than the local business-bound handler; do not silently deploy shared production functions to complete a preview-only request.

- [x] Document PR #166's excluded Query 5.106.1 DashboardSidebar maximum-update-depth regression and rerun both failing Offers confirmation tests on verified Query/core 5.104.2. Both pass repeatedly; the complete nine-test browser suite passes twice and all 171 related unit tests pass. Local npm/Bun resolutions are all 5.104.2, manifest agreement and public lockfile URL hygiene pass. No application code, dependencies, publishing or merging changed locally.
- [x] Finish PR #166's exact Query 5.104.2 hold: persistent bot exclusion caused recreation as #167, verified above. Fresh replacement checks and inventory synchronization remain open separately; do not merge based on the superseded #166 results.

- [x] Retest the restarted preview on November 17, 2026. Home, pricing, features, find-booking, privacy and login return HTTP 200; signed-in Reservations, Offers, Resources, Kitchen, Staffing, Reports and Settings load without page errors or desktop overflow. Phone booking has compact locations; restaurant date/time selection works and required-name validation focuses guest_name. Clearly marked test booking e918e3f2-2419-4d9d-8f55-98b26b83e2b9 saved for November 18 at 18:30, acknowledgment receipt says booking request received, and dashboard readback shows Pending. Mobile daily staffing and realized-hours mode work; payroll refuses eight shifts with missing actual hours. All 43 targeted booking, checkout, billing, payroll and email-auth tests pass. No remaining application error reproduced, so app code unchanged. Actual payment/restoration and new time-edit saves not exercised; test booking remains marked. Nothing published or merged.

- [x] Assemble PR #165 from latest main ce8d10b0, preserving all 1,513 saved Lovable files and the verified seroval 1.7.9 / seroval-plugins 1.7.8 fixes. Include PR #162 Vite 8.3.8, PR #163 Prettier 3.10.1, and four safe updates from #164: email-js 0.8.0, lucide-react 1.72.0, react-resizable-panels 4.22.0, vite-tanstack-config 2.27.2. Intentionally exclude known dashboard-breaking React Query 5.106.1; retain 5.104.2. Regenerate both locks and SBOMs, restore the temporary assembly workflow, and permit only seven dependency inventory files plus this tracking note to differ from main. Required final GitHub checks must pass before merging; no publishing, merging, auto-merge or closing old PRs requested.

- [x] Patch the five newly reported seroval advisories with override 1.7.9 and refresh both locks/SBOMs. All 23 targeted regressions pass, including constructor/method injection, Unicode-regexp budgets, decoded promise rejection handling, stream failure containment and Blob/query round trips. Manifest agreement, security floors, lint, formatting and preview build pass. Signed-in dashboard and public booking load without page errors. Registry production scan has no known findings; local picomatch remains unassessed and its documented risk stays open. Fresh Aikido/GitHub results and the other named repository remain unverified. Nothing published, merged or closed.

- [x] Patch reported seroval-plugins advisories with override 1.7.8, synchronize both locks and SBOMs, and enforce the security floor across nested resolutions. All 19 targeted regressions pass, including hostile Blob refusal and native Blob/query-field round trips with pinned seroval. Manifest agreement, floor gate, formatting and targeted lint pass; preview build OK. Signed-in dashboard and public booking open without page errors. Registry production scan reports no known findings but cannot assess local picomatch; its risk remains open. Fresh Aikido/GitHub results and the other named repository remain unverified. Nothing published, merged or closed.

- [x] Create combined draft PR #161 from main fc8df880 with all saved Lovable work verified byte-identical before branching. Combined all five updates from #158/#159, retained Query 5.104.2 and security risk documentation, regenerated both locks/SBOMs, restored temporary refresh workflow, and verified only seven dependency inventory files differ on final head 3ff77a2. Refresh and security floors passed; fresh required checks running, none failed at initial read. No merging, publishing or auto-merge enabled.
- [ ] Verify all 20 required contexts on combined PR #161's final head and then close superseded PRs #158 and #159 without merging #161 or publishing. Blocked on external GitHub check completion; both old PRs remain open. Check current main and coverage again before closure.

- [x] Review signed-in live dashboard and public pages against recent fixes, comparing production and preview. Both authenticated dashboards opened Overview, Reservations, Offers, Resources, Staffing and Settings without page errors. Live test booking read back as Pending; payroll refused eight shifts missing actual hours on both versions. Phone daily staffing shows 48px time fields and a 44px date field without horizontal overflow. Home, pricing, features, public booking, find-booking and privacy opened on desktop and 390px mobile with no overflow or page errors; public booking switches correctly to Finnish and Swedish. Native required-name validation focused the name field. All 49 targeted booking, payroll, staffing, subscription and email-preview regressions pass. No new regression reproduced, so no application code changed. The previous pending-receipt fix remains unpublished. Real subscription payment/restoration and new saved time edits were not exercised; no publishing, deployment or merging performed.

- [x] Verify live public booking submission, dashboard readback and receipt handling. Live test booking 95a49215-0e58-4942-ab71-b2b3c5046f75 saved for November 16 at 12:00 and read back as Pending in the signed-in dashboard; managed email event confirms dispatch at 08:47:53 UTC, not inbox delivery. Fixed misleading confirmed wording with a public acknowledgment preview and EN/FI/SV pending copy, preserving staff confirmation previews. New preview booking 93aa0140-9777-4c20-bf84-c0f6e2b0ca09 at 13:00 saved and read back; repeated submissions correctly returned duplicate without creating another booking. Desktop success page verified; phone duplicate receipt has no horizontal overflow. All 22 email-preview security regressions, targeted lint and preview build pass. Test bookings remain clearly marked; nothing published, deployed or merged. Finnish/Swedish browser switching not verified.

- [x] Reconcile newest saved Lovable work (9f4a829, lovable-sync-1794595583) with repository main 57193e8. Compared all 1,512 file blobs and modes: only roadmap.md differs. The booking/email-preview smoke test is already byte-identical on both sides. Preserve main's newer PR #159 result, recover saved PR #160 repair and PR #158 refresh details below, and retain both branch histories without resets, force pushes, merges or deletions.

- [x] Repair PR #160's booking/email-preview smoke test on e48f0a9: trace proved HTTP 429 with Retry-After 60, while the test stopped at 30 seconds before navigation. Set scoped 300-second budget covering both retry attempts and preview rendering; removed network-idle dependency, retained all final assertions. Eight retry regressions and actual local smoke flow passed. GitHub PR run 43484236987 and manual rerun 43484247234 both completed successfully, including Playwright, Vitest and Deno steps. No merge/close action performed by this agent; existing auto-merge merged #160 at 18:41:58 UTC after checks passed, attributed by GitHub to mirvasaarijarvi-lab.

- [x] Repair PR #158 on c1a5bac by retaining React Query and query-core 5.104.2 across all npm/Bun resolutions, preserving four intended updates and main 8e12730, and regenerating locks/SBOMs. Manifest agreement, registry hygiene, security floors and Query resolution checks passed. Only seven dependency/lock/SBOM files differ; temporary workflow restored. No PR merged or closed.
- [x] Confirm PR #158's refreshed final-commit checks. Saved refresh ba2ed62 retained Query and query-core 5.104.2 after c1a5bac; both dashboard offer checks and builds passed on c1a5bac, and its browser timeout was repaired by main's verified 300-second smoke fix from #160. Refreshed again with main 57193e8 on c4bd1c9: all 54 checks passed, seven skipped, none failed or pending at 08:42 UTC November 14. PR remains open and unmerged.

- [x] Resolve PR #159 against main 8dc9490. Final head b7a0137 is conflict-free and zero commits behind; only seven dependency/lock/SBOM files changed. Both locks resolve postgres 4.1.1 within the intended ^4.1.0 range; safety pins and open picomatch risk preserved. Regeneration, manifest agreement, public URL hygiene and security floors passed on GitHub. Fresh PR checks started and missing build/security summary workflows dispatched; no merging or closing PRs.
- [x] Confirm PR #159's final required-check results on b7a0137 at 18:47 UTC. All 20 required contexts verified successful against main branch protection, including browser tests, build, security and RLS/CORS summaries. Overall 64 successful and eight skipped check runs, none failed or pending. PR remains open and unmerged; no PR merged or closed.

- [x] Complete fresh final-commit regression verification for remaining PRs #158 and #159 after updating both with main 57193e8. Heads c4bd1c9 and 9fac4f4 each finished with 54 successful and seven skipped checks, none failed or pending at 08:42 UTC November 14, including browser and storage checks. PR #160's repaired checks passed before its external auto-merge. No merge/close action performed by this agent.

- [x] Refresh PR #160 with main 3db1958; new head 3df24e8 verified ahead with zero commits behind. No PR merged or closed.
- [x] Complete corrected dependency selection for #158. Removed known-broken Query 5.106.1; both Query packages remain 5.104.2 in all resolved copies. Four other updates preserved on c1a5bac and fresh checks requested.

- [x] Synchronize the config package's npm lock from 2.27.0 to the declared 2.27.1 and refresh both SBOMs. Manifest drift, public-registry hygiene, security floors and 20 regression tests pass. Production scan has no known registry findings; local picomatch risk remains open and unassessed by that scan. GitHub must test the refreshed files after automatic sync; no PR merged or closed.

- [x] Repair local-stack startup cleanup to inspect Docker HostPort mappings instead of the publish filter, before the first attempt and each retry. Port conflict 54322 confirmed in all three failed attempts; 22 regressions, action gate, shell syntax, formatting and lint pass. No PR merged or closed.
- [x] Confirm multipart GitHub rerun completes. Attempt 2 of run 43447704773 passed startup, local live tests and report upload at 18:02:23 UTC on November 13. The historical rerun used its original commit, not the new cleanup repair; no PR merged or closed.

- [x] Repair PR #156 browser crash caused by query releases 5.106.1 and 5.107.1. Pinned verified 5.104.2 with both locks and SBOMs refreshed. Nine offer browser flows and 254 targeted regressions pass; security floors, lock hygiene and action gate pass, moderate production audit has zero blockers. Fresh GitHub checks still required; no PR merged or closed.

- [x] Review all eight open repository PRs and create combined replacement draft PR #156 on latest main, preserving November 13 fixes. Reconstructed 26 dependency updates, refreshed both locks and SBOM copies, verified action pins, 58 targeted tests and 749 live checks. Originals remain open; nothing merged.
- [ ] Confirm every GitHub check on combined PR #156's latest commit passes before marking ready or closing originals. Waiting on external CI completion; local checks are not a substitute for full CI.
- [x] Fix PR #156 subscription header scanning and integrity-checked local tarball version detection; align CI to Node 22/24 because patched jsdom/undici cannot support Node 20 without downgrades. Preserved local mitigation, upstream risk, locks and SBOMs. Reran GitHub checks on 348e580, local floor/action/hygiene gates, 163 targeted tests, 171 mapping tests, 749 live checks and 2,827 unit tests. The isolated unit run excluded only the git-metadata scan, which GitHub still runs; no PR merged or closed.

- [ ] Resolve AIKIDO-2026-928674 with a verified official picomatch fix, then rerun attack/compatibility tests, refresh both locks and SBOMs, and confirm a fresh Aikido scan before closing. Blocked: npm latest is still unpatched 4.0.7 on November 13, 2026. Local mitigation retained; risk and closure criteria documented in vendor/README.md.

- [x] Remove all seven expired live-test quarantines without extending dates. Use shared bounded retries for redemption/cacheability probes, honor full numeric or HTTP-date cooldowns, and size burst budgets accordingly. All 749 affected live checks pass twice without test reruns; eight retry regressions plus four picomatch regressions and targeted lint pass. Exact quarantine gate now reports zero entries, errors and warnings.

- [x] Mitigate picomatch with a licensed local 4.0.7 source patch refusing repeated extglobs, no upstream upgrade. Both locks and SBOMs synchronized; 24 security regressions, targeted lint, clean npm ci, frozen Bun install, stable regeneration and moderate audit gate pass. Live preview renders with zero runtime errors. Registry scanner cannot assess the local tarball; finding not suppressed. Full-project lint exceeded the 600-second sandbox limit, so its result remains unverified.

# Subscription checkout and recovery review

- [x] Fix checkout and portal failure handling, same-tab recovery, provider timeouts and repeat-checkout protection.
- [x] Fix business-bound lookup, Basil billing dates, checked persistence and expired sample restoration; preserve active sample access and fail closed on account checks.
- [x] Verify 36 targeted regressions, five billing-role tests, deployment checks, lint and signed-in phone/desktop failure controls. Simulated portal retry, same-tab handoff and successful refresh pass without charges. Real paid restoration remains unverified because the available account has no linked Stripe subscription; the unmocked retry displayed verification failure, not a false success.

- [x] Fix the reported jsdom cross-origin credential leak with 30.1.3, synchronize both lockfiles and SBOMs, and verify redirect security plus affected UI tests. All 22 selected tests, targeted lint, manifest drift and registry hygiene checks pass.

- [x] Fix Playwright booking checks to honor HTTP 429 cooldowns without skipping assertions, and honor the configured app URL in cross-booking. Eight retry regressions and all four live warmup/cross-booking checks pass. Browser confirms Analytics uses the real measurement ID with no secret placeholder; no Analytics change needed.

- [x] Align the Python setup manifest and both workflow references with verified v7.1.0; the exact action-version gate passes for 150 pins across 43 files and all 20 regression tests pass.

- [x] Align all three CodeQL manifest entries and five workflow references with verified v4.39.1. The exact action-version gate passes for 150 pins across 43 files; all 20 regression tests and targeted lint pass.

- [x] Fix shared Deno retries to honor Retry-After on 429 and preserve final assertions; remove unavailable Cloud credential instructions. Three retry regressions and the exact live booking check in CI missing-key mode pass; shell syntax checked. Production booking limits unchanged.

- [x] Add daily mobile staffing view with 48px time fields and 44px date controls. Signed-in checks confirmed time save/readback, restored the test edit, date navigation, worker filtering, no overflow at 360px/390px, optional full table and unchanged desktop table. Thirteen targeted tests pass.

- [x] Show subscription checkout failures with retry in EN/FI/SV and use same-tab handoff. Four regression tests pass; signed-in phone-sized browser checks with simulated provider replies confirmed missing-link feedback, same-plan retry, no popups and no runtime errors. No charge or real checkout session created.

- [x] Block incomplete payroll exports, wait for all pending time edits, reject failed saves, and show download progress. Nine payroll tests pass; signed-in checks confirmed missing-hour refusal, delayed-save waiting, saved hours readback and a real XLSX download. Test time restored.

- [x] Compact mobile booking locations and link validation errors to fields with focus and scroll movement; four booking tests and live mobile/desktop checks pass.

- [x] Fix the two reported glob and minimatch advisories with versions 14.0.3 and 11.0.3; both lockfiles synchronized, SBOMs regenerated, moderate audit gate has zero blockers, and all 19 targeted tests pass.

- [x] Fix both reported seroval injection advisories with compatible version 1.6.11; both lockfiles and SBOMs refreshed, audit gate has zero blocking findings, and all 15 security and lockfile regression tests pass.

- [x] Correct cleanup-test formatting reported by Test CI: full lint passes and both regression tests pass.

- [x] Repair the post-email-install Bun lockfile rewrite: normalized two email-package URLs without version changes; Bun 1.3.14 with the public registry and npm 11.21.1 regenerate unchanged, manifest and hygiene checks pass, and all 13 lockfile hygiene tests pass.
- [x] Apply the seven updates shown in PR #129 and regenerate both lockfiles.
- [x] Check lockfile stability, hygiene, security floors, and targeted tests; regenerate SBOMs.
- [x] Reproduce the Dependabot refresh npm edgesOut crash and verify a pinned npm fixes it.
- [x] Apply the verified npm pin to refresh and related sync/audit checks; validate workflow safety.

# Scheduled job pressure

- [x] Discard only the old booking-email backlog and preserve account messages: 3,280 removed through the existing deletion RPC, both queues verified empty.
- [x] Verify future email delivery: update published, test email received by the owner.
- [x] Dashboard delivery warning ignores reserved test addresses (all 30 recent failures were test bookings); email log rows kept.

- [x] Identify safe cadence reductions without breaking required delivery and retention timing.
- [x] Reduce disabled test-cleanup checks to weekly and verify live schedules; preserve delivery-critical jobs.
- [x] Identify remaining email-queue pressure: 3,280 unread messages and recent processor calls rejected with 401; credential recovery is a separate repair, not a cadence change.
