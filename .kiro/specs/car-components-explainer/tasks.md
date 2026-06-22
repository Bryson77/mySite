# Implementation Plan: Car Components Explainer

## Overview

Build a fully static Porsche-inspired educational website using only HTML, CSS, and vanilla JavaScript. The site consists of `index.html` at the root, 12 component detail pages in `components/`, CSS split across four files in `css/`, JS split across four files in `js/`, and SVG diagram assets in `assets/svgs/`. No build tools, no frameworks, no backend.

## Tasks

- [x] 1. Set up file structure and CSS design tokens
  - Create the complete directory tree: `css/`, `js/`, `components/`, `assets/svgs/`, `tests/unit/`, `tests/property/`, `tests/smoke/`
  - Create `css/tokens.css` with all CSS custom properties: brand colors (`--color-red: #E30000`, `--color-blue: #0066CC`, surface colors, text colors), spacing scale (8px base), typography scale (Inter, `clamp`-based hero size), animation timing variables (`--anim-hero: 1200ms`, `--anim-nav: 300ms`, `--anim-card: 500ms`, `--anim-detail: 400ms`, `--anim-scroll: 600ms`, `--anim-hover: 200ms`, `--anim-tooltip: 300ms`, `--anim-tooltip-hide: 200ms`), layout tokens (`--nav-height: 60px`, `--content-max-width: 1280px`)
  - Add `@media (prefers-reduced-motion: reduce)` global override at the bottom of `tokens.css`
  - Add `dvh` fallback (`@supports not (height: 100dvh)`) for the hero section height
  - _Requirements: 1.1, 2.2, 4.3, 4.4, 5.4, 10.3, 12.2_

- [x] 2. Create shared CSS and navigation bar styles
  - [x] 2.1 Create `css/shared.css` with nav bar styles
    - Style `.site-nav`: `position: fixed; top: 0; z-index: 100; height: var(--nav-height); background: var(--color-surface); border-bottom: 1px solid var(--color-border)`
    - Style `.nav-inner` as Flexbox (brand left, links right)
    - Style `.nav-brand` wordmark link
    - Style `.nav-links` desktop layout and active state (`.is-active` → red underline)
    - Style hamburger button `.nav-hamburger` and its three bars; hide on ≥ 768px
    - Style `.nav-links` mobile collapse: `max-height: 0; overflow: hidden; transition: max-height var(--anim-nav) ease` — `.site-nav.is-open .nav-links { max-height: 300px }`
    - Style `.progress-bar`: `position: absolute; bottom: 0; left: 0; height: 3px; width: 0%; background: var(--color-red); transition: none`
    - Add footer styles and utility classes (`.visually-hidden`, etc.)
    - Add `scroll-margin-top: var(--nav-height)` on `[id]` section targets
    - _Requirements: 3.1, 3.5, 7.1, 10.2, 10.3_

  - [ ]* 2.2 Write property test for nav transition duration
    - Verify computed `transition-duration` on `.nav-links` is exactly 300ms
    - **Property 10 (partial): Tooltip / transition timing within spec**
    - **Validates: Requirements 10.3**

- [ ] 3. Create `index.html` hero section
  - [x] 3.1 Build `index.html` shell with nav bar, Inter font preconnect, and all CSS/JS link tags
    - `<link rel="preconnect" href="https://fonts.googleapis.com">` and `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` before font stylesheet
    - Include `<link rel="stylesheet">` for `tokens.css`, `shared.css`, `index.css` in `<head>`
    - Include `<script src="/js/nav.js">`, `<script src="/js/scroll.js">`, `<script src="/js/tooltip.js">` before `</body>`
    - Add nav bar markup verbatim (brand, hamburger button with `aria-expanded="false"`, `<ul id="nav-links">` with Engine Bay / Wheels & Axles / Drivetrain links, `div.progress-bar`)
    - _Requirements: 1.1, 1.4, 3.1, 3.2_

  - [ ] 3.2 Build hero section HTML and entrance animation CSS
    - Create `<section class="hero">` with `100dvh` height (with `100vh` fallback)
    - Add inline decorative car silhouette SVG with `aria-hidden="true"` inside `.hero__bg`
    - Add `.hero__content` with `<h1>` (site title "AutoAnatomy"), `<p>` tagline (≤ 20 words), and CTA `<a>` / `<button>` "Explore Components ↓"
    - Mark all three hero text elements with `js-hero-animate` class
    - In `css/index.css`: write `@keyframes hero-in` (`opacity: 0; transform: translateY(24px)` → natural) with `animation-duration: var(--anim-hero)` (1200ms) and staggered delays (0ms, 200ms, 400ms) for `nth-child` 1–3
    - Wire CTA smooth-scroll to `#engine-bay` via `scrollToSection()` in `scroll.js`
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [ ]* 3.3 Write unit test for hero animation duration
    - Parse `index.css` and assert `--anim-hero` token is `1200ms` and the `hero-in` keyframe uses only `transform` and `opacity`
    - **Property 22: All scroll animations use only transform and opacity**
    - **Validates: Requirements 2.2, 12.2**

- [ ] 4. Implement navigation bar JavaScript
  - [ ] 4.1 Create `js/nav.js` with hamburger toggle and active-link tracking
    - Hamburger toggle: on `click`, toggle `.is-open` on `.site-nav` and update `aria-expanded` on the button
    - Close hamburger when a nav link is activated (click)
    - Active-link tracking: create `IntersectionObserver` with `rootMargin: "-50% 0px -50% 0px"` observing all three `<section>` elements; on entry set `aria-current="page"` and `.is-active` on the matching nav link, remove from others
    - `scrollToSection(id)`: read `--nav-height`, check `prefers-reduced-motion`, call `window.scrollTo({ behavior })` with correct offset
    - Gracefully handle missing `aria-controls` target and missing section IDs
    - _Requirements: 3.3, 3.4, 3.5, 10.2, 10.3_

  - [ ]* 4.2 Write property test for active nav link tracking
    - Simulate scroll positions where different section midpoints cross the viewport midpoint; assert exactly one nav link has `.is-active` and `aria-current="page"` at each position
    - **Property 1: Active nav link tracks scroll position**
    - **Validates: Requirements 3.4**

- [ ] 5. Build Engine Bay section and component cards (index.html)
  - [ ] 5.1 Add Engine Bay section HTML to `index.html`
    - Create `<section id="engine-bay" class="component-section">` with `<header class="section-header js-scroll-hidden">` containing `<h2>Engine Bay</h2>` and an introductory sentence (≤ 30 words)
    - Add `<div class="card-grid">` containing 6 `<a class="card" href="/components/{slug}.html" data-section="engine-bay" data-component="{id}">` elements for: engine-block, radiator, alternator, battery, air-filter, serpentine-belt
    - Each card `<article>`: `.card__visual` div with inline SVG icon (`role="img" aria-label="{name} illustration"`) + `<div class="tooltip" role="tooltip">{name}</div>`, `<h3 class="card__name">`, `<p class="card__summary">` (≤ 20 words)
    - Mark all `.card` elements with `js-scroll-hidden`
    - _Requirements: 4.1, 4.2, 8.1, 8.2_

  - [ ] 5.2 Add Wheels & Axles section HTML to `index.html`
    - Create `<section id="wheels-axles" class="component-section">` with section header (`js-scroll-hidden`) and intro sentence (≤ 30 words)
    - Add card grid with 6 cards for: wheel, tire, axle-shaft, wheel-bearing, brake-rotor, brake-caliper — same structure as Engine Bay
    - _Requirements: 4.1, 4.2, 9.1, 9.2_

  - [ ]* 5.3 Write unit test for section and card content
    - Assert Engine Bay section has exactly 6 cards with correct slugs; assert Wheels & Axles has exactly 6 cards
    - Assert every `.card__summary` word count ≤ 20; assert every section intro ≤ 30 words; assert tagline ≤ 20 words
    - **Property 2: Every component card has a name, visual, and short summary**
    - **Validates: Requirements 4.2, 8.1, 8.2, 9.1, 9.2_**

- [ ] 6. Style component cards and card grid (`css/index.css`)
  - [ ] 6.1 Write card grid and card visual CSS
    - `.card-grid`: CSS Grid, `gap: var(--space-6)`, `grid-template-columns: 1fr` (< 480px), 2-col at 480px, 3-col at 1024px
    - `.card`: dark surface, 1px border, `border-radius: var(--card-border-radius)`, `transition: transform var(--anim-hover) ease, box-shadow var(--anim-hover) ease, border-color var(--anim-hover) ease` (200ms)
    - `.card::before` top accent line in `--color-red`, `transform: scaleX(0)` → `scaleX(1)` on hover
    - `.card:hover, .card:focus-visible`: `translateY(-4px)`, `box-shadow`, `border-color: var(--color-red)`
    - `.card:focus-visible`: `outline: 2px solid var(--color-blue); outline-offset: 3px`
    - `.js-scroll-hidden`: `opacity: 0; transform: translateY(32px)`
    - `.js-scroll-visible`: `opacity: 1; transform: translateY(0); transition: opacity var(--anim-card) ease, transform var(--anim-card) ease` (500ms)
    - Section header `.js-scroll-visible` override: `--anim-card: var(--anim-section)` (600ms)
    - _Requirements: 4.3, 4.4, 4.5, 8.3, 9.3, 10.4, 12.2_

  - [ ]* 6.2 Write property test for card hover transition duration
    - Assert computed `transition-duration` on `.card` for `transform` and `box-shadow` is ≤ 200ms
    - **Property 4: Card hover CSS transition duration is within 200ms**
    - **Validates: Requirements 4.4**

  - [ ]* 6.3 Write property test for responsive grid column count
    - Simulate viewports at 319px, 479px, 480px, 767px, 1023px, 1024px, 1440px; assert `grid-template-columns` resolves to 1, 1, 2, 2, 2, 3, 3 columns respectively
    - **Property 5: Responsive grid column count matches viewport width**
    - **Validates: Requirements 4.5, 10.4**

- [ ] 7. Implement scroll animations JavaScript (`js/scroll.js`)
  - [ ] 7.1 Write card and section IntersectionObserver logic
    - `cardObserver`: `threshold: 0.1`, on intersection remove `js-scroll-hidden`, add `js-scroll-visible`, unobserve (animate once only)
    - `sectionObserver`: `threshold: 0.2`, uses `animatedOnce` WeakSet — add class, set `--anim-card` override to `var(--anim-section)`, unobserve
    - On DOMContentLoaded, call `scrollToSection` if `window.location.hash` matches a known section
    - Wire hero CTA button click to `scrollToSection('engine-bay')`
    - _Requirements: 4.3, 8.3, 9.3, 12.2_

  - [ ] 7.2 Write scroll progress bar logic in `js/scroll.js`
    - `computeProgress(scrollTop, scrollHeight, viewportHeight)`: pure function returning clamped percentage; returns 0 when `scrollHeight - viewportHeight ≤ 0`
    - `window.addEventListener('scroll', ..., { passive: true })` with `requestAnimationFrame` throttle and `rafPending` guard
    - Update `progressBar.style.width` with computed percentage string
    - _Requirements: 7.1, 7.2, 7.3, 12.3_

  - [ ]* 7.3 Write property test for scroll progress formula
    - Generate random `{ scrollTop, scrollHeight, viewportHeight }` triples with fast-check; assert `computeProgress()` returns correct clamped value matching `scrollTop / (scrollHeight - viewportHeight) × 100`; assert 0% when denominator ≤ 0
    - **Property 13: Scroll progress formula is correct**
    - **Validates: Requirements 7.2, 7.3**

  - [ ]* 7.4 Write property test for section header animation fires exactly once
    - Simulate multiple IntersectionObserver fire cycles for the same section header; assert `js-scroll-visible` is added exactly once and `js-scroll-hidden` is never re-added
    - **Property 14: Section header animations fire exactly once per page load**
    - **Validates: Requirements 8.3, 9.3**

- [ ] 8. Checkpoint — core index page working
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement tooltip JavaScript (`js/tooltip.js`)
  - [ ] 9.1 Write tooltip show/hide logic
    - `activeTooltip` module-level variable (single-tooltip invariant)
    - `showTooltip(visual)`: dismiss `activeTooltip` if different, remove `is-hiding`, add `is-visible`, call `clampTooltip`, set `activeTooltip`
    - `hideTooltip(visual, immediate)`: add `is-hiding`; on `transitionend` (once) remove `is-visible` and `is-hiding`; if `immediate` skip transition
    - `clampTooltip(tip)`: after show, `getBoundingClientRect()`, adjust `left`/`right`/`transform` if overflowing
    - Bind events on every `.card__visual`: `mouseenter`/`mouseleave`, `focus`/`blur`, `touchstart` (500ms timer), `touchend` (cancel timer), `keydown` Space/Enter
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ]* 9.2 Write property test for single-tooltip invariant
    - Generate random sequences of mouseenter/mouseleave events across card visuals using fast-check; after each event assert at most 1 tooltip has `.is-visible` and `opacity > 0`
    - **Property 11: Tooltip count is always at most one**
    - **Validates: Requirements 6.4**

  - [ ]* 9.3 Write property test for tooltip viewport clamping
    - Simulate tooltip elements positioned near viewport edges (left overflow, right overflow, both); assert `getBoundingClientRect()` is fully within viewport after `clampTooltip()`
    - **Property 12: Tooltip stays within viewport bounds**
    - **Validates: Requirements 6.3**

  - [ ]* 9.4 Write unit test for tooltip timing
    - Assert CSS `transition-duration` on `.tooltip` for show transition ≤ 300ms and for `.is-hiding` dismiss transition ≤ 200ms
    - **Property 10: Tooltip show/hide timing is within spec**
    - **Validates: Requirements 6.1, 6.2**

- [ ] 10. Create component detail page template and `js/detail.js`
  - [ ] 10.1 Create `js/detail.js` with focus management
    - On `DOMContentLoaded`, query `h1.detail-title`; if found, call `h1.focus()`
    - _Requirements: 5.4, 11.4_

  - [ ] 10.2 Create `css/detail.css` with detail page styles
    - `.detail-main.js-detail-content`: `@keyframes detail-in` (`opacity: 0; transform: translateY(16px)` → natural), `animation: detail-in var(--anim-detail) cubic-bezier(0.22, 1, 0.36, 1) both` (400ms)
    - `.back-btn`: styled back-navigation link
    - `.detail-title`: `<h1>` with `tabindex="-1"` styling
    - `.detail-diagram`: full-width diagram container; `img[loading="lazy"]` with explicit `width`/`height` to prevent layout shift
    - `.detail-diagram--placeholder`: fallback SVG placeholder styling
    - `.detail-body h2`, `.detail-body p`: body content typography
    - Responsive: single-column reflow at < 768px
    - _Requirements: 5.4, 10.5, 12.2_

  - [ ]* 10.3 Write unit test for detail page entrance animation duration
    - Parse `detail.css` and assert `--anim-detail` resolves to ≤ 400ms; assert `detail-in` keyframe uses only `transform` and `opacity`
    - **Property 22: All scroll animations use only transform and opacity**
    - **Validates: Requirements 5.4, 12.2**

- [ ] 11. Create all 12 component detail pages
  - [ ] 11.1 Create Engine Bay detail pages (6 files)
    - Create `components/engine-block.html`, `components/radiator.html`, `components/alternator.html`, `components/battery.html`, `components/air-filter.html`, `components/serpentine-belt.html`
    - Each page: `<!DOCTYPE html>`, `lang="en"`, correct `<title>`, links to `tokens.css`/`shared.css`/`detail.css`, nav bar markup verbatim, `<main role="main" class="detail-main js-detail-content">`, `<a class="back-btn" href="/index.html#engine-bay">← Back to Engine Bay</a>`, `<h1 class="detail-title" tabindex="-1">`, `<div class="detail-diagram">` with `<img loading="lazy" width="…" height="…" alt="…">` (or placeholder SVG), `<section class="detail-body">` with `<h2>What is it?</h2>`, description (≥ 80 words), `<h2>Function in the Car</h2>`, functional description
    - Scripts: `nav.js`, `scroll.js`, `detail.js`
    - _Requirements: 5.1, 5.2, 5.3, 5.5, 5.6, 11.1, 11.3, 11.4, 11.5_

  - [ ] 11.2 Create Wheels & Axles detail pages (6 files)
    - Create `components/wheel.html`, `components/tire.html`, `components/axle-shaft.html`, `components/wheel-bearing.html`, `components/brake-rotor.html`, `components/brake-caliper.html`
    - Same structure as Engine Bay detail pages; back button `href="/index.html#wheels-axles"`
    - _Requirements: 5.1, 5.2, 5.3, 5.5, 5.6, 11.1, 11.3, 11.4, 11.5_

  - [ ]* 11.3 Write property tests for detail page structure
    - For all 12 component HTML files: assert `<h1>` non-empty, description word count ≥ 80, visual element present with non-empty `alt`/`aria-label`, back button `href` contains correct section anchor, `[role="navigation"]` and `[role="main"]` present
    - **Property 7: Every detail page satisfies content requirements**
    - **Property 8: Every detail page back button points to the correct section**
    - **Property 9: Every detail page contains the navigation bar**
    - **Property 21: Every page contains required ARIA landmarks**
    - **Validates: Requirements 5.2, 5.3, 5.5, 11.5**

  - [ ]* 11.4 Write property test for card href validity
    - For all 12 `.card` elements on `index.html`, assert `href` is of the form `/components/{slug}.html` and the corresponding file exists in `components/`
    - **Property 6: Each card links to a unique valid static HTML file**
    - **Validates: Requirements 5.1**

- [ ] 12. Create SVG diagram assets for all 12 components
  - [ ] 12.1 Create Engine Bay SVG diagrams (6 files)
    - Create `assets/svgs/engine-block.svg`, `assets/svgs/radiator.svg`, `assets/svgs/alternator.svg`, `assets/svgs/battery.svg`, `assets/svgs/air-filter.svg`, `assets/svgs/serpentine-belt.svg`
    - Each SVG: `viewBox="0 0 400 200"`, `role="img"`, `aria-label="Labeled diagram of [component name]…"`, labeled paths/shapes illustrating key structural features of the component, colors using `--color-surface-2` strokes and `--color-red`/`--color-blue` accents
    - _Requirements: 5.2, 11.1_

  - [ ] 12.2 Create Wheels & Axles SVG diagrams (6 files)
    - Create `assets/svgs/wheel.svg`, `assets/svgs/tire.svg`, `assets/svgs/axle-shaft.svg`, `assets/svgs/wheel-bearing.svg`, `assets/svgs/brake-rotor.svg`, `assets/svgs/brake-caliper.svg`
    - Same conventions as Engine Bay diagrams
    - _Requirements: 5.2, 11.1_

- [ ] 13. Checkpoint — all pages and assets present
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 14. Accessibility audit and cross-page validation
  - [ ] 14.1 Verify ARIA landmark roles across all 13 pages
    - Ensure every page has `role="navigation"` on the nav bar and `role="main"` on primary content
    - Ensure all non-decorative `<svg>` and `<img>` elements have non-empty `alt`/`aria-label`; decorative SVGs have `aria-hidden="true"`
    - Ensure all interactive elements (`.card`, nav links, hamburger, back button, `.card__visual`) are natively focusable or have `tabindex="0"` with appropriate `role`; keyboard activation works (Enter/Space)
    - _Requirements: 11.1, 11.3, 11.5_

  - [ ]* 14.2 Write property tests for accessibility invariants
    - Across all 13 HTML pages: assert no `<img>` has empty `alt`; assert no non-decorative SVG is missing `aria-label`; assert all `.card` anchors are natively focusable; assert `.nav-hamburger` is a `<button>`
    - **Property 17: Every non-decorative image and SVG has a non-empty alt attribute**
    - **Property 19: All interactive elements are keyboard reachable and activatable**
    - **Validates: Requirements 11.1, 11.3**

  - [ ]* 14.3 Write property test for keyboard focus on detail page load
    - For each detail page, simulate DOMContentLoaded; assert `document.activeElement` is the `h1.detail-title` element
    - **Property 20: Keyboard focus lands on h1 on detail page load**
    - **Validates: Requirements 11.4**

- [ ] 15. Responsive design and overflow validation
  - [ ] 15.1 Verify no horizontal overflow at all breakpoints
    - Check `index.html` renders without horizontal scrollbar at 320px, 479px, 480px, 767px, 768px, 1023px, 1024px, 1440px viewport widths
    - Check each detail page renders without horizontal overflow at 320px–767px
    - Confirm hamburger menu appears below 768px; nav links appear above 768px
    - _Requirements: 10.1, 10.2, 10.4, 10.5_

  - [ ]* 15.2 Write property test for no horizontal overflow
    - For `index.html` and all detail pages at simulated viewport widths ≥ 320px, assert `document.body.scrollWidth ≤ document.documentElement.clientWidth`
    - **Property 15: No horizontal overflow on any supported viewport width**
    - **Property 16: Detail pages are readable without horizontal overflow at mobile widths**
    - **Validates: Requirements 10.1, 10.5**

- [ ] 16. Smoke tests and static delivery validation
  - [ ] 16.1 Write file structure smoke test
    - Assert all 12 `components/*.html` files exist on disk
    - Assert all 12 `assets/svgs/*.svg` files exist on disk
    - Assert `css/tokens.css`, `css/shared.css`, `css/index.css`, `css/detail.css` exist
    - Assert `js/nav.js`, `js/scroll.js`, `js/tooltip.js`, `js/detail.js` exist
    - _Requirements: 1.1, 5.1, 5.6_

  - [ ] 16.2 Write static-delivery smoke test
    - Parse all `.js` files in `js/` and assert no `fetch(`, no `XMLHttpRequest`, no `import(` dynamic imports
    - Assert no `<script src="…">` in any HTML file references a non-HTTPS or non-whitelisted external URL
    - Assert the only external stylesheet/font CDN reference is Google Fonts (`fonts.googleapis.com`)
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [ ] 17. Final checkpoint — all tests pass, full integration review
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints (tasks 8, 13, 17) ensure incremental validation at meaningful milestones
- Property tests use [fast-check](https://github.com/dubzzz/fast-check) with jsdom; run via Node.js (`node --test` or a lightweight runner)
- Unit tests are example-based; smoke tests validate file structure and static delivery constraints
- All animation keyframes must use only `transform` and `opacity` (Property 22); `box-shadow` and `border-color` transitions on hover are acceptable (repaint, not layout)
- SVG diagrams may be placeholder-labeled SVGs if detailed illustrations are out of scope — the site will still satisfy Req 5.2

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "3.1"] },
    { "id": 2, "tasks": ["2.2", "3.2", "4.1", "10.1", "10.2"] },
    { "id": 3, "tasks": ["3.3", "4.2", "5.1", "5.2", "6.1", "7.1", "7.2", "9.1"] },
    { "id": 4, "tasks": ["5.3", "6.2", "6.3", "7.3", "7.4", "9.2", "9.3", "9.4", "10.3", "11.1", "11.2", "12.1", "12.2"] },
    { "id": 5, "tasks": ["11.3", "11.4", "14.1", "15.1", "16.1", "16.2"] },
    { "id": 6, "tasks": ["14.2", "14.3", "15.2"] }
  ]
}
```
