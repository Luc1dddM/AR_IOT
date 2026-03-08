/* ═══════════════════════════════════════════════════════════════════════════
 *  MediaPipe Hands integration
 *  ─────────────────────────────────────────────────────────────────────────
 *  Responsibilities:
 *    1. Load the MediaPipe Hands + Camera + Drawing scripts (CDN)
 *    2. Start the rear camera and pipe frames to MediaPipe
 *    3. On each result → classify gesture, map hand position, emit events
 *    4. (Optional) draw the hand skeleton on a debug canvas
 *
 *  Emits via EventBus:
 *    'hand:detected'   → { landmarks }
 *    'hand:lost'       → void
 *    'gesture:changed' → { gesture }
 *    'gesture:hold'    → { gesture }        // debounced toggle trigger
 *    'position:update' → { target }         // THREE.Vector3
 * ═══════════════════════════════════════════════════════════════════════════ */

import { MEDIAPIPE, HAND_TRACKING, CAMERA, GESTURE, SKELETON } from '../config.js';
import { loadScript } from '../core/ScriptLoader.js';
import EventBus       from '../core/EventBus.js';
import { classifyGesture, handToWorld } from './GestureClassifier.js';

export default class HandTracker {
  /**
   * @param {HTMLVideoElement}  videoEl   — <video id="camera-feed">
   * @param {HTMLCanvasElement} debugCanvas — <canvas id="hand-canvas">
   */
  constructor(videoEl, debugCanvas) {
    this._video  = videoEl;
    this._canvas = debugCanvas;
    this._ctx    = debugCanvas.getContext('2d');

    this._hands      = null;
    this._camera     = null;
    this._skeleton   = false;

    // Gesture debounce state
    this._lastGesture = GESTURE.NONE;
    this._holdFrames  = 0;
  }

  /* ── Public API ─────────────────────────────────────────────────────── */

  /** Load scripts, initialise MediaPipe, start rear camera.
   *  @param {(msg: string) => void} onProgress — loading-status callback */
  async init(onProgress = () => {}) {
    onProgress('Loading MediaPipe scripts…');
    await loadScript(MEDIAPIPE.HANDS_JS);
    await loadScript(MEDIAPIPE.CAMERA_JS);
    await loadScript(MEDIAPIPE.DRAWING_JS);

    onProgress('Initializing hand tracking model…');

    // @ts-ignore — global from CDN
    this._hands = new window.Hands({
      locateFile: (file) => MEDIAPIPE.BASE_URL + file,
    });

    this._hands.setOptions({
      maxNumHands           : HAND_TRACKING.MAX_HANDS,
      modelComplexity       : HAND_TRACKING.MODEL_COMPLEXITY,
      minDetectionConfidence: HAND_TRACKING.MIN_DETECTION_CONFIDENCE,
      minTrackingConfidence : HAND_TRACKING.MIN_TRACKING_CONFIDENCE,
    });

    this._hands.onResults((r) => this._onResults(r));

    onProgress('Starting rear camera…');

    // @ts-ignore — global from CDN
    this._camera = new window.Camera(this._video, {
      onFrame: async () => {
        await this._hands.send({ image: this._video });
      },
      facingMode: CAMERA.FACING_MODE,
      width     : CAMERA.WIDTH,
      height    : CAMERA.HEIGHT,
    });

    await this._camera.start();
  }

  /** Toggle skeleton debug overlay on / off. */
  toggleSkeleton() {
    this._skeleton = !this._skeleton;
    if (!this._skeleton) this._canvas.style.display = 'none';
    return this._skeleton;
  }

  /** Resize the debug canvas to match the viewport. */
  resize() {
    this._canvas.width  = window.innerWidth;
    this._canvas.height = window.innerHeight;
  }

  /* ── Internals ──────────────────────────────────────────────────────── */

  /** @private  MediaPipe results callback — runs every frame. */
  _onResults(results) {
    this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);

    const hasHand =
      results.multiHandLandmarks && results.multiHandLandmarks.length > 0;

    if (!hasHand) {
      EventBus.emit('hand:lost');
      this._resetGesture();
      if (this._skeleton) this._canvas.style.display = 'none';
      return;
    }

    const landmarks = results.multiHandLandmarks[0];
    EventBus.emit('hand:detected', { landmarks });

    // ── Skeleton overlay ──
    if (this._skeleton) {
      this._drawSkeleton(results.image, landmarks);
    } else {
      this._canvas.style.display = 'none';
    }

    // ── Hand → 3D position ──
    const target = handToWorld(landmarks);
    EventBus.emit('position:update', { target });

    // ── Gesture classification + debounce ──
    const gesture = classifyGesture(landmarks);
    EventBus.emit('gesture:changed', { gesture });

    if (gesture === this._lastGesture
        && gesture !== GESTURE.PARTIAL
        && gesture !== GESTURE.NONE) {
      this._holdFrames++;
    } else {
      this._holdFrames = 0;
    }
    this._lastGesture = gesture;

    if (this._holdFrames === GESTURE.HOLD_FRAMES) {
      EventBus.emit('gesture:hold', { gesture });
    }
  }

  /** @private */
  _resetGesture() {
    this._lastGesture = GESTURE.NONE;
    this._holdFrames  = 0;
    EventBus.emit('gesture:changed', { gesture: GESTURE.NONE });
  }

  /** @private  Draw the hand skeleton on the debug canvas. */
  _drawSkeleton(image, landmarks) {
    this._canvas.style.display = 'block';
    this._ctx.save();
    this._ctx.drawImage(image, 0, 0, this._canvas.width, this._canvas.height);

    // @ts-ignore — globals from CDN
    window.drawConnectors(this._ctx, landmarks, window.HAND_CONNECTIONS, {
      color    : SKELETON.CONNECTOR_COLOR,
      lineWidth: SKELETON.CONNECTOR_WIDTH,
    });

    // @ts-ignore
    window.drawLandmarks(this._ctx, landmarks, {
      color    : SKELETON.LANDMARK_COLOR,
      lineWidth: SKELETON.LANDMARK_WIDTH,
      radius   : SKELETON.LANDMARK_RADIUS,
    });

    this._ctx.restore();
  }
}
