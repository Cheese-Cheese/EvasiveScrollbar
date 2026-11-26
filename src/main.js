/**
 * Application bootstrapper wiring Dumbathon bait content, custom Win95 scrollbar,
 * Tab 1/Tab 2 evasive behaviors, wheel guard, telemetry, easter egg, and mobile notice.
 * @module main
 */

import { renderBaitContent } from './modules/baitContent.js';
import { initEasterEgg } from './modules/easterEgg.js';
import { createLegRigRenderer } from './modules/legRigRenderer.js';
import { initMobileNotice } from './modules/mobileNotice.js';
import { createRunningBehavior } from './modules/runningBehavior.js';
import { createScrollbarEngine } from './modules/scrollbarEngine.js';
import { createTabController } from './modules/tabController.js';
import { createTeleportBehavior } from './modules/teleportBehavior.js';
import { createWheelGuard } from './modules/wheelGuard.js';

function resetScrollOnLoad() {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

function bootstrap() {
  resetScrollOnLoad();

  const baitContainer = document.getElementById('bait-container');
  const scrollbarMount = document.getElementById('scrollbar-mount');
  const overlayMount = document.getElementById('overlay-mount');
  const easterEggMount = document.getElementById('easter-egg-mount');
  const modalMount = document.getElementById('modal-mount');
  const dustLayer = document.getElementById('dust-layer');

  const baitApi = renderBaitContent(baitContainer);

  let tabController = null;
  let wheelGuard = null;
  let teleportBehavior = null;
  let runningBehavior = null;
  let easterEggApi = null;
  let latestProgressPct = 0;

  function refreshPayoffCard() {
    if (!tabController) {
      return;
    }
    const stats = tabController.getActiveStats();
    const inChallenge = easterEggApi?.isChallengeActive() ?? false;
    const cheated =
      !inChallenge &&
      (easterEggApi?.hasDetectedCheat() || (latestProgressPct >= 98 && stats.catches === 0));
    baitApi.updateScorecard(stats, { showCheatCallout: cheated });
  }

  const scrollbarEngine = createScrollbarEngine(scrollbarMount, {
    onCatchStart: () => {
      tabController?.recordCatch();
    },
    onScrollProgress: (pct) => {
      latestProgressPct = pct;
      tabController?.setScrollProgress(pct);
      baitApi.updateMilestones(pct);
      refreshPayoffCard();
    },
    onResize: () => {
      teleportBehavior?.handleResize();
      runningBehavior?.handleResize();
    }
  });

  const legRigRenderer = createLegRigRenderer(
    scrollbarEngine.getElement(),
    scrollbarEngine.getLegRigMount(),
    dustLayer
  );

  tabController = createTabController({
    tabSimpleBtn: document.getElementById('tab-btn-simple'),
    tabBetterBtn: document.getElementById('tab-btn-better'),
    tab2Subbar: document.getElementById('tab2-subbar'),
    legBtnA: document.getElementById('leg-btn-a'),
    legBtnB: document.getElementById('leg-btn-b'),
    escapesEl: document.getElementById('stat-escapes'),
    violationsEl: document.getElementById('stat-violations'),
    progressEl: document.getElementById('stat-progress'),
    onTabActivate: (tabMode) => {
      wheelGuard?.clearOverlays();
      const isBetter = tabMode === 'better';
      scrollbarEngine.setTabClass(isBetter);

      if (isBetter) {
        teleportBehavior.stop();
        runningBehavior.start();
      } else {
        runningBehavior.stop();
        teleportBehavior.start();
      }
    },
    onLegVariantChange: (variant) => {
      legRigRenderer.setVariant(variant);
    },
    onStatsUpdate: () => {
      refreshPayoffCard();
    }
  });

  wheelGuard = createWheelGuard(overlayMount, {
    getActiveTab: () => tabController.getActiveTab(),
    getCurrentSide: () => tabController.getCurrentSide(),
    isWheelLocked: () => tabController.isWheelLocked(),
    onViolation: () => {
      tabController.recordViolation();
    }
  });

  const handleSideChange = (side) => {
    tabController.setCurrentSide(side);
    wheelGuard.syncScrollbarSide(side);
  };

  teleportBehavior = createTeleportBehavior({
    scrollbarEngine,
    onEscape: () => tabController.recordEscape(),
    onSideChange: handleSideChange
  });

  runningBehavior = createRunningBehavior({
    scrollbarEngine,
    legRigRenderer,
    onEscape: () => tabController.recordEscape(),
    onSideChange: handleSideChange
  });

  easterEggApi = initEasterEgg(easterEggMount, {
    isDraggingScrollbar: () => scrollbarEngine.isDragging(),
    onCheatDetected: () => {
      refreshPayoffCard();
    },
    onChallengeActivate: () => {
      scrollbarEngine.syncThumb();
      refreshPayoffCard();
    }
  });

  tabController.init();
  resetScrollOnLoad();
  scrollbarEngine.syncThumb();

  // Ensure soft-refresh scroll restoration never overrides top reset after load
  window.addEventListener('pageshow', () => {
    requestAnimationFrame(() => {
      resetScrollOnLoad();
      scrollbarEngine.syncThumb();
    });
  });

  initMobileNotice(modalMount);
}

bootstrap();
