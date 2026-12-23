# Security update review, December 23, 2026

## Preserved baseline

This branch starts at d0f8f42e29de7b2966d93edd4a5f35a878977f13, identical to GitHub main when this review was created. All saved Lovable work is preserved. The security fixes are already on main through automatic code sync; this PR adds only this review record, not duplicate changes.

## Security updates included in the baseline

- d0f8f42e: replace the vulnerable React Email umbrella and renderer with supported React static rendering, standalone React Email layout elements and parse5 plain-text conversion. Remove domutils, html-to-text and htmlparser2 from both lockfiles, refresh both security inventories and add rendering and delivery tests.
- 57bb86f0: limit changes to an existing booking's price, discount and stall fee to owners and admins, with the database rule and the localized editor controls.
- Existing security work remains inherited, including glob 15.0.9, seroval 1.8.9, staff and discount visibility, manager-only worked-hour updates, checked digest recipients and prevention of access-code self-redemption.

## Checks exercised for the email replacement

- 86 focused tests passed across rendering, delivery handling, email preview authorization, email security, payroll and dependency safeguards.
- All six authenticated account-email previews rendered in Chromium with their account actions or verification code; unsigned preview requests were refused.
- Transactional preview retained its empty registry response.
- Manifest agreement, public registry hygiene, dependency floors, formatting, lint and frozen Bun installation passed.
- The unchanged moderate production dependency-audit gate reported zero blocking, waived or expired entries.
- Latest preview compilation reported build OK.

## Limits and review requirements

Fresh GitHub checks on this PR are required before considering a merge. No real email was sent with the replacement, and real inbox delivery is unverified. The existing logo URL did not load in the preview. The local picomatch mitigation remains an open upstream risk; registry scans cannot assess that local archive. Previously blocked xmlbuilder2 and fs-extra updates remain outside this change.

No app publishing, auto-merge or pull-request closure is requested by this review.
