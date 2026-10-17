# 100ToolCrate — Living Design & Engineering Specification (`DESIGN.md`)

## 1. Design System Archetype: Obsidian Flux
* **Archetype:** Obsidian Flux (Dark-Mode First with Dynamic Light Contrast).
* **Core Palette:**
  * **Primary (Cyber-Cyan):** `#06B6D4` (Dark mode) / `#4F46E5` (Light mode)
  * **Secondary (Electric-Violet):** `#8B5CF6`
  * **Accent / Warning / Rose:** `#FB7185` (Tertiary) / `#EF4444` (Error) / `#10B981` (Success) / `#F59E0B` (Warning)
  * **Background Deep:** `#0B0E14` (Dark mode) / `#F8FAFC` (Light mode)
  * **Surface / Subtle Container:** `#161B26` (Dark) / `#F1F5F9` (Light)
  * **Card Container:** `rgba(30, 41, 59, 0.45)` with `backdrop-filter: blur(16px)`
  * **Card Border:** `rgba(255, 255, 255, 0.08)` (Dark) / `#E2E8F0` (Light)
  * **Text Primary:** `#F8FAFC` (Dark) / `#0F172A` (Light)
  * **Text Muted:** `#94A3B8` (Dark) / `#64748B` (Light)

## 2. Typography & Spatial Tokens
* **Heading Typography:** `'Geist', -apple-system, BlinkMacSystemFont, sans-serif`
* **Body Typography:** `'Inter', -apple-system, BlinkMacSystemFont, sans-serif`
* **Code / Monospace:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
* **Corner Radii:**
  * Small: `4px`
  * Default: `8px`
  * Card / Container: `12px`
  * Full / Pill: `9999px`

---

## 3. Two-Tier 5-State Component Engine

### Tier 1: Data-Bound Surfaces & Tool Workspaces
1. **Default State:** Clean layout with clear input fields, drop zones, and active actions.
2. **Skeleton / Spinner Loading State:** Geometry-matched spinner (`toolSpin` 0.8s) displayed during client-side library auto-loading (PDFLib, PDF.js, QRCode, JSZip, PDFEncrypt).
3. **Value-Driven Empty State:** Helpful placeholder text with format hints and sample data options (e.g. Load Sample SQL, Load Sample Article, Load Sample Invoice).
4. **Humanized Error State:** Inline error banners or toast notifications with actionable explanations (e.g. JSON syntax error with precise line and column coordinates) and zero raw stack dumps.
5. **Success / Revalidated State:** Live download actions with format-matched extensions (`.pdf`, `.png`, `.webp`, `.jpg`, `.zip`, `.txt`) and 1-click copy checkmark feedback with auto-reset.

### Tier 2: Atomic Interactive Controls & Ergonomics
1. **Tactile Depress with Touch-Slop:**
   * Active state scale: `transform: scale(0.97)` on `:active` with <100ms response.
   * Scoped to pointer devices (`@media (hover: hover)`).
2. **Fitts's Law 44px Touch Targets:**
   * Interactive crop handles have 24px visible indicators with `::after` 44x44px touch-hit areas.
   * `touch-action: none` applied to `.live-crop-wrap`, `.crop-box`, and `.crop-handle` to eliminate accidental browser viewport scrolling during manipulation.
3. **Hardware Acceleration:**
   * Animations operate strictly on GPU-composited `transform` and `opacity`.

---

## 4. Unified Inline Toast Notification System
* **Modal Alert Ban:** Native browser blocking `alert()` is strictly prohibited across all 107 tools.
* **Notification Types:**
  * `toast-error`: Red accent (`rgba(239, 68, 68, 0.12)`), SVG exclamation circle.
  * `toast-warning`: Amber accent (`rgba(245, 158, 11, 0.12)`), SVG alert triangle.
  * `toast-success`: Emerald accent (`rgba(16, 185, 129, 0.12)`), SVG checkmark circle.
  * `toast-info`: Cyan accent (`rgba(6, 182, 212, 0.12)`), SVG information circle.
* **Ergonomic Animation:**
  * Enters from `translateY(-12px) scale(0.96)` with `opacity: 0` to `translateY(0) scale(1)` with `opacity: 1` in 250ms cubic-bezier curve.
  * Auto-dismisses after 4000ms with manual dismiss close button.
  * Accessible via `role="alert"` and `aria-live="assertive"`.

---

## 5. Developer & Code Tool Specifications (Phase 3)
* **SQL Formatter:** Clause-level alignment (SELECT, FROM, WHERE, JOIN, GROUP BY, ORDER BY), uppercase keyword toggle, indentation controls (2 vs 4 spaces), and 1-click clipboard copy.
* **JSON Validator:** Real-time error locator extracting exact line and column numbers with an inline visual error callout indicator.
* **Color Converter:** Bidirectional color synchronization supporting HEX, RGB, HSL, HSV, CMYK, and modern perceptual OKLCH color space.
* **CSS Box Shadow & Gradient Generators:** Dual-light soft shadow presets, sharp elevation levels, multi-stop gradient generators with angle slider and instant CSS copy.
* **Code Beautifiers (HTML, CSS, JS):** Client-side indentation formatting and syntax cleaning with indent size selection.

---

## 6. Text, SEO & Content Analytics Specifications (Phase 3)
* **Case Converter:** 10+ casing transformations (UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Dot Case) with individual 1-click copy cards.
* **Google SERP Snippet Previews:**
  * Desktop and Mobile Google search preview simulation cards.
  * Canvas-based text pixel width calculation evaluating against the 600px desktop title threshold.
  * Description length limit meters with truncation warnings.
* **Word & Readability Counter:** Real-time character count (with and without whitespace), word count, sentence count, paragraph count, estimated reading time, and speaking time.

---

## 7. Reactive Calculators & Financial Tools (Phase 4)
* **Instant Reactive Computation:** Zero-click evaluation on input and keystroke across all calculators.
* **Percentage & Profit Calculators:** Multi-mode percentage calculations, cost of goods sold (COGS), gross margin %, and markup % breakdown.
* **VAT & Sales Tax:** Interactive mode toggles (Add Tax vs Extract Tax) with quick-selection rate pills (5%, 10%, 20%).
* **Age & Time Duration:** Exact date breakdown (years, months, days, total days lived) with next birthday countdown, and time interval calculator with overnight wrap handling.
* **Unit Converter:** 7 category tabs (Length, Weight, Temperature, Area, Volume, Speed, Digital Storage) with bidirectional conversions.
* **Invoice Generator:** Interactive line-item table editor (dynamic row addition and deletion), real-time tax/discount/subtotal calculation, and print-ready stylesheet optimization.

---

## 8. Resilient External Library Architecture
* **Central Auto-Loader:** Central registry `LIB_REGISTRY` with primary and fallback CDN mirrors (`jsdelivr`, `unpkg`, `cdnjs`).
* **Tool-to-Library Mapping:** Automatic pre-loading on tool mount for all 26 PDF and QR tools.
* **Safe Initialization:** Global worker configuration for `pdf.js` (`pdfjsLib.GlobalWorkerOptions.workerSrc`).
* **Client-Side Encryption:** Native browser Web Crypto AES-256 for PDF encryption (`PDFEncrypt`).

---

---

## 9. Deep Audit Refinement Specifications (Phase 5)
* **Hash Generator:** Pure client-side MD5 (RFC 1321 compliant 128-bit) and SHA-512 cryptographic digests running simultaneously alongside SHA-1 and SHA-256 via parallel `Promise.all` evaluation, complete with dedicated 1-click clipboard copy triggers and sample payloads.
* **Password Generator:** Granular character set toggles (uppercase, lowercase, numeric, symbol character classes), real-time length slider (6–64 chars), Shannon-entropy-based password strength meter with dynamic colored progress indicator, and 1-click copy.
* **UUID Generator:** Bulk count selector (1, 5, 10, 25, 50 UUIDs), uppercase hex formatting toggle, and instantaneous clipboard copy for single and batch tokens.
* **CSS Grid & Flexbox Playground:** Interactive parameter controls paired with live preview containers, real-time generated CSS output containers, and 1-click "Copy CSS" buttons.
* **Border Radius & CSS Clamp:** High-precision reactive sliders with live morphing container previews, fluid typography previewers, synchronized numeric feedback, and 1-click "Copy CSS" actions.
* **WhatsApp Link Generator:** Automated international telephone number sanitization (stripping dialing prefixes, dashes, parens, and leading zeros), live reactive QR code preview via client-side QR renderer, pre-filled message encoding, and 1-click link copying.

---

## 10. Extreme Edge Case Hardening Specifications (Phase 6)
* **URL Encoder / Decoder:** Wrapped `decodeURIComponent` in `try / catch` blocks to gracefully catch `URIError: URI malformed` on standalone `%` or invalid escape sequences, surfacing inline warning notifications via `showToast` without unhandled runtime exceptions. Includes 1-click clipboard copy.
* **Reverse Text:** Unicode-safe grapheme cluster traversal using `Intl.Segmenter` (`granularity: 'grapheme'`) ensuring composite multi-byte emojis (e.g. `👨‍👩‍👧‍👦`, `🚀`) and ZWJ sequences reverse without character corruption or split code units. Added "Reverse Words" and "Reverse Lines" modes with 1-click clipboard copy.
* **JSON to CSV:** RFC 4180 CSV compliance with automated field escaping (cells containing commas, newlines `\r`/`\n`, or double quotes are wrapped in double quotes and internal quotes escaped as `""`). Handles empty arrays `[]` gracefully with informative inline feedback without crashing.
* **Age Calculator:** Future birthdate prevention enforcing native date picker HTML `max="${todayStr}"` attribute (graying out and disabling all future dates) combined with reactive input/change event clamping (`dob.value > todayStr` automatically clamped to `todayStr` with an inline warning toast), plus fallback `birthDate > today` guard to ensure negative or impossible age calculations are physically impossible.
* **Profit Margin:** Cost division-by-zero guard (`cost <= 0`) guaranteeing that markup displays safe values (`0.00%`) instead of evaluating to `Infinity%` or `NaN%`.
* **Discount Calculator:** Non-negative final price enforcement via `Math.max(0, finalPrice)`, protecting against negative original prices or excessive tax/discount configurations.
* **PDF & File Tools:** Pre-parsing zero-byte rejection guard in `validateFiles` and file handlers, intercepting empty files at the capture stage with an inline warning toast and visual error banner before any downstream library buffers execute.

---

## 11. Living Synchronization Invariant
* Whenever new tools, interactions, or styling are added or modified, this document is updated concurrently to prevent design stagnation and drift.

