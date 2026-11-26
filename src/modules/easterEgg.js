/**
 * Handles text-selection scroll cheat detection and the in-memory hardcore challenge mode.
 * Challenge state is never persisted so a soft refresh returns to normal mode.
 * @module modules/easterEgg
 */

const BUFFER_LEN = 6;
const CHALLENGE_HASH = '59880379:ee30667c';

function hashSequence(str) {
  let h1 = 0x811c9dc5;
  let h2 = 0x1505;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i) ^ 0x5a;
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = (Math.imul(h2, 33) ^ (c + i * 17)) >>> 0;
  }
  return `${h1.toString(16)}:${h2.toString(16)}`;
}

/**
 * Initialize text-selection cheat detection and the challenge keyboard listener.
 *
 * @param {HTMLElement} mountEl
 * @param {Object} options
 * @param {() => boolean} options.isDraggingScrollbar
 * @param {() => void} [options.onCheatDetected]
 * @param {() => void} [options.onChallengeActivate]
 */
export function initEasterEgg(
  mountEl,
  { isDraggingScrollbar, onCheatDetected, onChallengeActivate }
) {
  mountEl.innerHTML = `
    <div class="win95-toast-banner cheat-toast" id="cheat-detect-toast" role="status" aria-live="polite" hidden>
      <div class="win95-toast-titlebar">
        <span>⚠ Anti-Cheat Alert — Dumbathon Lab</span>
        <button type="button" class="win95-btn modal-close-btn" id="cheat-toast-close" aria-label="Dismiss">✕</button>
      </div>
      <div class="win95-toast-body">
        <strong>I see what you did there 👀</strong><br>
        Ask <strong>cheese-cheese</strong> for the code to enter for a real challenge.
      </div>
    </div>

    <div class="win95-toast-banner challenge-toast" id="challenge-active-toast" role="status" aria-live="polite" hidden>
      <div class="win95-toast-titlebar challenge-titlebar">
        <span>🔥 REAL CHALLENGE ACTIVATED</span>
      </div>
      <div class="win95-toast-body">
        Text selection disabled &amp; scroll reset to 0%. Good luck! (Soft refresh returns to normal mode.)
      </div>
    </div>
  `;

  const cheatToast = mountEl.querySelector('#cheat-detect-toast');
  const cheatCloseBtn = mountEl.querySelector('#cheat-toast-close');
  const challengeToast = mountEl.querySelector('#challenge-active-toast');

  let challengeActive = false;
  let cheatDetected = false;
  let selectionActive = false;
  let selectionStartScrollY = 0;
  let keyBuffer = '';
  let challengeBannerTimer = null;

  cheatCloseBtn.addEventListener('click', () => {
    cheatToast.hidden = true;
  });

  function showCheatToast() {
    if (challengeActive) {
      return;
    }
    cheatDetected = true;
    cheatToast.hidden = false;
    onCheatDetected?.();
  }

  function activateChallengeMode() {
    challengeActive = true;
    selectionActive = false;
    cheatToast.hidden = true;

    const sel = window.getSelection?.();
    if (sel) {
      sel.removeAllRanges();
    }

    document.body.classList.add('challenge-mode');
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (challengeBannerTimer !== null) {
      clearTimeout(challengeBannerTimer);
    }
    challengeToast.hidden = false;
    challengeBannerTimer = setTimeout(() => {
      challengeToast.hidden = true;
      challengeBannerTimer = null;
    }, 4000);

    onChallengeActivate?.();
  }

  document.addEventListener('selectstart', (e) => {
    if (challengeActive) {
      e.preventDefault();
      return;
    }
    selectionActive = true;
    selectionStartScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  });

  document.addEventListener('selectionchange', () => {
    if (challengeActive) {
      const sel = window.getSelection?.();
      if (sel && !sel.isCollapsed) {
        sel.removeAllRanges();
      }
      return;
    }

    const sel = window.getSelection?.();
    if (!sel || sel.isCollapsed) {
      selectionActive = false;
      return;
    }

    const currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    if (!isDraggingScrollbar() && currentScrollY > selectionStartScrollY + 25) {
      showCheatToast();
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      if (challengeActive || !selectionActive || isDraggingScrollbar()) {
        return;
      }
      const sel = window.getSelection?.();
      if (!sel || sel.isCollapsed) {
        return;
      }
      const currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      if (currentScrollY > selectionStartScrollY + 25 && sel.toString().trim().length >= 8) {
        showCheatToast();
      }
    },
    { passive: true }
  );

  window.addEventListener('pointerup', () => {
    const sel = window.getSelection?.();
    if (!sel || sel.isCollapsed) {
      selectionActive = false;
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) {
      return;
    }
    if (
      e.target instanceof Element &&
      e.target.closest('input, textarea, select, [contenteditable]')
    ) {
      return;
    }

    keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-BUFFER_LEN);
    if (keyBuffer.length === BUFFER_LEN && hashSequence(keyBuffer) === CHALLENGE_HASH) {
      keyBuffer = '';
      activateChallengeMode();
    }
  });

  return {
    isChallengeActive: () => challengeActive,
    hasDetectedCheat: () => cheatDetected
  };
}
