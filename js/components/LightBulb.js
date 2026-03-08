/* ═══════════════════════════════════════════════════════════════════════════
 *  components/LightBulb.js — 3D light-bulb model + on/off state
 *  ─────────────────────────────────────────────────────────────────────────
 *  Self-contained Three.js group:
 *    glass sphere · filament · screw base · cord · ceiling mount · glow halo
 *
 *  Listens to EventBus:
 *    'light:toggle'    → switches visual state
 *    'position:update' → lerps toward new target position
 * ═══════════════════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { BULB, ANIMATION, SCENE } from '../config.js';
import EventBus from '../core/EventBus.js';

export default class LightBulb {
  /**
   * @param {import('./SceneManager.js').default} sceneManager
   */
  constructor(sceneManager) {
    this._scene = sceneManager;
    this._on    = false;

    /** The position the bulb is lerping toward */
    this._target      = new THREE.Vector3(BULB.INIT_POSITION.x, BULB.INIT_POSITION.y, BULB.INIT_POSITION.z);
    this._hasTarget    = false;

    // ── Build geometry ──
    this.group = new THREE.Group();
    this._buildModel();
    this.group.position.copy(this._target);
    sceneManager.add(this.group);

    // ── Register per-frame update ──
    sceneManager.onTick((t) => this._tick(t));

    // ── Subscribe to events ──
    EventBus.on('light:toggle',    ({ on }) => this.setState(on));
    EventBus.on('position:update', ({ target }) => this._setTarget(target));
  }

  /* ── Public API ─────────────────────────────────────────────────────── */

  get isOn() { return this._on; }

  /**
   * Toggle the bulb's visual on / off state.
   * @param {boolean} on
   */
  setState(on) {
    if (on === this._on) return;
    this._on = on;

    // Glass
    this._glass.material.emissive.set(on ? BULB.GLASS_EMISSIVE_ON : 0x000000);
    this._glass.material.emissiveIntensity = on ? 2.5 : 0;
    this._glass.material.color.set(on ? BULB.GLASS_COLOR_ON : BULB.GLASS_COLOR_OFF);
    this._glass.material.opacity = on ? 0.95 : 0.85;

    // Filament
    this._filament.material.emissive.set(on ? BULB.FILAMENT_EMISSIVE_ON : 0x000000);
    this._filament.material.emissiveIntensity = on ? 4 : 0;
    this._filament.material.color.set(on ? BULB.FILAMENT_COLOR_ON : BULB.FILAMENT_COLOR_OFF);

    // Glow halo
    this._glow.material.opacity = on ? BULB.GLOW_OPACITY_ON : 0;

    // Point light
    this._pointLight.intensity = on ? BULB.POINT_INTENSITY : 0;

    // Ambient room light
    this._scene.setAmbient(on ? SCENE.AMBIENT_ON : SCENE.AMBIENT_DIM);

    // Notify the rest of the app
    EventBus.emit('light:stateChanged', { on });
  }

  /* ── Internals ──────────────────────────────────────────────────────── */

  /** @private  Set a new lerp target from hand position. */
  _setTarget(vec3) {
    this._target.copy(vec3);
    this._hasTarget = true;
  }

  /** @private  Per-frame update: lerp + sway + glow pulse. */
  _tick(t) {
    // Smooth follow
    if (this._hasTarget) {
      this.group.position.lerp(this._target, ANIMATION.LERP_SPEED);
    }

    // Idle sway
    this.group.rotation.z = Math.sin(t * ANIMATION.SWAY_Z_FREQ) * ANIMATION.SWAY_Z_AMP;
    this.group.rotation.x = Math.sin(t * ANIMATION.SWAY_X_FREQ) * ANIMATION.SWAY_X_AMP;

    // Glow breathing when ON
    if (this._on) {
      this._glow.material.opacity =
        ANIMATION.GLOW_PULSE_BASE + Math.sin(t * ANIMATION.GLOW_PULSE_FREQ) * ANIMATION.GLOW_PULSE_AMP;
      this._pointLight.intensity =
        ANIMATION.LIGHT_PULSE_BASE + Math.sin(t * ANIMATION.LIGHT_PULSE_FREQ) * ANIMATION.LIGHT_PULSE_AMP;
    }
  }

  /** @private  Assemble the bulb model from Three.js primitives. */
  _buildModel() {
    const { group } = this;

    // ── Glass sphere ──
    const glassGeo = new THREE.SphereGeometry(BULB.GLASS_RADIUS, BULB.GLASS_SEGMENTS, BULB.GLASS_SEGMENTS);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: BULB.GLASS_COLOR_OFF,
      emissive: 0x000000,
      emissiveIntensity: 0,
      metalness: 0, roughness: 0.2,
      transmission: 0.6, thickness: 0.3,
      transparent: true, opacity: 0.85,
    });
    this._glass = new THREE.Mesh(glassGeo, glassMat);
    this._glass.position.y = 0.22;
    group.add(this._glass);

    // ── Screw base ──
    const baseMat = new THREE.MeshStandardMaterial({
      color: BULB.BASE_COLOR,
      metalness: BULB.BASE_METALNESS,
      roughness: BULB.BASE_ROUGHNESS,
    });
    const baseGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.16, 24);
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.02;
    group.add(base);

    // Thread rings
    for (let i = 0; i < 4; i++) {
      const ringGeo = new THREE.TorusGeometry(0.098 + i * 0.003, 0.008, 8, 32);
      const ring = new THREE.Mesh(ringGeo, baseMat);
      ring.position.y = -0.02 + i * 0.03 - 0.04;
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    }

    // ── Filament ──
    const filGeo = new THREE.TorusKnotGeometry(0.04, 0.008, 48, 8, 2, 3);
    const filMat = new THREE.MeshStandardMaterial({
      color: BULB.FILAMENT_COLOR_OFF,
      emissive: 0x000000,
      emissiveIntensity: 0,
    });
    this._filament = new THREE.Mesh(filGeo, filMat);
    this._filament.position.y = 0.22;
    group.add(this._filament);

    // ── Glow halo (back-side sphere) ──
    const glowGeo = new THREE.SphereGeometry(BULB.GLOW_RADIUS, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({
      color: BULB.GLOW_COLOR,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
    });
    this._glow = new THREE.Mesh(glowGeo, glowMat);
    this._glow.position.y = 0.22;
    group.add(this._glow);

    // ── Point light ──
    this._pointLight = new THREE.PointLight(
      BULB.POINT_COLOR, 0, BULB.POINT_DISTANCE, BULB.POINT_DECAY,
    );
    this._pointLight.position.y = 0.22;
    group.add(this._pointLight);

    // ── Cord ──
    const cordGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.35, 8);
    const cordMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const cord = new THREE.Mesh(cordGeo, cordMat);
    cord.position.y = 0.52;
    group.add(cord);

    // ── Ceiling mount ──
    const mountGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16);
    const mount = new THREE.Mesh(mountGeo, baseMat.clone());
    mount.position.y = 0.70;
    group.add(mount);
  }
}
