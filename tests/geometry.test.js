import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pointToRectDistance,
  getSideTargetX,
  computeThumbMetrics
} from '../src/core/geometry.js';

test('TC-01: pointToRectDistance returns 0 when pointer is inside rect', () => {
  const rect = { left: 10, right: 38, top: 76, bottom: 600 };
  assert.equal(pointToRectDistance(15, 200, rect), 0);
});

test('TC-02: pointToRectDistance returns horizontal distance when pointer is right of rect', () => {
  const rect = { left: 10, right: 38, top: 76, bottom: 600 };
  assert.equal(pointToRectDistance(138, 200, rect), 100);
});

test('TC-03: pointToRectDistance returns diagonal Euclidean distance outside rect', () => {
  const rect = { left: 3, top: 4, right: 30, bottom: 100 };
  assert.equal(pointToRectDistance(0, 0, rect), 5);
});

test('TC-04: getSideTargetX returns margin for left side', () => {
  assert.equal(getSideTargetX('left', 1200, 28, 14), 14);
});

test('TC-05: getSideTargetX returns right-aligned X for right side', () => {
  assert.equal(getSideTargetX('right', 1200, 28, 14), 1158);
});

test('TC-06: computeThumbMetrics computes proportional thumbHeight and top at scrollTop=0', () => {
  const result = computeThumbMetrics(0, 4000, 800, 500, 48);
  assert.equal(result.thumbHeight, 100);
  assert.equal(result.thumbTop, 0);
});

test('TC-07: computeThumbMetrics aligns thumbTop to bottom at max scrollTop', () => {
  const result = computeThumbMetrics(3200, 4000, 800, 500, 48);
  assert.equal(result.thumbHeight, 100);
  assert.equal(result.thumbTop, 400);
});

test('TC-08: computeThumbMetrics enforces minimum grabbable thumbHeight on very tall pages', () => {
  const result = computeThumbMetrics(0, 50000, 500, 500, 48);
  assert.equal(result.thumbHeight, 48);
});
