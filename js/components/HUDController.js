/* ═══════════════════════════════════════════════════════════════════════════
 *  Heads-Up Display & DOM state management
 *  ─────────────────────────────────────────────────────────────────────────
 *  Owns every DOM element in the HUD overlay:
 *    status pills · gesture display · light banner · IoT panel · instruction
 *
 *  Listens to EventBus events and updates the DOM accordingly.
 *  Zero knowledge of Three.js or MediaPipe.
 * ═══════════════════════════════════════════════════════════════════════════ */

import { GESTURE } from '../config.js';
import EventBus    from '../core/EventBus.js';

export default class HUDController {
  constructor() {
    // ── Cache DOM references ──
    this._els = {
      dotHand      : document.getElementById('dot-hand'),
      textHand     : document.getElementById('text-hand'),
      dotGesture   : document.getElementById('dot-gesture'),
      textGesture  : document.getElementById('text-gesture'),
      gestureDsp   : document.getElementById('gesture-display'),
      lightBanner  : document.getElementById('light-banner'),
      lightIcon    : document.getElementById('light-icon'),
      lightStateTxt: document.getElementById('light-state-text'),
      iotStatus    : document.getElementById('iot-light-status'),
    };

    // ── Subscribe to EventBus ──
    EventBus.on('hand:detected',      ()     => this._setHandDetected());
    EventBus.on('hand:lost',          ()     => this._setHandLost());
    EventBus.on('gesture:changed',    (e)    => this._setGesture(e.gesture));
    EventBus.on('light:stateChanged', (e)    => this._setLightState(e.on));
  }

  /* ── Internals ──────────────────────────────────────────────────────── */

  /** @private */
  _setHandDetected() {
    this._els.dotHand.className  = 'dot green';
    this._els.textHand.textContent = 'Hand: detected ✓';
  }

  /** @private */
  _setHandLost() {
    this._els.dotHand.className    = 'dot yellow';
    this._els.textHand.textContent = 'Hand: scanning…';
    this._els.dotGesture.className    = 'dot blue';
    this._els.textGesture.textContent = 'Gesture: none';
  }

  /** @private */
  _setGesture(gesture) {
    const { dotGesture, textGesture } = this._els;

    switch (gesture) {
      case GESTURE.OPEN:
        dotGesture.className    = 'dot green';
        textGesture.textContent = 'Gesture: ✋ Open (ON)';
        break;
      case GESTURE.FIST:
        dotGesture.className    = 'dot red';
        textGesture.textContent = 'Gesture: ✊ Fist (OFF)';
        break;
      case GESTURE.NONE:
        dotGesture.className    = 'dot blue';
        textGesture.textContent = 'Gesture: none';
        break;
      default:
        dotGesture.className    = 'dot yellow';
        textGesture.textContent = 'Gesture: …';
    }
  }

  /** @private */
  _setLightState(on) {
    const { lightBanner, lightIcon, lightStateTxt, iotStatus, gestureDsp } = this._els;

    // Banner
    lightBanner.className       = on ? 'on' : 'off';
    lightIcon.textContent       = on ? '💡' : '🔌';
    lightStateTxt.textContent   = on ? 'Light ON' : 'Light OFF';

    // IoT panel
    iotStatus.textContent = on ? 'ON  ●' : 'OFF  ○';
    iotStatus.classList.toggle('active', on);

    // Flash the big gesture icon
    gestureDsp.textContent = on ? '✋' : '✊';
    gestureDsp.classList.add('show');
    setTimeout(() => gestureDsp.classList.remove('show'), 600);
  }
}
