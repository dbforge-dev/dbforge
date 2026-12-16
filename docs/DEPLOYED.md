# Deployed state

## dbforge-api (Fly) / basely

- **Retired 2026-12-16 (owner decision): scaled to 0, webhook disabled, repo archived.**
  - Reason: the backing database is gone and the API was crash-looping.
  - Fly app `dbforge-api` kept (not destroyed). `flyctl scale count 0 -a dbforge-api` destroyed its 2 machines; the app is suspended with no image. Fly secrets are kept. To bring it back: unarchive this repo, then `flyctl deploy` from `api/` with a working `DATABASE_URL`.
  - Still attached to the app and not removed: dedicated public IPv6 `2a09:8280:1::138:286d:0`, shared IPv4 `66.241.125.10`, certificate `api.basely.cc` (not verified). No volumes.
  - Stripe (shared account): live webhook endpoint `we_1TnNgjKFBTQTkmztn2A1JIjz` (`https://api.basely.cc/billing/webhook`) is disabled, not deleted. No DBForge/basely products, prices or active subscriptions exist on that account.
  - `https://basely.cc` (Next.js on Vercel behind Cloudflare) now serves a retired notice; see "basely.cc (Vercel)" below. Its API `api.basely.cc` no longer answers. The npm package `@basely-cli/cli` 0.2.0 is still published and not yet deprecated (deprecation waits on the owner's npm 2FA; the unscoped `basely` package on npm belongs to someone else).
  - Last Fly release: v14, 2026-07-06. The billing-webhook fix in #1 (merged 2026-12-16, only DBForge's own prices change a plan) was never deployed.

## basely.cc (Vercel)

- **Retired notice deployed 2026-12-16 (owner decision, Q73).**
  - Vercel project `web` (`prj_GVaHHaEzdVCkgGADebWMqWTYtOIP`, team `team_JCcGr2CYnGU3QZmXDktK5rte` "sushanth's projects"), domains `basely.cc` and `www.basely.cc`. No Git integration: deploys are manual with `vercel --prod` from `web/`.
  - Deployed from main `73324239cf130acf9975253e67e35b2490f026b8` (PR #3, squash). The deployed `web/` tree matched origin/main (clean checkout, `git diff origin/main -- web` empty).
  - Deployment `dpl_2PCuwztnuEFeWdgsuNE98V4Ncbt8` (https://web-dcp8repjg-sushanths-projects-629f35c9.vercel.app), production, Ready.
  - Checked with curl: `/` returns 200 with "Basely has been retired. Thank you to everyone who used it." and `<meta name="robots" content="noindex">`. `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/dashboard`, `/dashboard/projects`, `/admin` and `/docs/x` return 307 to `https://basely.cc/`. `www.basely.cc` serves the same notice.
  - The repo was unarchived for this change and archived again afterwards.
