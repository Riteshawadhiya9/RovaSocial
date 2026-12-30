---
name: "RovaSocial Dark Tech"
description: "Bold, developer-portfolio-inspired dark charcoal SaaS design system for RovaSocial, anchored by Emerald (#0F5C45) and Tangerine (#F28C28)."
---

## Overview

RovaSocial Dark Tech is built for **RovaWare Technologies** as a high-contrast, precision social media operations workspace. Inspired by modern developer portfolios and engineering consoles, it pairs deep charcoal surfaces with crisp `#FFFFFF` typography, `#0F5C45` Emerald brand anchors, and `#F28C28` Tangerine action highlights.

- **Brand Personality:** Bold, technical, calm, and structured.
- **Target Audience:** Social media leads, developer advocates, and SaaS marketing teams managing multi-platform publishing, community inbox, and analytics.
- **Design Style:** High-contrast dark-mode SaaS with restrained tonal layering, crisp 1px charcoal borders, tabular numeric alignment, and sparing tangerine focus glows on primary actions and active states.

## Colors

The palette preserves the exact **RovaSocial** brand colors—**Emerald** (`#0F5C45`) and **Tangerine** (`#F28C28`)—over deep charcoal surfaces (`#111214` to `#27292E`) with `#FFFFFF` primary text and neutral grey secondary text.

- **Emerald (`emerald` / `primary`):** Primary brand color (`#0F5C45`), used for brand identity, connected account badges, positive status fills, and selected account states. Paired with `emerald-soft` (`#599E83`) for high-contrast positive text on dark cards.
- **Tangerine (`tangerine` / `secondary`):** Highlight and primary action color (`#F28C28`), used for primary CTAs ("Create post", "Publish now"), active navigation indicators, key metric callouts, and chart highlights with a restrained warm glow.
- **Charcoal Surfaces:** Deep neutral charcoal (`#111214` canvas, `#18191C` sidebar/base cards, `#1F2125` elevated containers) avoids pure `#000000` halation while keeping subtle `#2E3138` borders crisp.

```yaml
colors:
  emerald: "#0F5C45"
  tangerine: "#F28C28"
  emerald-soft: "#599E83"
  emerald-tint: "#0B3E2E"
  tangerine-tint: "#4D2600"
  primary: "#0F5C45"
  on-primary: "#FFFFFF"
  primary-container: "#0B3E2E"
  on-primary-container: "#AAF1D3"
  secondary: "#F28C28"
  on-secondary: "#111214"
  secondary-container: "#4D2600"
  on-secondary-container: "#FFB77D"
  surface: "#111214"
  surface-container-low: "#18191C"
  surface-container: "#1F2125"
  surface-container-high: "#27292E"
  on-surface: "#FFFFFF"
  on-surface-variant: "#9E9FA4"
  outline: "#2E3138"
  outline-variant: "#23252A"
  error: "#FF5449"
  on-error: "#111214"
  error-container: "#410002"
  on-error-container: "#FFDAD6"
```

## Typography

A technical, high-legibility three-family pairing: **Wix Madefor Display** for crisp geometric headings, **Radio Canada Big** for clean UI labels and body copy, and **Source Code Pro** for timestamps, character counters, and tabular metrics.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

A **Fluid Desktop App Shell** with a collapsible 240px left sidebar (`68px` collapsed) and a responsive mobile drawer below `lg`. Content sits in a structured 12-column CSS grid with an 8px base rhythm (`4px` micro-step).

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

Hierarchy relies on **tonal charcoal steps paired with subtle 1px borders** (`outline` / `outline-variant`) rather than heavy drop shadows. Primary Tangerine buttons, active sidebar items, and key chart highlights may carry a restrained warm amber glow (`0 0 20px rgba(242, 140, 40, 0.22)`), never neon or multi-color blobs.

## Shapes

Crisp, technical geometry with restrained corner radii: `8px` default for buttons and inputs, `12px` for cards and panels, and `9999px` for status pills and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate and mechanical. Hover and focus transitions resolve in `120ms` using `ease-out`, with zero decorative looping animations.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Direct, crisp, and operational. Labels name concrete outcomes ("Create post", "Schedule", "Publish now", "Connect account").
- **Capitalisation:** Sentence case for headings, buttons, and table headers; proper nouns for platform names and workspace ("RovaWare Technologies").
- **Demo Transparency:** Sample metrics, chart series, and inbox threads are clearly marked with a subtle `Demo data` badge.
- **Formatting:** Tabular numerals (`tabular-nums`) for all follower counts, engagement percentages, character counters, and timestamps.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
