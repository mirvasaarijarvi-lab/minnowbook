# Security updates review, 28 December 2026

All implementation changes listed below are already on main. This PR adds only this review record, not duplicate dependency or application changes.

## Preserved updates

- 7d47a36d: system-owned notifications, reschedule reviews, export history and visitor booking timestamps; removal of guest contacts from booking diagnostics; confirmed business recipients for weekly operational reports. Includes migrations 0064 and 0065 and regression coverage.
- d260e012: minimatch 11.0.28 in both lockfiles, minimum security version 11.0.23, regenerated security inventories.
- d7a6d6ea: minimum security version 1.1.11 for @isaacs/nonrecursive-glob-match; resolved version 1.1.13.
- 84ba21cd: seroval 1.9.10 in both lockfiles, minimum security version 1.9.8, updated serialization tests and security inventories.
- 85f376db: removed accidentally tracked temporary deployment output.

Branch starts from 85f376db286c6a57c2592c5abdfa1b21b1044f5d, matching GitHub main when checked. The GitHub comparison from merged PR #204 confirms all five subsequent commits are present. Earlier security work and PR #204 remain intact.

## Fresh verification

- Dependency security-floor check passed.
- Seroval and seroval-plugin tests: 14 passed.
- Glob/minimatch tests: 9 passed.
- 28 December security-rule tests: 7 passed.
- Latest platform build log reports build OK.

## Scope and remaining checks

No merge, publication, new migration application, function deployment, or unrelated finding changes were performed for this PR. GitHub CI and Aikido rescans are separate checks and are not claimed to have passed here. This documentation-only PR is not required to install fixes already on main.
