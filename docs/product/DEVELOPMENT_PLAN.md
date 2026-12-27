# Development plan

**Estimate** — One experienced full-stack developer working full time, with part-time design/editorial help in parallel and feedback within one working day. Estimates are developer days, including integration and testing. Allow another 5–8 editor/designer days in parallel for writing, image selection and review.

P0 is required for launch. P1 is the first optional enhancement. P2 requires a separate scope decision. Only P0 is estimated below.

| Phase | Priority | Tasks and milestone | Dependencies | Days |
|---|---|---|---|---:|
| 1. Working demo | P0 | Set up the approved stack, catalog schema and gallery styling. Build Home, one lunar world, five events, three objects and two documents. Complete the ticket investigation using draft visuals. | Scope approval, lunar brief and sample assets | 4–5 |
| 2. Complete museum | P0 | Finalize responsive templates, event anchors, cross-world navigation, Saved, storage fallback, error states and labeled share previews. | Working demo and stable IDs | 4–5 |
| 3. Publication pipeline | P0 | Finish validation and negative tests, integrate all three reviewed worlds, optimize 12 images and run editorial walkthroughs. | Schema, approved text and rights-cleared imagery | 3–4 |
| 4. Release | P0 | Run pilot, fix issues, test mobile and accessibility, verify deployment and rollback, then launch. | Complete catalog, pilot participants and hosting access | 4–6 |
| **Total** | | **Production candidate** | | **15–20** |

Plan **3–4 working weeks**, or **4–5 calendar weeks** with a review and rework buffer. If one person also creates and reviews all content, allow approximately 20–28 working days total before contingency.

## Critical path

Start editorial preparation alongside phase 1. Approve the lunar trail before repeating its structure. Lock IDs and routes before bookmarks and share links. Final imagery and content review must finish before release testing. Missing rights clearance or major story rewrites can move the launch date.

**Demo gate, day 4–5** — A visitor opens the lunar ticket, follows the order and log, understands the evacuation and returns to the timeline on phone and desktop. A preview URL and draft imagery are sufficient. The demo lacks complete launch content, persistent saves and production verification.

## Production checklist

- Unit-test data validation with duplicate IDs, future causes, missing media, broken trails, invalid years and cross-world references. Test storage denial, corruption and stale saves.
- Run Playwright journeys for F1–F7, including hard refresh on evidence links, history navigation, 404s and saved-item removal. Check Chromium, WebKit and Firefox plus real iOS and Android devices.
- Verify all 15 evidence items, three resolutions, origin disclosures, share previews and rights approvals. Run the five-person pilot defined in MVP scope and fix comprehension blockers.
- Check keyboard, screen-reader reading order, contrast, zoom, reduced motion and narrow layouts. Test mobile loading on a throttled connection. Target LCP ≤2.5 s and CLS ≤0.1 in representative lab runs. Recheck real-user performance when sufficient data exists.
- Verify HTTPS, headers, domain, preview isolation and absence of secrets or drafts. Rehearse rollback. Release only with passing checks and no unresolved blockers for reading, navigation, disclosure or privacy.
- Smoke-test Home, a deep link per world, Saved and 404 after release. Roll back if a critical path fails. Monitor availability and broken assets during the first 48 hours.

## Outside estimate

P1 — Add a rotating featured object if the pilot supports repeat discovery.

P2 — Scope private visitor generation only after approving cost limits, safety requirements and persistence. No implementation is scheduled.
