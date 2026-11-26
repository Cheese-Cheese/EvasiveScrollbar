/**
 * Tab 1 behavior controller: Instant 0ms teleportation to the opposite viewport side
 * whenever the cursor enters TELEPORT_RADIUS, with debounce cooldown.
 * @module modules/teleportBehavior
 */

import { CONFIG } from '../core/constants.js';
import { pointToRectDistance } from '../core/geometry.js';

/**
 * Create the Tab 1 instant-teleport scrollbar behavior controller.
 *
 * @param {Object} deps
 * @param {ReturnType<import('./scrollbarEngine.js').createScrollbarEngine>} deps.scrollbarEngine
 * @param {() => void} [deps.onEscape]
 * @param {(side: 'left' | 'right') => void} [deps.onSideChange]
 */
export function createTeleportBehavior({ scrollbarEngine, onEscape, onSideChange }) {
  let active = false;
  let currentSide = 'left';
  let lastTeleportAt = 0;

  function onPointerMove(e) {
    if (!active || scrollbarEngine.isDragging()) {
      return;
    }

    const now = performance.now();
    if (now - lastTeleportAt < CONFIG.TELEPORT_COOLDOWN_MS) {
      return;
    }

    const rect = scrollbarEngine.getBoundingRect();
    const distance = pointToRectDistance(e.clientX, e.clientY, rect);

    if (distance <= CONFIG.TELEPORT_RADIUS) {
      currentSide = currentSide === 'left' ? 'right' : 'left';
      lastTeleportAt = now;
      scrollbarEngine.snapToSide(currentSide);
      onSideChange?.(currentSide);
      onEscape?.();
    }
  }

  function start() {
    if (active) {
      return;
    }
    active = true;
    reset();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  function stop() {
    if (!active) {
      return;
    }
    active = false;
    window.removeEventListener('pointermove', onPointerMove);
  }

  function reset() {
    currentSide = 'left';
    lastTeleportAt = 0;
    scrollbarEngine.snapToSide('left');
    onSideChange?.('left');
  }

  function handleResize() {
    if (active) {
      scrollbarEngine.snapToSide(currentSide);
    }
  }

  return {
    start,
    stop,
    reset,
    handleResize,
    getSide: () => currentSide
  };
}
