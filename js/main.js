/* ═══════════════════════════════════════════════════════════════════════════
 *  main.js — Application entry point
 *  ─────────────────────────────────────────────────────────────────────────
 *  Thin bootstrap: constructs App, attaches the Start button handler.
 *  All logic lives in the component modules.
 * ═══════════════════════════════════════════════════════════════════════════ */

import App from './App.js';

const app      = new App();
const startBtn = document.getElementById('start-btn');
const errorMsg = document.getElementById('error-msg');
const loading  = document.getElementById('loading-overlay');

startBtn.addEventListener('click', async () => {
  try {
    startBtn.disabled    = true;
    startBtn.textContent = 'Starting…';
    loading.style.display = 'flex';

    await app.start();

  } catch (err) {
    console.error('[main] Boot failed:', err);
    errorMsg.textContent   = 'Could not start: ' + err.message;
    errorMsg.style.display = 'block';
    loading.style.display  = 'none';
    startBtn.disabled      = false;
    startBtn.textContent   = 'Start AR Experience';
  }
});
