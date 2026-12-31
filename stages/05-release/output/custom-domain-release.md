# Custom domain and new name: release note

**Released:** 2026-12-31, commit `f15b0ab` on `main`. Live at https://rlgdl.com/. Ruleset 1, unchanged.

## Checked

| Check | Result |
|---|---|
| GitHub Actions | All checks and the deployment passed |
| Domain | `rlgdl.com` set in the Pages settings. Certificate approved within three minutes, HTTPS enforced |
| Redirects | `http://rlgdl.com/` goes to `https://rlgdl.com/`. The old address goes to the new one |
| Live site, Chromium at 1280x800 and WebKit at 390x844 | Rolled once. A refresh showed the same roll. No errors and no trace of the old name |
| Social image | The live file is the new one |

rlgdl.com returned GitHub's 404 for about three minutes after the domain was set, and the old address redirected to it during that time. It started working once HTTPS was enforced. The deploy job was rerun then too, but the site was up before that job started.

## Left open

- Rolls saved at the old address stay there. The owner accepted this.
- A tab opened before the move can't roll or save until it is reloaded.
- The domain is not verified in the owner's GitHub account. Verifying it stops anyone else claiming it if it is ever removed from this repository.
- `www.rlgdl.com` has no DNS record, as the owner wanted.
