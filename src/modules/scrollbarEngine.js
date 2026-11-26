/**
 * Custom classic Windows 95/98 vertical scrollbar renderer, thumb drag,
 * track jump, arrow button repeat scrolling, and viewport resize/scroll sync.
 * @module modules/scrollbarEngine
 */

import { CONFIG } from '../core/constants.js';
import {
  clamp,
  computeScrollRatio,
  computeThumbMetrics,
  getSideTargetX,
  thumbTopToScrollTop
} from '../core/geometry.js';

/**
 * Create and mount the Win95 scrollbar UI.
 *
 * @param {HTMLElement} mountEl
 * @param {Object} callbacks
 * @param {() => void} [callbacks.onCatchStart]
 * @param {(dragging: boolean) => void} [callbacks.onDragStateChange]
 * @param {(progressPct: number) => void} [callbacks.onScrollProgress]
 * @param {() => void} [callbacks.onResize]
 */
export function createScrollbarEngine(mountEl, callbacks = {}) {
  mountEl.innerHTML = `
    <aside
      class="win95-scrollbar"
      id="evasive-scrollbar"
      role="scrollbar"
      aria-orientation="vertical"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="0"
      aria-label="Evasive vertical page scrollbar"
    >
      <div class="scrollbar-stage" id="scrollbar-stage">
        <div class="bar-eyes" id="bar-eyes" aria-hidden="true">
          <span class="bar-eye"><span class="bar-pupil"></span></span>
          <span class="bar-eye"><span class="bar-pupil"></span></span>
        </div>

        <div class="scrollbar-body" id="scrollbar-body">
          <button
            type="button"
            class="win95-arrow win95-arrow--up"
            id="win95-arrow-up"
            aria-label="Scroll up"
            tabindex="-1"
          >
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <polygon points="6,3 11,9 1,9" />
            </svg>
          </button>

          <div class="win95-track" id="win95-track">
            <div class="win95-thumb" id="win95-thumb" role="slider" aria-label="Scrollbar thumb" tabindex="-1">
              <div class="win95-thumb-grip" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="win95-arrow win95-arrow--down"
            id="win95-arrow-down"
            aria-label="Scroll down"
            tabindex="-1"
          >
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <polygon points="1,3 11,3 6,9" />
            </svg>
          </button>
        </div>

        <div class="leg-rig-mount" id="leg-rig-mount" aria-hidden="true"></div>
      </div>
    </aside>
  `;

  const barEl = mountEl.querySelector('#evasive-scrollbar');
  const trackEl = mountEl.querySelector('#win95-track');
  const thumbEl = mountEl.querySelector('#win95-thumb');
  const upBtn = mountEl.querySelector('#win95-arrow-up');
  const downBtn = mountEl.querySelector('#win95-arrow-down');
  const legRigMount = mountEl.querySelector('#leg-rig-mount');
  const pupils = Array.from(mountEl.querySelectorAll('.bar-pupil'));
  const headerEl = document.getElementById('app-header');

  function syncHeaderClearance() {
    if (!headerEl) {
      return;
    }
    const headerHeight = Math.ceil(headerEl.getBoundingClientRect().height);
    if (headerHeight > 0) {
      document.body.style.setProperty('--bar-top', `${headerHeight + 12}px`);
      document.body.style.setProperty('--main-pad-top', `${headerHeight + 24}px`);
    }
  }

  let isDragging = false;
  let dragStartY = 0;
  let dragStartThumbTop = 0;
  let activeThumbTop = 0;
  let activeThumbHeight = CONFIG.MIN_THUMB_HEIGHT;
  let arrowRepeatTimer = null;
  let arrowHoldTimeout = null;
  let currentX = CONFIG.EDGE_MARGIN;
  let currentLeanDeg = 0;

  function setDragging(next) {
    if (isDragging === next) {
      return;
    }
    isDragging = next;
    thumbEl.classList.toggle('is-dragging', next);
    callbacks.onDragStateChange?.(next);
  }

  function applyTransform(x, leanDeg = 0) {
    currentX = x;
    currentLeanDeg = leanDeg;
    barEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) rotate(${leanDeg.toFixed(2)}deg)`;
  }

  function snapToSide(side) {
    const x = getSideTargetX(
      side,
      window.innerWidth,
      CONFIG.SCROLLBAR_WIDTH,
      CONFIG.EDGE_MARGIN
    );
    applyTransform(x, 0);
    return x;
  }

  function syncThumb() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const scrollHeight = document.documentElement.scrollHeight;
    const clientHeight = window.innerHeight;
    const trackHeight = trackEl.clientHeight;

    const metrics = computeThumbMetrics(
      scrollTop,
      scrollHeight,
      clientHeight,
      trackHeight,
      CONFIG.MIN_THUMB_HEIGHT
    );

    activeThumbHeight = metrics.thumbHeight;
    activeThumbTop = metrics.thumbTop;

    thumbEl.style.height = `${metrics.thumbHeight}px`;
    thumbEl.style.transform = `translate3d(0, ${metrics.thumbTop}px, 0)`;

    const ratio = computeScrollRatio(scrollTop, scrollHeight, clientHeight);
    const pct = Math.round(ratio * 100);
    barEl.setAttribute('aria-valuenow', String(pct));
    callbacks.onScrollProgress?.(pct);
  }

  function stopArrowHold() {
    if (arrowHoldTimeout !== null) {
      clearTimeout(arrowHoldTimeout);
      arrowHoldTimeout = null;
    }
    if (arrowRepeatTimer !== null) {
      clearInterval(arrowRepeatTimer);
      arrowRepeatTimer = null;
    }
    upBtn.classList.remove('is-pressed');
    downBtn.classList.remove('is-pressed');
    setDragging(false);
  }

  function scrollByDelta(deltaY) {
    window.scrollBy({ top: deltaY, behavior: 'auto' });
    syncThumb();
  }

  function bindArrowButton(btn, direction) {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      stopArrowHold();
      btn.classList.add('is-pressed');
      setDragging(true);
      callbacks.onCatchStart?.();

      const step = direction * CONFIG.ARROW_SCROLL_STEP_PX;
      scrollByDelta(step);

      arrowHoldTimeout = setTimeout(() => {
        arrowRepeatTimer = setInterval(() => {
          scrollByDelta(direction * 48);
        }, 50);
      }, 240);
    });

    btn.addEventListener('pointerup', stopArrowHold);
    btn.addEventListener('pointercancel', stopArrowHold);
    btn.addEventListener('pointerleave', stopArrowHold);
  }

  bindArrowButton(upBtn, -1);
  bindArrowButton(downBtn, 1);

  // Thumb dragging
  thumbEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    stopArrowHold();
    thumbEl.setPointerCapture(e.pointerId);
    setDragging(true);
    callbacks.onCatchStart?.();
    dragStartY = e.clientY;
    dragStartThumbTop = activeThumbTop;
  });

  thumbEl.addEventListener('pointermove', (e) => {
    if (!isDragging || !thumbEl.hasPointerCapture(e.pointerId)) {
      return;
    }
    const trackHeight = trackEl.clientHeight;
    const maxThumbTop = Math.max(0, trackHeight - activeThumbHeight);
    const nextThumbTop = clamp(dragStartThumbTop + (e.clientY - dragStartY), 0, maxThumbTop);

    const nextScrollTop = thumbTopToScrollTop(
      nextThumbTop,
      document.documentElement.scrollHeight,
      window.innerHeight,
      trackHeight,
      activeThumbHeight
    );

    window.scrollTo({ top: nextScrollTop, behavior: 'auto' });
    syncThumb();
  });

  const endThumbDrag = (e) => {
    if (thumbEl.hasPointerCapture(e.pointerId)) {
      thumbEl.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  thumbEl.addEventListener('pointerup', endThumbDrag);
  thumbEl.addEventListener('pointercancel', endThumbDrag);

  // Track paging click (above or below thumb)
  trackEl.addEventListener('pointerdown', (e) => {
    if (e.target === thumbEl || thumbEl.contains(e.target)) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
    callbacks.onCatchStart?.();

    const thumbRect = thumbEl.getBoundingClientRect();
    const pageStep = Math.round(window.innerHeight * CONFIG.TRACK_PAGE_RATIO);
    const direction = e.clientY < thumbRect.top ? -1 : 1;
    scrollByDelta(direction * pageStep);

    setTimeout(() => setDragging(false), 60);
  });

  // Re-sync thumb and notify controller on scroll & resize
  window.addEventListener('scroll', syncThumb, { passive: true });
  window.addEventListener('resize', () => {
    syncHeaderClearance();
    syncThumb();
    callbacks.onResize?.();
  });

  if (headerEl && typeof ResizeObserver === 'function') {
    const headerObserver = new ResizeObserver(() => {
      syncHeaderClearance();
      syncThumb();
    });
    headerObserver.observe(headerEl);
  }

  // Update pupils so Tab 2 eyes track the approaching pointer
  function updateEyeLook(pointerX, pointerY) {
    if (pointerX == null || pointerY == null) {
      return;
    }
    const rect = barEl.getBoundingClientRect();
    const eyeCenterX = rect.left + rect.width / 2;
    const eyeCenterY = rect.top + 34;
    const dx = pointerX - eyeCenterX;
    const dy = pointerY - eyeCenterY;
    const len = Math.hypot(dx, dy) || 1;
    const ox = clamp((dx / len) * 2.2, -2.2, 2.2);
    const oy = clamp((dy / len) * 2.2, -2.2, 2.2);
    for (const pupil of pupils) {
      pupil.style.setProperty('--eye-x', `${ox.toFixed(1)}px`);
      pupil.style.setProperty('--eye-y', `${oy.toFixed(1)}px`);
    }
  }

  syncHeaderClearance();
  syncThumb();

  return {
    getElement: () => barEl,
    getLegRigMount: () => legRigMount,
    getBoundingRect: () => barEl.getBoundingClientRect(),
    getCurrentX: () => currentX,
    getCurrentLean: () => currentLeanDeg,
    isDragging: () => isDragging,
    setTransform: applyTransform,
    snapToSide,
    syncThumb,
    updateEyeLook,
    setTabClass: (isBetter) => {
      barEl.classList.toggle('is-better', isBetter);
      document.body.classList.toggle('mode-better', isBetter);
      syncHeaderClearance();
      requestAnimationFrame(() => {
        syncHeaderClearance();
        syncThumb();
      });
    }
  };
}
