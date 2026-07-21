---
name: Elevated Minimalist
colors:
  surface: '#101415'
  surface-dim: '#101415'
  surface-bright: '#363a3b'
  surface-container-lowest: '#0b0f10'
  surface-container-low: '#191c1e'
  surface-container: '#1d2022'
  surface-container-high: '#272a2c'
  surface-container-highest: '#323537'
  on-surface: '#e0e3e5'
  on-surface-variant: '#c7c4d7'
  inverse-surface: '#e0e3e5'
  inverse-on-surface: '#2d3133'
  outline: '#908fa0'
  outline-variant: '#464554'
  surface-tint: '#c0c1ff'
  primary: '#c0c1ff'
  on-primary: '#1000a9'
  primary-container: '#8083ff'
  on-primary-container: '#0d0096'
  inverse-primary: '#494bd6'
  secondary: '#b9c8de'
  on-secondary: '#233143'
  secondary-container: '#39485a'
  on-secondary-container: '#a7b6cc'
  tertiary: '#c4c6cf'
  on-tertiary: '#2e3037'
  tertiary-container: '#8e9099'
  on-tertiary-container: '#272a30'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#d4e4fa'
  secondary-fixed-dim: '#b9c8de'
  on-secondary-fixed: '#0d1c2d'
  on-secondary-fixed-variant: '#39485a'
  tertiary-fixed: '#e1e2eb'
  tertiary-fixed-dim: '#c4c6cf'
  on-tertiary-fixed: '#191c22'
  on-tertiary-fixed-variant: '#44474e'
  background: '#101415'
  on-background: '#e0e3e5'
  surface-variant: '#323537'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Geist
    fontSize: 36px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: '0'
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: '0'
  label-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.05em
  caption:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.4'
    letterSpacing: '0'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 80px
  container-max: 1440px
  gutter: 24px
---

## Brand & Style

The brand personality is high-performance, intellectual, and serene. It is designed for professionals who value precision and a distraction-free environment. The aesthetic moves away from generic utility toward a "pro-grade creative tool" vibe—evoking the feeling of a premium physical workstation.

The design style is **Elevated Minimalism** combined with **Glassmorphism**. It prioritizes extreme clarity, generous whitespace, and a sophisticated layering system. High-quality motion and subtle tactile feedback reinforce the sense of luxury and speed. The interface should feel "expensive" through restraint rather than decoration.

## Colors

The palette is anchored in a deep, nocturnal base to reduce eye strain and establish a premium atmosphere.

- **Primary (Electric Indigo):** Used sparingly for key actions, focus states, and high-priority indicators. It provides a vibrant "pulse" against the dark backdrop.
- **Secondary (Slate):** Utilized for secondary text, icons, and subtle structural elements. It bridges the gap between the dark base and the high-contrast white text.
- **Base (Nocturnal Black):** #0B0E14 serves as the canvas for the entire experience.
- **Surface Tints:** Use low-opacity variants of the primary color (e.g., Indigo at 5-10% opacity) for hover states and subtle container highlights.

## Typography

The typography system utilizes **Geist** to maintain a technical yet approachable feel. The hierarchy is defined by extreme contrast in weight and color rather than just size.

- **Headlines:** Feature tighter tracking and medium-to-semibold weights. Use pure white (#FFFFFF) for maximum legibility.
- **Body Text:** Set in Slate-100 or 200 for a softer reading experience that doesn't "vibrate" against the dark background.
- **Labels:** Use the Slate secondary color with increased letter spacing and uppercase styling to create a distinct visual "tag" feel for metadata.
- **Monospaced Accents:** Where technical data is displayed, Geist's inherent monospaced qualities should be emphasized to reinforce the "tool" aspect of the system.

## Layout & Spacing

The layout philosophy follows a **Fluid Grid** model with generous internal padding to emphasize the "calm" brand pillar.

- **Grid:** Use a 12-column grid for desktop with 24px gutters. Margins should scale from 16px on mobile to 80px+ on wide desktops.
- **Rhythm:** All spacing is based on a 4px baseline. Use larger increments (xl, xxl) to separate major sections, creating distinct "islands" of content.
- **Responsive Behavior:** On mobile, containers should utilize full-width glass surfaces with 16px horizontal safe areas. On tablet and desktop, use centered max-width containers to maintain focus.

## Elevation & Depth

Depth is achieved through a "Physical Glass" stack rather than traditional drop shadows.

- **The Stack:**
  - **Level 0 (Base):** Pure #0B0E14.
  - **Level 1 (Cards/Containers):** Background blur (20px) with a semi-transparent fill (White at 3% opacity) and a 1px solid border (White at 10% opacity).
  - **Level 2 (Modals/Popovers):** Higher background blur (40px), slightly brighter fill (White at 6% opacity), and a very soft, large-radius ambient shadow (Indigo-tinted, 40px blur, 10% opacity).
- **Interactions:** When an element is hovered, the border opacity should increase to 20%, and the background fill should subtly brighten, simulating light hitting a glass surface.

## Shapes

The design system uses a consistent **12px (0.75rem)** radius for standard components, creating a soft but precise geometric language.

- **Standard Components:** Buttons, Input fields, and small cards use 12px (rounded-lg).
- **Large Containers:** Section blocks and main content areas use 24px (rounded-xl) to feel more architectural.
- **Interactive Elements:** Use the 12px base to ensure a comfortable "tap/click" target appearance that feels contemporary.

## Components

### Buttons
- **Primary:** Solid Indigo background, white text. No shadow, but a subtle inner glow (1px top border at 20% white).
- **Secondary:** Glass-style (blur + thin border). Hover state fills the background slightly more.
- **Tertiary:** Ghost style, text only, shifting to a Slate-800 background on hover.

### Input Fields
- Background: Black at 20% opacity.
- Border: 1px Slate at 10% opacity.
- Focus: Border color changes to Primary Indigo; add a 2px outer glow of Indigo at 15% opacity.

### Chips/Tags
- Small, 12px roundedness.
- Use a "darker than base" fill or a semi-transparent Slate stroke.
- Labels inside chips use the high-letter-spacing style defined in typography.

### Cards
- Always use the Level 1 Glassmorphism stack.
- Internal padding should be generous (24px to 32px).
- Headers within cards should be separated by a subtle 1px divider (White at 5% opacity).

### Lists
- Remove standard dividers; use vertical spacing and "hover highlights" (subtle glass tint) to define rows.
- Icons in lists should be Slate-400 to maintain low visual noise.

### Checkboxes & Radios
- Custom Indigo-filled states.
- Outer ring should be a 1px Slate border when unchecked.
- Smooth transition (200ms) between states.