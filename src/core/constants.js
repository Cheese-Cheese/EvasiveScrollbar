/**
 * Core immutable configuration constants for The Evasive Scrollbar demo.
 * @module core/constants
 */

export const CONFIG = Object.freeze({
  SCROLLBAR_WIDTH: 28,           // Thick, bold retro Windows width (px)
  EDGE_MARGIN: 14,               // Gap from left/right viewport edges (px)
  HEADER_HEIGHT: 64,             // Top nav bar height (px)
  BOTTOM_MARGIN: 14,             // Gap from bottom edge (px)
  LEG_CLEARANCE_BOTTOM: 44,      // Extra bottom clearance so Tab 2 protruding legs never clip
  MIN_THUMB_HEIGHT: 48,          // Minimum thumb height so it remains grabbable (px)

  // Tab 1 (Instant Teleport)
  TELEPORT_RADIUS: 115,          // Distance (px) triggering instant jump
  TELEPORT_COOLDOWN_MS: 150,     // Debounce cooldown after jump

  // Tab 2 (Running Scrollbar)
  ALERT_RADIUS: 215,             // Legs pop out & nervous shake begins (px)
  ALERT_HYSTERESIS: 20,          // Extra distance required before relaxing back to IDLE
  PANIC_RADIUS: 125,             // Sprint begins (px)
  AMBUSH_RADIUS: 85,             // Distance ahead of bar triggering mid-run reversal
  AMBUSH_MAX_PROGRESS: 0.65,     // Max fraction of run progress eligible for ambush reversal
  RUN_BASE_SPEED: 1450,          // Horizontal speed (px/sec)
  RUN_PANIC_BOOST: 1.35,         // Multiplier if user chases closely mid-run or ambushes
  BRAKE_DISTANCE: 48,            // Last N px before target triggers skid-brake
  SETTLE_DURATION_MS: 240,       // Time to retract legs after stopping
  DUST_SPAWN_INTERVAL_MS: 55,    // Dust puff emission cadence while running

  // Scroll controls
  ARROW_SCROLL_STEP_PX: 120,     // Single click scroll distance on up/down buttons
  TRACK_PAGE_RATIO: 0.85,        // Page jump ratio when clicking track above/below thumb

  // Wheel Guard Overlays
  WHEEL_DEBOUNCE_MS: 400,        // Debounce burst wheel events so 1 flick = 1 violation
  TOAST_SIMPLE_MS: 2500,         // Tab 1 plain toast visibility duration
  ALERT_BETTER_MS: 3500,         // Tab 2 siren + blinking arrow duration
  SIREN_GIF_URLS: Object.freeze([
    './assets/siren.gif'
  ])
});
