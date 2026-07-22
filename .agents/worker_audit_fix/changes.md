# Exact Changes Document

## 1. Global Search Crash & Improvements (`assets/js/search.js`)
- Changed card title selector from `card.querySelector('h3')` to `card.querySelector('h4, h3')` across all occurrences (lines 68, 110, 132 in `getMatches`, `renderPreview`, and `updateGrid`). Added defensive null-safe checks for `titleEl` and `descEl`.
- Added global `Cmd+K` / `Ctrl+K` keydown event listener that focuses `#global-search-input` / `#global-search` and selects existing text if available.
- Updated `toolsGrid` initialization to target `#featured-tools` or `#all-tools-grid` for unified search and category filtering support across `index.html` and `tools.html`.
- Added URL search parameter parsing (`?cat=...`) on page load to automatically highlight and apply the requested category filter.
- Cleaned up dead code around `.explore-btn` with safe null checks.

## 2. Mobile Categories Dropdown Fix (`assets/js/main.js` & `assets/css/style.css`)
- Updated mobile dropdown selectors from `.dropdown` / `.dropbtn` to `.nav-dropdown` / `.nav-dropdown-trigger` in `assets/js/main.js`.
- Added `.nav-dropdown.open .nav-dropdown-content { display: block; }` rule to `assets/css/style.css` so mobile dropdown expands cleanly upon click.

## 3. Navigation Stack & Hub Hiding (`assets/js/main.js`)
- Fixed `isTopHub` check so top-level hub pages (`/`, `/index.html`, `/tools.html`, `/tools`, `/blog`, `/blog/index.html`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`) ALWAYS hide `#nav-back-btn`, regardless of query parameters (such as `?cat=...`).
- Fixed `site_nav_stack` history loop trap: when navigating between tools or pages, the script checks if `currentFullUrl` exists anywhere in `stack`. If found, `stack` is truncated to `existingIndex` instead of pushing duplicate URLs, preventing circular back button loops.
- Fixed SVG Tailwind class leak (`w-5 h-5`) in `themeToggle` icon strings by setting explicit `width="20" height="20" style="width: 20px; height: 20px;"`.

## 4. Category Filter Pills & Query Parameter Handling (`generator.js`)
- Updated `toolsHtml` template in `generator.js` to render the `.filter-pills` HTML container (`#tools-categories`), `#search-no-results` container, and load `/assets/js/search.js`.
- Added `<link rel="api-catalog" href="/.well-known/api-catalog">` and `<link rel="service-doc" href="/docs/api.md">` to `head` template in `generator.js`.

## 5. Theme & CSS Discrepancy Fixes (`assets/css/style.css` & `scripts/create-competitors.js`)
- Added `[data-theme="light"]` (and `html:not(.dark)`) CSS overrides for `.filter-btn[data-filter="..."]` unselected states in `assets/css/style.css` using high-contrast text colors (`#6D28D9`, `#0891B2`, `#E11D48`, `#A16207`, `#047857`, `#4338CA`, `#B45309`).
- Updated `[data-theme="light"] .nav-back-btn` styling to use clear background (`var(--bg-subtle)`), explicit border (`var(--border-light)`), and high contrast text.
- Fixed non-existent CSS variables in `scripts/create-competitors.js` (`var(--bg-card)` -> `var(--card-bg)`, `var(--border-color)` -> `var(--card-border)`, `var(--bg-header)` -> `var(--header-bg)`).
- Fixed header and footer extraction in `scripts/create-competitors.js` to match `<nav class="site-nav">` and `<footer class="site-footer">`.

## 6. Build & Verification Execution
- Executed build pipeline: `cmd /c "node scripts/fix-escapes.js && node generator.js && node scripts/create-competitors.js && node scripts/blog_generator.js"` (completed with 0 errors).
- Executed readiness verification: `node scripts/verify_agent_readiness.js` (16 passed, 0 failed).
- Verified generated HTML files (`index.html`, `tools.html`, `tools/*.html`, `blog/*.html`, `alternatives/*.html`) are cleanly generated.
