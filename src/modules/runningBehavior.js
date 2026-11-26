/**
 * Tab 2 behavior controller: 60fps requestAnimationFrame physics loop driven by
 * the pure 5-state runner FSM, ambush handling, and dust particle emission.
 * @module modules/runningBehavior
 */

import { CONFIG } from '../core/constants.js';
import { getSideTargetX, pointToRectDistance } from '../core/geometry.js';
import { createRunnerState, stepRunnerState } from '../core/stateMachine.js';

/**
 * Create the Tab 2 bipedal running scrollbar behavior controller.
 *
 * @param {Object} deps
 * @param {ReturnType<import('./scrollbarEngine.js').createScrollbarEngine>} deps.scrollbarEngine
 * @param {ReturnType<import('./legRigRenderer.js').createLegRigRenderer>} deps.legRigRenderer
 * @param {() => void} [deps.onEscape]
 * @param {(side: 'left' | 'right') => void} [deps.onSideChange]
 */
export function createRunningBehavior({
  scrollbarEngine,
  legRigRenderer,
  onEscape,
  onSideChange
}) {
  let active = false;
  let rafId = null;
  let lastTimestamp = 0;
  let lastDustAt = 0;
  let pointerX = -9999;
  let pointerY = -9999;
  let lastReportedSide = 'left';

  let runnerState = createRunnerState({
    side: 'left',
    viewportWidth: window.innerWidth,
    barWidth: CONFIG.SCROLLBAR_WIDTH,
    margin: CONFIG.EDGE_MARGIN
  });

  function computeLiveSide() {
    if (runnerState.state === 'RUNNING' || runnerState.state === 'BRAKING') {
      const barCenter = runnerState.currentX + CONFIG.SCROLLBAR_WIDTH / 2;
      return barCenter < window.innerWidth / 2 ? 'left' : 'right';
    }
    return runnerState.currentSide;
  }

  function emitFootDust(rect, count = 1) {
    const footY =
      legRigRenderer.getVariant() === 'protruding-feet' ? rect.bottom + 32 : rect.bottom - 2;
    const footX = runnerState.currentX + CONFIG.SCROLLBAR_WIDTH / 2;

    for (let i = 0; i < count; i++) {
      const jitterX = i === 0 ? 0 : (Math.random() - 0.5) * 14;
      const jitterY = i === 0 ? 0 : (Math.random() - 0.5) * 6;
      legRigRenderer.spawnDustPuff(footX + jitterX, footY + jitterY, runnerState.facingDir);
    }
  }

  function onPointerMove(e) {
    pointerX = e.clientX;
    pointerY = e.clientY;
  }

  function tick(timestamp) {
    if (!active) {
      return;
    }

    const dt = lastTimestamp > 0 ? Math.min(0.05, (timestamp - lastTimestamp) / 1000) : 0;
    lastTimestamp = timestamp;

    const rect = scrollbarEngine.getBoundingRect();
    const distance = pointToRectDistance(pointerX, pointerY, rect);

    runnerState = stepRunnerState(runnerState, {
      distance,
      isDragging: scrollbarEngine.isDragging(),
      dt,
      viewportWidth: window.innerWidth,
      barWidth: CONFIG.SCROLLBAR_WIDTH,
      margin: CONFIG.EDGE_MARGIN,
      pointerX
    });

    scrollbarEngine.setTransform(runnerState.currentX, runnerState.leanDeg);
    legRigRenderer.applyVisualState(runnerState);

    if (runnerState.legsVisible) {
      scrollbarEngine.updateEyeLook(pointerX, pointerY);
    }

    if (
      (runnerState.running || runnerState.braking) &&
      timestamp - lastDustAt >= CONFIG.DUST_SPAWN_INTERVAL_MS
    ) {
      lastDustAt = timestamp;
      emitFootDust(rect, 1);
    }

    if (runnerState.emitBrakeDust) {
      emitFootDust(rect, 3);
    }

    const liveSide = computeLiveSide();
    if (liveSide !== lastReportedSide) {
      lastReportedSide = liveSide;
      onSideChange?.(liveSide);
    }

    if (runnerState.justEscaped) {
      onEscape?.();
    }

    rafId = requestAnimationFrame(tick);
  }

  function reset() {
    pointerX = -9999;
    pointerY = -9999;
    lastTimestamp = 0;
    lastDustAt = 0;

    runnerState = createRunnerState({
      side: 'left',
      viewportWidth: window.innerWidth,
      barWidth: CONFIG.SCROLLBAR_WIDTH,
      margin: CONFIG.EDGE_MARGIN
    });

    lastReportedSide = 'left';

    scrollbarEngine.snapToSide('left');
    legRigRenderer.applyVisualState(runnerState);
    onSideChange?.('left');
  }

  function start() {
    if (active) {
      return;
    }
    active = true;
    reset();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (!active) {
      return;
    }
    active = false;
    window.removeEventListener('pointermove', onPointerMove);
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    legRigRenderer.clearVisualState();
  }

  function handleResize() {
    if (!active) {
      return;
    }
    const vw = window.innerWidth;
    if (runnerState.state === 'IDLE' || runnerState.state === 'ALERT') {
      const snappedX = getSideTargetX(
        runnerState.currentSide,
        vw,
        CONFIG.SCROLLBAR_WIDTH,
        CONFIG.EDGE_MARGIN
      );
      runnerState = {
        ...runnerState,
        currentX: snappedX,
        targetX: snappedX
      };
      scrollbarEngine.setTransform(snappedX, 0);
    } else {
      const nextTargetX = getSideTargetX(
        runnerState.targetSide,
        vw,
        CONFIG.SCROLLBAR_WIDTH,
        CONFIG.EDGE_MARGIN
      );
      runnerState = {
        ...runnerState,
        targetX: nextTargetX
      };
    }
  }

  return {
    start,
    stop,
    reset,
    handleResize,
    getSide: () => computeLiveSide()
  };
}
