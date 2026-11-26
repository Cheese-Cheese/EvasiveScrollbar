/**
 * Manages Tab 1 vs Tab 2 mode switching, Tab 2 leg-variant toggling,
 * and live per-tab telemetry updates.
 * @module modules/tabController
 */

/**
 * Create the application tab and telemetry state controller.
 *
 * @param {Object} deps
 * @param {HTMLElement} deps.tabSimpleBtn
 * @param {HTMLElement} deps.tabBetterBtn
 * @param {HTMLElement} deps.tab2Subbar
 * @param {HTMLElement} deps.legBtnA
 * @param {HTMLElement} deps.legBtnB
 * @param {HTMLElement} deps.escapesEl
 * @param {HTMLElement} deps.violationsEl
 * @param {HTMLElement} deps.progressEl
 * @param {(tab: 'simple' | 'better') => void} deps.onTabActivate
 * @param {(variant: 'bottom-quarter' | 'protruding-feet') => void} deps.onLegVariantChange
 * @param {(stats: { escapes: number, catches: number, wheelViolations: number }) => void} [deps.onStatsUpdate]
 */
export function createTabController({
  tabSimpleBtn,
  tabBetterBtn,
  tab2Subbar,
  legBtnA,
  legBtnB,
  escapesEl,
  violationsEl,
  progressEl,
  onTabActivate,
  onLegVariantChange,
  onStatsUpdate
}) {
  const state = {
    activeTab: 'simple',
    legVariant: 'bottom-quarter',
    currentSide: 'left',
    wheelLocked: true,
    progressPct: 0,
    stats: {
      simple: { escapes: 0, catches: 0, wheelViolations: 0 },
      better: { escapes: 0, catches: 0, wheelViolations: 0 }
    }
  };

  function renderTelemetry() {
    const activeStats = state.stats[state.activeTab];
    escapesEl.textContent = String(activeStats.escapes);
    violationsEl.textContent = String(activeStats.wheelViolations);
    progressEl.textContent = `${state.progressPct}%`;
    onStatsUpdate?.(activeStats);
  }

  function setActiveTab(nextTab) {
    const normalized = nextTab === 'better' ? 'better' : 'simple';
    state.activeTab = normalized;
    state.currentSide = 'left';

    const isBetter = normalized === 'better';
    tabSimpleBtn.classList.toggle('is-active', !isBetter);
    tabSimpleBtn.setAttribute('aria-selected', String(!isBetter));
    tabBetterBtn.classList.toggle('is-active', isBetter);
    tabBetterBtn.setAttribute('aria-selected', String(isBetter));
    tab2Subbar.hidden = !isBetter;

    onTabActivate(normalized);
    renderTelemetry();
  }

  function setLegVariant(nextVariant) {
    const normalized = nextVariant === 'protruding-feet' ? 'protruding-feet' : 'bottom-quarter';
    state.legVariant = normalized;

    const isB = normalized === 'protruding-feet';
    legBtnA.classList.toggle('is-active', !isB);
    legBtnA.setAttribute('aria-checked', String(!isB));
    legBtnB.classList.toggle('is-active', isB);
    legBtnB.setAttribute('aria-checked', String(isB));

    onLegVariantChange(normalized);
  }

  tabSimpleBtn.addEventListener('click', () => {
    if (state.activeTab !== 'simple') {
      setActiveTab('simple');
    }
  });

  tabBetterBtn.addEventListener('click', () => {
    if (state.activeTab !== 'better') {
      setActiveTab('better');
    }
  });

  legBtnA.addEventListener('click', () => setLegVariant('bottom-quarter'));
  legBtnB.addEventListener('click', () => setLegVariant('protruding-feet'));

  return {
    getActiveTab: () => state.activeTab,
    getCurrentSide: () => state.currentSide,
    isWheelLocked: () => state.wheelLocked,
    setCurrentSide: (side) => {
      state.currentSide = side;
    },
    getActiveStats: () => state.stats[state.activeTab],
    recordEscape: () => {
      state.stats[state.activeTab].escapes += 1;
      renderTelemetry();
    },
    recordCatch: () => {
      state.stats[state.activeTab].catches += 1;
      renderTelemetry();
    },
    recordViolation: () => {
      state.stats[state.activeTab].wheelViolations += 1;
      renderTelemetry();
    },
    setScrollProgress: (pct) => {
      state.progressPct = pct;
      progressEl.textContent = `${pct}%`;
    },
    init: () => {
      setLegVariant('bottom-quarter');
      setActiveTab('simple');
    }
  };
}
