# The Museum of Almost

An interactive speculative-history museum built with Next.js (App Router). Visitors explore three curated fictional exhibitions, fifteen objects and primary-source transcripts, linked investigation trails, and browser-local saves—plus an optional **Visitor Reality Generator** (`/create`) powered either **100% free locally** (Qwen3 4B + Stable Diffusion v1.5) or via OpenAI.

No user accounts, sign-in, or external database are required. Curated exhibitions are statically generated from `content/*.json`, and visitor saves/creations live in browser `localStorage` and `IndexedDB`.

---

## Routes & Features

- **`/`** — Exhibition slider, all three curated worlds, and featured object.
- **`/realities/[world]`** — World overview, divergence rules, chronological timeline, and evidence catalog (`luna`, `empire`, `republic`).
- **`/realities/[world]/items/[item]`** — Object or transcript view with linked investigation trail.
- **`/saved`** — Browser-local bookmarked exhibitions (`localStorage` key `almost.saved.v1`) and visitor-created realities (`IndexedDB`).
- **`/create`** — Visitor Reality Generator (`LOCAL_AI=1` or `OPENAI_API_KEY`). Generates a 5-event, 5-evidence exhibition plus 4 WebP illustrations with resume-on-error support.
- **`/api/generate`** — Same-origin `POST` endpoint (`maxDuration = 240`) with origin/content-type/length checks and an in-memory per-process limit of 30 requests/hour.

---

## 1. Quick Start (Free — Browse & Develop Locally)

Requires **Node.js 22.18+ or 24 LTS** (tested on Node 25.9) and **npm**. No API keys, database, or environment variables are needed to browse the curated museum.

```bash
git clone https://github.com/shubhamgupta45/THE-MUSEUM-OF-ALMOST.git
cd THE-MUSEUM-OF-ALMOST
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> [!NOTE]
> Stop `npm run dev` before running `npm run build` or `npm run verify` in the same checkout.

---

## 2. Free Local AI Mode (Apple Silicon / Local Machine)

Run `/create` completely free with **no OpenAI account or API key**. Internet is only required once to download the models (~10–15 GB disk space total).

### Requirements
- macOS with Apple Silicon (Metal / MPS) recommended, or CPU fallback (`PYTORCH_ENABLE_MPS_FALLBACK=1`)
- **Python 3**, `curl`, `shasum`, **Node.js 22.18+**, and **npm**
- ~10–15 GB free disk space for `.local-ai/`

### Setup

1. Copy `.env.example` to `.env.local` (it sets `LOCAL_AI=1` by default):
   ```bash
   cp .env.example .env.local
   ```
2. Install the isolated Python/Node local AI runtime and download models into `.local-ai/`:
   ```bash
   bash scripts/setup-local.sh
   ```
   This installs `uv`, a Python 3.11 venv (`torch==2.10.0`, `diffusers==0.33.1`, `transformers==4.51.3`, `accelerate`, `pillow`), `node-llama-cpp@3.22.5`, **Qwen3 4B Instruct GGUF** (from Ollama registry, SHA-256 verified), and **Stable Diffusion v1.5** fp16 with safety checker (from Hugging Face via `scripts/download-art.sh`).
3. Build and start the production server on loopback:
   ```bash
   npm run build
   npm start -- -H 127.0.0.1 -p 3210
   ```
4. Open [http://127.0.0.1:3210/create](http://127.0.0.1:3210/create). Keep the same hostname and port so IndexedDB creations persist.

### How Local Mode Works
- `LOCAL_AI=1` takes precedence over `OPENAI_API_KEY`.
- Story generation (`scripts/local-story.mjs`) uses `node-llama-cpp` with JSON-schema grammar constraints and a second-pass consistency check.
- Image generation (`scripts/local-art.py`) runs in a warm `--worker` process using `DPMSolverMultistepScheduler` (10 steps) so Python/model weights aren't reloaded for every image. On `<= 12 GB` RAM Macs it offloads stages automatically; the art worker is also stopped before text generation runs so text and diffusion weights never coexist in RAM.
- Do not use `LOCAL_AI=1` on serverless hosts like Vercel, and do not expose the local port publicly.

---

## 3. Optional Cloud AI Mode (OpenAI)

If you prefer hosted inference instead of local models:

1. Copy `.env.example` to `.env.local`, remove or unset `LOCAL_AI=1`, and set `OPENAI_API_KEY`:
   ```env
   OPENAI_API_KEY=sk-...
   OPENAI_MODEL=gpt-4.1-mini
   OPENAI_IMAGE_MODEL=gpt-image-2.5-flare
   ```
2. Restart Next.js.

In cloud mode, `/api/generate` runs two structured text passes (composition + consistency review) and `/create` requests the 4 missing illustrations in parallel. Keep the tab open until generation finishes; incomplete creations can be resumed from `/saved`.

> [!WARNING]
> Before exposing cloud `/create` publicly, add shared rate limiting and spend caps at your gateway/provider—the built-in 30 req/hour limit is per-process in memory and resets on cold starts.

---

## 4. Environment Variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `LOCAL_AI` | No | — | Set to `1` to use local Qwen3 + SD 1.5 (overrides OpenAI) |
| `OPENAI_API_KEY` | No | — | Enables cloud `/create` and `npm run draft` |
| `OPENAI_MODEL` | No | `gpt-4.1-mini` | Responses API model supporting strict JSON schemas |
| `OPENAI_IMAGE_MODEL` | No | `gpt-image-2.5-flare` | Image API model returning WebP output |
| `VERCEL_ENV` | Auto on Vercel | — | When `production`, `prebuild` enforces cleared asset rights |

---

## 5. Testing & Verification

```bash
# Install Playwright browser engines once (required for e2e)
npx playwright install chromium firefox webkit

# Run lint, TypeScript check, Node unit tests, catalog validation, and production build
npm run verify

# Run 36 end-to-end tests across Chromium, WebKit, and Firefox (starts server on 127.0.0.1:3220)
npm run e2e
```

Individual scripts in `package.json`:
- `npm run lint` — `eslint app lib scripts tests`
- `npm run check` — `tsc --noEmit`
- `npm test` — `tsx --test tests/*.test.ts` (5 unit tests)
- `npm run build` — runs `prebuild` (`scripts/validate.ts`) then `next build --webpack`
- `npm run release` — runs `scripts/validate.ts --release` (strict rights check)

---

## 6. Curating Content & Editorial Drafting

Catalog records live in `content/*.json` (`luna.json`, `empire.json`, `republic.json`) and their 12 WebP assets live in `public/`.

- Keep slugs and accession numbers stable and bump `revision` when editing content.
- `scripts/validate.ts` verifies schema integrity, unique accessions, trail links, and that all 12 WebP images exist in `public/`.
- Optional AI-assisted editorial drafting (requires `OPENAI_API_KEY`):
  ```bash
  node --env-file=.env.local --import tsx scripts/draft.ts luna history
  node --env-file=.env.local --import tsx scripts/draft.ts luna evidence
  ```
  Substitute `empire` or `republic` as needed. Drafts are written to `drafts/` (git-ignored). Review and copy only approved narrative fields into `content/*.json`.

---

## 7. Free Deployment (Vercel Hobby)

You can deploy the curated museum **for free** on Vercel's Hobby plan (no database or paid add-ons needed):

1. **Clear asset rights before Production builds**:
   `prebuild` (`scripts/validate.ts`) checks `process.env.VERCEL_ENV === "production"`. If any asset in `content/*.json` still has `"rights": "pending"`, the **Production** build will fail with `Error: Rights review pending ...` (Preview deployments and local builds allow `pending`).
   Once you have reviewed and cleared the image/story rights, update `"rights": "cleared"` in `content/*.json` and verify locally with:
   ```bash
   npm run release && npm run verify && npm run e2e
   ```
2. **Import into Vercel**:
   - Connect your GitHub repository in [Vercel](https://vercel.com) with the **Next.js** preset (`npm ci`, `npm run build`).
   - Do **not** set `LOCAL_AI=1` on Vercel.
   - Leave `OPENAI_API_KEY` unset if you want a **100% free read-only museum** (`/create` will show an offline notice while `/`, `/realities/*`, and `/saved` remain fully functional).
   - If you add `OPENAI_API_KEY` on Vercel for `/create`, configure provider spend alerts and verify the function timeout (`maxDuration = 240` in `app/api/generate/route.ts`).
3. **Post-deploy smoke check**:
   - Verify `/`, `/saved`, `/realities/luna`, `/realities/empire`, `/realities/republic`, an item page per world, and `404` handling.
   - Confirm security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy` from `next.config.mjs`) are present and no `.env.local` or `drafts/` files are exposed.

See [docs/DEVELOPMENT_PROGRESS.md](docs/DEVELOPMENT_PROGRESS.md) and [docs/product/](docs/product/) for product specs and remaining manual launch checks.

---

## Project Structure

```text
app/            Next.js App Router pages, UI components, styles, and /api/generate
content/        Curated exhibition JSON catalogs (luna, empire, republic)
public/         12 curated WebP cover and artifact images
lib/            Schemas, catalog loader, publication validator, local & cloud AI clients
scripts/        Validation, editorial drafting, and local AI setup/worker scripts
tests/          Node unit tests (*.test.ts) and Playwright E2E specs (*.spec.ts)
docs/           Product specs, image prompts, and development progress log
```
