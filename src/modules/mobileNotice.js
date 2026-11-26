/**
 * Detects coarse-pointer or small-screen devices and shows a classic Win95 in-page dialog
 * on every mobile load warning that the demo isn't functional there and a PC is better.
 * Never uses browser native dialogs.
 * @module modules/mobileNotice
 */

/**
 * Determine if the current viewport/pointer environment warrants the PC recommendation modal.
 * @returns {boolean}
 */
export function shouldShowMobileNotice() {
  const isCoarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const isSmallViewport = window.innerWidth <= 768;
  return isCoarse || isSmallViewport;
}

/**
 * Initialize and conditionally render the Win95 mobile notice dialog.
 * @param {HTMLElement} mountEl
 */
export function initMobileNotice(mountEl) {
  if (!shouldShowMobileNotice()) {
    return;
  }

  mountEl.innerHTML = `
    <div class="win95-modal-backdrop" id="mobile-notice-backdrop">
      <div
        class="win95-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-dialog-title"
      >
        <div class="modal-titlebar">
          <span id="mobile-dialog-title">System Notice — Dumbathon Lab</span>
          <button
            type="button"
            class="win95-btn modal-close-btn"
            id="mobile-notice-close"
            aria-label="Close notice"
          >
            ✕
          </button>
        </div>

        <div class="modal-content">
          <div class="modal-icon" aria-hidden="true">
            <svg viewBox="0 0 42 42" width="42" height="42">
              <rect x="3" y="4" width="36" height="26" fill="#008080" stroke="#000000" stroke-width="2" />
              <rect x="6" y="7" width="30" height="20" fill="#c0c0c0" stroke="#808080" stroke-width="1.5" />
              <polygon points="21,10 29,24 13,24" fill="#ffe800" stroke="#000000" stroke-width="1.5" />
              <rect x="20" y="15" width="2" height="5" fill="#000000" />
              <rect x="20" y="21" width="2" height="2" fill="#000000" />
              <rect x="13" y="31" width="16" height="4" fill="#c0c0c0" stroke="#000000" stroke-width="1.5" />
              <rect x="8" y="35" width="26" height="4" fill="#808080" stroke="#000000" stroke-width="1.5" />
            </svg>
          </div>
          <div class="modal-copy">
            <p><strong>This demo isn't functional on mobile — a PC is much better!</strong></p>
            <p>
              Touchscreens don't have a hovering mouse cursor, so our scrollbar can't spot your
              pointer coming and run away. Open this link on a laptop or desktop PC for the real
              experience!
            </p>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="win95-btn" id="mobile-notice-continue">
            Continue Anyway
          </button>
        </div>
      </div>
    </div>
  `;

  const backdrop = mountEl.querySelector('#mobile-notice-backdrop');
  const closeBtn = mountEl.querySelector('#mobile-notice-close');
  const continueBtn = mountEl.querySelector('#mobile-notice-continue');

  function dismiss() {
    window.removeEventListener('keydown', onEscape);
    backdrop.remove();
  }

  function onEscape(e) {
    if (e.key === 'Escape') {
      dismiss();
    }
  }

  closeBtn.addEventListener('click', dismiss);
  continueBtn.addEventListener('click', dismiss);
  window.addEventListener('keydown', onEscape);
  continueBtn.focus();
}
