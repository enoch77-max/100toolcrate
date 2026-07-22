# Project Plan: 100ToolCrate Redesign

## Architecture & Scope
Redesign 100ToolCrate UI components using Stitch project `17703655121898822939` while maintaining full functionality, tools, scripts (`generator.js`, `scripts/blog_generator.js`, `server.js`), `tools.json`, and passing test scripts (`verify_agent_readiness.js`, `npm run build`, `npm run start`).

## Navigation Header Specification (R2)
- Far Left: Hamburger menu toggle
- Next to Hamburger (Right): Logo
- Action items: Theme toggle icon
- Excluded items: NO account links, NO pro badge/link, NO API links.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | M1: Stitch Extraction & Codebase Analysis | Inspect Stitch project screens & examine existing templates/scripts | None | DONE |
| 2 | M2: Top Navigation & Core Layout Redesign | Refactor navbar template/CSS/HTML across all pages/generators | M1 | DONE |
| 3 | M3: UI Redesign & Feature Preservation | Integrate Stitch components into index, tools, blog, generator.js | M2 | DONE |
| 4 | M4: Testing & Integrity Verification | Run build, server checks, verify_agent_readiness, auditor review | M3 | DONE |
| 5 | M5: Manual Semantic Logic Verification | Review `assets/js/main.js`, `generator.js`, `assets/js/search.js` for Back button stack (`sessionStorage`) & hub pages button hiding | M4 | DONE |
| 6 | M6: Theme System & Styling Audit | Audit dark/light modes (`[data-theme="light"]`) for zero hardcoded dark bg/white text class overrides across blog & tools | M5 | DONE |
| 7 | M7: Responsive Layout & Icon Alignment | Audit category filter pills (Desktop fluid vs Mobile 2-col) & 107 tool cards Material Symbols icons/ligatures | M6 | DONE |

| 8 | M8: Build, Service Worker & Forensic Audit | Run `npm run build`, verify HTML regen, asset hashes, SW cache, 2 Reviewers, 2 Challengers, 1 Forensic Auditor | M7 | DONE |


