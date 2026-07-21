---
name: Lumina Flux
colors:
  surface: '#f9f9ff'
  surface-dim: '#d8d9e2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3fc'
  surface-container: '#ecedf6'
  surface-container-high: '#e6e8f1'
  surface-container-highest: '#e1e2eb'
  on-surface: '#191c22'
  on-surface-variant: '#424656'
  inverse-surface: '#2e3037'
  inverse-on-surface: '#eff0f9'
  outline: '#727687'
  outline-variant: '#c2c6d8'
  surface-tint: '#0054d6'
  primary: '#0050cb'
  on-primary: '#ffffff'
  primary-container: '#0066ff'
  on-primary-container: '#f8f7ff'
  inverse-primary: '#b3c5ff'
  secondary: '#545f72'
  on-secondary: '#ffffff'
  secondary-container: '#d5e0f7'
  on-secondary-container: '#586377'
  tertiary: '#a33200'
  on-tertiary: '#ffffff'
  tertiary-container: '#cc4204'
  on-tertiary-container: '#fff6f4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae1ff'
  primary-fixed-dim: '#b3c5ff'
  on-primary-fixed: '#001849'
  on-primary-fixed-variant: '#003fa4'
  secondary-fixed: '#d8e3fa'
  secondary-fixed-dim: '#bcc7dd'
  on-secondary-fixed: '#111c2c'
  on-secondary-fixed-variant: '#3c475a'
  tertiary-fixed: '#ffdbd0'
  tertiary-fixed-dim: '#ffb59d'
  on-tertiary-fixed: '#390c00'
  on-tertiary-fixed-variant: '#832600'
  background: '#f9f9ff'
  on-background: '#191c22'
  surface-variant: '#e1e2eb'
typography:
  headline-xl:
    fontFamily: Geist
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
---

## Brand & Style
The brand personality is professional, airy, and high-precision, targeting power users and technical professionals who require a high-clarity environment for deep work. The aesthetic shifts from the neon-on-dark glow of its predecessor to a "High-Definition Minimalist" style. It leverages expansive white space, crisp micro-borders, and subtle depth to evoke a sense of organized calm and intellectual rigor. The emotional response should be one of clarity, reliability, and effortless navigation.

## Colors
This design system utilizes a high-contrast light mode palette. The primary surface is a pure white to maximize readability. `Surface Dim` and `Surface Bright` are used for logical grouping and UI layering, providing subtle differentiation without heavy shadows. The `Primary Accent` is a vibrant blue used sparingly for calls to action and active states. Text remains deep and authoritative to ensure WCAG AAA compliance on white backgrounds.

## Typography
The system uses Geist exclusively to maintain a technical, developer-friendly edge. Typography relies on weight shifts and generous line heights rather than color shifts to establish hierarchy. Headlines feature tight letter-spacing for a modern, "locked-in" look. Body text prioritizes legibility with a comfortable 1.5x line height.

## Layout & Spacing
The design system follows a strict 8px grid system. The layout uses a 12-column fluid grid for desktop and a 4-column grid for mobile. Large components and sections should be separated by `xl` spacing to maintain the "airy" brand pillar. Content is housed within containers that use 1px `border_hex` outlines to define space, rather than heavy background fills.

## Elevation & Depth
Depth is conveyed through a combination of tonal layering and soft, ambient shadows. 
- **Level 0 (Floor):** `Surface Dim` background.
- **Level 1 (Card/Sheet):** `Surface` (White) with a 1px `Border` outline. No shadow.
- **Level 2 (Popovers/Dropdowns):** `Surface` with a soft 12% opacity shadow (0px 4px 20px) and a subtle border.
- **Level 3 (Modals):** `Surface` with a high-diffusion 18% opacity shadow (0px 10px 40px) and a 1px border.
Instead of glows, active states use a subtle 1px inner stroke in the `Primary Accent` color.

## Shapes
The system utilizes a 0.5rem (8px) base roundedness for all primary UI components (buttons, inputs, cards). This "Round Eight" approach softens the technical nature of Geist typography without becoming overly organic or casual. Secondary elements like tags or small badges use `rounded-lg` (16px) for distinct visual categorization.

## Components
- **Buttons:** Primary buttons are solid `Primary Accent` with white text. Secondary buttons use a white background with `Border` outlines and `Neutral` text.
- **Inputs:** Fields use a `Surface` background with a 1px `Border`. On focus, the border transitions to `Primary Accent` with a 2px soft outer ring of the same color at 10% opacity.
- **Cards:** Defined by a 1px `Border` and `Surface` background. Interactive cards lift slightly using a Level 2 shadow on hover.
- **Chips/Tags:** Small, pill-shaped elements with `Surface Bright` backgrounds and `Secondary Text`.
- **Lists:** Separated by 1px horizontal lines in `Border` color. Hover states utilize `Surface Dim` with a 4px `Primary Accent` left-edge highlight.
- **Data Tables:** Clean, no vertical borders. Headers use `label-sm` typography with a `Surface Dim` background.