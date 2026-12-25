# Mikros

A small web app on Cloudflare Workers.

- `public/` static files (HTML, CSS)
- `src/index.js` the Worker; serves `/api/hello` and passes everything else to the static files
- `wrangler.jsonc` Cloudflare config

## Deploy

Connected to Cloudflare Workers Builds: every push to `main` deploys.

## Run locally

```sh
npx wrangler dev
```
