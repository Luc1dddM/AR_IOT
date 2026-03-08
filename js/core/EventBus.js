/* ═══════════════════════════════════════════════════════════════════════════
 *  ─────────────────────────────────────────────────────────────────────────
 *  Usage:
 *    EventBus.on('hand:detected', callback)
 *    EventBus.emit('hand:detected', payload)
 *    EventBus.off('hand:detected', callback)
 * ═══════════════════════════════════════════════════════════════════════════ */

class EventBusClass {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this._listeners = new Map();
  }

  /**
   * Subscribe to an event.
   * @param {string}   event
   * @param {Function} callback
   * @returns {() => void} unsubscribe function
   */
  on(event, callback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(callback);

    // Return a handy unsubscribe handle
    return () => this.off(event, callback);
  }

  /**
   * Unsubscribe from an event.
   * @param {string}   event
   * @param {Function} callback
   */
  off(event, callback) {
    const subs = this._listeners.get(event);
    if (subs) subs.delete(callback);
  }

  /**
   * Emit an event to all subscribers.
   * @param {string} event
   * @param {*}      [payload]
   */
  emit(event, payload) {
    const subs = this._listeners.get(event);
    if (!subs) return;
    for (const fn of subs) {
      try { fn(payload); }
      catch (err) { console.error(`[EventBus] Error in "${event}" handler:`, err); }
    }
  }
}

/** Singleton bus shared across the entire application */
const EventBus = new EventBusClass();
export default EventBus;

/* ─── Canonical event names (documentation) ──────────────────────────────
 *
 *  'hand:detected'    → { landmarks }
 *  'hand:lost'        → void
 *  'gesture:changed'  → { gesture }        // 'open' | 'fist' | 'partial' | 'none'
 *  'gesture:hold'     → { gesture }        // gesture held past threshold
 *  'light:toggle'     → { on: boolean }
 *  'light:stateChanged' → { on: boolean }
 *  'position:update'  → { target: THREE.Vector3 }
 *
 * ──────────────────────────────────────────────────────────────────────── */
