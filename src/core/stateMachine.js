/**
 * Pure, DOM-free 5-state runner finite state machine for Tab 2.
 * @module core/stateMachine
 */

import { CONFIG } from './constants.js';
import { clamp, getSideTargetX } from './geometry.js';

/**
 * Create the initial runner FSM state.
 *
 * @param {Object} [options]
 * @param {'left' | 'right'} [options.side='left']
 * @param {number} [options.viewportWidth=1200]
 * @param {number} [options.barWidth=CONFIG.SCROLLBAR_WIDTH]
 * @param {number} [options.margin=CONFIG.EDGE_MARGIN]
 * @returns {Object}
 */
export function createRunnerState(options = {}) {
  const side = options.side === 'right' ? 'right' : 'left';
  const viewportWidth = options.viewportWidth ?? 1200;
  const barWidth = options.barWidth ?? CONFIG.SCROLLBAR_WIDTH;
  const margin = options.margin ?? CONFIG.EDGE_MARGIN;
  const startX = getSideTargetX(side, viewportWidth, barWidth, margin);

  return {
    state: 'IDLE',
    currentSide: side,
    targetSide: side,
    originSide: side,
    currentX: startX,
    originX: startX,
    targetX: startX,
    facingDir: side === 'left' ? 1 : -1,
    leanDeg: 0,
    legsVisible: false,
    tremor: false,
    running: false,
    braking: false,
    settling: false,
    ambushUsed: false,
    ambushReversed: false,
    emitBrakeDust: false,
    justEscaped: false,
    settleElapsedMs: 0,
    escapes: 0
  };
}

/**
 * Determine whether the pointer is positioned ahead of the running scrollbar
 * along its direction of travel.
 *
 * @param {number | undefined | null} pointerX
 * @param {number} currentX
 * @param {number} barWidth
 * @param {1 | -1} facingDir
 * @returns {boolean}
 */
function isPointerAhead(pointerX, currentX, barWidth, facingDir) {
  if (typeof pointerX !== 'number' || Number.isNaN(pointerX)) {
    return true;
  }
  const barCenterX = currentX + barWidth / 2;
  return facingDir === 1 ? pointerX >= barCenterX : pointerX <= barCenterX;
}

/**
 * Pick the opposite target side from the scrollbar's current resting or closest side.
 *
 * @param {number} currentX
 * @param {number} viewportWidth
 * @param {number} barWidth
 * @param {number} margin
 * @returns {'left' | 'right'}
 */
function pickEscapeSide(currentX, viewportWidth, barWidth, margin) {
  const leftX = getSideTargetX('left', viewportWidth, barWidth, margin);
  const rightX = getSideTargetX('right', viewportWidth, barWidth, margin);
  return Math.abs(currentX - leftX) <= Math.abs(currentX - rightX) ? 'right' : 'left';
}

/**
 * Advance the runner FSM by one step without side effects or DOM access.
 *
 * @param {Object} prev
 * @param {Object} input
 * @param {number} input.distance - Point-to-rect distance from pointer to scrollbar (px)
 * @param {boolean} [input.isDragging=false] - True when user has grabbed thumb/arrows
 * @param {number} [input.dt=0] - Frame delta time in seconds
 * @param {number} [input.viewportWidth=1200]
 * @param {number} [input.barWidth=CONFIG.SCROLLBAR_WIDTH]
 * @param {number} [input.margin=CONFIG.EDGE_MARGIN]
 * @param {number | null} [input.pointerX=null] - Optional pointer X for ambush detection
 * @param {Object} [config=CONFIG]
 * @returns {Object} Next immutable runner state
 */
export function stepRunnerState(prev, input, config = CONFIG) {
  const distance = input.distance ?? Infinity;
  const isDragging = Boolean(input.isDragging);
  const dt = Math.max(0, input.dt ?? 0);
  const viewportWidth = input.viewportWidth ?? 1200;
  const barWidth = input.barWidth ?? config.SCROLLBAR_WIDTH;
  const margin = input.margin ?? config.EDGE_MARGIN;
  const pointerX = input.pointerX ?? null;

  // Clear one-shot event flags each step
  const base = {
    ...prev,
    ambushReversed: false,
    emitBrakeDust: false,
    justEscaped: false
  };

  // Rule: User catching/dragging immediately freezes the scrollbar in IDLE
  if (isDragging) {
    const leftX = getSideTargetX('left', viewportWidth, barWidth, margin);
    const rightX = getSideTargetX('right', viewportWidth, barWidth, margin);
    const nearestSide =
      Math.abs(base.currentX - leftX) <= Math.abs(base.currentX - rightX) ? 'left' : 'right';

    return {
      ...base,
      state: 'IDLE',
      currentSide: nearestSide,
      targetSide: nearestSide,
      targetX: base.currentX,
      leanDeg: 0,
      legsVisible: false,
      tremor: false,
      running: false,
      braking: false,
      settling: false,
      ambushUsed: false,
      settleElapsedMs: 0
    };
  }

  // Recompute targetX dynamically in case viewport resized
  const activeTargetX = getSideTargetX(base.targetSide, viewportWidth, barWidth, margin);

  if (base.state === 'IDLE' || base.state === 'ALERT') {
    // Check Panic Zone first so fast pointer sweeps enter RUNNING directly
    if (distance <= config.PANIC_RADIUS) {
      const nextSide = pickEscapeSide(base.currentX, viewportWidth, barWidth, margin);
      const nextTargetX = getSideTargetX(nextSide, viewportWidth, barWidth, margin);
      const facingDir = nextTargetX >= base.currentX ? 1 : -1;

      return {
        ...base,
        state: 'RUNNING',
        originSide: base.currentSide,
        targetSide: nextSide,
        originX: base.currentX,
        targetX: nextTargetX,
        facingDir,
        leanDeg: 10 * facingDir,
        legsVisible: true,
        tremor: false,
        running: true,
        braking: false,
        settling: false,
        ambushUsed: false,
        settleElapsedMs: 0
      };
    }

    if (base.state === 'IDLE' && distance <= config.ALERT_RADIUS) {
      return {
        ...base,
        state: 'ALERT',
        targetX: activeTargetX,
        leanDeg: 0,
        legsVisible: true,
        tremor: true,
        running: false,
        braking: false,
        settling: false
      };
    }

    if (base.state === 'ALERT' && distance > config.ALERT_RADIUS + config.ALERT_HYSTERESIS) {
      return {
        ...base,
        state: 'IDLE',
        targetX: activeTargetX,
        leanDeg: 0,
        legsVisible: false,
        tremor: false,
        running: false,
        braking: false,
        settling: false
      };
    }

    // Remain in IDLE or ALERT; ensure resting X stays aligned to currentSide if idle/alert
    const restX = getSideTargetX(base.currentSide, viewportWidth, barWidth, margin);
    return {
      ...base,
      currentX: base.state === 'IDLE' && base.currentX === prev.targetX ? restX : base.currentX,
      targetX: restX
    };
  }

  if (base.state === 'RUNNING') {
    let targetSide = base.targetSide;
    let originSide = base.originSide;
    let targetX = activeTargetX;
    let facingDir = targetX >= base.currentX ? 1 : -1;
    let ambushUsed = base.ambushUsed;
    let ambushReversed = false;

    const totalRunDist = Math.abs(targetX - base.originX);
    const traveledDist = Math.abs(base.currentX - base.originX);
    const progress = totalRunDist > 0 ? traveledDist / totalRunDist : 1;
    // Only allow ambush reversal once the bar has cleared the initial panic trigger zone
    const minAmbushTravel = config.PANIC_RADIUS + barWidth;

    // Ambush reversal: cursor blocks ahead of bar mid-run (between panic clearance and 65% progress, max 1 per run)
    if (
      !ambushUsed &&
      distance < config.AMBUSH_RADIUS &&
      traveledDist > minAmbushTravel &&
      progress < config.AMBUSH_MAX_PROGRESS &&
      isPointerAhead(pointerX, base.currentX, barWidth, facingDir)
    ) {
      ambushUsed = true;
      ambushReversed = true;
      const flippedSide = targetSide === 'right' ? 'left' : 'right';
      originSide = targetSide;
      targetSide = flippedSide;
      targetX = getSideTargetX(targetSide, viewportWidth, barWidth, margin);
      facingDir = targetX >= base.currentX ? 1 : -1;
    }

    const boost = ambushUsed || distance <= config.PANIC_RADIUS ? config.RUN_PANIC_BOOST : 1;
    const speed = config.RUN_BASE_SPEED * boost;
    const stepDist = speed * dt;

    let nextX = base.currentX;
    if (dt > 0) {
      if (facingDir === 1) {
        nextX = Math.min(targetX, base.currentX + stepDist);
      } else {
        nextX = Math.max(targetX, base.currentX - stepDist);
      }
    }

    const remaining = Math.abs(targetX - nextX);
    if (remaining <= config.BRAKE_DISTANCE) {
      return {
        ...base,
        state: 'BRAKING',
        originSide,
        targetSide,
        currentX: nextX,
        targetX,
        facingDir,
        leanDeg: -10 * facingDir,
        legsVisible: true,
        tremor: false,
        running: false,
        braking: true,
        settling: false,
        ambushUsed,
        ambushReversed
      };
    }

    return {
      ...base,
      state: 'RUNNING',
      originSide,
      targetSide,
      currentX: nextX,
      targetX,
      facingDir,
      leanDeg: 10 * facingDir,
      legsVisible: true,
      tremor: false,
      running: true,
      braking: false,
      settling: false,
      ambushUsed,
      ambushReversed
    };
  }

  if (base.state === 'BRAKING') {
    const targetX = activeTargetX;
    const facingDir = base.facingDir;
    const remaining = Math.abs(targetX - base.currentX);

    let nextX = base.currentX;
    if (dt > 0 && remaining > 1) {
      const brakeRatio = clamp(remaining / config.BRAKE_DISTANCE, 0, 1);
      const brakeSpeed = Math.max(240, config.RUN_BASE_SPEED * 0.6 * brakeRatio);
      const stepDist = brakeSpeed * dt;
      if (facingDir === 1) {
        nextX = Math.min(targetX, base.currentX + stepDist);
      } else {
        nextX = Math.max(targetX, base.currentX - stepDist);
      }
    }

    if (Math.abs(targetX - nextX) <= 1) {
      return {
        ...base,
        state: 'SETTLING',
        currentSide: base.targetSide,
        currentX: targetX,
        targetX,
        leanDeg: 0,
        legsVisible: true,
        tremor: false,
        running: false,
        braking: false,
        settling: true,
        ambushUsed: false,
        emitBrakeDust: true,
        settleElapsedMs: 0
      };
    }

    return {
      ...base,
      currentX: nextX,
      targetX,
      leanDeg: -10 * facingDir,
      legsVisible: true,
      running: false,
      braking: true,
      settling: false
    };
  }

  if (base.state === 'SETTLING') {
    const settleElapsedMs = base.settleElapsedMs + dt * 1000;
    const settledX = getSideTargetX(base.currentSide, viewportWidth, barWidth, margin);

    if (settleElapsedMs >= config.SETTLE_DURATION_MS) {
      return {
        ...base,
        state: 'IDLE',
        currentX: settledX,
        targetX: settledX,
        leanDeg: 0,
        legsVisible: false,
        tremor: false,
        running: false,
        braking: false,
        settling: false,
        settleElapsedMs: 0,
        escapes: base.escapes + 1,
        justEscaped: true
      };
    }

    return {
      ...base,
      currentX: settledX,
      targetX: settledX,
      legsVisible: true,
      settling: true,
      settleElapsedMs
    };
  }

  return base;
}
