# Spec-Driven Development (SDD) Specification

## Project: Dumbathon UX Comparison Demo — "The Evasive Scrollbar"

**Document Status:** `v1.0.0 — Ready for Automated Code Generation`

**Paradigm:** Spec-Driven Development (SDD) — Single Source of Truth (SSOT)

**Target Stack:** Vanilla HTML5, CSS3, ES2022 Modules (Zero External UI/Animation Frameworks)

**Target Hosting:** GitHub Pages (`https://<username>.github.io/<repo-name>/`)

## 0. Agent Execution Contract (Read First)

This document is the **Single Source of Truth (SSOT)** governing all code generation, verification, and deployment for this project. Any AI coding agent consuming this specification **MUST** adhere to the following operational rules:

1. **Spec Primacy:** Implement **exactly** what is specified in Sections 1 through 4. Do not invent unrequested frameworks, build tools, or third-party animation libraries.

2. **Modular Granularity:** Keep every module strictly within its defined file and interface contract (Section 2.1). If a module fails a test in Section 4, regenerate only the failing module or flag the spec gap to the human architect.

3. **Zero Native Browser Dialogs:** `window.alert()`, `window.confirm()`, and `window.prompt()` are **strictly forbidden** anywhere in the codebase. All user notifications must be styled, in-page DOM components.

4. **Verification Gate:** Code generation is not complete until every automated and static test case in Section 4 passes.

5. **Design-Implementation Loop:** If an ambiguity or edge case is discovered during generation, document it under a `SPEC_FEEDBACK.md` note rather than silently deviating from the blueprint.

## 1. Phase 1 — Requirement Gathering

### 1.1 Project Purpose & Context

This web application is an interactive A/B comparison demo built for **Dumbathon** (a rule-breaking hackathon celebrating intentionally anti-UX ideas). Its goal is to teach participants the difference between a *merely frustrating* anti-pattern and a *delightfully crafted* anti-pattern by letting them compare two evasive vertical scrollbars side by side via tabs.

### 1.2 Functional Requirements

| ID | Category | Requirement Description | 
| ----- | ----- | ----- | 
| **FR-01** | **Navigation Tabs** | Provide a persistent top header with two clearly labeled comparison tabs: **Tab 1: Simple (Instant Teleport)** and **Tab 2: Better (Running Scrollbar)**. Switching tabs resets the scrollbar cleanly to its starting position on the **left** edge without reloading the page. | 
| **FR-02** | **Retro Windows Scrollbar Aesthetic** | Hide the native browser vertical scrollbar (`scrollbar-width: none`, `::-webkit-scrollbar { display: none }`). Render a custom, thick (`26px` wide), bold **classic Windows 95/98-style** vertical scrollbar featuring 3D beveled borders, a dithered track, top/bottom arrow buttons, and a bold draggable beveled thumb. | 
| **FR-03** | **Functional Scrolling** | Despite evading the cursor, the custom scrollbar must be **genuinely functional**: if a user manages to catch and drag the thumb, click the track, or click the up/down arrow buttons, the page viewport scrolls accurately and smoothly in sync with the thumb's vertical offset. | 
| **FR-04** | **Tab 1 — Instant Teleport Behavior** | On Tab 1, the scrollbar starts pinned to the **left** side. When the cursor moves within the proximity threshold (`115px` of the scrollbar bounding box), the scrollbar instantly teleports (`0ms` transition) to the opposite side (left to right, or right to left) with a short debounce cooldown (`150ms`) to prevent flicker. | 
| **FR-05** | **Tab 2 — Bipedal Running Behavior** | On Tab 2, the scrollbar starts pinned to the **left** side looking normal. As the cursor approaches an **Alert Zone** (`210px`), the entire scrollbar sprouts legs and shows anticipation. When the cursor enters the **Panic Zone** (`125px`), the scrollbar leans forward and **runs** across the viewport on its feet to the opposite side, kicking up dust puffs, braking with a lean-back skid, and tucking its legs away upon arrival. | 
| **FR-06** | **Tab 2 — Dual Leg Rig Variants (Architect Preview Toggle)** | Implement **both** leg attachment styles for Tab 2 and expose a compact **"Leg Style" selector pill** inside Tab 2's control bar so the human architect can compare and later decide which one stays:  • **Variant A (`bottom-quarter`):** The bottom \~25% of the scrollbar body splits/morphs into two blocky Win95-beveled legs with feet that stride.  • **Variant B (`protruding-feet`):** Two bold cartoon legs with sneakers/shoes protrude downward from beneath the bottom edge of the intact scrollbar frame and retract back underneath when idle. | 
| **FR-07** | **Scroll Wheel & Key Lock** | Intercept `wheel` events (and optional keyboard scroll keys `ArrowUp`, `ArrowDown`, `PageUp`, `PageDown`, `Space`) using `preventDefault()` so users are forced to interact with the custom scrollbar. Provide an optional small dev/presenter override toggle only if explicitly needed, defaulting to **locked**. | 
| **FR-08** | **Tab 1 — Wheel Violation Message** | On Tab 1, attempting to scroll via mouse wheel displays a simple, plain, non-blocking in-page toast message for `2.5` seconds: *"Can't use scroll wheel. Use the scrollbar."* No animations, images, or fanfare. | 
| **FR-09** | **Tab 2 — Wheel Violation Siren & Blinking Arrow** | On Tab 2, attempting to scroll via mouse wheel displays a dramatic, non-blocking in-page alert banner for `3.5` seconds containing:  1\. At least one **flashing police/emergency siren GIF loaded from a reliable public internet URL** (plus a mandatory CSS/SVG animated red-and-blue siren fallback if the remote GIF fails to load).  2\. Bold warning text (e.g., *"SCROLL WHEEL FORBIDDEN! USE THE SCROLLBAR!"*).  3\. A **large blinking directional arrow** that dynamically points directly toward the scrollbar's **current** side (points Left when scrollbar is on the left; flips to point Right when scrollbar is on the right, updating live if the scrollbar runs while the alert is visible). | 
| **FR-10** | **Mobile / Touch Recommendation Notice** | On mobile or coarse-pointer devices (`pointer: coarse` or viewport width `<= 768px`), display a styled, dismissible in-page classic Win95 dialog window (never `alert()`) recommending the user try **"running" this demo on a PC** (highlighting the pun on "running") for the full mouse-chase experience. Include a `"Continue Anyway"` dismiss button. | 
| **FR-11** | **Scrollable Bait Content** | Populate the page body with at least `4000px` of entertaining, tongue-in-cheek Dumbathon content ("The Secret to Winning Dumbathon is at the bottom of this page") with progress milestones (`25%`, `50%`, `75%`, `100%`) and a celebratory payoff card at the bottom to reward users who successfully scroll down. | 
| **FR-12** | **Live Comparison Telemetry** | Display a subtle, compact telemetry strip in the header tracking per-tab `Escapes` (times the scrollbar evaded the cursor), `Wheel Violations`, and `Scroll Progress (%)`. | 

### 1.3 Non-Functional Requirements

| ID | Constraint | Specification | 
| ----- | ----- | ----- | 
| **NFR-01** | **Zero Complex Dependencies** | Pure HTML5, CSS3, and native ES Modules (`type="module"`). No React, Vue, GSAP, Tailwind build steps, or Webpack/Vite bundlers required for runtime. | 
| **NFR-02** | **Frame Performance** | Tab 2 running animations must run at `60fps` using `requestAnimationFrame` with frame-rate-independent delta time (`dt`) and GPU-composited `transform` properties (`translate3d`, `rotate`, `scaleY`) rather than mutating `left`/`top` per frame. | 
| **NFR-03** | **GitHub Pages Path Hygiene** | All internal script, stylesheet, and asset references must use **relative paths** (`./styles/...`, `./src/...`) so the app functions identically at both root domains and project subpaths (`username.github.io/repo-name/`). | 
| **NFR-04** | **Resilience of Remote Media** | External siren GIF URLs in Tab 2 must implement an `onerror` handler that swaps seamlessly to an inline animated CSS/SVG siren so broken image icons never appear. | 
| **NFR-05** | **Window Resize Safety** | Resizing the browser window must immediately recalculate the scrollbar's left/right target X coordinates and thumb height without stranding the scrollbar off-screen. | 
| **NFR-06** | **Testability** | Pure geometry, proximity, state-machine transitions, and scroll-ratio math must be isolated from DOM APIs so they can be executed headlessly via Node's built-in test runner (`node --test`). | 

## 2. Phase 2 — Architectural Design

### 2.1 Repository & Modular Directory Structure

To honor SDD's **Modular Granularity** principle, the codebase is split into small, single-responsibility modules.

```
dumbathon-scrollbar-demo/
├── index.html                        # Entry HTML shell, header tabs, bait container, modal mount
├── styles/
│   ├── base.css                      # Reset, typography, Dumbathon layout, telemetry bar, mobile modal
│   ├── win95-scrollbar.css           # Classic thick/bold Windows 95/98 3D bevel scrollbar styles
│   ├── leg-rigs.css                  # Variant A (bottom-quarter) & Variant B (protruding) animations + dust puffs
│   └── wheel-overlays.css            # Tab 1 plain toast + Tab 2 siren banner & blinking directional arrow
├── src/
│   ├── main.js                       # App bootstrapper & module wiring
│   ├── core/
│   │   ├── constants.js              # Tunable physics, thresholds, dimensions, siren URLs
│   │   ├── geometry.js               # Pure math: point-to-rect distance, scroll ratio, clamp (DOM-free)
│   │   └── stateMachine.js           # Pure 5-state runner FSM transition engine (DOM-free)
│   └── modules/
│       ├── tabController.js          # Tab 1 / Tab 2 switching & per-tab telemetry management
│       ├── scrollbarEngine.js        # Custom Win95 scrollbar rendering, thumb drag, arrows, scroll sync
│       ├── teleportBehavior.js       # Tab 1 instant left-to-right teleportation controller
│       ├── runningBehavior.js        # Tab 2 rAF physics loop, ambush handling, dust particle spawner
│       ├── legRigRenderer.js         # Renders & toggles Variant A vs Variant B leg rigs
│       ├── wheelGuard.js             # Intercepts wheel/keys; renders Tab 1 toast vs Tab 2 siren+arrow
│       ├── mobileNotice.js           # Coarse-pointer / small-screen detection & Win95 PC-run modal
│       └── baitContent.js            # Generates scrollable Dumbathon milestone content & victory payoff
├── tests/
│   ├── geometry.test.js              # Unit tests for distance, clamping, thumb math
│   ├── stateMachine.test.js          # Unit tests for all 5 runner states & ambush reversals
│   └── staticAudit.test.js           # Verifies zero alert/confirm/prompt & relative paths only
├── .github/
│   └── workflows/
│       └── deploy.yml                # CI quality gate (runs node --test) + GitHub Pages deploy
├── DUMBATHON_SDD_SPEC.md             # This SSOT specification document
└── README.md                         # Brief project overview & live GitHub Pages link

```

### 2.2 Module Isolation & Data Flow Diagram

```
                        ┌──────────────────────┐
                        │     src/main.js      │  (Orchestrator)
                        └──────────┬───────────┘
        ┌──────────────┬───────────┼───────────┬───────────────┐
        ▼              ▼           ▼           ▼               ▼
┌──────────────┐ ┌───────────┐ ┌────────┐ ┌──────────┐ ┌──────────────┐
│tabController │ │wheelGuard │ │mobile  │ │bait      │ │scrollbar     │
│(Mode: A | B) │ │(Toast /   │ │Notice  │ │Content   │ │Engine (Win95)│
└──────┬───────┘ │Siren+Arr) │ └────────┘ └──────────┘ └──────┬───────┘
       │         └─────▲─────┘                                │
       │               │ reads live side/X                    │ exposes DOM rect
       ▼               │                                      │ & setX(x, tilt)
┌──────────────────────┴──────────────────────────────────────▼───────┐
│                  Active Behavior Controller (Swappable)             │
│  ┌──────────────────────────────┐  ┌─────────────────────────────┐  │
│  │ MOD-03: teleportBehavior.js  │  │ MOD-04: runningBehavior.js  │  │
│  │ (Tab 1: Instant Snap)        │  │ (Tab 2: rAF Physics + FSM)  │  │
│  └──────────────────────────────┘  └──────────────┬──────────────┘  │
└───────────────────────────────────────────────────┼─────────────────┘
                                                    ▼
                                     ┌─────────────────────────────┐
                                     │ MOD-05: legRigRenderer.js   │
                                     │ (Variant A | Variant B)     │
                                     └─────────────────────────────┘

```

### 2.3 Shared Data Models (Schemas)

```
/**
 * @typedef {'simple' | 'better'} TabMode
 * @typedef {'left' | 'right'} ScrollbarSide
 * @typedef {'bottom-quarter' | 'protruding-feet'} LegVariant
 * @typedef {'IDLE' | 'ALERT' | 'RUNNING' | 'BRAKING' | 'SETTLING'} RunnerState
 */

/**
 * @typedef {Object} TelemetryStats
 * @property {number} escapes          // Number of times scrollbar evaded cursor
 * @property {number} catches          // Number of successful thumb grab starts
 * @property {number} wheelViolations  // Number of blocked mouse-wheel attempts
 */

/**
 * @typedef {Object} AppState
 * @property {TabMode} activeTab
 * @property {LegVariant} legVariant
 * @property {ScrollbarSide} currentSide
 * @property {number} currentX         // Current horizontal translateX in px
 * @property {boolean} isDragging      // True while user holds thumb/arrows
 * @property {boolean} wheelLocked     // Default: true
 * @property {Record<TabMode, TelemetryStats>} stats
 */

```

## 3. Phase 3 — Detailed System Specification (Module Blueprints)

### 3.1 Core Constants (`src/core/constants.js`)

Define all magic numbers in one immutable module:

```
export const CONFIG = Object.freeze({
  SCROLLBAR_WIDTH: 28,           // Thick, bold retro Windows width (px)
  EDGE_MARGIN: 14,               // Gap from left/right viewport edges (px)
  HEADER_HEIGHT: 64,             // Top nav bar height (px)
  BOTTOM_MARGIN: 14,             // Gap from bottom edge (px)
  MIN_THUMB_HEIGHT: 48,          // Minimum thumb height so it remains grabbable (px)

  // Tab 1 (Instant Teleport)
  TELEPORT_RADIUS: 115,          // Distance (px) triggering instant jump
  TELEPORT_COOLDOWN_MS: 150,     // Debounce cooldown after jump

  // Tab 2 (Running Scrollbar)
  ALERT_RADIUS: 215,             // Legs pop out & nervous shake begins (px)
  PANIC_RADIUS: 125,             // Sprint begins (px)
  RUN_BASE_SPEED: 1450,          // Horizontal speed (px/sec)
  RUN_PANIC_BOOST: 1.35,         // Multiplier if user chases closely mid-run
  BRAKE_DISTANCE: 48,            // Last N px before target triggers skid-brake
  SETTLE_DURATION_MS: 240,       // Time to retract legs after stopping
  DUST_SPAWN_INTERVAL_MS: 55,    // Dust puff emission cadence while running

  // Wheel Guard Overlays
  TOAST_SIMPLE_MS: 2500,         // Tab 1 plain toast visibility duration
  ALERT_BETTER_MS: 3500,         // Tab 2 siren + blinking arrow duration
  SIREN_GIF_URLS: [
    'https://media.tenor.com/M1B3t1X5rAAAAAAC/siren-alert.gif',
    'https://upload.wikimedia.org/wikipedia/commons/c/c8/Police_siren_animated.gif'
  ]
});

```

### 3.2 Pure Math Module (`src/core/geometry.js`)

Must contain **zero DOM references** for unit testing:

1. **`pointToRectDistance(px, py, rect)`**
   Given pointer coordinates $(p_x, p_y)$ and rectangle `{ left, right, top, bottom }`:
   

   $$
   dx = \max(\text{rect.left} - p_x,\; 0,\; p_x - \text{rect.right})
   $$

   $$
   dy = \max(\text{rect.top} - p_y,\; 0,\; p_y - \text{rect.bottom})
   $$

   $$
   d = \sqrt{dx^2 + dy^2}
   $$

   
   Returns $d$. When the cursor is inside the rectangle, $d = 0$.

2. **`getSideTargetX(side, viewportWidth, barWidth, margin)`**

   * If `side === 'left'`, returns `margin`.

   * If `side === 'right'`, returns `Math.max(margin, viewportWidth - barWidth - margin)`.

3. **`computeThumbMetrics(scrollTop, scrollHeight, clientHeight, trackHeight, minThumbHeight)`**

   * Computes proportional `thumbHeight` clamped to `[minThumbHeight, trackHeight]`.

   * Computes `thumbTop` mapped cleanly from `[0, scrollHeight - clientHeight]` to `[0, trackHeight - thumbHeight]`.

   * Safely returns `{ thumbHeight: trackHeight, thumbTop: 0 }` when `scrollHeight <= clientHeight`.

### 3.3 Pure Runner Finite State Machine (`src/core/stateMachine.js`)

Must contain **zero DOM references**. Governs Tab 2's 5 states:

| Current State | Condition / Event | Next State | Side Effect / Output Command | 
| ----- | ----- | ----- | ----- | 
| `IDLE` | `distance <= ALERT_RADIUS && !isDragging` | `ALERT` | Emit `legsVisible: true`, `tremor: true` | 
| `ALERT` | `distance > ALERT_RADIUS + 20` (hysteresis) | `IDLE` | Emit `legsVisible: false`, `tremor: false` | 
| `ALERT` or `IDLE` | `distance <= PANIC_RADIUS && !isDragging` | `RUNNING` | Flip `targetSide` (`left` to `right` or `right` to `left`), emit `running: true`, `facingDir` | 
| `RUNNING` | Cursor intercepts ahead of bar (`distance < 85`) while bar has traveled `< 65%` of screen width | `RUNNING` | **Ambush Reversal:** Flip `targetSide` back to origin and apply `RUN_PANIC_BOOST` (limit to 1 reversal per run cycle to prevent infinite jitter) | 
| `RUNNING` | `Math.abs(targetX - currentX) <= BRAKE_DISTANCE` | `BRAKING` | Emit `braking: true`, lean backward (`-10deg * facingDir`) | 
| `BRAKING` | `Math.abs(targetX - currentX) <= 1` | `SETTLING` | Snap `currentX = targetX`, start `SETTLE_DURATION_MS` timer, emit final brake dust puff | 
| `SETTLING` | `elapsed >= SETTLE_DURATION_MS` | `IDLE` | Retract legs (`legsVisible: false`), increment `escapes` counter | 
| Any non-`IDLE` | `isDragging === true` | `IDLE` | Freeze position immediately so the user is rewarded for catching it | 

### 3.4 MOD-02: Retro Windows 95/98 Scrollbar (`src/modules/scrollbarEngine.js` & `styles/win95-scrollbar.css`)

#### Visual Specification (Thick & Bold Classic Windows Look)

* **Container:** Fixed positioning (`position: fixed; top: 76px; bottom: 18px; left: 0; width: 28px; z-index: 900;`). Positioned horizontally exclusively via `transform: translate3d(Xpx, 0, 0) rotate(Rdeg)`.

* **Classic Win95 Color Palette:**

  * Base Face: `#c0c0c0`

  * Outer Top/Left Highlight: `#dfdfdf`

  * Inner Top/Left Highlight: `#ffffff`

  * Inner Bottom/Right Shadow: `#808080`

  * Outer Bottom/Right Shadow: `#000000`

  * Dithered Track Pattern: CSS repeating `2px x 2px` checkerboard of `#d4d0c8` and `#ffffff` (`background-image: conic-gradient(...)` or repeating linear gradients).

* **Anatomy (Top to Bottom):**

  1. **Outer Border:** Bold `2px solid #000000` framing or crisp Win95 sunken/raised frame so it pops unmistakably against the page.

  2. **Up Arrow Button (`28px x 26px`):** Raised 3D Win95 bevel button with a centered bold black upward triangle (`▲` rendered via crisp inline SVG or CSS border triangle). Pressed state inverts bevels (`inset`) and shifts glyph `1px` down-right.

  3. **Scroll Track (`flex: 1`):** Dithered checkerboard background housing the draggable thumb. Clicking track above/below thumb jumps scroll by `0.85 * clientHeight`.

  4. **Scroll Thumb (`width: 100%`, dynamic height `>= 48px`):** Raised 3D Win95 bevel block (`#c0c0c0` face, crisp white top-left highlight, `#808080` + `#000000` bottom-right shadow) with subtle embossed center grip lines for extra bold tactile clarity.

  5. **Down Arrow Button (`28px x 26px`):** Raised 3D Win95 bevel button with centered downward triangle.

#### Interaction Behavior

* **Thumb Drag:** On `pointerdown` on thumb, capture pointer (`setPointerCapture`), set `isDragging = true`, increment `catches` telemetry, and map vertical `pointermove` delta directly to `window.scrollTo()`. Release on `pointerup` / `pointercancel`.

* **Arrow Click:** Single click scrolls `120px`; holding pointer down continuously scrolls while held.

* **Sync:** Listen to `window.scroll` and `window.resize` to update thumb height and vertical offset.

### 3.5 MOD-05: Dual Leg Rig Renderer (`src/modules/legRigRenderer.js` & `styles/leg-rigs.css`)

**Critical Requirement:** Both variants must be fully implemented and switchable live inside Tab 2 via a clean segmented toggle in the Tab 2 sub-bar:
`Leg Style: [ A: Bottom-Quarter Split ] [ B: Protruding Feet ]`

#### Variant A: `bottom-quarter` (The Bottom 25% of the Scrollbar Morphs into Legs)

* **Visual Construction:**

  * The scrollbar wrapper is divided conceptually so that when `state === 'IDLE'`, it looks like one solid classic Win95 scrollbar from top to bottom.

  * When `ALERT` or `RUNNING` activates, the bottom `25%` of the scrollbar frame splits cleanly down its vertical centerline into **two thick, beveled Win95 rectangular legs** (`width: ~12px` each, matching `#c0c0c0` with black/white 3D borders) with tiny blocky Win95-styled feet protruding forward in the direction of travel (`scaleX(1)` when moving right, `scaleX(-1)` when moving left).

  * The upper `75%` of the scrollbar retains the up-arrow, track, and thumb (compressing smoothly via flexbox/CSS transitions during the run, then restoring seamlessly to `100%` when `IDLE`).

* **Animation:**

  * `ALERT`: Split seam opens (`2px` gap), feet pop out slightly, knees flex with a subtle `2px` vertical bounce.

  * `RUNNING`: Left and right bottom-quarter legs swing in alternating `+/- 32deg` pendulum arcs (`animation-duration: 0.22s`, `180deg` out of phase) while the upper body leans `10deg` forward and bobs vertically by `4px` on each footstrike.

  * `BRAKING`: Front leg plants forward at `25deg`, body leans back `-10deg`.

#### Variant B: `protruding-feet` (Cartoon Legs Sprout Beneath the Intact Scrollbar)

* **Visual Construction:**

  * The entire classic Win95 scrollbar frame (`100%` intact, including the bottom arrow button) stays whole.

  * An inline SVG leg rig (`width: 44px`, `height: 36px`) is anchored directly to the bottom edge of the scrollbar (`position: absolute; top: 100%; left: 50%; transform: translateX(-50%)`).

  * Contains two bold cartoon legs (thick `#111111` `3.5px` stroke limbs with chunky red-and-white or Win95-teal cartoon sneakers) and optional tiny expressive wide eyes near the top of the scrollbar that glance toward the cursor.

* **Animation:**

  * `IDLE`: Leg rig container has `transform: translateX(-50%) scaleY(0)` with `transform-origin: top center` and `opacity: 0` (completely hidden behind/inside the bottom edge).

  * `ALERT`: Pops out with spring easing (`cubic-bezier(0.34, 1.56, 0.64, 1)`) to `scaleY(1)`, `opacity: 1`, accompanied by a nervous horizontal tremor (`+/- 1.5px`).

  * `RUNNING`: Legs cycle rapidly (`0.18s` per stride) with knee bend and sneaker lift; rig flips horizontally (`scaleX(facingDir)`) so toes always point in the direction of travel.

  * `SETTLING`: Smoothly retracts (`scaleY(0)`) back under the scrollbar bottom edge.

#### Shared Dust Puff Particles (Both Variants)

* While in `RUNNING` or `BRAKING`, emit small lightweight `<div>` puffs (`10px–18px` circles, soft gray `#d0d0d0` with retro pixelated/dotted shadow) positioned at the scrollbar's feet.

* Each puff animates outward opposite to travel direction, scales up, fades to `opacity: 0` over `380ms`, and removes itself cleanly from the DOM (`animationend` listener) to guarantee zero memory leaks.

### 3.6 MOD-06: Wheel Guard & Enforcement Overlays (`src/modules/wheelGuard.js` & `styles/wheel-overlays.css`)

#### Interception Rules

* Attach `{ passive: false }` listener on `window` for `wheel`.

* When `wheelLocked === true` and `Math.abs(e.deltaY) > 0`:

  1. Call `e.preventDefault()`.

  2. Increment `stats[activeTab].wheelViolations` (debounced by `400ms` per burst so one flick of a trackpad counts as 1 violation, not 40).

  3. Trigger the active tab's overlay and reset its auto-hide timer.

* Also intercept `keydown` for `ArrowUp`, `ArrowDown`, `PageUp`, `PageDown`, `Space` (unless focus is inside an input/button) with the same handler.

#### Tab 1 ("Simple") Overlay Specification

* **Style:** Minimal, flat, unadorned centered-bottom toast box (plain white/gray box, simple border, system sans-serif text).

* **Copy:** `"Can't use scroll wheel. Use the scrollbar."`

* **Duration:** Auto-dismisses after `2.5s` (`CONFIG.TOAST_SIMPLE_MS`). Repeated wheel events refresh the timer without stacking multiple toasts.

#### Tab 2 ("Better") Overlay Specification

* **Style:** High-energy, intentionally chaotic retro emergency alert banner anchored near the top-center of the viewport (`pointer-events: none` so it never blocks the user from chasing the scrollbar!).

* **Components:**

  1. **Flashing Siren GIFs (Left & Right of Banner Text):**

     * Render `<img>` elements sourcing `CONFIG.SIREN_GIF_URLS[0]`, falling back to `CONFIG.SIREN_GIF_URLS[1]` on first error, and if all remote URLs fail (e.g., offline), automatically swapping in an **inline animated SVG/CSS red-and-blue rotating siren dome** so the visual spectacle never breaks.

  2. **Warning Copy:** Bold flashing retro headline: `"STOP! SCROLL WHEEL DISABLED — USE THE SCROLLBAR!"`

  3. **Dynamic Blinking Directional Arrow:**

     * A bold, oversized blinking arrow indicator (`<---` or `--->`, styled in high-contrast bright yellow/red with black outline) rendered cleanly inside/beside the alert and/or floating near the scrollbar's vertical center.

     * **Dynamic Orientation Requirement:** Reads the scrollbar's **live** `currentSide` (`left` or `right`).

       * When scrollbar is on the `left`, arrow points **LEFT** (`←` SVG arrow) toward the left edge.

       * When scrollbar is on the `right`, arrow points **RIGHT** (`→` SVG arrow) toward the right edge.

       * If the scrollbar runs to the other side while the 3.5s alert is still visible, the arrow **flips immediately** to track its new side!

* **Duration:** Auto-dismisses after `3.5s` (`CONFIG.ALERT_BETTER_MS`).

### 3.7 MOD-07: Mobile Detection & In-Page Recommendation Modal (`src/modules/mobileNotice.js`)

* **Detection Criteria:** Trigger on initial load if:
  `window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768`

* **Never use `window.alert()`.** Render a custom in-page **classic Windows 95 Dialog Box** overlay (`role="dialog"`, `aria-modal="true"`) with:

  * Classic Win95 navy-blue title bar (`#000080`) with white bold text: `System Notice — Dumbathon Lab` and a small beveled `[X]` close button.

  * Bold retro warning/computer icon (inline SVG).

  * Body Copy:

    > **"Running" this demo on a PC is strongly recommended!**
    >
    > Touchscreens don't have a hovering mouse cursor — and our scrollbar needs a mouse pointer to spot you coming and run away. Open this link on a laptop or desktop for the full experience!

  * Action Button: Classic beveled Win95 button `[ Continue Anyway ]` that closes the modal cleanly and saves dismissal in `sessionStorage` so it doesn't nag repeatedly during the same session.

### 3.8 MOD-08: Dumbathon Bait Content (`src/modules/baitContent.js`)

* Renders a centered readable column (`max-width: 680px`, generous horizontal padding `>= 72px` on both sides so the thick scrollbar never obscures text on desktop).

* Total scrollable document height: **`~4200px`**.

* Content Narrative:

  * **Top Hero (`0%`):** Deadpan UX Research Lab intro explaining the A/B test between Design A (Simple) and Design B (Better), plus a teaser: *"Scroll all the way to the bottom to unlock the Certified Dumbathon Winner's Secret."*

  * **Milestones (`25%`, `50%`, `75%`):** Humorous anti-UX manifesto cards / Dumbathon judging criteria ("Rule #1: Never let the user feel comfortable", "Why personality beats plain hostility").

  * **Bottom Payoff (`100%`):** A celebratory retro trophy box congratulating the user for outsmarting the scrollbar, displaying their final `Escapes` vs `Catches` scorecard, and a `[ Back to Top ]` button.

## 4. Phase 4 — Test Specification (The Judge)

All generated code **MUST** pass the following automated test suites and manual verification gates before deployment.

### 4.1 Automated Test Suite (Run via `node --test`)

Because Node 18+ ships with a built-in test runner (`node:test` and `node:assert/strict`), zero npm dependencies are required to run automated quality control.

#### Suite A: `tests/geometry.test.js`

| Test ID | Function | Input | Expected Output / Assertion | 
| ----- | ----- | ----- | ----- | 
| **TC-01** | `pointToRectDistance` | Pointer inside rect `(15, 200)` with rect `{left:10, right:38, top:76, bottom:600}` | Returns `0` | 
| **TC-02** | `pointToRectDistance` | Pointer horizontally right of rect `(138, 200)` with `right: 38` | Returns `100` | 
| **TC-03** | `pointToRectDistance` | Pointer diagonally outside rect `(0, 0)` with `{left: 3, top: 4, right: 30, bottom: 100}` | Returns `5` | 
| **TC-04** | `getSideTargetX` | `side='left'`, `viewport=1200`, `width=28`, `margin=14` | Returns `14` | 
| **TC-05** | `getSideTargetX` | `side='right'`, `viewport=1200`, `width=28`, `margin=14` | Returns `1158` | 
| **TC-06** | `computeThumbMetrics` | `scrollTop=0`, `scrollHeight=4000`, `clientHeight=800`, `trackHeight=500`, `minThumb=48` | `thumbHeight === 100`, `thumbTop === 0` | 
| **TC-07** | `computeThumbMetrics` | `scrollTop=3200` (bottom), same dimensions | `thumbTop === 400` (`trackHeight - thumbHeight`) | 
| **TC-08** | `computeThumbMetrics` | Very tall page (`scrollHeight=50000`, `clientHeight=500`, `trackHeight=500`, `minThumb=48`) | `thumbHeight === 48` (enforces minimum grabbable size) | 

#### Suite B: `tests/stateMachine.test.js`

| Test ID | Scenario | Assertion | 
| ----- | ----- | ----- | 
| **TC-09** | Cursor enters Alert Zone (`distance = 180`, `< 215` and `> 125`) from `IDLE` | Transitions to `ALERT`, `legsVisible === true` | 
| **TC-10** | Cursor retreats (`distance = 250`) from `ALERT` | Transitions back to `IDLE`, `legsVisible === false` | 
| **TC-11** | Cursor enters Panic Zone (`distance = 100`, `<= 125`) while on `left` | Transitions to `RUNNING`, `targetSide === 'right'` | 
| **TC-12** | Bar approaches within `BRAKE_DISTANCE` (`<= 48px`) of target | Transitions to `BRAKING` | 
| **TC-13** | Bar reaches target (`<= 1px`), waits `SETTLE_DURATION_MS` | Transitions `BRAKING -> SETTLING -> IDLE`, increments `escapes` by `1` | 
| **TC-14** | User starts dragging (`isDragging = true`) during `ALERT` or `RUNNING` | Immediately freezes and transitions to `IDLE` without running away | 

#### Suite C: `tests/staticAudit.test.js`

| Test ID | Static Verification Check | Assertion | 
| ----- | ----- | ----- | 
| **TC-15** | Scan all `.js` and `.html` files for forbidden native dialogs (\`\\b(alert | confirm | 
| **TC-16** | Scan `index.html` and CSS files for root-absolute local asset paths (`href="/`, `src="/`) | `0` matches found (all local paths must be relative `./` for GitHub Pages subpath safety) | 

### 4.2 Interactive / Browser Acceptance Checklist

The agent (or human reviewer) must verify these in a live browser:

* \[ \] **AC-01:** Page loads on **Tab 1 (Simple)** with a thick, bold Win95 scrollbar on the **left** side.

* \[ \] **AC-02:** Moving the cursor near Tab 1's scrollbar teleports it instantaneously to the right edge, and approaching it there teleports it back to the left.

* \[ \] **AC-03:** Mouse wheel scrolling on Tab 1 is blocked and shows the plain `"Can't use scroll wheel. Use the scrollbar."` toast for \~2.5s.

* \[ \] **AC-04:** Switching to **Tab 2 (Better)** resets the scrollbar to the **left** side and reveals the `Leg Style` switcher (`Bottom-Quarter Split` vs `Protruding Feet`).

* \[ \] **AC-05:** Slowly approaching Tab 2's scrollbar triggers legs popping out (`ALERT`) before it bolts across the screen (`RUNNING`) with dust puffs and a skidding brake stop (`BRAKING`), then tucks legs away (`SETTLING -> IDLE`).

* \[ \] **AC-06:** Both Leg Style variants animate cleanly with zero visual glitches or clipped containers.

* \[ \] **AC-07:** Mouse wheel scrolling on Tab 2 is blocked and shows the dramatic siren GIF alert + blinking arrow pointing accurately at the scrollbar's **current** side (and flipping if the scrollbar runs to the opposite side).

* \[ \] **AC-08:** Blocking network access to the siren GIF triggers the inline animated siren fallback cleanly (no broken image icon).

* \[ \] **AC-09:** Catching and dragging the scrollbar thumb smoothly scrolls all the way to the `100%` Dumbathon payoff at the bottom.

* \[ \] **AC-10:** Opening DevTools mobile emulation (`390x844`, touch enabled) displays the classic Win95 in-page modal recommending `"running"` on a PC, dismissible via `Continue Anyway`.

## 5. Phase 5 — Automated Code Generation & GitHub Pages Deployment

### 5.1 Agent Build Order

When implementing this spec, the AI coding agent should build and verify in this exact incremental sequence:

1. Create core pure modules (`constants.js`, `geometry.js`, `stateMachine.js`) and run `node --test tests/geometry.test.js tests/stateMachine.test.js`.

2. Create `index.html`, `styles/*.css`, and `baitContent.js` + `scrollbarEngine.js` (verify classic Win95 look and drag-to-scroll).

3. Implement `teleportBehavior.js` and `tabController.js` (verify Tab 1).

4. Implement `legRigRenderer.js` (both variants) and `runningBehavior.js` (verify Tab 2).

5. Implement `wheelGuard.js` (Tab 1 toast + Tab 2 siren GIF with fallback & dynamic blinking arrow) and `mobileNotice.js`.

6. Run the full test suite (`node --test`) including `tests/staticAudit.test.js` and fix any failures before finalizing.

### 5.2 GitHub Pages (`*.github.io`) Deployment Instructions

Because this project uses **pure static files with zero build step** and relative paths, it deploys cleanly directly from the same GitHub repository to `https://<your-username>.github.io/<your-repo-name>/`.

#### Option A: Direct Deployment (Fastest — 1 Minute Setup)

1. Push the generated repository (with `index.html` at the repository root) to GitHub on the `main` branch:

   ```
   git init
   git add .
   git commit -m "Initial SDD implementation of Dumbathon evasive scrollbar demo"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   
   ```

2. On GitHub, open your repository and navigate to **Settings** -> **Pages** (in the left sidebar under *Code and automation*).

3. Under **Build and deployment**:

   * **Source:** Select `Deploy from a branch`.

   * **Branch:** Select `main` and folder `/ (root)`.

   * Click **Save**.

4. Wait \~60 seconds, then refresh the Settings -> Pages screen. Your live URL (`https://<your-username>.github.io/<your-repo-name>/`) will appear at the top.

#### Option B: Automated SDD CI/CD Pipeline (Recommended — Enforces Quality Control)

To integrate SDD's **Quality Control Principle** (tests must pass before publishing to `github.io`), the agent must generate `.github/workflows/deploy.yml` with the following exact specification:

```
name: SDD Test & Deploy to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  validate:
    name: SDD Quality Gate (Run Test Spec)
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"

      - name: Execute SDD Automated Test Specification
        run: node --test tests/*.test.js

  deploy:
    name: Deploy to GitHub Pages
    needs: validate
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Pages
        uses: actions/configure-pages@v5

      - name: Upload static site artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: "."

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4

```

**Enabling Option B on GitHub:**

1. Push the repository including `.github/workflows/deploy.yml`.

2. Go to **Settings** -> **Pages** -> **Build and deployment** -> **Source** and select **`GitHub Actions`**.

3. Every push to `main` will automatically run `node --test tests/*.test.js` first; if all SDD tests pass, GitHub automatically publishes the updated site to your `github.io` URL. If any test fails, the broken build is blocked from deploying.

#### Post-Deployment Verification

* Open `https://<your-username>.github.io/<your-repo-name>/` on a **desktop browser** and confirm zero `404` errors in the Network tab (confirming relative `./` paths work under the repo subpath).

* Open the same URL on a **phone** and confirm the classic Win95 `"running" on a PC` recommendation modal appears cleanly without triggering any browser native alert.