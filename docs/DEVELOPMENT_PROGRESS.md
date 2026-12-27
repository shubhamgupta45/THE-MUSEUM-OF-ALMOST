# Development progress

1. Lunar demo complete. Catalog, timeline, object and transcript templates, playable mystery. Lint, types, unit tests and production build passed. Playwright passed in three engines after synchronizing reload with navigation. Next up is full catalog navigation and saves.

2. Full museum complete. Three trails, keyboard links, gallery controls, disclosure, local saves and fallback states. Verification passed including 24 browser cases after fixing early image failures and ambiguous test selectors. Next up is publication and editorial tooling.

3. Publication and editorial tooling implemented. The build validates all twelve WebPs and the linked catalog. Draft CLI tests cover malformed, missing and incomplete input, retries, changed dates, duplicate requests and disk persistence. No live text API key available. Production rights review remains pending. Next is final release verification.

4. Local release verification complete. Lint and TypeScript clean, 4 Node tests passed, production build passed, 30 Playwright tests passed across Chromium, WebKit and Firefox. Includes all 15 evidence URLs, security headers, direct 404s, three trails, browser save/reload/removal, blocked and stale storage, image failures and widths from 320 to 1440. Inspected desktop and mobile captures. Confirmed missing-key handling and that npm run release rejects pending rights as intended. Local preview started on port 3210.

No known blocking software defects from these checks. No external deployment or live OpenAI text generation performed. The approved static catalog is the only data store, with no database migration or auth service. The image workflow used built-in generation, not a hosted generation endpoint.

Next milestone is owner review and production clearance. Pending tasks include final story and rights approval, the five-person pilot, physical device and assistive technology checks, throttled performance measurements, protected hosting setup, rollback rehearsal and post-deployment checks. See README.md for procedures.

5. Visitor creation extension implemented after explicit scope change. Added /create, server-only AI route with structural checks and second-pass semantic review, four staged images and browser-local IndexedDB with resume and deletion. Production build, lint, TypeScript, 5 Node tests and 36 Chromium/WebKit/Firefox cases passed. AI paths used controlled provider responses, including an interrupted image request. No real provider key was present. Local server restarted on 3210. Live model compatibility, output quality, global rate and spending enforcement and prior public launch gates remain unverified.

6. Free local backend on Apple Silicon. LOCAL_AI=1 selects Qwen3 4B Instruct with JSON grammar and a second consistency pass, then Stable Diffusion 1.5 with a safety checker. No paid API fallback when local mode is active. The model files are ignored by source control. The server listens on loopback only. Production build, ESLint, type checking, five Node tests and 36 browser checks passed. Browser regression tests use provider fixtures.

Live local verification passed on an 8 GB M1 with torch 2.10.0. Generated The Verdant Archive using a tree-memory premise in the actual in-app browser. Opened Saved, followed the local link, refreshed, and opened all five evidence records. Confirmed five articles, two transcripts, a decoded 512×320 cover and three decoded 384×384 artifact images. No cloud provider key. Allow several minutes per world. Local storage is origin- and profile-specific. Earlier half-precision trials failed on torch 2.6.0. The working configuration splits encoding, diffusion, decoding and safety review across CPU and Metal.
