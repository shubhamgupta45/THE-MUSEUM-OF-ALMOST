# The Museum of Almost

Three fictional exhibitions, fifteen objects and documents, linked investigations and local saves. The approved product documents in docs/product govern the scope. The build request supersedes their pre-approval status. Visitor generation is now supported via an optional server integration. No accounts, uploads or external database.

## Local use

Use Node 22.18+ or 24 LTS and npm. Development was tested on Node 25.9. From the repository root run

    npm ci
    npm run dev

Open http://localhost:3000. Stop development before building in the same checkout.

    npx playwright install chromium firefox webkit
    npm run verify
    npm run e2e
    npm start

Verify runs lint, TypeScript, Node tests and the production build. Playwright starts its own production server on loopback port 3220. No environment variables, migrations or seeds are needed to browse. Next.js builds static routes from content/*.json via lib/catalog.ts. Stable IDs in almost.saved.v1 are browser-local. No server backup exists for bookmarks.

## Curating the archive

Edit a catalog record on a private branch. The locked record defines dates, institutions, evidence types, the trail, and approved visual references. Keep slugs and accession numbers stable. Bump revision when changing content. Review all causes and the final explanation. Keep private drafts out of content and public. Catalog status approved designates the selected preview records, not final legal clearance.

AI-assisted text drafting is optional. It revises one existing structured world at a time. Supply a private key via the editor's shell or copy .env.example to .env.local and fill it locally. For the latter use
     
    node --env-file=.env.local --import tsx scripts/draft.ts luna history
    node --env-file=.env.local --import tsx scripts/draft.ts luna evidence

For the optional cloud editorial workflow with shell variables use npm run draft -- luna history and npm run draft -- luna evidence. Substitute empire or republic as needed. OPENAI_API_KEY is required only for those commands. OPENAI_MODEL must support strict Responses JSON schemas. Confirm provider access and pricing before spending. Keep credentials server-only. Use separate keys for editorial and visitor traffic.

Review drafts/luna-history.json before the second command. Review drafts/luna-evidence.json afterward. Only copy reviewed narrative fields into content. Draft status fails publication. Archive previous drafts outside the repository before repeating a stage. Each stage sends the selected fictional brief to OpenAI with storage disabled, caps input at 24,000 characters and output at 3,200 tokens, and retries a 429 or 503 once. Invalid output stops the command. No worker or job service runs.

Illustrations were generated with the built-in image tool using docs/IMAGE_PROMPTS.md. Keep masters and review records in private storage. The three covers and nine separate artifact derivatives in public use lossy WebP at the dimensions in the catalog. Replace assets with matching dimensions, update alt text and reset rights to pending on replacement. The curated collection requires no runtime image generation.

## Release on Vercel

1. Keep source and preview access restricted to maintainers. Import the project root with the Next.js preset, npm ci and npm run build. Enable Vercel system environment variables. Protect preview deployments. Review all pages and test physical phones, keyboard, screen reader and throttled performance. Run the five-person comprehension pilot in docs/product/MVP_SCOPE.md.
2. Obtain final story, image rights and visual approval. Record rights as cleared per asset only after review. Run npm run release, npm run verify and npm run e2e on the release revision. The prebuild also enforces rights when VERCEL_ENV is production. Do not promote an unchecked preview.
3. Deploy the reviewed revision as production, configure the domain and HTTPS, check CSP and 404s and confirm no drafts, keys or private data are in public assets. Check /, /saved and an item link per world. Test save, reload and removal.
4. Monitor HTTP errors, latency and uptime in hosting logs, especially the first 48 hours. Avoid logging prompts or credentials. Maintain private versioned backups of source, catalog and images. Rehearse restoring the previous known-good deployment before launch. On regression restore that deployment and smoke-test deep links before reopening.

See docs/DEVELOPMENT_PROGRESS.md for results and remaining human checks.

## Visitor Reality Generator

For free local setup, see the following section. This extension supersedes the initial restriction on visitor creation. Copy .env.example to .env.local and set OPENAI_API_KEY on the server. Restart Next.js. Optional OPENAI_MODEL and OPENAI_IMAGE_MODEL select models supporting Responses strict structured output and Image API WebP generation respectively. Use /create to enter a premise and choose an atmosphere. Without credentials, the archive stays readable.

In cloud mode only, POST /api/generate sends the premise for two text passes (composition and consistency review), followed by four sequential illustration requests with shared art direction. Calls incur provider charges. Keep the tab open during generation. The first save occurs after review. Under Saved → My realities, reopen an incomplete exhibition to resume missing images. Browser IndexedDB stores text and images on this origin only. Clearing site data deletes creations. Anyone using this browser profile can read them. Deletion removes the local copy only. Avoid sensitive prompts.

Use a private preview until spend limits are configured. Each server process permits 30 accepted requests per hour across all users. This resets on cold starts and cannot enforce a global budget. Before public access, add shared rate limits and spending controls at the gateway, restrict direct access to origins, set provider alerts, review moderation and privacy disclosures and verify the hosting timeout (240 seconds). HTTP origin checks are not authentication. Test both models with a dedicated key before launch.

## Free local mode on Apple Silicon

This mode takes precedence over OpenAI. No account, API key or remote inference is required. Internet is needed for the initial model and runtime downloads. Allow approximately 10–15 GB for models, runtimes, cache and temporary downloads. Use a local Mac with Metal, Python 3, npm and Node 22.18+.

    npm ci
    bash scripts/setup-local.sh
    npm run build
    npm start -- -H 127.0.0.1 -p 3210

Set LOCAL_AI=1 in .env.local before starting. The installer uses a project-private Python environment, node-llama-cpp, Qwen3 4B Instruct GGUF from the Ollama registry, and Stable Diffusion v1.5 with its safety checker from Hugging Face. Keep .local-ai and .env.local private. Review model licenses before redistribution. The diffusion weights use CreativeML Open RAIL-M terms. They are free to download but have use restrictions.

Open http://127.0.0.1:3210/create. Keep the same browser, hostname and port for future visits because IndexedDB is origin-specific. Each stage loads its own model and releases memory before the next stage. Leave the tab open, avoid simultaneous requests, and close other memory-heavy applications on an 8 GB Mac. A completed story persists even if illustration generation is interrupted. Recovery is available in Saved. Only use this mode on the local Node server, not Vercel. Do not expose the port publicly.
