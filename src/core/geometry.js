/**
 * Pure, DOM-free geometry and scroll ratio calculations.
 * @module core/geometry
 */

/**
 * Clamp a numeric value within [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  if (min > max) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

/**
 * Compute Euclidean distance from a pointer coordinate (px, py)
 * to the nearest point on an axis-aligned rectangle.
 * Returns 0 when the pointer is inside or on the boundary.
 *
 * @param {number} px
 * @param {number} py
 * @param {{ left: number, right: number, top: number, bottom: number }} rect
 * @returns {number}
 */
export function pointToRectDistance(px, py, rect) {
  const dx = Math.max(rect.left - px, 0, px - rect.right);
  const dy = Math.max(rect.top - py, 0, py - rect.bottom);
  return Math.hypot(dx, dy);
}

/**
 * Compute the horizontal target X coordinate for the scrollbar on a given side.
 *
 * @param {'left' | 'right'} side
 * @param {number} viewportWidth
 * @param {number} barWidth
 * @param {number} margin
 * @returns {number}
 */
export function getSideTargetX(side, viewportWidth, barWidth, margin) {
  if (side === 'left') {
    return margin;
  }
  return Math.max(margin, viewportWidth - barWidth - margin);
}

/**
 * Compute normalized scroll ratio in [0, 1].
 *
 * @param {number} scrollTop
 * @param {number} scrollHeight
 * @param {number} clientHeight
 * @returns {number}
 */
export function computeScrollRatio(scrollTop, scrollHeight, clientHeight) {
  const maxScroll = scrollHeight - clientHeight;
  if (maxScroll <= 0) {
    return 0;
  }
  return clamp(scrollTop / maxScroll, 0, 1);
}

/**
 * Compute custom scrollbar thumb height and vertical offset within the track.
 *
 * @param {number} scrollTop
 * @param {number} scrollHeight
 * @param {number} clientHeight
 * @param {number} trackHeight
 * @param {number} minThumbHeight
 * @returns {{ thumbHeight: number, thumbTop: number }}
 */
export function computeThumbMetrics(
  scrollTop,
  scrollHeight,
  clientHeight,
  trackHeight,
  minThumbHeight
) {
  if (trackHeight <= 0) {
    return { thumbHeight: 0, thumbTop: 0 };
  }

  if (scrollHeight <= clientHeight || scrollHeight <= 0) {
    return { thumbHeight: trackHeight, thumbTop: 0 };
  }

  const rawHeight = (clientHeight / scrollHeight) * trackHeight;
  const effectiveMin = Math.min(minThumbHeight, trackHeight);
  const thumbHeight = clamp(rawHeight, effectiveMin, trackHeight);

  const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
  const ratio = computeScrollRatio(scrollTop, scrollHeight, clientHeight);
  const thumbTop = ratio * maxThumbTop;

  return { thumbHeight, thumbTop };
}

/**
 * Convert a thumb top offset back into a document scrollTop value.
 *
 * @param {number} thumbTop
 * @param {number} scrollHeight
 * @param {number} clientHeight
 * @param {number} trackHeight
 * @param {number} thumbHeight
 * @returns {number}
 */
export function thumbTopToScrollTop(
  thumbTop,
  scrollHeight,
  clientHeight,
  trackHeight,
  thumbHeight
) {
  const maxScroll = Math.max(0, scrollHeight - clientHeight);
  const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
  if (maxScroll === 0 || maxThumbTop === 0) {
    return 0;
  }
  const ratio = clamp(thumbTop / maxThumbTop, 0, 1);
  return ratio * maxScroll;
}
