# The Evasive Scrollbar — Dumbathon UX Comparison Lab

An interactive A/B comparison demo for **Dumbathon**, demonstrating the difference between a merely hostile anti-UX pattern (**Tab 1: Simple — Instant Teleport**) and an over-engineered, charismatic anti-UX pattern (**Tab 2: Better — Bipedal Running Scrollbar**).

## Live Demo

Once GitHub Pages is enabled on the repository, the live site is hosted at:
**https://cheese-cheese.github.io/EvasiveScrollbar/**

### GitHub Pages Setup

1. Push this repository to `https://github.com/Cheese-Cheese/EvasiveScrollbar` on the `main` branch.
2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions** (the included [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) workflow runs the automated test suite before deploying) — or choose **Deploy from a branch** (`main`, `/ (root)`).
4. Wait ~1 minute and open `https://cheese-cheese.github.io/EvasiveScrollbar/`.

## Features

- **Tab 1 — Simple (Instant Teleport):** Thick Windows 95/98-style scrollbar that snaps instantaneously to the opposite edge (`115px` trigger radius, `150ms` cooldown) and shows a plain wheel-violation toast.
- **Tab 2 — Better (Running Scrollbar):** 60fps `requestAnimationFrame` physics driven by a pure 5-state FSM (`IDLE → ALERT → RUNNING → BRAKING → SETTLING`), complete with dust puffs, ambush reversals, dual live-switchable leg rigs (**A: Bottom-Quarter Split** and **B: Protruding Feet**), emergency siren alerts (with inline animated SVG fallback), and a live-tracking blinking directional arrow.
- **Functional Scrolling:** Catching and dragging the beveled thumb, clicking the dithered track, or holding the up/down arrows genuinely scrolls the ~4,200px Dumbathon narrative down to the `100%` payoff scorecard.
- **Secret Easter Egg:** There is a hidden Easter egg somewhere in the demo — good luck finding it.

## Running Locally

Because the app uses native ES2022 modules (`type="module"`), serve the project over HTTP rather than opening `index.html` via `file://`:

```bash
git clone https://github.com/Cheese-Cheese/EvasiveScrollbar.git
cd EvasiveScrollbar
python -m http.server 8080
```

*(Use `python3 -m http.server 8080` on macOS/Linux if `python` is not mapped to Python 3.)*

Then open `http://localhost:8080/` in a desktop browser.

## Automated Test Suite

Requires Node.js 18+ (zero external npm dependencies):

```bash
npm test
```

Or run directly with Node's built-in test runner:

```bash
node --test tests/*.test.js
```

## License & Asset Attribution

- **Source Code:** Licensed under the [MIT License](./LICENSE).
- **Third-Party Media (`assets/siren.gif`):** [`File:Emergency Light.gif`](https://commons.wikimedia.org/wiki/File:Emergency_Light.gif) by **Alex2564**, licensed under [Creative Commons Attribution-Share Alike 3.0 (CC BY-SA 3.0)](https://creativecommons.org/licenses/by-sa/3.0/), used unmodified.
- **Runtime Dependencies:** Zero external npm or CDN runtime dependencies.
