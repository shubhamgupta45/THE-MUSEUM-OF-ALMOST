# Functional requirements

## Screens and flows

| ID and route | Required behavior and acceptance test |
|---|---|
| F1 Home / | Show a fictional museum introduction, featured object, Explore and Saved. Explore reaches the catalog on the same page. All three cards show cover, title and premise and open the correct world. |
| F2 Exhibition /realities/{world} | Show title, cover, premise, divergence, rules, Save, opening question and Start investigation. Group three objects and two documents by type. Start opens the first clue. A related world link opens a different exhibition. |
| F3 Timeline on exhibition | List five events oldest first. Each has a stable anchor, date, consequence and links to its evidence. Explain each later event through an earlier cause. Direct links reveal the selected event without requiring a prior visit. |
| F4 Evidence /realities/{world}/items/{item} | Show world link, fiction label, origin, accession ID, date, title, curator note and event link. Artifacts include image, descriptive alt text and material. Documents include issuer and selectable full text. Related evidence opens directly. |
| F5 Investigation within F4 | Label the next clue with a question. At least three distinct items including both types form a finite trail. The final note resolves the question and links back to the exhibition and onward to the next world. No unlocks or tracking required. |
| F6 Saved /saved | Save toggles on F2 with visible and announced state. Saving twice via repeated add operations creates one entry. Reload preserves valid entries in the same browser. Open or remove any saved world. No account prompt. |
| F7 All screens | Show fiction disclosure above the fold and origin beside generated material. Use labeled links, visible focus, appropriate contrast, reduced motion and no hover-only controls. At 320 CSS pixels, content remains readable without horizontal page scrolling. |

## End-to-end cases

1. **Browse** — Home → Explore → world → event → artifact → linked document → event. Back restores the previous page or anchor.
2. **Investigate** — Open a shared item in a fresh tab → follow the remaining clues → resolution → another world. The item's own world and fictional status are clear on entry.
3. **Return** — Save a world → reload → Saved → reopen → remove → empty state. Repeat with storage blocked and verify browsing still works.

## Backend contract

The build reads approved world records, validates IDs, dates, cause links, trail order, labels and media, then renders the public routes and sharing metadata. Only approved records can appear in the catalog or direct routes. Unknown world/item pairs return HTTP 404. Cross-world item lookups must fail. No public write API, login, model endpoint or server-side bookmark storage.

## Loading, failure and empty states

| Condition | Expected response |
|---|---|
| Media pending or broken | Reserve dimensions. Show caption and alt text while loading, then a neutral fallback on failure. Never block text or navigation. |
| Saved list initializing | Display “Checking saved exhibitions…” until browser storage is read. Avoid flashing an empty list. |
| No saves or stale IDs | Ignore unavailable IDs. Show “No saved exhibitions yet” with Explore. |
| Storage denied, full or malformed | Explain that saves cannot persist, support in-memory saves for the current page session where possible and keep all routes usable. |
| Unknown link | Branded 404 with Explore. No unrelated fallback object. |
| Navigation or network failure | Preserve current page where possible and offer retry for recoverable errors. Full offline browsing is out of scope. |
| Missing launch content or invalid references | Fail release checks and retain the previous good deployment. Never publish an empty catalog. |
| AI draft fails | Editor repairs or replaces it before publication. Visitors see no generation state. |
