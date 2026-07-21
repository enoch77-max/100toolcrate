---
name: Obsidian Flux
colors:
  surface: '#121414'
  surface-dim: '#121414'
  surface-bright: '#37393a'
  surface-container-lowest: '#0c0f0f'
  surface-container-low: '#1a1c1c'
  surface-container: '#1e2020'
  surface-container-high: '#282a2b'
  surface-container-highest: '#333535'
  on-surface: '#e2e2e2'
  on-surface-variant: '#c6c6cb'
  inverse-surface: '#e2e2e2'
  inverse-on-surface: '#2f3131'
  outline: '#909095'
  outline-variant: '#45474b'
  surface-tint: '#c4c6cf'
  primary: '#c4c6cf'
  on-primary: '#2e3037'
  primary-container: '#0b0e14'
  on-primary-container: '#797b83'
  inverse-primary: '#5c5e66'
  secondary: '#c3c6d1'
  on-secondary: '#2c3039'
  secondary-container: '#454952'
  on-secondary-container: '#b5b8c3'
  tertiary: '#c3c0ff'
  on-tertiary: '#1d00a5'
  tertiary-container: '#060042'
  on-tertiary-container: '#6c66ff'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e2eb'
  primary-fixed-dim: '#c4c6cf'
  on-primary-fixed: '#191c22'
  on-primary-fixed-variant: '#44474e'
  secondary-fixed: '#dfe2ee'
  secondary-fixed-dim: '#c3c6d1'
  on-secondary-fixed: '#181c24'
  on-secondary-fixed-variant: '#434750'
  tertiary-fixed: '#e2dfff'
  tertiary-fixed-dim: '#c3c0ff'
  on-tertiary-fixed: '#0f0069'
  on-tertiary-fixed-variant: '#3323cc'
  background: '#121414'
  on-background: '#e2e2e2'
  surface-variant: '#333535'
  electric-violet: '#8B5CF6'
  cyber-cyan: '#06B6D4'
  soft-rose: '#FB7185'
  border-low: rgba(255, 255, 255, 0.08)
  glass-bg: rgba(21, 25, 33, 0.7)
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.04em
  display-lg-mobile:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  button-text:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
---

## Brand & Style

The design system is built on a "Deep Space" aesthetic, prioritizing utility and high-end sophistication. It targets professional creators and developers who value speed, precision, and a distraction-free environment. The brand personality is technical yet premium, evoking the feeling of a well-organized, high-tech workshop.

The visual style is a hybrid of **Minimalism** and **Glassmorphism**. It utilizes a "Bento Box" layout logic—organizing tools into discrete, beautifully contained modules. The interface relies on massive amounts of negative space, razor-thin micro-borders, and subtle translucent layers to create a sense of organized depth without visual clutter.

## Colors

The palette is anchored in a dark-mode-first "Deep Space" theme. The primary background (`#0B0E14`) provides a profound sense of depth, while the secondary background (`#151921`) defines the "Bento" surfaces. 

Vibrant neon accents are reserved strictly for functional tool categorization and interaction feedback. 
- **Electric Violet:** Creative and design tools.
- **Cyber Cyan:** Developer and technical tools.
- **Soft Rose:** Utility and miscellaneous tools.

Use `border-low` for all 1px strokes to ensure they remain subtle against the dark backgrounds. Gradients should be used sparingly, primarily as "glow" effects behind active elements or as subtle linear transitions on primary action buttons.

## Typography

This design system uses a dual-sans-serif approach. **Geist** is utilized for headlines, labels, and UI controls to lean into its technical, monospaced-influenced geometry. **Inter** is used for body copy and descriptions to ensure maximum legibility at small sizes.

High contrast in weights is essential. Large displays should use "Bold" or "Black" weights with tight letter spacing, while descriptive text remains "Regular" with open leading. Labels always appear in uppercase with increased letter spacing to act as "metadata" for tool cards.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy on desktop, centered with a maximum width of 1280px. Content is organized into a 12-column grid.

The "Bento Box" structure means elements should be grouped into cards of varying column spans (e.g., 3, 4, 6, or 12). On mobile, the grid collapses into a single-column vertical stack with 16px margins. 

Spacing follows a strict 8px base unit. Use generous internal padding within Bento cards (minimum 32px) to maintain the minimalist, airy aesthetic despite the dark color palette.

## Elevation & Depth

Depth is communicated through **Tonal Layers** and **Glassmorphism** rather than traditional drop shadows.

- **Level 0 (Background):** `#0B0E14`.
- **Level 1 (Bento Surfaces):** `#151921` with a 1px stroke of `border-low`.
- **Level 2 (Modals/Popovers):** `glass-bg` with a `backdrop-filter: blur(12px)` and a slightly brighter micro-border.

Interactive elements (buttons, active tool cards) may use a "Glow" effect—a soft, low-opacity outer shadow tinted with the neon accent color of that category—to indicate focus.

## Shapes

The design system utilizes a "Rounded" (0.5rem) corner radius for most UI components. This softens the technical nature of the typography and dark colors. 

Tool cards and larger containers should use `rounded-lg` (1rem) or `rounded-xl` (1.5rem) to emphasize the "Bento" container feel. Circular shapes are reserved strictly for avatar icons or status indicators.

## Components

### Buttons
Primary buttons use a solid background of the accent color with `button-text`. Secondary buttons are "Ghost" style, featuring a 1px border and no fill, which reveals the background.

### Tool Cards (Bento Style)
The core component. Each card features a 1px micro-border, a category label at the top-right in `label-sm`, and a minimalist icon (24px) in the center-left. Descriptions are truncated to two lines using `body-md`.

### Search-First Navigation
The navigation bar is a slim, translucent glass layer fixed at the top. It features the logo on the far left and a wide, "command-bar" style search input in the center, which activates a blurred overlay when focused.

### Input Fields
Inputs are dark and recessed. The border color should shift from `border-low` to the primary accent color (Indigo) when focused. Placeholders should be a low-contrast gray.

### Chips/Tags
Used for tool categories. These are small, non-interactive elements with a very subtle background tint (10% opacity) of the category neon color and matching text color.