# Requirements Document

## Introduction

A static, single-page educational website that explains the major components found in every car — focusing on engine bay components, wheels, and axles. The site uses only HTML, CSS, and JavaScript (no backend), and delivers a visually impressive, animated, and highly engaging experience. Users can explore what each component does through interactive visuals, smooth transitions, and clear educational content.

## Glossary

- **Site**: The static HTML/CSS/JS web page delivered as a standalone file or folder with no server-side processing.
- **Component_Card**: A visual UI element representing a single car component, showing its name, illustration, and description.
- **Explainer_Panel**: An expanded detail view that appears when a user selects a Component_Card, showing in-depth information about that component.
- **Engine_Bay**: The section of the car housing the engine and associated components (e.g., alternator, radiator, battery, belts, air filter).
- **Drivetrain_Section**: The section covering wheels, axles, differentials, and related components.
- **Hero_Section**: The full-width introductory section at the top of the page featuring the site title and a visual hook.
- **Navigation_Bar**: The fixed top navigation allowing users to jump to different component categories.
- **Scroll_Animation**: A CSS/JS-driven animation that triggers as a section enters the viewport during scrolling.
- **Tooltip**: A small overlay that appears on hover/tap, providing a brief definition or label for a component.
- **Progress_Indicator**: A visual element (e.g., scroll progress bar) showing how far through the page the user has scrolled.

---

## Requirements

### Requirement 1: Static Delivery

**User Story:** As a visitor, I want the site to load without any backend or server-side processing, so that it works when opened directly from a file system or hosted on any static host.

#### Acceptance Criteria

1. THE Site SHALL be composed exclusively of HTML, CSS, and JavaScript files with no server-side code or runtime dependencies.
2. THE Site SHALL function correctly when opened via the `file://` protocol and SHALL be compatible with all modern browsers (current stable and two prior major versions of Chrome, Firefox, Edge, and Safari).
3. THE Site SHALL use no external API calls that require authentication or dynamic server responses.
4. WHERE the Site references external resources (e.g., fonts or an icon set), those resources SHALL be limited to a single CDN-hosted source and SHALL be referenced via HTTPS URLs.

---

### Requirement 2: Hero Section

**User Story:** As a visitor, I want to see an impressive introductory section when I first land on the page, so that I am immediately engaged and understand the site's purpose.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the site title and a tagline of no more than 20 words describing the educational purpose of the site.
2. WHEN the page loads, THE Hero_Section SHALL animate the title and tagline into view using a CSS entrance animation with an `animation-duration` value set to exactly 1200ms.
3. THE Hero_Section SHALL include a background visual (SVG, CSS art, or static image) that covers the full width and height of the Hero_Section, depicting a car or engine bay scene.
4. WHEN the call-to-action element in the Hero_Section is activated, THE Site SHALL smooth-scroll to the Engine_Bay section with a scroll duration of 600ms.

---

### Requirement 3: Navigation Bar

**User Story:** As a visitor, I want a persistent navigation bar, so that I can quickly jump to any component category without scrolling manually.

#### Acceptance Criteria

1. THE Navigation_Bar SHALL remain fixed at the top of the viewport during scrolling.
2. THE Navigation_Bar SHALL contain links for at minimum: "Engine Bay", "Wheels & Axles", and "Drivetrain".
3. WHEN a Navigation_Bar link is activated, THE Site SHALL smooth-scroll to the corresponding section with a scroll duration of exactly 600ms. IF the user has `prefers-reduced-motion` enabled, THE Site SHALL instead perform an instant scroll with no animation.
4. WHEN the user scrolls such that a section's top edge crosses the upper half of the viewport, THE Navigation_Bar SHALL highlight the link corresponding to that section. IF the user has scrolled past all section top edges, THE Navigation_Bar SHALL highlight the link for the last section.
5. THE page layout SHALL offset all scroll targets by the Navigation_Bar's rendered height so that anchored section headings are not obscured beneath the Navigation_Bar.

---

### Requirement 4: Component Cards

**User Story:** As a learner, I want to browse car components as visual cards, so that I can get an overview of each component at a glance.

#### Acceptance Criteria

1. THE Site SHALL display Component_Cards for at minimum 12 distinct car components spanning engine bay, wheels, and axles.
2. EACH Component_Card SHALL display the component name, a visual representation (SVG icon or CSS illustration), and a summary of no more than 20 words.
3. WHEN a Component_Card enters the viewport during scrolling, THE Site SHALL trigger a Scroll_Animation that transitions the card from `opacity: 0` and a translated offset to its natural position, completing within 500ms.
4. WHEN a Component_Card is hovered (on pointer devices), THE Site SHALL apply a visual highlight effect (e.g., scale, shadow, or border glow) within 200ms. WHEN the hover ends, THE Site SHALL remove the highlight effect within 200ms.
5. THE Component_Cards SHALL be arranged in a responsive grid: 1 column on viewports narrower than 480px, 2 columns on viewports between 480px and 1023px, and 3 columns on viewports 1024px and wider.

---

### Requirement 5: Component Detail Page

**User Story:** As a learner, I want to click on a component card and be taken to a dedicated page for that component, so that I can explore in-depth information without leaving my place in the browsing flow obscured by a modal.

#### Acceptance Criteria

1. WHEN a Component_Card is activated (click or tap), THE Site SHALL navigate to a dedicated static HTML page for that component. Each component SHALL have its own page file (e.g., `components/engine-block.html`).
2. EACH Component Detail Page SHALL display the component's full name as a visible `<h1>` heading, a detailed description of at minimum 80 words, a description of its function in the car, and a visual diagram or SVG illustration. IF no diagram asset is available, THE Site SHALL display a labeled placeholder SVG in its place.
3. EACH Component Detail Page SHALL include a "Back" navigation control that, WHEN activated, returns the user to the main index page scrolled to the section containing that component's card.
4. WHEN a Component Detail Page loads, THE Site SHALL animate the page content into view with a CSS entrance animation completing within 400ms.
5. EACH Component Detail Page SHALL include the Navigation_Bar, allowing the user to jump to any section of the main page directly.
6. THE Component Detail Pages SHALL be fully static HTML files requiring no server-side processing, consistent with Requirement 1.

---

### Requirement 6: Tooltips

**User Story:** As a learner, I want brief labels to appear when I hover over component visuals, so that I can identify parts quickly without opening the full explainer.

#### Acceptance Criteria

1. WHEN the user hovers over (or long-presses on mobile) a component visual within a Component_Card, THE Site SHALL display a Tooltip showing the component name within 300ms. WHEN the user focuses a component visual via keyboard, THE Site SHALL also display the Tooltip within 300ms.
2. WHEN the hover, long-press, or keyboard focus ends, THE Site SHALL dismiss the Tooltip within 200ms.
3. THE Tooltip SHALL be positioned to avoid overflowing the viewport boundaries.
4. THE Site SHALL display at most one Tooltip at a time; showing a new Tooltip SHALL dismiss any currently visible Tooltip before the new one appears.

---

### Requirement 7: Scroll Progress Indicator

**User Story:** As a visitor, I want to see how far through the page I've scrolled, so that I have a sense of progress and remaining content.

#### Acceptance Criteria

1. THE Progress_Indicator SHALL be displayed as a horizontal bar at the top of the viewport, beneath or within the Navigation_Bar.
2. WHILE the user scrolls, THE Progress_Indicator SHALL update its fill width in real time, calculated as `scrollTop / (scrollHeight - viewportHeight) × 100%`, proportionally reflecting the scroll position.
3. THE Progress_Indicator SHALL reach 100% width only when `scrollTop` equals `scrollHeight - viewportHeight`. IF `viewportHeight` equals or exceeds `scrollHeight`, THE Progress_Indicator SHALL remain at 0% width and SHALL NOT reach 100%.

---

### Requirement 8: Engine Bay Section

**User Story:** As a learner, I want a dedicated section for engine bay components, so that I can understand what lives under the hood and what each part does.

#### Acceptance Criteria

1. THE Site SHALL include a section containing a visible heading element with the text "Engine Bay" and a unique Component_Card for each of the following distinct parts: engine block, radiator, alternator, battery, air filter, and serpentine belt.
2. THE Engine_Bay section SHALL include a section header with an introductory sentence of no more than 30 words explaining the role of the engine bay.
3. WHEN any part of the Engine_Bay section first enters the viewport during a page session, THE Site SHALL trigger a Scroll_Animation on the section header completing within 600ms. The animation SHALL fire once per page load and SHALL NOT re-trigger on subsequent scroll events.

---

### Requirement 9: Wheels & Axles Section

**User Story:** As a learner, I want a dedicated section for wheels and axles, so that I can understand how a car moves and transfers power to the ground.

#### Acceptance Criteria

1. THE Site SHALL include a section containing a visible heading element with the text "Wheels & Axles" and a unique, distinct Component_Card for each of the following parts: wheel, tire, axle shaft, wheel bearing, brake rotor, and brake caliper.
2. THE Drivetrain_Section SHALL include a section header with an introductory sentence of no more than 30 words explaining the role of wheels and axles.
3. WHEN any part of the Drivetrain_Section first enters the viewport during a page session, THE Site SHALL trigger a Scroll_Animation on the section header completing within 600ms. The animation SHALL fire once per page load and SHALL NOT re-trigger on subsequent scroll events.

---

### Requirement 10: Responsive Design

**User Story:** As a visitor on any device, I want the site to look and function well on all screen sizes, so that I can learn about car components whether I'm on a phone, tablet, or desktop.

#### Acceptance Criteria

1. THE Site SHALL render without horizontal scrollbars on viewports with a minimum width of 320px.
2. THE Navigation_Bar SHALL collapse into a hamburger-style menu on viewports narrower than 768px.
3. WHEN the hamburger menu is activated, THE Site SHALL toggle the navigation link list into view with an animation with `animation-duration` or `transition-duration` set to exactly 300ms.
4. THE Component_Cards SHALL stack to a single column on viewports narrower than 480px.
5. THE Component Detail Page SHALL be fully readable and usable on viewports narrower than 768px, with content reflow to a single column and no horizontal overflow.

---

### Requirement 11: Accessibility

**User Story:** As a visitor using assistive technology, I want the site to be navigable and understandable, so that the educational content is accessible to everyone.

#### Acceptance Criteria

1. THE Site SHALL provide an `alt` attribute for every `<img>` element and every non-decorative `<svg>` element; the attribute value SHALL describe the content or function of the image in one or more words and SHALL NOT be an empty string for non-decorative assets.
2. THE Site SHALL maintain a colour contrast ratio of at minimum 4.5:1 for text smaller than 18pt (or 14pt bold) and 3:1 for text at 18pt or larger (or 14pt bold or larger) between foreground text colour and the directly adjacent background colour, for all visible text.
3. ALL interactive elements (Component_Cards, close buttons, Navigation_Bar links, hamburger menu button) SHALL be reachable via the Tab key and SHALL be activatable via the Enter key or Space key as appropriate to the element role.
4. WHEN a Component Detail Page loads, keyboard focus SHALL be placed on the page's `<h1>` heading element.
5. THE Site SHALL include the following ARIA landmark roles: `role="navigation"` on the Navigation_Bar and `role="main"` on the primary content area of every page.

---

### Requirement 12: Performance

**User Story:** As a visitor, I want the page to load and animate smoothly, so that I have a fast and pleasant browsing experience.

#### Acceptance Criteria

1. THE Site SHALL reach a usable state — defined as above-the-fold content fully rendered and interactive — within 3 seconds on a connection speed of 25 Mbps, without any external resource dependencies beyond web-safe fonts or a single CDN-hosted icon set.
2. ALL Scroll_Animations SHALL exclusively use CSS `transform` and `opacity` properties, resulting in no layout recalculation or paint operations beyond compositing during animation playback.
3. THE Site SHALL sustain a minimum of 60 frames per second for all animations on the current stable and two prior major versions of Chrome, Firefox, Edge, and Safari on desktop.
4. IF the frame rate drops below 60 fps during any animation, THE Site SHALL NOT display visual artifacts, broken layout states, or jank visible to the user.
