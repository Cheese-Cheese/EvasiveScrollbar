import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/core/constants.js';
import { createRunnerState, stepRunnerState } from '../src/core/stateMachine.js';

test('TC-09: IDLE -> ALERT when cursor enters Alert Zone (distance=180)', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1200 });
  const next = stepRunnerState(initial, { distance: 180, isDragging: false, dt: 0.016, viewportWidth: 1200 });

  assert.equal(next.state, 'ALERT');
  assert.equal(next.legsVisible, true);
  assert.equal(next.tremor, true);
});

test('TC-10: ALERT -> IDLE when cursor retreats past hysteresis threshold (distance=250)', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1200 });
  const alertState = stepRunnerState(initial, { distance: 180, isDragging: false, dt: 0.016, viewportWidth: 1200 });
  const relaxed = stepRunnerState(alertState, { distance: 250, isDragging: false, dt: 0.016, viewportWidth: 1200 });

  assert.equal(relaxed.state, 'IDLE');
  assert.equal(relaxed.legsVisible, false);
  assert.equal(relaxed.tremor, false);
});

test('TC-11: IDLE/ALERT -> RUNNING when cursor enters Panic Zone (distance=100) on left', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1200 });
  const running = stepRunnerState(initial, { distance: 100, isDragging: false, dt: 0.016, viewportWidth: 1200 });

  assert.equal(running.state, 'RUNNING');
  assert.equal(running.targetSide, 'right');
  assert.equal(running.running, true);
  assert.equal(running.facingDir, 1);
});

test('TC-12: RUNNING -> BRAKING when bar enters BRAKE_DISTANCE (<= 48px) of target', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1200 });
  let state = stepRunnerState(initial, { distance: 100, isDragging: false, dt: 0.016, viewportWidth: 1200 });

  // Advance frames with cursor safely away until within BRAKE_DISTANCE of 1158
  for (let i = 0; i < 60 && state.state === 'RUNNING'; i++) {
    state = stepRunnerState(state, { distance: 400, isDragging: false, dt: 0.016, viewportWidth: 1200 });
  }

  assert.equal(state.state, 'BRAKING');
  assert.equal(state.braking, true);
  assert.ok(Math.abs(state.targetX - state.currentX) <= CONFIG.BRAKE_DISTANCE);
  assert.equal(state.leanDeg, -10);
});

test('TC-13: BRAKING -> SETTLING -> IDLE increments escapes by 1 after SETTLE_DURATION_MS', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1200 });
  let state = stepRunnerState(initial, { distance: 100, isDragging: false, dt: 0.016, viewportWidth: 1200 });

  // Run until BRAKING
  for (let i = 0; i < 60 && state.state === 'RUNNING'; i++) {
    state = stepRunnerState(state, { distance: 400, isDragging: false, dt: 0.016, viewportWidth: 1200 });
  }
  assert.equal(state.state, 'BRAKING');

  // Brake until SETTLING
  for (let i = 0; i < 60 && state.state === 'BRAKING'; i++) {
    state = stepRunnerState(state, { distance: 400, isDragging: false, dt: 0.016, viewportWidth: 1200 });
  }
  assert.equal(state.state, 'SETTLING');
  assert.equal(state.currentX, 1158);
  assert.equal(state.emitBrakeDust, true);
  assert.equal(state.escapes, 0);

  // Advance by SETTLE_DURATION_MS
  state = stepRunnerState(state, {
    distance: 400,
    isDragging: false,
    dt: CONFIG.SETTLE_DURATION_MS / 1000,
    viewportWidth: 1200
  });

  assert.equal(state.state, 'IDLE');
  assert.equal(state.legsVisible, false);
  assert.equal(state.escapes, 1);
  assert.equal(state.currentSide, 'right');
});

test('TC-14: isDragging=true during ALERT or RUNNING immediately freezes into IDLE', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1200 });
  const alertState = stepRunnerState(initial, { distance: 180, isDragging: false, dt: 0.016, viewportWidth: 1200 });
  const frozenFromAlert = stepRunnerState(alertState, { distance: 10, isDragging: true, dt: 0.016, viewportWidth: 1200 });

  assert.equal(frozenFromAlert.state, 'IDLE');
  assert.equal(frozenFromAlert.legsVisible, false);
  assert.equal(frozenFromAlert.currentX, alertState.currentX);

  let runningState = stepRunnerState(initial, { distance: 100, isDragging: false, dt: 0.016, viewportWidth: 1200 });
  runningState = stepRunnerState(runningState, { distance: 400, isDragging: false, dt: 0.1, viewportWidth: 1200 });
  const capturedX = runningState.currentX;
  assert.equal(runningState.state, 'RUNNING');

  const frozenFromRunning = stepRunnerState(runningState, { distance: 0, isDragging: true, dt: 0.016, viewportWidth: 1200 });
  assert.equal(frozenFromRunning.state, 'IDLE');
  assert.equal(frozenFromRunning.running, false);
  assert.equal(frozenFromRunning.legsVisible, false);
  assert.equal(frozenFromRunning.currentX, capturedX);
});

test('Extra: Ambush reversal flips targetSide once when cursor intercepts ahead before 65% progress', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1200 });
  let state = stepRunnerState(initial, { distance: 100, isDragging: false, dt: 0.016, viewportWidth: 1200 });
  assert.equal(state.targetSide, 'right');

  // Move partially across (~20% of 1144px)
  state = stepRunnerState(state, { distance: 400, isDragging: false, dt: 0.15, viewportWidth: 1200 });
  assert.equal(state.state, 'RUNNING');

  // Cursor blocks ahead of the bar
  const ambushed = stepRunnerState(state, {
    distance: 40,
    isDragging: false,
    dt: 0.016,
    viewportWidth: 1200,
    pointerX: state.currentX + 60
  });

  assert.equal(ambushed.state, 'RUNNING');
  assert.equal(ambushed.targetSide, 'left');
  assert.equal(ambushed.facingDir, -1);
  assert.equal(ambushed.ambushUsed, true);
  assert.equal(ambushed.ambushReversed, true);

  // Second ambush attempt during same run must NOT re-reverse
  const noSecondReverse = stepRunnerState(ambushed, {
    distance: 40,
    isDragging: false,
    dt: 0.016,
    viewportWidth: 1200,
    pointerX: ambushed.currentX - 60
  });
  assert.equal(noSecondReverse.targetSide, 'left');
  assert.equal(noSecondReverse.ambushReversed, false);
});

test('Regression: stationary cursor approaching from interior (x=80) runs cleanly to right without pinning', () => {
  const initial = createRunnerState({ side: 'left', viewportWidth: 1280 });
  const pointerX = 80;
  let state = stepRunnerState(initial, {
    distance: 38,
    isDragging: false,
    dt: 0.016,
    viewportWidth: 1280,
    pointerX
  });

  assert.equal(state.state, 'RUNNING');
  assert.equal(state.targetSide, 'right');

  for (let i = 0; i < 90 && state.state !== 'IDLE'; i++) {
    const barLeft = state.currentX;
    const barRight = state.currentX + 28;
    const dx = Math.max(barLeft - pointerX, 0, pointerX - barRight);
    state = stepRunnerState(state, {
      distance: dx,
      isDragging: false,
      dt: 0.016,
      viewportWidth: 1280,
      pointerX
    });
  }

  assert.equal(state.state, 'IDLE');
  assert.equal(state.currentSide, 'right');
  assert.equal(state.currentX, 1238);
  assert.equal(state.escapes, 1);
});
