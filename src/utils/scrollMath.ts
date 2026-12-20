/**
 * Pure kinematics and timeline math for the 8-stage Naruto-inspired ninja scroll opening:
 * 1. Horizontal idle position (scrollRotationZ = PI / 2)
 * 2. Tactile interaction & slight camera push-in
 * 3. Exact 90° horizontal-to-vertical rotation (unrollAmount strictly 0)
 * 4. Metal buckle unlock & leather strap release (unrollAmount strictly 0)
 * 5. Single-sided rightward horizontal unrolling (left edge strictly anchored)
 * 6. Exact Japanese landscape reveal behind the rotating cylinder
 * 7. Seamless camera push into fullscreen landscape (hardware + Naruto fade out)
 * 8. Portfolio content reveal
 */

export type ScrollPhase =
  | 'closed'
  | 'interacting'
  | 'rotating'
  | 'unbuckling'
  | 'unrolling'
  | 'revealing'
  | 'transitioning'
  | 'complete';

export interface ScrollFrameState {
  phase: ScrollPhase;
  /** Normalized progress across the full 0..1 opening timeline */
  progress: number;
  /** Stage 2: 0..1 subtle tactile feedback / recoil */
  interactAmount: number;
  /** Stage 3: 0 = horizontal closed (PI/2), 1 = vertical ready to unlock (0 rad) */
  rotateProgress: number;
  /** Z-axis rotation of the scroll root in radians (PI/2 -> 0) */
  scrollRotationZ: number;
  /** Subtle Y-axis sculptural swing during the 90-degree turn */
  scrollTurnSwingY: number;
  /** Stage 4: 0 = buckle locked, 1 = prong swung open & frame unlocked */
  buckleOpenAmount: number;
  /** Stage 4: 0 = strap cinched tight, 1 = strap uncurled & dropped free */
  strapReleaseAmount: number;
  /** Stage 5: 0 = tightly rolled cylinder, 1 = fully unrolled horizontal sheet */
  unrollAmount: number;
  /** Stage 7: 0 = scroll framing view, 1 = camera entered fullscreen landscape */
  zoomAmount: number;
  /** World X coordinate of the anchored left paper edge in scroll-local space */
  leftEdgeX: number;
  /** World X coordinate of the rotating roller axis in scroll-local space */
  rollerX: number;
  /** Instantaneous outer radius of the roller cylinder */
  rollerRadius: number;
  /** Cumulative rotation angle (radians) around roller vertical axis */
  rollerRotationY: number;
  /** Length of flat paper revealed to the left of the roller */
  revealedWidth: number;
  /** Camera look-at X target in world space */
  cameraTargetX: number;
  /** Camera Z distance */
  cameraZ: number;
  /** Crossfade opacity (0..1) of the continuous fullscreen landscape backdrop */
  backdropOpacity: number;
  /** Opacity (0..1) of the blurred Naruto background behind the intro scroll */
  narutoOpacity: number;
  /** Opacity (0..1) of foreground embers/particles during intro */
  particlesOpacity: number;
  /** Opacity (0..1) of physical roller, caps, strap, buckle, and paper borders */
  scrollHardwareOpacity: number;
  /** World X offset keeping the closed scroll centered before shifting into open sheet */
  rigCenterOffsetX: number;
}

export interface ScrollGeometryConfig {
  sheetWidth: number;
  sheetHeight: number;
  baseRollerRadius: number;
  paperThickness: number;
  /** Distance where the closed horizontal/vertical scroll sits comfortably in frame */
  baseCameraZ: number;
  /** Target Z where the unrolled landscape sheet fills the viewport */
  fullCameraZ: number;
}

export const DEFAULT_SCROLL_CONFIG: ScrollGeometryConfig = {
  sheetWidth: 7.4,
  sheetHeight: 4.16,
  baseRollerRadius: 0.44,
  paperThickness: 0.014,
  baseCameraZ: 7.45,
  fullCameraZ: 2.38,
};

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutQuart(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
}

export function easeInOutQuint(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
}

export function computeScrollPhase(progress: number): ScrollPhase {
  const p = clamp01(progress);
  if (p <= 0.001) return 'closed';
  if (p < 0.08) return 'interacting';
  if (p < 0.28) return 'rotating';
  if (p < 0.44) return 'unbuckling';
  if (p < 0.72) return 'unrolling';
  if (p < 0.79) return 'revealing';
  if (p < 0.999) return 'transitioning';
  return 'complete';
}

/**
 * Computes physical roller rotation synchronized to the exact revealed paper arc length.
 */
export function computeRollerAngle(
  revealedWidth: number,
  baseRadius: number,
  currentRadius: number,
): number {
  const effectiveRadius = Math.max(0.1, (baseRadius + currentRadius) * 0.5);
  return Math.max(0, revealedWidth) / effectiveRadius;
}

/**
 * Computes full frame state for any normalized timeline progress in [0, 1].
 * Designed for a total cinematic duration of ~4.9 seconds:
 * - [0.00 .. 0.08] Stage 2: Interaction feedback & subtle camera move-in
 * - [0.06 .. 0.28] Stage 3: Exact 90° horizontal -> vertical rotation (0 unrolling)
 * - [0.28 .. 0.44] Stage 4: Metal buckle unlocks & leather strap releases (0 unrolling)
 * - [0.42 .. 0.78] Stage 5 & 6: Single-sided rightward unrolling & landscape reveal
 * - [0.76 .. 1.00] Stage 7: Camera enters landscape, borders & Naruto fade seamlessly
 */
export function computeScrollFrame(
  rawProgress: number,
  config: ScrollGeometryConfig = DEFAULT_SCROLL_CONFIG,
  aspectRatio = 16 / 9,
): ScrollFrameState {
  const progress = clamp01(rawProgress);
  const phase = computeScrollPhase(progress);

  const interactAmount = easeOutQuart(smoothstep(0.0, 0.08, progress));

  // Stage 3: Exact 90° rotation from horizontal (PI/2) to vertical (0)
  const rotateProgress = easeInOutCubic(smoothstep(0.06, 0.28, progress));
  const scrollRotationZ = lerp(Math.PI * 0.5, 0, rotateProgress);
  // Subtle dramatic 3D turn depth while rotating so metallic caps & embossed leather catch light
  const scrollTurnSwingY = Math.sin(rotateProgress * Math.PI) * 0.26;

  // Stage 4: Buckle unlocks first, then leather strap uncurls & drops naturally
  const buckleOpenAmount = easeInOutCubic(smoothstep(0.27, 0.35, progress));
  const strapReleaseAmount = easeInOutCubic(smoothstep(0.32, 0.45, progress));

  // Stage 5: Strictly zero unrolling while horizontal/rotating/unbuckling
  const unrollRaw = clamp01((progress - 0.42) / 0.36);
  const unrollAmount = easeInOutCubic(unrollRaw);

  // Stage 7: Seamless world transition
  const zoomAmount = easeInOutCubic(clamp01((progress - 0.76) / 0.24));

  // Keep left paper edge strictly anchored in local space
  const leftEdgeX = -config.sheetWidth * 0.5;
  const revealedWidth = config.sheetWidth * unrollAmount;

  // Cylinder thins realistically as paper layers unwind off it
  const minRadius = config.baseRollerRadius * 0.54;
  const rollerRadius = lerp(config.baseRollerRadius, minRadius, unrollAmount);

  // Roller stays directly at the right tangent edge of the revealed paper
  const rollerX = leftEdgeX + revealedWidth + rollerRadius * (1 - unrollAmount * 0.14);
  const rollerRotationY = computeRollerAngle(
    revealedWidth,
    config.baseRollerRadius,
    rollerRadius,
  );

  // While closed (horizontal -> vertical -> unbuckling), keep the cylinder centered at world X = 0
  // then glide smoothly toward the centered open sheet (local X = 0) as paper unrolls rightward
  const closedCylinderLocalX = leftEdgeX + config.baseRollerRadius;
  const rigCenterOffsetX = lerp(-closedCylinderLocalX, 0, easeOutQuart(unrollAmount));

  // Responsive camera pullback on narrow viewports so closed horizontal scroll fits comfortably
  const narrowFactor =
    aspectRatio < 1 ? Math.min(2.25, 1.05 / Math.max(0.42, aspectRatio)) : 1;
  const closedZ = config.baseCameraZ * narrowFactor;
  const interactZ = closedZ * 0.88;
  const verticalZ = closedZ * 0.96;
  const openOverviewZ = config.baseCameraZ * 1.06 * narrowFactor;
  const targetFullZ = config.fullCameraZ;

  let cameraZ = lerp(closedZ, interactZ, interactAmount);
  if (progress >= 0.06) {
    cameraZ = lerp(interactZ, verticalZ, rotateProgress);
  }
  if (progress >= 0.42) {
    cameraZ = lerp(verticalZ, openOverviewZ, easeOutQuart(unrollAmount));
  }
  if (progress >= 0.76) {
    cameraZ = lerp(openOverviewZ, targetFullZ, zoomAmount);
  }

  // Camera stays centered at X = 0 since rigCenterOffsetX shifts the scroll smoothly
  const cameraTargetX = 0;

  // Smooth fade-out of Naruto background & intro particles as the world takes over
  const particlesOpacity = 1 - smoothstep(0.02, 0.25, progress) * 0.65 - smoothstep(0.7, 0.92, progress) * 0.35;
  const narutoOpacity = 1 - smoothstep(0.56, 0.92, progress);

  // Crossfade from 3D canvas plane into identical fullscreen landscape DOM layer
  const backdropOpacity = smoothstep(0.78, 0.99, progress);
  const scrollHardwareOpacity = 1 - smoothstep(0.76, 0.95, progress);

  return {
    phase,
    progress,
    interactAmount,
    rotateProgress,
    scrollRotationZ,
    scrollTurnSwingY,
    buckleOpenAmount,
    strapReleaseAmount,
    unrollAmount,
    zoomAmount,
    leftEdgeX,
    rollerX,
    rollerRadius,
    rollerRotationY,
    revealedWidth,
    cameraTargetX,
    cameraZ,
    backdropOpacity,
    narutoOpacity: clamp01(narutoOpacity),
    particlesOpacity: clamp01(particlesOpacity),
    scrollHardwareOpacity,
    rigCenterOffsetX,
  };
}

/**
 * Generates vertex Z-curl height and X coordinate for a single-sided unrolling sheet column.
 * Guarantees paper connects tangentially underneath the rotating roller with natural curvature.
 */
export function computePaperColumnVertex(
  u: number,
  state: ScrollFrameState,
  config: ScrollGeometryConfig = DEFAULT_SCROLL_CONFIG,
): { x: number; z: number } {
  const uu = clamp01(u);
  const flatX = state.leftEdgeX + uu * config.sheetWidth;

  // Tangent zone right before the roller wraps the remaining paper
  const curlStart = state.leftEdgeX + Math.max(0, state.revealedWidth - state.rollerRadius * 1.15);
  const wrapEdge = state.rollerX;

  if (flatX <= curlStart) {
    // Subtle aged paper breath ripple when flat
    const subtleWave =
      Math.sin(uu * Math.PI * 3.0) * 0.016 * (1 - state.zoomAmount) +
      Math.sin(uu * Math.PI) * 0.022 * (1 - state.zoomAmount);
    return { x: flatX, z: subtleWave };
  }

  if (flatX <= wrapEdge) {
    const t = clamp01((flatX - curlStart) / Math.max(0.001, wrapEdge - curlStart));
    const bendAngle = t * Math.PI * 0.42;
    const x = lerp(flatX, wrapEdge - Math.sin(Math.PI * 0.5 - bendAngle) * 0.04, t * 0.25);
    const z = (1 - Math.cos(bendAngle)) * state.rollerRadius * 0.34;
    return { x, z };
  }

  // Remaining unrevealed portion hugs tightly onto the roller circumference
  const excess = flatX - wrapEdge;
  const wrapAngle = Math.min(Math.PI * 1.72, excess / Math.max(0.08, state.rollerRadius));
  const r = state.rollerRadius + config.paperThickness * (1 + wrapAngle * 0.07);
  return {
    x: state.rollerX + Math.sin(wrapAngle) * r * 0.99,
    z: r - Math.cos(wrapAngle) * r,
  };
}

/** Computes responsive viewport-safe layout hint */
export function isPortraitViewport(width: number, height: number): boolean {
  return height > width;
}
