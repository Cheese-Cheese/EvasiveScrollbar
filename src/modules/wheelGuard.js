/**
 * Scroll wheel & keyboard scroll guard with distinct Tab 1 plain toast vs
 * Tab 2 emergency siren GIF (+ inline SVG fallback) and live blinking directional arrow.
 * @module modules/wheelGuard
 */

import { CONFIG } from '../core/constants.js';

const BLOCKED_SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'Space',
  ' '
]);

function createFallbackSirenSvg() {
  return `
    <svg class="siren-dome-svg" viewBox="0 0 36 36" aria-hidden="true">
      <rect x="6" y="27" width="24" height="5" rx="1" fill="#444444" stroke="#ffffff" stroke-width="1" />
      <path class="siren-dome-glow" d="M 10 27 L 12 13 C 12 9 24 9 24 13 L 26 27 Z" fill="#ff1e1e" stroke="#ffffff" stroke-width="1.2" />
      <g class="siren-beam">
        <line x1="18" y1="3" x2="18" y2="8" stroke="#fff200" stroke-width="2" stroke-linecap="round" />
        <line x1="6" y1="9" x2="10" y2="12" stroke="#fff200" stroke-width="2" stroke-linecap="round" />
        <line x1="30" y1="9" x2="26" y2="12" stroke="#fff200" stroke-width="2" stroke-linecap="round" />
      </g>
    </svg>
  `;
}

/**
 * Mount the wheel guard listener and both overlay views.
 *
 * @param {HTMLElement} mountEl
 * @param {Object} options
 * @param {() => 'simple' | 'better'} options.getActiveTab
 * @param {() => 'left' | 'right'} options.getCurrentSide
 * @param {() => boolean} options.isWheelLocked
 * @param {() => void} [options.onViolation]
 */
export function createWheelGuard(
  mountEl,
  { getActiveTab, getCurrentSide, isWheelLocked, onViolation }
) {
  mountEl.innerHTML = `
    <div class="overlay-mount-root">
      <div class="simple-wheel-toast" id="simple-wheel-toast" role="status" aria-live="polite" hidden>
        Can't use scroll wheel. Use the scrollbar.
      </div>

      <div class="better-wheel-banner" id="better-wheel-banner" role="alert" hidden>
        <div class="banner-row">
          <div class="siren-slot">
            <img class="siren-gif" alt="Flashing emergency siren" referrerpolicy="no-referrer" hidden />
            <div class="siren-fallback">${createFallbackSirenSvg()}</div>
          </div>

          <div class="banner-copy-wrap">
            <div class="banner-headline">STOP! SCROLL WHEEL DISABLED — USE THE SCROLLBAR!</div>
            <div class="banner-sub">
              <span>SCROLLBAR LOCATION:</span>
              <span class="blinking-direction-arrow" id="banner-arrow">
                <svg class="arrow-svg" viewBox="0 0 28 16" aria-hidden="true">
                  <polygon points="0,8 11,1 11,5 28,5 28,11 11,11 11,15" fill="currentColor" />
                </svg>
                <span class="arrow-side-label" id="banner-arrow-label">LEFT EDGE</span>
              </span>
            </div>
          </div>

          <div class="siren-slot">
            <img class="siren-gif" alt="Flashing emergency siren" referrerpolicy="no-referrer" hidden />
            <div class="siren-fallback">${createFallbackSirenSvg()}</div>
          </div>
        </div>
      </div>

      <div class="floating-side-pointer side-left" id="floating-side-pointer" aria-hidden="true" hidden>
        <svg class="floating-arrow-svg" viewBox="0 0 34 24">
          <polygon points="0,12 14,2 14,8 34,8 34,16 14,16 14,22" fill="#ff0000" stroke="#000000" stroke-width="1.5" />
        </svg>
        <span>USE THIS!</span>
      </div>
    </div>
  `;

  const simpleToast = mountEl.querySelector('#simple-wheel-toast');
  const betterBanner = mountEl.querySelector('#better-wheel-banner');
  const bannerArrow = mountEl.querySelector('#banner-arrow');
  const bannerArrowLabel = mountEl.querySelector('#banner-arrow-label');
  const floatingPointer = mountEl.querySelector('#floating-side-pointer');
  const sirenSlots = Array.from(mountEl.querySelectorAll('.siren-slot'));

  let hideTimer = null;
  let lastViolationAt = 0;
  let sirensInitialized = false;

  function setupSirenMedia() {
    if (sirensInitialized) {
      return;
    }
    sirensInitialized = true;

    for (const slot of sirenSlots) {
      const img = slot.querySelector('.siren-gif');
      const fallback = slot.querySelector('.siren-fallback');
      let urlIdx = 0;

      const showFallback = () => {
        img.hidden = true;
        fallback.hidden = false;
      };

      // Always keep the animated SVG siren visible until a remote GIF actually loads
      showFallback();

      img.addEventListener('load', () => {
        if (img.naturalWidth > 0) {
          img.hidden = false;
          fallback.hidden = true;
        } else {
          showFallback();
        }
      });

      img.addEventListener('error', () => {
        showFallback();
        urlIdx += 1;
        if (urlIdx < CONFIG.SIREN_GIF_URLS.length) {
          img.src = CONFIG.SIREN_GIF_URLS[urlIdx];
        }
      });

      if (CONFIG.SIREN_GIF_URLS.length > 0) {
        img.src = CONFIG.SIREN_GIF_URLS[0];
      }
    }
  }

  function syncScrollbarSide(side) {
    const isRight = side === 'right';
    bannerArrow.classList.toggle('points-right', isRight);
    bannerArrowLabel.textContent = isRight ? 'RIGHT EDGE' : 'LEFT EDGE';

    floatingPointer.classList.toggle('side-left', !isRight);
    floatingPointer.classList.toggle('side-right', isRight);
  }

  function clearOverlays() {
    if (hideTimer !== null) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    simpleToast.hidden = true;
    betterBanner.hidden = true;
    floatingPointer.hidden = true;
  }

  function triggerOverlay() {
    if (hideTimer !== null) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }

    const tab = getActiveTab();
    if (tab === 'simple') {
      betterBanner.hidden = true;
      floatingPointer.hidden = true;
      simpleToast.hidden = false;

      hideTimer = setTimeout(() => {
        simpleToast.hidden = true;
        hideTimer = null;
      }, CONFIG.TOAST_SIMPLE_MS);
    } else {
      simpleToast.hidden = true;
      setupSirenMedia();
      syncScrollbarSide(getCurrentSide());
      betterBanner.hidden = false;
      floatingPointer.hidden = false;

      hideTimer = setTimeout(() => {
        betterBanner.hidden = true;
        floatingPointer.hidden = true;
        hideTimer = null;
      }, CONFIG.ALERT_BETTER_MS);
    }
  }

  function registerViolation() {
    const now = performance.now();
    if (now - lastViolationAt >= CONFIG.WHEEL_DEBOUNCE_MS) {
      lastViolationAt = now;
      onViolation?.();
    }
    triggerOverlay();
  }

  function onWheel(e) {
    if (!isWheelLocked()) {
      return;
    }
    if (Math.abs(e.deltaY) > 0 || Math.abs(e.deltaX) > 0) {
      e.preventDefault();
      if (Math.abs(e.deltaY) > 0) {
        registerViolation();
      }
    }
  }

  function onKeyDown(e) {
    if (!isWheelLocked()) {
      return;
    }
    if (!BLOCKED_SCROLL_KEYS.has(e.key) && !BLOCKED_SCROLL_KEYS.has(e.code)) {
      return;
    }

    const target = e.target;
    if (target instanceof Element) {
      if (target.closest('input, textarea, select, [contenteditable]')) {
        return;
      }
      if ((e.key === ' ' || e.code === 'Space') && target.closest('button, a')) {
        return;
      }
    }

    e.preventDefault();
    registerViolation();
  }

  function onMouseDown(e) {
    if (!isWheelLocked() || e.button !== 1) {
      return;
    }
    e.preventDefault();
    registerViolation();
  }

  function onAuxClick(e) {
    if (!isWheelLocked() || e.button !== 1) {
      return;
    }
    e.preventDefault();
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('mousedown', onMouseDown, { capture: true, passive: false });
  window.addEventListener('auxclick', onAuxClick, { capture: true, passive: false });

  return {
    syncScrollbarSide,
    clearOverlays
  };
}
