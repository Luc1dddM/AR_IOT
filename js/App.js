/* ═══════════════════════════════════════════════════════════════════════════
 *  App.js — Application orchestrator
 *  ─────────────────────────────────────────────────────────────────────────
 *  Wires all components together and manages the boot sequence.
 *  This is the ONLY file that knows about every component — no component
 *  directly imports another component (they communicate via EventBus).
 *
 *  Boot sequence:
 *    1. Construct SceneManager   (Three.js renderer, scene, camera)
 *    2. Construct LightBulb      (adds itself to scene, subscribes to events)
 *    3. Construct HUDController  (subscribes to events, updates DOM)
 *    4. Init HandTracker         (loads MediaPipe, starts camera, emits events)
 *    5. Reveal UI, start render loop
 * ═══════════════════════════════════════════════════════════════════════════ */

import { GESTURE }          from './config.js';
import EventBus             from './core/EventBus.js';
import SceneManager         from './components/SceneManager.js';
import LightBulb            from './components/LightBulb.js';
import HandTracker          from './components/HandTracker.js';
import HUDController        from './components/HUDController.js';

export default class App {
  constructor() {
    /** @type {SceneManager|null}  */ this._scene   = null;
    /** @type {LightBulb|null}     */ this._bulb    = null;
    /** @type {HandTracker|null}   */ this._tracker  = null;
    /** @type {HUDController|null} */ this._hud      = null;
  }

  /* ── Public ─────────────────────────────────────────────────────────── */

  /**
   * Full boot sequence — called once from the "Start AR" button.
   * @throws {Error} if camera access or MediaPipe loading fails.
   */
  async start() {
    const ui = this._getUIElements();

    // ── 1. Three.js ──
    this._scene = new SceneManager(ui.threeCanvas);

    // ── 2. Light-bulb (adds itself to the scene) ──
    this._bulb = new LightBulb(this._scene);

    // ── 3. HUD (subscribes to events, updates DOM) ──
    this._hud = new HUDController();

    // ── 4. Wire the gesture-hold → light toggle bridge ──
    this._wireGestureToggle();

    // ── 5. Hand tracker (MediaPipe + rear camera) ──
    this._tracker = new HandTracker(ui.cameraFeed, ui.handCanvas);
    this._tracker.resize();

    await this._tracker.init((msg) => {
      ui.loadingText.textContent = msg;
    });

    // ── 6. Reveal ──
    ui.cameraFeed.style.display  = 'block';
    ui.loadingOverlay.style.display = 'none';
    ui.startScreen.style.display = 'none';
    ui.hud.style.display         = 'block';
    ui.debugToggle.style.display = 'block';
    ui.iotPanel.style.display    = 'block';

    // ── 7. Debug skeleton toggle ──
    ui.debugToggle.addEventListener('click', () => {
      const on = this._tracker.toggleSkeleton();
      ui.debugToggle.textContent = on ? '🦴 Skeleton ON' : '🦴 Skeleton';
    });

    // ── 8. Resize handler for hand canvas ──
    window.addEventListener('resize', () => this._tracker.resize());

    // ── 9. Start render loop ──
    this._scene.start();
  }

  /* ── Internals ──────────────────────────────────────────────────────── */

  /**
   * Bridge between the debounced gesture:hold event and the light:toggle event.
   * This is the single place that decides the business rule:
   *   open → ON   |   fist → OFF
   * @private
   */
  _wireGestureToggle() {
    EventBus.on('gesture:hold', ({ gesture }) => {
      if (gesture === GESTURE.OPEN && !this._bulb.isOn) {
        EventBus.emit('light:toggle', { on: true });
      }
      if (gesture === GESTURE.FIST && this._bulb.isOn) {
        EventBus.emit('light:toggle', { on: false });
      }
    });
  }

  /**
   * Gather all DOM element references in one place.
   * @private
   */
  _getUIElements() {
    return {
      startScreen   : document.getElementById('start-screen'),
      loadingOverlay: document.getElementById('loading-overlay'),
      loadingText   : document.getElementById('loading-text'),
      cameraFeed    : document.getElementById('camera-feed'),
      threeCanvas   : document.getElementById('three-canvas'),
      handCanvas    : document.getElementById('hand-canvas'),
      hud           : document.getElementById('hud'),
      debugToggle   : document.getElementById('debug-toggle'),
      iotPanel      : document.getElementById('iot-panel'),
    };
  }
}
