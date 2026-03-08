/* ═══════════════════════════════════════════════════════════════════════════
 *  config.js — Centralised application configuration
 * ═══════════════════════════════════════════════════════════════════════════ */

// ─── MediaPipe CDN Paths ────────────────────────────────────────────────
export const MEDIAPIPE = Object.freeze({
  HANDS_JS   : 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js',
  CAMERA_JS  : 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1675466862/camera_utils.js',
  DRAWING_JS : 'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils@0.3.1675466124/drawing_utils.js',
  BASE_URL   : 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/',
});

// ─── Hand-Tracking Options ──────────────────────────────────────────────
export const HAND_TRACKING = Object.freeze({
  MAX_HANDS               : 1,
  MODEL_COMPLEXITY        : 1,
  MIN_DETECTION_CONFIDENCE: 0.7,
  MIN_TRACKING_CONFIDENCE : 0.6,
});

// ─── Camera ─────────────────────────────────────────────────────────────
export const CAMERA = Object.freeze({
  FACING_MODE : 'environment',      // rear camera
  WIDTH       : 1280,
  HEIGHT      : 720,
});

// ─── Gesture Classification ─────────────────────────────────────────────
export const GESTURE = Object.freeze({
  /** Landmark indices: [thumb, index, middle, ring, pinky] */
  TIP_IDS : [4, 8, 12, 16, 20],
  PIP_IDS : [3, 6, 10, 14, 18],

  /** Minimum extended fingers to count as "open palm" */
  OPEN_THRESHOLD : 4,
  /** Maximum extended fingers to count as "closed fist" */
  FIST_THRESHOLD : 1,

  /** Frames the gesture must be held before toggling (debounce) */
  HOLD_FRAMES : 10,

  /** Recognised gesture labels */
  OPEN    : 'open',
  FIST    : 'fist',
  PARTIAL : 'partial',
  NONE    : 'none',
});

// ─── Hand → World Mapping ───────────────────────────────────────────────
export const WORLD_MAP = Object.freeze({
  X_MIN : -2.5,
  X_MAX :  2.5,
  Y_MIN : -1.5,
  Y_MAX :  2.0,

  DEPTH_PALM_MIN : 0.05,
  DEPTH_PALM_MAX : 0.35,
  DEPTH_Z_NEAR   : -0.5,
  DEPTH_Z_FAR    :  1.5,
  DEPTH_CLAMP_LO : -1.0,
  DEPTH_CLAMP_HI :  2.0,
});

// ─── Three.js Scene ─────────────────────────────────────────────────────
export const SCENE = Object.freeze({
  FOV          : 55,
  NEAR_CLIP    : 0.1,
  FAR_CLIP     : 100,
  CAM_POSITION : { x: 0, y: 0.3, z: 4 },
  CAM_LOOK_AT  : { x: 0, y: 0.3, z: 0 },
  AMBIENT_DIM  : 0.12,
  AMBIENT_ON   : 0.45,
  DIR_INTENSITY: 0.25,
  DIR_POSITION : { x: 2, y: 4, z: 3 },
});

// ─── Light Bulb Model ───────────────────────────────────────────────────
export const BULB = Object.freeze({
  // Glass
  GLASS_RADIUS     : 0.18,
  GLASS_SEGMENTS   : 32,
  GLASS_COLOR_OFF  : 0x888888,
  GLASS_COLOR_ON   : 0xffffcc,
  GLASS_EMISSIVE_ON: 0xffee88,

  // Filament
  FILAMENT_COLOR_OFF  : 0x333333,
  FILAMENT_COLOR_ON   : 0xffcc44,
  FILAMENT_EMISSIVE_ON: 0xffaa22,

  // Glow halo
  GLOW_RADIUS     : 0.35,
  GLOW_COLOR      : 0xffee88,
  GLOW_OPACITY_ON : 0.35,

  // Point light
  POINT_COLOR      : 0xffdd66,
  POINT_INTENSITY  : 3.5,
  POINT_DISTANCE   : 8,
  POINT_DECAY      : 2,

  // Base
  BASE_COLOR    : 0x888888,
  BASE_METALNESS: 0.9,
  BASE_ROUGHNESS: 0.3,

  // Initial position
  INIT_POSITION : { x: 0, y: 0.3, z: 0 },
});

// ─── Animation ──────────────────────────────────────────────────────────
export const ANIMATION = Object.freeze({
  LERP_SPEED        : 0.08,
  SWAY_Z_AMP        : 0.04,
  SWAY_Z_FREQ       : 0.8,
  SWAY_X_AMP        : 0.02,
  SWAY_X_FREQ       : 0.5,
  GLOW_PULSE_BASE   : 0.30,
  GLOW_PULSE_AMP    : 0.06,
  GLOW_PULSE_FREQ   : 3,
  LIGHT_PULSE_BASE  : 3.2,
  LIGHT_PULSE_AMP   : 0.5,
  LIGHT_PULSE_FREQ  : 4,
});

// ─── Debug Skeleton Overlay ─────────────────────────────────────────────
export const SKELETON = Object.freeze({
  CONNECTOR_COLOR : '#00FF00',
  CONNECTOR_WIDTH : 2,
  LANDMARK_COLOR  : '#FF0000',
  LANDMARK_WIDTH  : 1,
  LANDMARK_RADIUS : 3,
});
