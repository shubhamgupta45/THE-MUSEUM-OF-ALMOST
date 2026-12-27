# Technical plan

## Architecture

Use Next.js App Router, React, TypeScript, Tailwind CSS and Zod. Pre-render public pages at build time on Vercel. Use semantic HTML for the timeline, ordinary links for trails and CSS for transitions. Limit client logic to bookmarks and media fallbacks.

| Module | Responsibility |
|---|---|
| Catalog | Read approved JSON, resolve worlds, items and relationships. Pages access the catalog through typed read functions. |
| Validation | Enforce schemas and cross-record rules before rendering. Report errors by world, record and field. |
| Presentation | Shared gallery shell, cards, timeline, artifact and document templates. Render text as escaped content. |
| Saved | Store a versioned set of stable world IDs in localStorage. Guard reads and writes, reconcile against published IDs and handle storage failure. |
| Editorial | Prepare and review draft records and assets outside the deployed site. Publish only approved material. |

## Logical database structure

Three read-only worlds need no managed database. Use one version-controlled JSON record per world with nested entities and stable IDs. Keep presentation separate from storage so a future database can supply the same catalog reads.

| Record | Required fields and relationships |
|---|---|
| World | ID, unique slug, revision, title, premise, divergence, cover asset, three rules, opening question, ordered trail item IDs, related world ID, review status and origin |
| Event | Local ID, integer year, sequence, title, description, consequence, earlier cause IDs. First event starts at divergence. |
| Item | Local ID, slug, unique accession number, type, title, year, event ID, note, related item IDs, origin. Trail steps add a next question or final resolution. |
| Artifact | Item plus material and image asset ID |
| Document | Item plus issuer and transcript |
| Asset | ID, public path, dimensions, alt text, origin and rights-review status |

Require unique IDs within scope, increasing event order, same-world links, no orphan evidence, no empty event, no repeated trail steps and a different published related world. For this release each item dates to its linked event year. Validate three launch worlds and counts in the release check. Permit a single world and no cross-world recommendation in demo fixtures only. Derive reverse links from item event IDs. Keep slugs stable after publication.

## AI and media workflow

1. Editor writes a short world brief with locked rules, chronology and visual references. Use a structured-output text model in an approved editorial tool to draft the five events. Review causal logic before generating evidence.
2. Supply the approved event IDs, rules and dates to the model for artifact descriptions and document text. Import structured drafts into the validator. Repair only failed records. A human checks technology, institutions, dates, claims and mystery resolution against the brief. Schema checks alone cannot establish coherence.
3. Generate or source one cover and three artifact images per world using a shared reference and palette. Verify rights, object details and origin. Typeset documents as HTML. Pre-size responsive WebP images and keep approved derivatives with the site. Keep masters, prompts and rights records outside public assets.
4. Review the rendered preview and approve the complete revision. Drafting uses no runtime integration, generation worker or production API key. If generation fails, use manually authored content.

## Security and deployment

- Anonymous read-only pages. Restrict source and deployment access to maintainers. No visitor profiles, free-text submissions or private user content. Never bundle drafts, credentials or raw model output.
- Use HTTPS, restrictive content security headers tested against the build, same-origin media and safe text rendering. Label every share preview as fiction. Explain local saves and browser clearing on Saved.
- Run validation, type checks, tests and production build before preview. Test direct links and genuine 404 responses. Promote the reviewed build to the production domain. Cache versioned assets, check uptime and broken links, and retain the previous deployment for rollback.
