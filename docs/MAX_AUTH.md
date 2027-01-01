# MAX launch-data authentication

This repository uses a dedicated Supabase project for MAX. It is not the Telegram Supabase project.

## What the endpoint does

`POST /functions/v1/max-auth` accepts JSON `{ "initData": window.WebApp.initData }`.

1. Parses the signed MAX `WebAppData` query string and rejects duplicate parameters.
2. Verifies the `hash` using the MAX-prescribed HMAC-SHA256 derivation with `MAX_BOT_TOKEN`.
3. Enforces an `auth_date` age of at most one hour and a 60-second future clock tolerance (matching MAX's recommended validation interval).
4. Requires a valid MAX `user.id`.
5. Issues a stateless HS256 JWT valid for 15 minutes using `MAX_SESSION_SECRET`.
6. Returns only the short-lived token and a small user profile. It does not write user data, files, photos, notes, or media to the database or Storage.

Downstream MAX Edge Functions must verify the returned session JWT with `verifyMaxSessionToken` before trusting the `sub` claim. Never trust a client-supplied user ID.

## Required function secrets

Set these in the dedicated Supabase MAX project (Project Settings → Edge Functions → Secrets, or the current Supabase secrets UI):

- `MAX_BOT_TOKEN`: token of the separate MAX game bot #2. Never put this in GitHub, client code, or chat.
- `MAX_SESSION_SECRET`: a random secret with at least 32 characters. Generate it in a password manager or a secure local generator.
- `MAX_APP_ORIGIN`: exact HTTPS origin hosting the MAX Mini App, e.g. `https://your-domain.example` (origin only, no path). Keep the MAX Mini App URL unset until the app is actually ready.

The endpoint refuses to run until `MAX_APP_ORIGIN` is configured as an exact HTTPS origin. It rejects browser requests from any other origin.

## Deploy only after prerequisites

From the repository root, after linking the CLI to the dedicated project only:

```bash
supabase link --project-ref xutlsvcwhonwmuchrmir
supabase functions deploy max-auth --no-verify-jwt
```

Do not deploy `telegram-bot` from this repository. Do not link this repository to project `hfjfjmkvqdqmdkcdeoxj`.

## Client integration

`max-auth-client.js` runs only when the platform adapter identifies a genuine MAX launch. It POSTs the original `window.WebApp.initData` to this endpoint, keeps the returned short-lived token in memory only, and blocks the Mini App interface until verification succeeds. On failure it shows a retry screen. It does not persist raw launch data or the token in localStorage. Future MAX-only backend calls should obtain the token through `window.MPMaxSession.getToken()` and send it as `Authorization: Bearer <token>`. Re-authenticate with a fresh MAX launch when the short session expires.

## Security notes

- The raw launch data is never logged.
- Validation uses the MAX documentation algorithm, not Telegram's WebApp validation algorithm.
- No Supabase Auth user is created and no personal data is persisted.
- The 15-minute JWT is a stateless bearer credential. Revocation before expiry is not available until a server-side session registry is intentionally designed.
- CORS is not an authentication mechanism; signature validation and short-lived session verification are mandatory.
