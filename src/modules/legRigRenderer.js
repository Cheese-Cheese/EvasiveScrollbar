/**
 * Renders and animates Tab 2's dual leg rig variants (bottom-quarter vs protruding-feet)
 * plus shared running/braking dust puff particles.
 * @module modules/legRigRenderer
 */

const VARIANT_TEMPLATES = {
  'bottom-quarter': `
    <div class="leg-rig-quarter">
      <div class="quarter-leg-wrap leg-left">
        <div class="quarter-leg-beam"></div>
        <div class="quarter-foot"></div>
      </div>
      <div class="quarter-leg-wrap leg-right">
        <div class="quarter-leg-beam"></div>
        <div class="quarter-foot"></div>
      </div>
    </div>
  `,
  'protruding-feet': `
    <div class="leg-rig-protruding">
      <svg class="protruding-svg" viewBox="0 0 44 36" width="44" height="36" aria-hidden="true">
        <g class="cartoon-leg cartoon-leg-left">
          <path d="M 15 0 L 13 24" stroke="#111111" stroke-width="3.5" stroke-linecap="round" fill="none" />
          <path d="M 9 23 L 23 23 Q 27 23 27 29 L 27 32 L 8 32 Z" fill="#d92626" stroke="#111111" stroke-width="2" stroke-linejoin="round" />
          <path d="M 21 25 L 27 28 L 27 32 L 21 32 Z" fill="#ffffff" stroke="#111111" stroke-width="1.5" />
          <line x1="8" y1="32" x2="27" y2="32" stroke="#ffffff" stroke-width="2.2" />
        </g>
        <g class="cartoon-leg cartoon-leg-right">
          <path d="M 29 0 L 29 24" stroke="#111111" stroke-width="3.5" stroke-linecap="round" fill="none" />
          <path d="M 23 23 L 37 23 Q 41 23 41 29 L 41 32 L 22 32 Z" fill="#d92626" stroke="#111111" stroke-width="2" stroke-linejoin="round" />
          <path d="M 35 25 L 41 28 L 41 32 L 35 32 Z" fill="#ffffff" stroke="#111111" stroke-width="1.5" />
          <line x1="22" y1="32" x2="41" y2="32" stroke="#ffffff" stroke-width="2.2" />
        </g>
      </svg>
    </div>
  `
};

const STATE_CLASSES = [
  'state-idle',
  'state-alert',
  'state-running',
  'state-braking',
  'state-settling'
];

/**
 * Create the dual leg rig controller attached to the scrollbar DOM.
 *
 * @param {HTMLElement} barEl
 * @param {HTMLElement} legRigMount
 * @param {HTMLElement} dustLayer
 */
export function createLegRigRenderer(barEl, legRigMount, dustLayer) {
  let activeVariant = 'bottom-quarter';

  function setVariant(variant) {
    activeVariant = variant === 'protruding-feet' ? 'protruding-feet' : 'bottom-quarter';
    barEl.classList.toggle('variant-bottom-quarter', activeVariant === 'bottom-quarter');
    barEl.classList.toggle('variant-protruding-feet', activeVariant === 'protruding-feet');
    legRigMount.innerHTML = VARIANT_TEMPLATES[activeVariant];
  }

  function applyVisualState({ state, legsVisible, facingDir }) {
    barEl.classList.toggle('legs-visible', Boolean(legsVisible));
    barEl.style.setProperty('--facing-dir', String(facingDir === -1 ? -1 : 1));

    const targetClass = `state-${String(state || 'IDLE').toLowerCase()}`;
    for (const cls of STATE_CLASSES) {
      barEl.classList.toggle(cls, cls === targetClass);
    }
  }

  function clearVisualState() {
    barEl.classList.remove('legs-visible', ...STATE_CLASSES);
    barEl.classList.add('state-idle');
  }

  /**
   * Spawn a lightweight dust puff particle at foot coordinates.
   * Auto-cleans via animationend + timeout safety net.
   *
   * @param {number} x
   * @param {number} y
   * @param {1 | -1} facingDir
   */
  function spawnDustPuff(x, y, facingDir) {
    const puff = document.createElement('div');
    puff.className = 'dust-puff';
    const size = 10 + Math.round(Math.random() * 8);
    const dx = -facingDir * (18 + Math.round(Math.random() * 18));
    const dy = -(6 + Math.round(Math.random() * 12));

    puff.style.width = `${size}px`;
    puff.style.height = `${size}px`;
    puff.style.setProperty('--puff-x', `${Math.round(x - size / 2)}px`);
    puff.style.setProperty('--puff-y', `${Math.round(y - size / 2)}px`);
    puff.style.setProperty('--puff-dx', `${dx}px`);
    puff.style.setProperty('--puff-dy', `${dy}px`);

    let removed = false;
    const removePuff = () => {
      if (!removed) {
        removed = true;
        puff.remove();
      }
    };

    puff.addEventListener('animationend', removePuff, { once: true });
    setTimeout(removePuff, 450);
    dustLayer.appendChild(puff);
  }

  setVariant(activeVariant);

  return {
    getVariant: () => activeVariant,
    setVariant,
    applyVisualState,
    clearVisualState,
    spawnDustPuff
  };
}
