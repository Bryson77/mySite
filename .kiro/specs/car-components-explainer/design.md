# Design Document: Car Components Explainer

## Overview

A fully static, Porsche-inspired educational website that explains 12 major car components across three sections: Engine Bay, Wheels & Axles, and Drivetrain. The site is composed entirely of HTML, CSS, and vanilla JavaScript — no build tools, no frameworks, no backend. Users browse component cards on the index page and navigate to individual static detail pages per component.

The design language draws from Porsche's visual identity: dark surfaces, generous whitespace, crisp red and blue accents, and clean sans-serif typography. Animations are composited-only (transform + opacity) for guaranteed 60 fps performance.

### Key Design Decisions

- **No frameworks**: Pure HTML/CSS/JS keeps the bundle to zero — instant load on any static host or `file://`.
- **Individual detail pages** over modals: Each component gets its own HTML file, enabling direct linking, clean browser history, and keyboard-focus management without complex modal state.
- **CSS custom properties** for the entire token system: one source of truth for colors, spacing, typography, and animation timing — referenced from both `shared.css` and inline in SVGs.
- **IntersectionObserver** for scroll animations, not scroll events: composited, non-blocking, and battery-friendly.
- **Single Google Font** (Inter via Google Fonts CDN over HTTPS): the only external dependency. All other assets are inline SVG or pure CSS.

---

## Architecture

The site is a static folder deliverable with no build step. Files are organized as follows:

```
/
├── index.html                    # Main page (hero + 3 sections + all 12 cards)
├── css/
│   ├── tokens.css                # Design tokens (colors, spacing, type scale, animation timing)
│   ├── shared.css                # Nav bar, footer, utilities — shared across all pages
│   ├── index.css                 # Hero, section headers, card grid, scroll animations
│   └── detail.css                # Detail page layout, back button, diagram area
├── js/
│   ├── nav.js                    # Fixed nav, active-link tracking, hamburger toggle, scroll offset
│   ├── scroll.js                 # IntersectionObserver for card/section animations, progress indicator
│   ├── tooltip.js                # Tooltip show/hide, viewport clamping, single-tooltip guard
│   └── detail.js                 # Focus management (h1 autofocus) on detail pages
├── components/
│   ├── engine-block.html
│   ├── radiator.html
│   ├── alternator.html
│   ├── battery.html
│   ├── air-filter.html
│   ├── serpentine-belt.html
│   ├── wheel.html
│   ├── tire.html
│   ├── axle-shaft.html
│   ├── wheel-bearing.html
│   ├── brake-rotor.html
│   └── brake-caliper.html
└── assets/
    └── svgs/                     # Standalone SVG diagrams referenced from detail pages
        └── (12 component SVGs)
```

---

## Components and Interfaces

### Shared HTML Shell

Every page (index and detail) uses the same nav bar markup, included verbatim. Because there is no templating engine, nav HTML is copy-pasted into each file, but the CSS and JS are shared via `<link>` and `<script>` tags.

```html
<nav class="site-nav" role="navigation" aria-label="Main navigation">
  <div class="nav-inner">
    <a class="nav-brand" href="/index.html">AutoAnatomy</a>
    <button class="nav-hamburger" aria-controls="nav-links"
            aria-expanded="false" aria-label="Toggle navigation">
      <span class="nav-hamburger__bar"></span>
      <span class="nav-hamburger__bar"></span>
      <span class="nav-hamburger__bar"></span>
    </button>
    <ul class="nav-links" id="nav-links" role="list">
      <li><a href="/index.html#engine-bay">Engine Bay</a></li>
      <li><a href="/index.html#wheels-axles">Wheels &amp; Axles</a></li>
      <li><a href="/index.html#drivetrain">Drivetrain</a></li>
    </ul>
  </div>
  <div class="progress-bar" aria-hidden="true"></div>
</nav>
```

The `progress-bar` div lives inside the nav and acts as the scroll progress indicator — a thin red line at the very bottom of the nav bar that grows from left to right.

### Component Card (`<article class="card">`)

Each card is an `<article>` element wrapped in an `<a>` anchor. The anchor is the interactive element (tabable, Enter-activatable). The SVG icon inside carries a `role="img"` and `aria-label`.

```html
<a class="card" href="/components/engine-block.html"
   data-section="engine-bay">
  <article>
    <div class="card__visual">
      <svg role="img" aria-label="Engine block illustration" ...></svg>
      <div class="tooltip" role="tooltip">Engine Block</div>
    </div>
    <h3 class="card__name">Engine Block</h3>
    <p class="card__summary">The structural core of the engine, housing cylinders and the crankshaft.</p>
  </article>
</a>
```

The `data-section` attribute is used by `nav.js` to map back links on detail pages to the correct section anchor.

### Detail Page Shell

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Engine Block — AutoAnatomy</title>
  <link rel="stylesheet" href="/css/tokens.css">
  <link rel="stylesheet" href="/css/shared.css">
  <link rel="stylesheet" href="/css/detail.css">
</head>
<body>
  <!-- nav bar (same as index) -->
  <main role="main" class="detail-main js-detail-content">
    <a class="back-btn" href="/index.html#engine-bay">
      ← Back to Engine Bay
    </a>
    <h1 class="detail-title" tabindex="-1">Engine Block</h1>
    <div class="detail-diagram">
      <img src="/assets/svgs/engine-block.svg"
           alt="Labeled diagram of an engine block showing cylinder bores, crankshaft journal, and block deck surface">
    </div>
    <section class="detail-body">
      <h2>What is it?</h2>
      <p><!-- ≥80 word description --></p>
      <h2>Function in the Car</h2>
      <p><!-- functional role description --></p>
    </section>
  </main>
  <script src="/js/nav.js"></script>
  <script src="/js/scroll.js"></script>
  <script src="/js/detail.js"></script>
</body>
</html>
```

---

## Data Models

Because this is a static site with no runtime data layer, the "data model" is the contract between HTML structure and JavaScript selectors.

### Component Record (encoded in HTML)

| Field | HTML location | JS selector |
|---|---|---|
| `id` | `data-component` on `.card` | `card.dataset.component` |
| `name` | `.card__name` text content | `card.querySelector('.card__name').textContent` |
| `section` | `data-section` on `.card` | `card.dataset.section` |
| `href` | `href` on the `<a.card>` | `card.href` |
| `summary` | `.card__summary` text content | (word-count assertion in tests) |

### Section Record

| Field | HTML location | JS selector |
|---|---|---|
| `id` | `id` attribute on `<section>` | Used in URL hash and `scrollIntoView` |
| `navLink` | `<a>` in `#nav-links` with matching `href` ending in `#${id}` | `nav.querySelector('a[href$="#${id}"]')` |

### Tooltip State (runtime, in `tooltip.js`)

```js
// Single mutable reference — enforces one-tooltip-at-a-time invariant
let activeTooltip = null; // { element: HTMLElement, hideTimeout: number }
```

### Scroll Animation State (runtime, in `scroll.js`)

```js
// Set keyed by element — tracks which section headers have already animated
const animatedOnce = new WeakSet();
```

---

## Color Tokens and Typography System

All tokens live in `css/tokens.css` as CSS custom properties on `:root`.

```css
:root {
  /* === Brand Colors — Porsche 911 poster palette === */
  --color-red:        #D5001C;   /* Porsche Guards Red */
  --color-red-dark:   #A8001A;   /* hover/pressed state */
  --color-blue:       #0057A8;   /* deep blue accent */
  --color-blue-light: #1A73C8;   /* blue hover state */

  /* === Surface Colors (light / white-dominant) === */
  --color-bg:         #FFFFFF;   /* pure white canvas */
  --color-surface:    #F5F5F5;   /* off-white card background */
  --color-surface-2:  #EBEBEB;   /* elevated / hover surface */
  --color-border:     #D8D8D8;   /* subtle rule / border */

  /* === Text Colors === */
  --color-text:       #151718;   /* near-black — Porsche primary text */
  --color-text-muted: #6B6B6B;   /* secondary / meta text */
  --color-text-inv:   #FFFFFF;   /* text on dark/red backgrounds */

  /* === Spacing Scale (8px base) === */
  --space-1:   4px;
  --space-2:   8px;
  --space-3:   12px;
  --space-4:   16px;
  --space-6:   24px;
  --space-8:   32px;
  --space-12:  48px;
  --space-16:  64px;
  --space-24:  96px;
  --space-32: 128px;

  /* === Typography === */
  --font-family: 'Inter', system-ui, -apple-system, sans-serif;
  --font-size-xs:   0.75rem;   /* 12px */
  --font-size-sm:   0.875rem;  /* 14px */
  --font-size-base: 1rem;      /* 16px */
  --font-size-lg:   1.125rem;  /* 18px */
  --font-size-xl:   1.25rem;   /* 20px */
  --font-size-2xl:  1.5rem;    /* 24px */
  --font-size-3xl:  2rem;      /* 32px */
  --font-size-4xl:  2.5rem;    /* 40px */
  --font-size-hero: clamp(2.5rem, 6vw, 5rem); /* fluid hero title */
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-bold:   700;
  --line-height-tight:  1.2;
  --line-height-base:   1.6;

  /* === Animation Timing (spec-mandated values) === */
  --anim-hero:     1200ms;   /* Req 2.2 */
  --anim-section:   600ms;   /* Req 8.3 / 9.3 — section header entrance */
  --anim-card:      500ms;   /* Req 4.3 — card scroll-in */
  --anim-detail:    400ms;   /* Req 5.4 — detail page entrance */
  --anim-nav:       300ms;   /* Req 10.3 — hamburger menu toggle */
  --anim-hover:     200ms;   /* Req 4.4 — card hover highlight */
  --anim-tooltip:   300ms;   /* Req 6.1 — tooltip show */
  --anim-tooltip-hide: 200ms; /* Req 6.2 — tooltip dismiss */
  --anim-scroll:    600ms;   /* Req 3.3 — smooth scroll duration */

  /* === Layout === */
  --nav-height: 60px;
  --content-max-width: 1280px;
  --content-padding-x: clamp(var(--space-6), 5vw, var(--space-16));
  --card-border-radius: 8px;
}
```

**Contrast verification** (WCAG AA, Req 11.2):
- `--color-text` (#151718) on `--color-bg` (#FFFFFF): ratio ≈ 19:1 ✓
- `--color-text-muted` (#6B6B6B) on `--color-bg` (#FFFFFF): ratio ≈ 5.9:1 ✓
- `--color-text-muted` (#6B6B6B) on `--color-surface` (#F5F5F5): ratio ≈ 5.5:1 ✓
- `--color-text` (#151718) on `--color-surface` (#F5F5F5): ratio ≈ 17.9:1 ✓
- `--color-text-inv` (#FFFFFF) on `--color-red` (#D5001C): ratio ≈ 5.1:1 ✓ (used on red CTA buttons)

---

## Hero Section Layout and SVG Background

### Layout

The hero is a `100dvh` full-bleed section with a dark background. It uses CSS Grid to center content vertically, with the SVG car silhouette positioned absolutely behind the text.

```
┌─────────────────────────────────────────────┐
│  [nav bar — 60px, fixed, z-index:100]       │
├─────────────────────────────────────────────┤
│                                             │
│   ░░░░ [SVG car silhouette, bottom-right] ░ │
│                                             │
│   AutoAnatomy                               │
│   ─────────────────────────────────────     │
│   Discover what powers every car,           │
│   from engine to wheels.                    │
│                                             │
│          [Explore Components ↓]             │
│                                             │
└─────────────────────────────────────────────┘
```

The text block is left-aligned with generous left padding (`--content-padding-x`). The SVG silhouette sits in the bottom-right quadrant, faded to ~20% opacity, so it reads as texture rather than a competing element.

### Entrance Animation (Req 2.2)

The title, tagline, and CTA button each carry the class `js-hero-animate`. On DOMContentLoaded, `scroll.js` adds the class `is-visible` which drives a CSS keyframe animation:

```css
@keyframes hero-in {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

.js-hero-animate {
  opacity: 0;
  animation: hero-in var(--anim-hero) cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Staggered delays for title → tagline → CTA */
.js-hero-animate:nth-child(1) { animation-delay:   0ms; }
.js-hero-animate:nth-child(2) { animation-delay: 200ms; }
.js-hero-animate:nth-child(3) { animation-delay: 400ms; }
```

Only `transform` and `opacity` are animated — no width, height, or layout properties (Req 12.2).

### SVG Car Silhouette

The background SVG is an inline `<svg>` with `aria-hidden="true"` (purely decorative, Req 11.1). It is a stylized side-profile silhouette of a sports car, drawn entirely with SVG paths in `--color-surface-2`. The SVG is embedded inline in `index.html` to avoid an extra HTTP request:

```html
<div class="hero__bg" aria-hidden="true">
  <svg viewBox="0 0 800 300" xmlns="http://www.w3.org/2000/svg">
    <!-- car body -->
    <path d="M60,220 Q120,160 200,140 L340,120 Q420,110 480,130 L640,200 Q680,210 720,220 Z"
          fill="none" stroke="#1E1E1E" stroke-width="2"/>
    <!-- wheels -->
    <circle cx="180" cy="230" r="38" fill="none" stroke="#1E1E1E" stroke-width="2"/>
    <circle cx="560" cy="230" r="38" fill="none" stroke="#1E1E1E" stroke-width="2"/>
    <!-- red accent line along the body -->
    <path d="M100,185 Q300,155 680,185"
          fill="none" stroke="var(--color-red)" stroke-width="1.5" opacity="0.6"/>
  </svg>
</div>
```

---

## Navigation Bar Design and Mobile Hamburger

### Desktop Layout (≥ 768px)

- `position: fixed; top: 0; left: 0; right: 0; z-index: 100`
- Height: `--nav-height` (60px)
- Background: `--color-surface` with a 1px bottom border in `--color-border`
- Inner layout: CSS Flexbox — brand wordmark on the left, `<ul>` links on the right
- The progress bar is a `4px` tall div below the nav links row, using `--color-red`

### Mobile Layout (< 768px, Req 10.2)

The hamburger button replaces the nav links. The `<ul class="nav-links">` collapses to `max-height: 0; overflow: hidden` by default. When `.is-open` is added to the nav, it expands to `max-height: 300px` — a value larger than the content will ever be — so the transition fires reliably:

```css
.nav-links {
  max-height: 0;
  overflow: hidden;
  transition: max-height var(--anim-nav) ease;  /* 300ms — Req 10.3 */
}

.site-nav.is-open .nav-links {
  max-height: 300px;
}
```

The hamburger button uses `aria-expanded` updated by `nav.js` on each toggle.

### Active Link Tracking (Req 3.4)

`nav.js` creates one `IntersectionObserver` with `rootMargin: "-50% 0px -50% 0px"`. This means a section is considered "active" when its midpoint crosses the viewport midpoint. When a section enters that band, its nav link gets `aria-current="page"` and the `.is-active` class (a red underline). The last section remains active after all sections have scrolled past.

### Smooth Scroll with Reduced-Motion (Req 3.3)

```js
function scrollToSection(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const offset = target.getBoundingClientRect().top + window.scrollY
                 - parseInt(getComputedStyle(document.documentElement)
                             .getPropertyValue('--nav-height'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: offset, behavior: prefersReduced ? 'instant' : 'smooth' });
}
```

The native `scroll-behavior: smooth` is controlled entirely via the JS call — it is not set globally in CSS, to ensure the reduced-motion branch gets instant behavior.

### Scroll Offset (Req 3.5)

Sections use `scroll-margin-top: var(--nav-height)` in CSS so that browser-native fragment navigation (`#engine-bay`) automatically offsets correctly without JS.

---

## Component Card Grid and Hover States

### Grid Layout (Req 4.5)

```css
.card-grid {
  display: grid;
  gap: var(--space-6);
  grid-template-columns: 1fr;                        /* < 480px — Req 4.5 */
}

@media (min-width: 480px) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);           /* 480–1023px */
  }
}

@media (min-width: 1024px) {
  .card-grid {
    grid-template-columns: repeat(3, 1fr);           /* ≥ 1024px */
  }
}
```

### Card Visual Design

Each card is a dark-surface panel with a 1px border and a colored top accent:

```css
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--card-border-radius);
  text-decoration: none;
  color: var(--color-text);
  display: block;
  position: relative;
  overflow: hidden;
  transition: transform var(--anim-hover) ease,
              box-shadow var(--anim-hover) ease,
              border-color var(--anim-hover) ease;   /* 200ms — Req 4.4 */
}

/* Red accent line at top — becomes blue on focus for keyboard contrast */
.card::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: var(--color-red);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--anim-hover) ease;
}

.card:hover,
.card:focus-visible {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.6);
  border-color: var(--color-red);
}

.card:hover::before,
.card:focus-visible::before {
  transform: scaleX(1);
}

.card:focus-visible {
  outline: 2px solid var(--color-blue);
  outline-offset: 3px;
}
```

Only `transform`, `opacity`, `box-shadow`, and `border-color` are transitioned. `transform` and `opacity` are composited — `box-shadow` and `border-color` trigger repaint but not layout, which is acceptable for hover (not scroll animation).

---

## Component Detail Page Layout

```
┌────────────────────────────────────────────┐
│  [nav bar — fixed]                         │
├────────────────────────────────────────────┤
│  ← Back to Engine Bay                      │
│                                            │
│  Engine Block                              │  ← <h1 tabindex="-1">
│  ─────────────────────────                 │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │  [SVG / img diagram — full width]    │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  What is it?                               │
│  [≥80 word description paragraph]          │
│                                            │
│  Function in the Car                       │
│  [functional description paragraph]        │
│                                            │
└────────────────────────────────────────────┘
```

### Back Button (Req 5.3)

The back button is a plain `<a>` anchor. The `href` encodes both the page and the section anchor:

```html
<a class="back-btn" href="/index.html#engine-bay">← Back to Engine Bay</a>
```

Because `scroll-margin-top` is set on each section, this hash navigation automatically offsets for the nav bar.

### Page Entrance Animation (Req 5.4)

The `<main class="detail-main js-detail-content">` element starts at `opacity: 0` and animates to natural position on load. The animation uses only `transform` and `opacity`:

```css
@keyframes detail-in {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.js-detail-content {
  animation: detail-in var(--anim-detail) cubic-bezier(0.22, 1, 0.36, 1) both;
  /* 400ms — Req 5.4 */
}
```

### Focus Management (Req 11.4)

`detail.js` runs on DOMContentLoaded and focuses the `<h1>`:

```js
document.addEventListener('DOMContentLoaded', () => {
  const h1 = document.querySelector('h1.detail-title');
  if (h1) h1.focus();
});
```

The `tabindex="-1"` on the h1 makes it programmatically focusable without adding it to the Tab order.

---

## Scroll Animations (IntersectionObserver)

### Card Scroll-In (Req 4.3)

All `.card` elements start life with the class `js-scroll-hidden` (opacity:0, translated up). `scroll.js` creates an observer and removes the class (adding `js-scroll-visible`) when a card enters the viewport:

```css
.js-scroll-hidden {
  opacity: 0;
  transform: translateY(32px);
}

.js-scroll-visible {
  opacity: 1;
  transform: translateY(0);
  transition: opacity var(--anim-card) ease,
              transform var(--anim-card) ease;   /* 500ms — Req 4.3 */
}
```

```js
// scroll.js
const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.remove('js-scroll-hidden');
      entry.target.classList.add('js-scroll-visible');
      cardObserver.unobserve(entry.target); // animate once only
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.card.js-scroll-hidden').forEach(el => cardObserver.observe(el));
```

### Section Header Animation (Req 8.3, 9.3)

Section headers (`.section-header`) also start `js-scroll-hidden`. A second observer handles them, with `animatedOnce` WeakSet to ensure the animation fires exactly once per page load:

```js
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !animatedOnce.has(entry.target)) {
      animatedOnce.add(entry.target);
      entry.target.classList.remove('js-scroll-hidden');
      entry.target.classList.add('js-scroll-visible');
      // Override transition duration to 600ms for sections
      entry.target.style.setProperty('--anim-card', 'var(--anim-section)');
      sectionObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });
```

Both observers use only `transform` and `opacity` in the CSS transitions — no layout-triggering properties (Req 12.2).

---

## Scroll Progress Indicator

### Implementation (Req 7.1–7.3)

The progress bar is a `div.progress-bar` inside the nav. Its width is updated on every `scroll` event via a `requestAnimationFrame`-throttled handler:

```js
// scroll.js
const progressBar = document.querySelector('.progress-bar');
let rafPending = false;

window.addEventListener('scroll', () => {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    rafPending = false;
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight;
    const viewportHeight = document.documentElement.clientHeight;
    const denominator = scrollHeight - viewportHeight;
    // Req 7.3: if page fits in viewport, stay at 0%
    const pct = denominator <= 0 ? 0 : Math.min(100, (scrollTop / denominator) * 100);
    progressBar.style.width = pct + '%';
  });
}, { passive: true });
```

The `{ passive: true }` flag ensures the scroll handler never blocks the browser's native scroll compositing.

```css
.progress-bar {
  position: absolute;
  bottom: 0; left: 0;
  height: 3px;
  width: 0%;
  background: var(--color-red);
  transition: none; /* real-time, no easing */
}
```

---

## Tooltip Implementation

### Show/Hide Timing (Req 6.1, 6.2)

Tooltips are `<div role="tooltip">` elements inside each `.card__visual`. They are hidden by default with `opacity: 0; visibility: hidden` and shown by toggling the `.is-visible` class:

```css
.tooltip {
  position: absolute;
  bottom: calc(100% + var(--space-2));
  left: 50%;
  transform: translateX(-50%);
  background: var(--color-surface-2);
  color: var(--color-text);
  padding: var(--space-1) var(--space-3);
  border-radius: 4px;
  font-size: var(--font-size-sm);
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--anim-tooltip) ease,      /* 300ms show — Req 6.1 */
              visibility var(--anim-tooltip) ease;
}

.tooltip.is-visible {
  opacity: 1;
  visibility: visible;
}

/* Dismiss transition */
.tooltip.is-hiding {
  transition: opacity var(--anim-tooltip-hide) ease,  /* 200ms hide — Req 6.2 */
              visibility var(--anim-tooltip-hide) ease;
}
```

### Single-Tooltip Invariant (Req 6.4)

`tooltip.js` maintains a single `activeTooltip` reference. Before showing any new tooltip, it dismisses the current one:

```js
function showTooltip(visual) {
  // Dismiss any currently visible tooltip first
  if (activeTooltip && activeTooltip !== visual) {
    hideTooltip(activeTooltip, true /* immediate */);
  }
  const tip = visual.querySelector('.tooltip');
  tip.classList.remove('is-hiding');
  tip.classList.add('is-visible');
  clampTooltip(tip);          // Req 6.3 — viewport clamping
  activeTooltip = visual;
}

function hideTooltip(visual, immediate = false) {
  const tip = visual.querySelector('.tooltip');
  if (immediate) {
    tip.classList.remove('is-visible', 'is-hiding');
  } else {
    tip.classList.add('is-hiding');
    tip.addEventListener('transitionend', () => {
      tip.classList.remove('is-visible', 'is-hiding');
    }, { once: true });
  }
  if (activeTooltip === visual) activeTooltip = null;
}
```

### Viewport Clamping (Req 6.3)

After showing a tooltip, `clampTooltip` checks if it overflows the viewport and adjusts:

```js
function clampTooltip(tip) {
  const rect = tip.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  if (rect.right > vw) {
    tip.style.left = 'auto';
    tip.style.right = '0';
    tip.style.transform = 'none';
  } else if (rect.left < 0) {
    tip.style.left = '0';
    tip.style.transform = 'none';
  }
}
```

### Long-Press (Mobile) and Keyboard (Req 6.1)

Tooltip visibility is triggered by:
- `mouseenter` / `mouseleave` on `.card__visual`
- `focus` / `blur` on `.card__visual` (via `tabindex="0"`)
- `touchstart` with a 500ms timer for long-press; `touchend` cancels the timer

---

## Responsive Breakpoints

| Breakpoint | Width range | Changes |
|---|---|---|
| Mobile | < 480px | Card grid: 1 column; nav: hamburger |
| Phablet | 480px – 767px | Card grid: 2 columns; nav: hamburger |
| Tablet+ | 768px – 1023px | Card grid: 2 columns; nav: full links |
| Desktop | ≥ 1024px | Card grid: 3 columns; nav: full links; wider content padding |

All breakpoints are implemented as `min-width` media queries in mobile-first order. Content uses `max-width: var(--content-max-width)` with `margin: 0 auto` to prevent over-stretching on ultra-wide displays.

Detail pages reflow to single-column at < 768px with `flex-direction: column` on the diagram + body layout (Req 10.5).

---

## Accessibility Implementation

### Landmark Roles (Req 11.5)

- `<nav role="navigation" aria-label="Main navigation">` — nav bar on every page
- `<main role="main">` — primary content on every page
- Section headings use semantic `<h2>` under the `<main>` landmark

### Keyboard Navigation (Req 11.3)

- All cards are `<a>` anchor elements — natively focusable and Enter-activatable
- Hamburger button is a `<button>` — natively Space/Enter activatable
- Tooltip visual areas use `tabindex="0"` with `role="button"` and a keydown handler for Space/Enter

### Alt Text (Req 11.1)

- All component SVG icons on cards: `role="img" aria-label="[Component name] illustration"`
- All diagram `<img>` on detail pages: descriptive `alt` with structural detail
- Decorative SVG elements: `aria-hidden="true"`
- Nav brand logo (text-only): no image, no alt needed

### Focus on Detail Page Load (Req 11.4)

`detail.js` calls `h1.focus()` after DOMContentLoaded. The `<h1>` has `tabindex="-1"` so it accepts focus without entering the tab order.

### Reduced Motion (Req 3.3)

All animations use CSS custom properties for duration. A global media query reduces or disables motion:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

JS scroll behavior is separately checked in `scrollToSection()` (see Navigation section).

---

## Performance Considerations

### Animation Performance (Req 12.2, 12.3)

All scroll animations and hover transitions exclusively use `opacity` and `transform`. These are the only two CSS properties that can be composited to the GPU without triggering layout or paint:

- `transform: translateY()` — no layout recalculation
- `opacity` — compositing-only
- Hover effects that use `box-shadow` and `border-color` trigger repaint but not layout, and only fire on pointer interaction — not during scroll

### Loading Performance (Req 12.1)

- **Zero external JS**: No libraries, no bundlers, no CDN JS. All scripts are < 5 KB total.
- **One external CSS**: Inter font from Google Fonts — loaded with `<link rel="preconnect">` and `display=swap` to prevent render-blocking.
- **Inline SVGs**: Component card icons are inline SVG — no additional HTTP requests.
- **Detail page diagrams**: `<img>` with explicit `width` and `height` attributes to prevent layout shift.
- **`loading="lazy"`** on detail page diagram images since they are below-the-fold.
- Total estimated page weight (index.html): < 80 KB uncompressed. Comfortably within 3-second budget at 25 Mbps.

### Scroll Handler Throttling

The progress bar scroll handler is wrapped in `requestAnimationFrame` with a `rafPending` guard, capping updates to one per animation frame (~16ms at 60fps). The event listener uses `{ passive: true }` to never block scroll compositing.

### IntersectionObserver vs Scroll Events

Scroll animations use `IntersectionObserver` — not `scroll` event listeners. The browser handles threshold detection natively off the main thread, avoiding any potential jank from JS running on every scroll tick.

---

## Error Handling

### Missing SVG Asset (Req 5.2)

If a diagram asset is unavailable, the detail page displays a labeled placeholder SVG:

```html
<div class="detail-diagram detail-diagram--placeholder">
  <svg viewBox="0 0 400 200" role="img"
       aria-label="Engine block diagram placeholder">
    <rect width="400" height="200" fill="#1E1E1E" rx="8"/>
    <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
          fill="#A0A0A0" font-family="var(--font-family)" font-size="16">
      Engine Block
    </text>
  </svg>
</div>
```

### Scroll Position Edge Cases

- If `scrollHeight - viewportHeight ≤ 0`, the progress bar stays at 0% (Req 7.3).
- If `document.getElementById(sectionId)` returns null in `scrollToSection()`, the function returns early without throwing.
- If the hamburger `aria-controls` target is missing, the toggle degrades gracefully (links remain visible).

### Browser Compatibility (Req 1.2)

- `IntersectionObserver`: Supported in all target browsers (Chrome 58+, Firefox 55+, Edge 16+, Safari 12.1+).
- CSS custom properties: Supported universally in target browsers.
- `scroll-margin-top`: Supported in all target browsers.
- `dvh` unit (`100dvh` for hero): Supported in Chrome 108+, Firefox 109+, Safari 15.4+. Fallback: `100vh` via `@supports not (height: 100dvh)`.
- `scrollTo({ behavior: 'smooth' })`: Supported in all targets. `behavior: 'instant'` is spec-compliant and supported in all targets.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Active Nav Link Tracks Scroll Position

*For any* set of page sections, when the user scrolls to a position where a section's top edge crosses the upper half of the viewport, exactly that section's corresponding nav link should be highlighted (carry `.is-active` and `aria-current="page"`), and no other nav link should be highlighted simultaneously.

**Validates: Requirements 3.4**

---

### Property 2: Every Component Card Has a Name, Visual, and Short Summary

*For any* Component_Card element in the DOM, it must contain a non-empty component name element, a visual element (SVG or img with a non-empty `aria-label`), and a summary paragraph whose word count is 20 or fewer.

**Validates: Requirements 4.2**

---

### Property 3: Card Scroll Animation Triggers on Viewport Entry

*For any* Component_Card with class `js-scroll-hidden`, when the IntersectionObserver fires with `isIntersecting: true`, the card should transition to `js-scroll-visible`, gaining `opacity: 1` and `transform: none` within 500ms.

**Validates: Requirements 4.3**

---

### Property 4: Card Hover CSS Transition Duration Is Within 200ms

*For any* `.card` element, the computed `transition-duration` for both `transform` and `box-shadow` properties should be less than or equal to 200ms.

**Validates: Requirements 4.4**

---

### Property 5: Responsive Grid Column Count Matches Viewport Width

*For any* viewport width, the card grid's column count should be 1 for widths < 480px, 2 for widths between 480px and 1023px inclusive, and 3 for widths ≥ 1024px.

**Validates: Requirements 4.5, 10.4**

---

### Property 6: Each Card Links to a Unique Valid Static HTML File

*For any* Component_Card, the anchor's `href` should point to a file path of the form `/components/{slug}.html` and that file should exist as a static HTML file.

**Validates: Requirements 5.1**

---

### Property 7: Every Detail Page Satisfies Content Requirements

*For any* component detail page, the page must contain: an `<h1>` element with a non-empty component name, a description section whose total word count is 80 or more, and a visual element (img or SVG with a non-empty alt/aria-label).

**Validates: Requirements 5.2**

---

### Property 8: Every Detail Page Back Button Points to the Correct Section

*For any* component detail page, the back button's `href` should contain the anchor for the section that component belongs to (e.g., `#engine-bay` for engine bay components), enabling the user to return to the correct scroll position.

**Validates: Requirements 5.3**

---

### Property 9: Every Detail Page Contains the Navigation Bar

*For any* component detail page, the page must contain an element matching `[role="navigation"]` with the same structure as the index page nav bar.

**Validates: Requirements 5.5**

---

### Property 10: Tooltip Show/Hide Timing Is Within Spec

*For any* component visual element, the CSS `transition-duration` for tooltip show should be ≤ 300ms and for tooltip dismiss should be ≤ 200ms.

**Validates: Requirements 6.1, 6.2**

---

### Property 11: Tooltip Count Is Always At Most One

*For any* sequence of hover or focus events across component visuals, the count of simultaneously visible tooltips (elements with both `is-visible` class and `opacity > 0`) should never exceed 1.

**Validates: Requirements 6.4**

---

### Property 12: Tooltip Stays Within Viewport Bounds

*For any* viewport position of a component visual when a tooltip is shown, the tooltip's bounding box (getBoundingClientRect) should be fully within the viewport — left ≥ 0, right ≤ clientWidth, top ≥ 0, bottom ≤ clientHeight.

**Validates: Requirements 6.3**

---

### Property 13: Scroll Progress Formula Is Correct

*For any* valid scroll position (scrollTop ∈ [0, scrollHeight - viewportHeight]), the progress bar's computed width percentage should equal `scrollTop / (scrollHeight - viewportHeight) × 100`, clamped to [0, 100]. When `scrollHeight - viewportHeight ≤ 0`, the width should be 0%.

**Validates: Requirements 7.2, 7.3**

---

### Property 14: Section Header Animations Fire Exactly Once Per Page Load

*For any* section header element, no matter how many times the user scrolls the section in and out of the viewport, the scroll-in animation class should be added exactly once per page load and never removed or re-added.

**Validates: Requirements 8.3, 9.3**

---

### Property 15: No Horizontal Overflow on Any Supported Viewport Width

*For any* viewport width ≥ 320px, the document body and all direct child sections should have `scrollWidth ≤ clientWidth`, meaning no horizontal scrollbar is produced.

**Validates: Requirements 10.1**

---

### Property 16: Detail Pages Are Readable Without Horizontal Overflow at Mobile Widths

*For any* component detail page and any viewport width between 320px and 767px inclusive, no element within `<main>` should overflow its container horizontally (offsetWidth ≤ container offsetWidth).

**Validates: Requirements 10.5**

---

### Property 17: Every Non-Decorative Image and SVG Has a Non-Empty Alt Attribute

*For any* `<img>` element or non-decorative `<svg>` element (i.e., not carrying `aria-hidden="true"`) in any page of the site, the `alt` or `aria-label` attribute must be present and must not be an empty string.

**Validates: Requirements 11.1**

---

### Property 18: All Visible Text Meets WCAG AA Contrast Ratios

*For any* visible text element in the site, the computed contrast ratio between the text's foreground color and its directly adjacent background color must be ≥ 4.5:1 for text smaller than 18pt (24px) or 14pt bold (≈18.67px bold), and ≥ 3:1 for text at or above those thresholds.

**Validates: Requirements 11.2**

---

### Property 19: All Interactive Elements Are Keyboard Reachable and Activatable

*For any* interactive element (`.card` anchors, nav links, hamburger button, back button, `.card__visual` with tooltip), the element must be reachable via Tab key (`tabIndex ≥ 0` or natively focusable), and activating it via Enter or Space must trigger the same behavior as a pointer click.

**Validates: Requirements 11.3**

---

### Property 20: Keyboard Focus Lands on H1 on Detail Page Load

*For any* component detail page, after the DOMContentLoaded event, `document.activeElement` must be the `<h1 class="detail-title">` element.

**Validates: Requirements 11.4**

---

### Property 21: Every Page Contains Required ARIA Landmarks

*For any* page in the site (index and all 12 detail pages), the page must contain at least one element with `role="navigation"` and at least one element with `role="main"`.

**Validates: Requirements 11.5**

---

### Property 22: All Scroll Animations Use Only Transform and Opacity

*For any* CSS animation keyframe block referenced by a `.js-scroll-hidden` / `.js-scroll-visible` class or a `js-hero-animate` class, the keyframe must only declare `transform` and/or `opacity` properties — no width, height, margin, padding, top, left, font-size, or other layout/paint-triggering properties.

**Validates: Requirements 12.2**

---

## Testing Strategy

This feature is a static HTML/CSS/JS site. The testing strategy combines **example-based unit tests** for specific behaviors, **property-based tests** for universal invariants, and **integration/smoke checks** for structural and performance requirements.

### Property-Based Testing

The site's JS logic — specifically tooltip management, scroll progress calculation, active nav tracking, and IntersectionObserver response — contains universal properties that benefit from property-based testing. These correspond to Properties 1–22 above.

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript) — run via Node.js. DOM interactions are tested against a lightweight headless DOM (jsdom or Playwright).

**Configuration**: Each property test runs a minimum of 100 iterations.

**Tag format**: Each test is tagged with a comment:
```js
// Feature: car-components-explainer, Property 13: Scroll progress formula is correct
```

**Key property tests to implement**:

- **Property 13** (scroll progress): Generate random `{ scrollTop, scrollHeight, viewportHeight }` triples; verify the `computeProgress()` pure function returns the correct clamped value.
- **Property 2** (card content): For each card DOM element, assert name, visual, and summary ≤ 20 words.
- **Property 11** (one tooltip at a time): Simulate random sequences of mouseenter/mouseleave events; assert tooltip count ≤ 1 after each event.
- **Property 22** (animation CSS): Parse keyframe blocks statically; assert only `transform`/`opacity` appear.
- **Properties 17, 18, 19, 21** (accessibility): DOM snapshot assertions across all pages.

### Unit Tests (Example-Based)

- Hero section: Verify animation-duration CSS value is exactly 1200ms
- Hamburger transition: Verify transition-duration CSS value is exactly 300ms
- Detail page entrance animation: Verify animation-duration is ≤ 400ms
- Section intro sentence word counts: ≤ 30 words for Engine Bay and Wheels & Axles sections
- Tagline word count: ≤ 20 words
- Engine Bay component count: exactly 6 specific cards present
- Wheels & Axles component count: exactly 6 specific cards present

### Integration / Smoke Tests

- **File structure smoke test**: All 12 `components/*.html` files exist
- **Static delivery smoke test**: No `<script>` tags reference non-CDN external JS; no `fetch()` or `XMLHttpRequest` calls in source JS files
- **Cross-browser manual test**: Verify layout and animations in Chrome, Firefox, Edge, Safari (current + two prior versions)
- **Performance measurement**: Lighthouse audit targeting ≥ 90 Performance score; verify ≤ 3s load time simulation at 25 Mbps
- **60fps verification**: Chrome DevTools Performance panel recording of scroll animation playback

### Test File Structure

```
/tests/
├── unit/
│   ├── hero.test.js              # Animation duration values
│   ├── nav.test.js               # Hamburger timing, active link logic
│   ├── content.test.js           # Word counts, component counts
│   └── detail.test.js            # Back button hrefs, h1 focus
├── property/
│   ├── scroll-progress.test.js   # Property 13
│   ├── tooltip.test.js           # Properties 10, 11, 12
│   ├── grid.test.js              # Property 5
│   ├── accessibility.test.js     # Properties 17, 18, 19, 21
│   ├── animation-css.test.js     # Property 22
│   └── cards.test.js             # Properties 2, 6, 7, 8, 9
└── smoke/
    ├── file-structure.test.js    # All HTML files exist
    └── static-only.test.js       # No server-side code or external API calls
```
