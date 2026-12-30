---
name: "RovaSocial"
description: "Clean, high-clarity SaaS design system for RovaSocial by RovaWare Technologies, pairing crisp white surfaces with deep indigo accents and structured data hierarchy."
---

## Overview

RovaSocial is a social media management dashboard prototype built for RovaWare Technologies. The interface balances editorial clarity with operational precision—helping content teams plan, schedule, respond, and measure across Instagram, Facebook, X, YouTube, and WhatsApp without visual noise.

The aesthetic leans **Corporate / Modern** with **Minimalist** restraint: generous breathing room, crisp white cards over a whisper-light lavender-tinted canvas, subtle hairline borders, and deep indigo reserved strictly for primary actions and active navigation states.

## Colors

The palette anchors on a deep, authoritative indigo primary (`#2A14B4` / `#4338CA`) paired with a clean light canvas (`#FCF8FF`) and pure white elevated cards (`#FFFFFF`). Status hues are strictly semantic—green for connected or published states, amber for scheduled or demo notices, and crimson for failed or disconnected alerts.

- **Primary:** Deep indigo for primary CTAs, active sidebar items, and key interactive highlights.
- **Surfaces:** Pure white (`surface-container-lowest`) for cards and panels, resting on a soft off-white canvas (`surface`) with subtle `outline-variant` borders.
- **Semantic Status:** `success`, `warning`, and `error` tokens communicate connection status, demo-data indicators, and publishing states.

```yaml
colors:
  primary-accent: "#4338CA"
  primary-tint: "#F2EFFF"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  ig-bg: "#FDF2F8"
  ig-fg: "#BE185D"
  fb-bg: "#EFF6FF"
  fb-fg: "#1D4ED8"
  yt-bg: "#FEF2F2"
  yt-fg: "#B91C1C"
  wa-bg: "#ECFDF5"
  wa-fg: "#047857"
  light:
    primary: "#2A14B4"
    on-primary: "#FFFFFF"
    primary-container: "#4338CA"
    on-primary-container: "#FFFFFF"
    secondary: "#5A5893"
    on-secondary: "#FFFFFF"
    secondary-container: "#E3DFFF"
    on-secondary-container: "#16124C"
    tertiary: "#692400"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCD"
    on-tertiary-container: "#360F00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8F7FC"
    on-background: "#1B1B23"
    surface: "#F8F7FC"
    surface-dim: "#DCD8E4"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F1FA"
    surface-container: "#ECE9F5"
    surface-container-high: "#E4E1ED"
    surface-container-highest: "#DDD9E8"
    on-surface: "#1B1B23"
    surface-variant: "#E4E0F3"
    on-surface-variant: "#464554"
    outline: "#777586"
    outline-variant: "#DEDCE8"
    inverse-surface: "#302F39"
    inverse-on-surface: "#F3EFFB"
    inverse-primary: "#C3C0FF"
  dark:
    primary: "#C3C0FF"
    on-primary: "#1F00A4"
    primary-container: "#4338CA"
    on-primary-container: "#E3DFFF"
    secondary: "#C3C0FF"
    on-secondary: "#2C2961"
    secondary-container: "#42407A"
    on-secondary-container: "#E3DFFF"
    tertiary: "#FFB597"
    on-tertiary: "#591D00"
    tertiary-container: "#8F3400"
    on-tertiary-container: "#FFDBCD"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#13121B"
    on-background: "#E4E1ED"
    surface: "#13121B"
    surface-dim: "#13121B"
    surface-bright: "#393842"
    surface-container-lowest: "#0E0D15"
    surface-container-low: "#1B1B23"
    surface-container: "#1F1F27"
    surface-container-high: "#2A2932"
    surface-container-highest: "#35343D"
    on-surface: "#E4E1ED"
    surface-variant: "#464554"
    on-surface-variant: "#C7C4D7"
    outline: "#918FA0"
    outline-variant: "#464554"
    inverse-surface: "#E4E1ED"
    inverse-on-surface: "#302F39"
    inverse-primary: "#5148D7"
```

## Typography

**Mulish** brings geometric poise to page titles, greetings, and KPI figures, while **Radio Canada Big** delivers crisp legibility for dense schedules, inbox threads, and table rows. **Source Code Pro** handles character counters, timestamps, and API status codes with tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Mulish"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Mulish"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop shell pairs a fixed `248px` left sidebar with a sticky `64px` top bar and a fluid main workspace (`max-width: 1440px`) padded on an `8px` grid. On mobile viewports (`< 1024px`), the sidebar collapses into an accessible slide-out drawer toggled from the top bar, and multi-column grids stack cleanly into single-column cards.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Cards sit on a `surface-container-lowest` (`#FFFFFF`) background with a crisp `1px` `outline-variant` border and a subtle ambient shadow (`0 1px 3px rgba(27, 27, 35, 0.04)`). Interactive cards lift gently on hover via border darkening rather than heavy drop shadows. Modals and dropdowns use a soft diffused shadow (`0 10px 25px -5px rgba(27, 27, 35, 0.08)`).

## Shapes

Corners are approachable and structured: `12px` (`md`) for dashboard cards and panels, `8px` (`DEFAULT`) for buttons, inputs, and sidebar nav items, and `9999px` (`full`) for status pills, avatars, and platform badges.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and purposeful—`120ms` for button hovers, tab switches, and focus rings, and `220ms` for drawer slides and modal appearances. No decorative loops or bounce effects.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, grounded, and transparent. Prototype states and sample metrics are labeled honestly with `Demo data` badges and plain-spoken notes about platform API access.
- **Capitalisation:** Sentence case for headings, buttons, and labels; Title Case for navigation items and brand names.
- **Button and action labels:** Action-oriented verb phrases (`Create post`, `Save draft`, `Schedule`, `Publish now`, `Connect`, `Manage`).
- **Numbers and dates:** Use `tabular-nums` for all metrics, character counts, and timestamps; dates use concise `Dec 30, 2026` or `10:30 AM` formats.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
