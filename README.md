# The Desi Edition

The Desi Edition is an English and Telugu news site for Indians in the United States. It covers U.S. immigration, Indian American communities, Andhra Pradesh, and Telangana. Readers can choose their language, location, and topics, save stories, and play a briefing using their browser’s available voices. [Production site](https://desiedition.site/)

The site uses plain JavaScript, HTML, and CSS and runs as a Cloudflare Worker through ChatGPT Sites. An optional Python model gateway supports drafting and narration in the Editorial Desk.

## Run locally

Install Node.js 22 or newer. From the repository root, build the Worker and check that Node can parse it.

```sh
node scripts/build.mjs
node --check dist/server/index.js
```

The build uses Node’s standard library and writes `dist/server/index.js`. To preview the public pages with Cloudflare Wrangler, run the following command and open `http://localhost:8787`.

```sh
npx wrangler@4 dev dist/server/index.js --port 8787
```

The preview can show the bundled edition and assets with no production credentials. Live articles, uploads, and analytics need the database and bucket bindings. Admin pages require platform sign-in and an authorized editor address. Audio language availability depends on the voices installed on the reader’s device.

## Repository layout

| Path | Contents |
| --- | --- |
| `public/` | Reader UI, Editorial Desk UI, styles, geographic data, and bundled photos |
| `worker/` | Worker entry point, account and editorial routes, archive, publishing, and analytics |
| `drizzle/` | SQL migrations for analytics, published articles, and hourly task tracking |
| `scripts/build.mjs` | Worker build script that embeds the browser assets |
| `model-gateway/` | Optional Python HTTP gateway for Qwen drafting and Indic Parler-TTS narration |
| `.openai/hosting.json` | ChatGPT Sites project and storage binding configuration |

## Hosting and configuration

1. Build the Worker from the commit you intend to deploy.
2. Configure the ChatGPT Sites project. The checked-in manifest points to the existing project. Use the target project’s own ID if deploying a separate copy.
3. Bind a Cloudflare D1 database as `DB` and an R2 bucket as `BUCKET`. Apply the files in `drizzle/` in numerical order. D1 stores indexed articles, page views, and publication attempts. R2 stores uploaded photos, X imports, and legacy editorial data.
4. Configure the needed server-side environment values in the hosting settings.
5. Package `.openai/hosting.json`, `dist/server/index.js`, and `drizzle/` for Sites. Upload the build for the matching Git commit as a site version, then deploy that version.

| Runtime value | Use |
| --- | --- |
| `DESI_EDITOR_EMAIL` | Lowercase email address of the ChatGPT account allowed into `/editorial` and `/admin/analytics` |
| `DESI_EDITOR_SERVICE_PROOF` | Private authorization value for the unattended publishing client |
| `X_BEARER_TOKEN` | Optional X API token for editorial discovery and imports |
| `DESI_AUTOMATION_KEY` | Base64-encoded AES key for the X token saved through the Editorial Desk |
| `DESI_MODEL_URL` | HTTPS base URL of the optional model gateway |
| `DESI_MODEL_TOKEN` | Shared secret used by the Worker and the model gateway |

To run the optional model gateway, follow its [setup guide](model-gateway/README.md). Store credentials in the host’s secret settings.

## Editorial and publishing

- `/editorial` is the private drafting and model-audio workspace. The editorial review queue is available at `/editorial/review`.
- `/api/published-stories` serves the public feed. Andhra Pradesh and Telangana have separate archive views at `/ap-ts?state=ap` and `/ap-ts?state=ts`.
- Authorized publishing tasks use the `/api/automation/` endpoints to submit bilingual stories. Hourly publishing enforces a shared 30-story cap. The private `/admin/analytics` page shows traffic and hourly publishing counts.
- The main hourly task, its recovery task, and the editorial verification task are managed separately in ChatGPT Sites. A Git clone or Worker deployment does not create or start those tasks.

The source includes bundled content and photo credits. Live articles, uploaded photos, analytics records, and scheduler settings are stored in the hosting services. Move that data separately when cloning a production installation.
