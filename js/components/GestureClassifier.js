/* ═══════════════════════════════════════════════════════════════════════════
 *  Pure-function gesture recognition
 *  ─────────────────────────────────────────────────────────────────────────
 *  Stateless: takes 21 MediaPipe landmarks → returns a gesture label.
 *  Also contains the hand-to-world coordinate mapping.
 * ═══════════════════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { GESTURE, WORLD_MAP } from '../config.js';

/**
 * Classify a hand pose from 21 MediaPipe landmarks.
 *
 * | Finger | Extended test                                         |
 * |--------|-------------------------------------------------------|
 * | Thumb  | tip(4).x vs ip(3).x — direction depends on handedness|
 * | Index  | tip(8).y  < pip(6).y                                  |
 * | Middle | tip(12).y < pip(10).y                                 |
 * | Ring   | tip(16).y < pip(14).y                                 |
 * | Pinky  | tip(20).y < pip(18).y                                 |
 *
 * @param {Array<{x:number, y:number, z:number}>} lm — 21 landmarks
 * @returns {'open'|'fist'|'partial'|'none'}
 */
export function classifyGesture(lm) {
  if (!lm || lm.length < 21) return GESTURE.NONE;

  const { TIP_IDS, PIP_IDS, OPEN_THRESHOLD, FIST_THRESHOLD } = GESTURE;
  let extended = 0;

  // ── Thumb (x-axis) ──
  const thumbTip = lm[TIP_IDS[0]];
  const thumbIp  = lm[PIP_IDS[0]];
  const wrist    = lm[0];
  const isRight  = wrist.x < lm[9].x;           // rough handedness (non-mirrored)
  if (isRight  && thumbTip.x > thumbIp.x) extended++;
  if (!isRight && thumbTip.x < thumbIp.x) extended++;

  // ── Four fingers (y-axis: lower y = higher in frame) ──
  for (let i = 1; i <= 4; i++) {
    if (lm[TIP_IDS[i]].y < lm[PIP_IDS[i]].y) extended++;
  }

  if (extended >= OPEN_THRESHOLD) return GESTURE.OPEN;
  if (extended <= FIST_THRESHOLD) return GESTURE.FIST;
  return GESTURE.PARTIAL;
}

/**
 * Map MediaPipe normalised hand coords (0..1) → Three.js world position.
 *
 *  • Palm centre ≈ avg of wrist(0), index-MCP(5), pinky-MCP(17)
 *  • Depth estimated from apparent palm size (wrist→middle-MCP distance)
 *
 * @param {Array<{x:number, y:number, z:number}>} lm — 21 landmarks
 * @returns {THREE.Vector3}
 */
export function handToWorld(lm) {
  // Centre of the palm
  const cx = (lm[0].x + lm[5].x + lm[17].x) / 3;
  const cy = (lm[0].y + lm[5].y + lm[17].y) / 3;

  // Palm size → depth
  const dx = lm[0].x - lm[9].x;
  const dy = lm[0].y - lm[9].y;
  const palmSize = Math.sqrt(dx * dx + dy * dy);

  const { X_MIN, X_MAX, Y_MIN, Y_MAX,
          DEPTH_PALM_MIN, DEPTH_PALM_MAX,
          DEPTH_Z_NEAR, DEPTH_Z_FAR,
          DEPTH_CLAMP_LO, DEPTH_CLAMP_HI } = WORLD_MAP;

  const depthZ = THREE.MathUtils.clamp(
    THREE.MathUtils.mapLinear(palmSize, DEPTH_PALM_MIN, DEPTH_PALM_MAX, DEPTH_Z_FAR, DEPTH_Z_NEAR),
    DEPTH_CLAMP_LO,
    DEPTH_CLAMP_HI,
  );

  const worldX = THREE.MathUtils.mapLinear(cx, 0, 1, X_MIN, X_MAX);
  const worldY = THREE.MathUtils.mapLinear(cy, 0, 1, Y_MAX, Y_MIN);   // y inverted

  return new THREE.Vector3(worldX, worldY, depthZ);
}
