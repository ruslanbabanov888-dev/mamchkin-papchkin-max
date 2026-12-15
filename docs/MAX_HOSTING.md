# MAX Mini App hosting

## Hosting target

The planned static host is GitHub Pages for this repository:

- Mini App URL: `https://ruslanbabanov888-dev.github.io/mamchkin-papchkin-max/`
- CORS origin for Supabase: `https://ruslanbabanov888-dev.github.io`

The URL above is a planned address, not a published or verified deployment. Do not enter it into MAX bot settings or set `MAX_APP_ORIGIN` until the Pages deployment has completed successfully and the URL has been opened over HTTPS.

## Publication workflow

`.github/workflows/deploy-max-miniapp.yml` publishes on pushes to `main` and also supports a manual run. It is not triggered by pull requests.

It:
1. Checks out the MAX repository.
2. Installs the existing project dependencies.
3. builds the browser-compatible printer module.
4. runs `npm run prepare:web` and publishes only the prepared `www/` output to GitHub Pages.

The workflow must be present on the default branch before it can be manually dispatched from GitHub Actions. A merge to `main` triggers the MAX Pages deployment; no channel post is sent.

## Before first publication

- Review and merge the MAX phase 1 pull request only after the user approves.
- Confirm GitHub Pages is available for this public repository.
- Merge the approved launch PR to `main` to publish the Mini App, or use **Publish MAX Mini App** from Actions for a manual publication.
- Open the resulting Pages URL and verify the app shell, assets, and MAX Bridge load.
- Only after that verification, set `MAX_APP_ORIGIN=https://ruslanbabanov888-dev.github.io` in the dedicated MAX Supabase project.
- Deploy `max-auth` separately only after confirming the three required secrets are present.

## Important boundaries

- This workflow publishes only the MAX repository, never the original Telegram repository.
- Legacy Telegram Pages and Telegram bot deployment workflows remain separately gated and disabled by default.
- This workflow does not deploy Supabase functions or configure the MAX bot.
- The MAX bot Mini App URL remains unset until the published build is verified.
