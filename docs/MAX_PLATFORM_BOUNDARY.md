# MAX platform boundary

## Goal

Keep the existing game engine while replacing platform services independently. This is a staged migration, not a Telegram-to-MAX SDK rename.

## Protected systems

Never modify or deploy from this repository into:
- the original Telegram GitHub repository;
- the existing Telegram bot;
- the existing Telegram Supabase Edge Functions;
- the Telegram Stars subscription and account-linking implementation;
- the existing Android release/signing configuration unless the change is explicitly Android-scoped.

## Current inherited dependencies

- `index.html` loads Telegram Web App SDK and has Telegram-specific calls for external links and Mini App lifecycle.
- `telegram-export.js` handles Telegram file delivery.
- `premium-account.js` authenticates web sessions using Telegram `initData` and uses Telegram account linking for native Android.
- `supabase/functions/telegram-bot` implements Telegram webhook, Stars and file relay behavior.
- `supabase/config.toml` previously pointed to the Telegram Supabase project. It now uses a non-routable placeholder project reference.
- GitHub Actions previously allowed Telegram bot deployment and Telegram Pages publication. Both are now disabled unless explicit legacy opt-in variables are set.

## Runtime separation target

Introduce a platform boundary before wiring MAX SDK:
- `platform/telegram`: legacy Telegram adapter (existing behavior, isolated).
- `platform/max`: MAX adapter (new, initially no privileged behavior).
- `platform/browser`: plain browser fallback where appropriate.
- `platform/index`: detect host and expose a narrow capability interface to the game.

The game should depend on capabilities, not global platform SDK objects. Suggested interface:
- `host`: `max | telegram | browser | android`
- `ready()`
- `expand()` where supported
- `openExternal(url)`
- `share(payload)` only when explicitly supported
- `getLaunchData()` (raw launch data must never be treated as trusted identity)
- `requestClose()` where supported

Do not implement MAX launch-data verification in browser JavaScript. The server must validate the signed launch payload according to the current official MAX documentation and reject stale/replayed data as appropriate.

## Backend boundary

A dedicated MAX backend must have its own:
- Supabase project or another explicitly selected backend;
- environment variables and deployment workflow;
- auth verification endpoint;
- database policies and service secrets;
- payment implementation only after MAX payment rules are confirmed.

Do not reuse the Telegram bot token, Telegram webhook secret, Telegram Stars invoices, Telegram account-link codes or Telegram project ID.

## Privacy boundary

The game continues to keep personal notes and attached photos/video/audio on-device by default. No automatic upload, cloud archive, Supabase Storage copy or background synchronization. Any future export/transfer must be user-initiated, explicit and transient unless a separate retention policy is approved.

## Exit criteria for this phase

- Legacy Telegram bot deployment workflow is gated off by default.
- Legacy Telegram Pages publication workflow is gated off by default.
- Supabase config no longer points to the Telegram project.
- MAX repository documentation clearly distinguishes inherited code from MAX-ready code.
- No changes are made to the original Telegram repository or its live backend.
