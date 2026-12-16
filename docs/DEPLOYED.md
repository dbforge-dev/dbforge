# Deployed state

## dbforge-api (Fly) / basely

- **Retired 2026-12-16 (owner decision): scaled to 0, webhook disabled, repo archived.**
  - Reason: the backing database is gone and the API was crash-looping.
  - Fly app `dbforge-api` kept (not destroyed). `flyctl scale count 0 -a dbforge-api` destroyed its 2 machines; the app is suspended with no image. Fly secrets are kept. To bring it back: unarchive this repo, then `flyctl deploy` from `api/` with a working `DATABASE_URL`.
  - Still attached to the app and not removed: dedicated public IPv6 `2a09:8280:1::138:286d:0`, shared IPv4 `66.241.125.10`, certificate `api.basely.cc` (not verified). No volumes.
  - Stripe (shared account): live webhook endpoint `we_1TnNgjKFBTQTkmztn2A1JIjz` (`https://api.basely.cc/billing/webhook`) is disabled, not deleted. No DBForge/basely products, prices or active subscriptions exist on that account.
  - Still public: `https://basely.cc` (Next.js on Vercel behind Cloudflare) serves 200, but its API `api.basely.cc` no longer answers. The npm package `@basely-cli/cli` 0.2.0 is still published (the unscoped `basely` package on npm belongs to someone else).
  - Last Fly release: v14, 2026-07-06. The billing-webhook fix in #1 (merged 2026-12-16, only DBForge's own prices change a plan) was never deployed.
