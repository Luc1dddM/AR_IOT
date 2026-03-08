/* ═══════════════════════════════════════════════════════════════════════════
 *  Three.js renderer, scene & camera
 *  ─────────────────────────────────────────────────────────────────────────
 *  Owns the WebGL canvas, the render loop, and the base lighting.
 *  Exposes scene/camera so other components can add objects.
 * ═══════════════════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { SCENE }  from '../config.js';

export default class SceneManager {
  /**
   * @param {HTMLCanvasElement} canvas — the <canvas id="three-canvas"> element
   */
  constructor(canvas) {
    // ── Renderer ──
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha    : true,      // transparent → camera feed shows through
      antialias: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // ── Scene ──
    this.scene = new THREE.Scene();

    // ── Camera ──
    const { FOV, NEAR_CLIP, FAR_CLIP, CAM_POSITION, CAM_LOOK_AT } = SCENE;
    this.camera = new THREE.PerspectiveCamera(
      FOV,
      window.innerWidth / window.innerHeight,
      NEAR_CLIP,
      FAR_CLIP,
    );
    this.camera.position.set(CAM_POSITION.x, CAM_POSITION.y, CAM_POSITION.z);
    this.camera.lookAt(CAM_LOOK_AT.x, CAM_LOOK_AT.y, CAM_LOOK_AT.z);

    // ── Base lights ──
    this.ambientLight = new THREE.AmbientLight(0xffffff, SCENE.AMBIENT_DIM);
    this.scene.add(this.ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, SCENE.DIR_INTENSITY);
    dirLight.position.set(
      SCENE.DIR_POSITION.x,
      SCENE.DIR_POSITION.y,
      SCENE.DIR_POSITION.z,
    );
    this.scene.add(dirLight);

    // ── Resize handler ──
    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);

    // ── Render-loop callbacks ──
    /** @type {Array<(dt: number) => void>} */
    this._tickCallbacks = [];
    this._running = false;
  }

  /* ── Public API ─────────────────────────────────────────────────────── */

  /** Add an object to the scene. */
  add(object3D) {
    this.scene.add(object3D);
  }

  /** Register a function to be called every frame.
   *  @param {(dt: number) => void} fn */
  onTick(fn) {
    this._tickCallbacks.push(fn);
  }

  /** Start the render loop. */
  start() {
    if (this._running) return;
    this._running = true;
    this._loop();
  }

  /** Set ambient light intensity (e.g. when light bulb toggles). */
  setAmbient(intensity) {
    this.ambientLight.intensity = intensity;
  }

  /* ── Internals ──────────────────────────────────────────────────────── */

  /** @private */
  _loop() {
    if (!this._running) return;
    requestAnimationFrame(() => this._loop());

    const t = performance.now() * 0.001;
    for (const fn of this._tickCallbacks) fn(t);

    this.renderer.render(this.scene, this.camera);
  }

  /** @private */
  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  /** Clean up (if you ever need to tear down). */
  dispose() {
    this._running = false;
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
