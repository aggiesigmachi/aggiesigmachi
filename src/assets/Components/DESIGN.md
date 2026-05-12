---
name: Sigma Chi Institutional System
colors:
  surface: '#fff8f7'
  surface-dim: '#e4d7d7'
  surface-bright: '#fff8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fef1f0'
  surface-container: '#f8ebea'
  surface-container-high: '#f2e5e5'
  surface-container-highest: '#ede0df'
  on-surface: '#201a1a'
  on-surface-variant: '#5a413d'
  inverse-surface: '#362f2f'
  inverse-on-surface: '#fbeeed'
  outline: '#8e706c'
  outline-variant: '#e2bfb9'
  surface-tint: '#b22b1d'
  primary: '#570000'
  on-primary: '#ffffff'
  primary-container: '#800000'
  on-primary-container: '#ff8371'
  inverse-primary: '#ffb4a8'
  secondary: '#775a19'
  on-secondary: '#ffffff'
  secondary-container: '#fed488'
  on-secondary-container: '#785a1a'
  tertiary: '#262726'
  on-tertiary: '#ffffff'
  tertiary-container: '#3c3d3b'
  on-tertiary-container: '#a8a8a5'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad4'
  primary-fixed-dim: '#ffb4a8'
  on-primary-fixed: '#410000'
  on-primary-fixed-variant: '#8f0f07'
  secondary-fixed: '#ffdea5'
  secondary-fixed-dim: '#e9c176'
  on-secondary-fixed: '#261900'
  on-secondary-fixed-variant: '#5d4201'
  tertiary-fixed: '#e3e2e0'
  tertiary-fixed-dim: '#c7c6c4'
  on-tertiary-fixed: '#1a1c1a'
  on-tertiary-fixed-variant: '#464745'
  background: '#fff8f7'
  on-background: '#201a1a'
  surface-variant: '#ede0df'
typography:
  headline-xl:
    fontFamily: Noto Serif
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Noto Serif
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.0'
    letterSpacing: 0.15em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  container-padding: 24px
  gutter: 16px
  section-gap: 64px
  element-gap: 12px
---

## Brand & Style

The design system is rooted in the concepts of **Heritage, Excellence, and Brotherhood**. It utilizes an **Institutional Minimalism** style—fusing the gravitas of a traditional university press with the clarity of modern luxury digital interfaces. The aesthetic goal is to evoke the feeling of a high-end physical alumni magazine or a prestigious invitation.

The interface prioritizes a strong sense of hierarchy, using expansive whitespace to suggest exclusivity. Visual interest is driven by high-quality typography and subtle tactile elements, such as paper-grain textures or gold-leaf accents, rather than flashy animations. The experience is designed to feel permanent and authoritative, honoring the chapter's history while providing a seamless, mobile-first utility for modern active brothers.

## Colors

The palette is anchored by **Deep Crimson**, representing the heart of the fraternity, and **Rich Gold**, used sparingly for accents, icons, and interactive highlights to denote value and prestige. 

The primary background color is a **Creamy Off-White**, which provides a warmer, more sophisticated contrast than pure white, mimicking high-grade stationery. Dark neutrals are reserved for high-readability text. This design system uses a "light" default mode to maintain an institutional feel, but utilizes "Full-Bleed Crimson" sections for hero areas and high-impact calls to action to create a sense of immersion.

## Typography

This design system relies on a high-contrast typographic pairing. **Noto Serif** provides the editorial authority required for headlines, using tight tracking and bold weights to command attention. 

**Inter** serves as the functional workhorse for body copy and UI elements. For labels and secondary metadata, Inter is set in uppercase with wide letter spacing (0.15em) to create an "archival" aesthetic that feels intentional and curated. Line heights are generous throughout to ensure a comfortable reading experience for alumni and a spacious, premium feel on mobile devices.

## Layout & Spacing

The layout philosophy follows a **Fixed-Grid** approach for desktop and a **Fluid-Grid** approach for mobile. It uses an 8px base unit to ensure consistent vertical rhythm. 

On mobile, the layout employs 24px side margins to create a "framed" effect, reinforcing the high-end editorial feel. Sections are separated by significant vertical gaps to allow content to breathe, ensuring the user is never overwhelmed by information. Component spacing relies on "logical grouping," where related elements are kept tight (12px), and distinct content blocks are spaced widely (32px+) to signify a change in topic.

## Elevation & Depth

Visual hierarchy is established through **Tonal Layers** and **Low-Contrast Outlines** rather than aggressive shadows. 

1.  **Level 0 (Base):** Creamy Off-White background.
2.  **Level 1 (Cards/Surfaces):** Pure white surfaces with a subtle 1px border in a muted gold or light grey (#E5E5E5).
3.  **Level 2 (Interactive):** Elements that require focus use an "Ambient Shadow"—a very soft, diffused shadow with a hint of Crimson tint (e.g., 0px 4px 20px rgba(128, 0, 0, 0.05)).

Gold hair-lines (0.5pt to 1pt) are used as separators to denote premium sections, mimicking the gilded edges of a leather-bound book.

## Shapes

The shape language is **Conservative and Architectural**. By utilizing a "Soft" (0.25rem) corner radius, the UI maintains a friendly modern feel without losing the structural integrity of a traditional institution. 

Buttons and input fields should never be fully rounded; they remain rectangular with the slight softening of the 4px radius to feel premium and intentional. Decorative elements, like gold accents or profile image containers, may occasionally use circular masks to provide visual relief from the predominantly rectangular grid.

## Components

### Buttons
*   **Primary:** Solid Crimson background with Cream text. Sharp 4px corners. No gradients.
*   **Secondary:** Ghost style with a 1px Gold border and Gold text.
*   **Tertiary:** Text-only, using the `label-caps` typography style with a small gold arrow icon.

### Cards
Cards are used to house brotherhood news or alumni spotlights. They feature a white background, no shadow by default, and a subtle gold top-border. Images within cards should have a slight darkening overlay to allow white serif text to sit over them if necessary.

### Input Fields
Inputs follow a "Minimalist Form" style: a single bottom border (1px) in a neutral grey, which turns Gold on focus. Labels use the `label-caps` style positioned above the field.

### Lists & Navigation
Lists use generous vertical padding (16px) and are separated by light grey hair-lines. The mobile navigation menu should be a full-screen Crimson overlay with large Noto Serif links in Gold, creating a high-impact transition.

### Special Components
*   **The Crest Seal:** A decorative SVG element used as a watermark or footer anchor.
*   **Heritage Divider:** A horizontal line with a small gold Sigma Chi cross or diamond in the center to separate major page sections.