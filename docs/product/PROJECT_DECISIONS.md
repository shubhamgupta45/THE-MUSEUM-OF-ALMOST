# Project decisions

**Status — Awaiting scope approval.** No development, provider purchases or deployment authorized by this plan.

## Approval requested

| Decision | Recommended answer | Consequence |
|---|---|---|
| Launch breadth | Approve three curated exhibitions with one complete investigation each | Reduces the research proposal from six worlds to three. The first demo covers the lunar world. |
| AI boundary | Approve editorial AI only for launch | Visitors explore published work. If visitor creation is mandatory, re-estimate before starting. It adds server-side validation, cost limits, moderation, failure recovery and a persistence decision. |
| Delivery and saves | Approve a static catalog, browser-only bookmarks and no accounts | Enables a 15–20 developer-day build. Saves do not sync across devices and can disappear when site data is cleared. |

## Assumptions and decisions

- One developer has part-time editorial and design support. The product owner supplies or approves the launch stories, art rights and final preview. Review turnaround is one working day.
- All three settings are speculative fiction. Any real historical background needs separate verification before inclusion. Avoid real-person impersonation and sensitive contemporary scenarios.
- Use Next.js with build-time validation and Vercel deployment. A hosting account, domain access and any paid editorial tools are needed only when used. No spending is assumed approved.
- Content changes require review and redeployment. This is acceptable for three worlds. Revisit storage when independent publishing or private content becomes necessary.
- The pilot is a usability check. It cannot validate long-term retention or commercial demand.

## Main risks and responses

| Risk | Owner and mitigation |
|---|---|
| Beautiful pages with weak stories | Editor tests one complete mystery before producing the other two. |
| Generated details contradict history | Editor locks the premise and events. Developer blocks invalid references. Editor checks narrative consistency. |
| Imagery delays release or misleads | Editor uses a shared style brief, checks rights and labels fiction on deep links and previews. |
| Heavy media hurts mobile reading | Developer pre-sizes images, reserves space and checks constrained connections. |
| Saves appear lost | Developer explains local storage, handles blocked access and removes stale references gracefully. |
| Scope grows during development | Product owner trades out existing work or approves a revised estimate before additions. |

## Postponed

Visitor generation and synced accounts, public contributions, branching, spatial rooms, advanced discovery and payments stay outside the launch commitment. Revisit only after observing how visitors use the museum.
