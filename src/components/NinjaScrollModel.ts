import * as THREE from 'three';
import {
  DEFAULT_SCROLL_CONFIG,
  ScrollFrameState,
  ScrollGeometryConfig,
  computePaperColumnVertex,
} from '../utils/scrollMath';
import {
  createBronzeCapTextures,
  createLeatherStrapTextures,
  createNinjaLeatherScrollTextures,
  createScrollSpiralCanvas,
} from '../utils/sumieArtwork';

const PAPER_COLS = 84;
const PAPER_ROWS = 4;

export interface NinjaScrollRig {
  root: THREE.Group;
  scrollPivot: THREE.Group;
  rollerGroup: THREE.Group;
  strapGroup: THREE.Group;
  buckleGroup: THREE.Group;
  prongPivot: THREE.Group;
  anchorGroup: THREE.Group;
  paperMesh: THREE.Mesh;
  paperBackMesh: THREE.Mesh;
  updateFromState: (state: ScrollFrameState) => void;
  dispose: () => void;
}

/**
 * Builds the composite 3D Naruto-inspired black-and-orange leather ninja scroll
 * using physically based materials and separate geometry for every mechanical part:
 * - Cylindrical roller with embossed black leather center, orange spiral cuffs & stitched seams
 * - Sculpted blackened-bronze metallic end caps & concentric rolled paper interiors
 * - Burnished brown-orange central leather strap with animated uncurl/release wings
 * - Multi-part antique metal buckle frame with keeper bar and pivoting prong pin
 * - Left anchor baton and dynamic curved paper sheet showing the exact landscape image
 */
export function buildNinjaScrollRig(
  landscapeTexture: THREE.Texture,
  maxAnisotropy: number,
  config: ScrollGeometryConfig = DEFAULT_SCROLL_CONFIG,
): NinjaScrollRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'ninja_scroll_root';

  const scrollPivot = new THREE.Group();
  scrollPivot.name = 'ninja_scroll_pivot';
  root.add(scrollPivot);

  // Content group shifts by rigCenterOffsetX so rotation stays centered in the viewport
  const scrollLocal = new THREE.Group();
  scrollLocal.name = 'ninja_scroll_local';
  scrollPivot.add(scrollLocal);

  // --- Textures ---
  landscapeTexture.colorSpace = THREE.SRGBColorSpace;
  landscapeTexture.anisotropy = Math.min(8, maxAnisotropy);
  landscapeTexture.wrapS = THREE.ClampToEdgeWrapping;
  landscapeTexture.wrapT = THREE.ClampToEdgeWrapping;

  const leather = createNinjaLeatherScrollTextures(1024, 1024);
  const leatherColor = track(new THREE.CanvasTexture(leather.colorCanvas));
  leatherColor.colorSpace = THREE.SRGBColorSpace;
  leatherColor.wrapS = THREE.RepeatWrapping;
  leatherColor.wrapT = THREE.ClampToEdgeWrapping;
  leatherColor.anisotropy = Math.min(8, maxAnisotropy);

  const leatherBump = track(new THREE.CanvasTexture(leather.bumpCanvas));
  leatherBump.wrapS = THREE.RepeatWrapping;
  leatherBump.wrapT = THREE.ClampToEdgeWrapping;

  const leatherRough = track(new THREE.CanvasTexture(leather.roughnessCanvas));
  leatherRough.wrapS = THREE.RepeatWrapping;
  leatherRough.wrapT = THREE.ClampToEdgeWrapping;

  const strapTex = createLeatherStrapTextures(512, 128);
  const strapMap = track(new THREE.CanvasTexture(strapTex.colorCanvas));
  strapMap.colorSpace = THREE.SRGBColorSpace;
  strapMap.wrapS = THREE.RepeatWrapping;
  strapMap.wrapT = THREE.ClampToEdgeWrapping;
  strapMap.anisotropy = Math.min(8, maxAnisotropy);

  const strapBump = track(new THREE.CanvasTexture(strapTex.bumpCanvas));
  strapBump.wrapS = THREE.RepeatWrapping;
  strapBump.wrapT = THREE.ClampToEdgeWrapping;

  const bronzeCap = createBronzeCapTextures(256);
  const bronzeMap = track(new THREE.CanvasTexture(bronzeCap.colorCanvas));
  bronzeMap.colorSpace = THREE.SRGBColorSpace;
  const bronzeBump = track(new THREE.CanvasTexture(bronzeCap.bumpCanvas));

  const spiralTex = track(new THREE.CanvasTexture(createScrollSpiralCanvas(256)));
  spiralTex.colorSpace = THREE.SRGBColorSpace;

  // --- Shared PBR Materials (distinct roughness contrast >= 0.25 between adjacent parts) ---
  const leatherMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: leatherColor,
      bumpMap: leatherBump,
      bumpScale: 0.042,
      roughnessMap: leatherRough,
      roughness: 0.78,
      metalness: 0.08,
      transparent: true,
      opacity: 1,
    }),
  );

  const strapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: strapMap,
      bumpMap: strapBump,
      bumpScale: 0.025,
      roughness: 0.58,
      metalness: 0.05,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    }),
  );

  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3a2e25,
      roughness: 0.26,
      metalness: 0.92,
      bumpMap: bronzeBump,
      bumpScale: 0.015,
      transparent: true,
      opacity: 1,
    }),
  );

  const bronzeBuckleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x624831,
      roughness: 0.28,
      metalness: 0.92,
      transparent: true,
      opacity: 1,
    }),
  );

  const bronzeCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: bronzeMap,
      bumpMap: bronzeBump,
      bumpScale: 0.026,
      roughness: 0.28,
      metalness: 0.88,
      transparent: true,
      opacity: 1,
    }),
  );

  const stitchRingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6681e,
      roughness: 0.65,
      metalness: 0.1,
      transparent: true,
      opacity: 1,
    }),
  );

  const spiralMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: spiralTex,
      roughness: 0.88,
      metalness: 0.0,
      transparent: true,
      opacity: 1,
    }),
  );

  const paperFrontMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: landscapeTexture,
      roughness: 0.9,
      metalness: 0.02,
      side: THREE.FrontSide,
      transparent: true,
      opacity: 1,
    }),
  );

  const paperBackMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a1512,
      bumpMap: leatherBump,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.04,
      side: THREE.BackSide,
      transparent: true,
      opacity: 1,
    }),
  );

  // --- 1. Anchored Left Vertical Baton (holds left edge of paper strictly fixed) ---
  const anchorGroup = new THREE.Group();
  anchorGroup.name = 'scroll_left_anchor';
  const anchorHeight = config.sheetHeight + 0.54;
  const anchorBatonGeo = track(new THREE.CylinderGeometry(0.085, 0.085, anchorHeight, 24));
  const anchorBaton = new THREE.Mesh(anchorBatonGeo, darkMetalMat);
  anchorBaton.castShadow = true;
  anchorBaton.receiveShadow = true;
  anchorGroup.add(anchorBaton);

  const anchorCapGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 24));
  for (const sign of [-1, 1]) {
    const cap = new THREE.Mesh(anchorCapGeo, bronzeBuckleMat);
    cap.position.y = sign * (anchorHeight * 0.5 + 0.03);
    anchorGroup.add(cap);

    const endDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.105, 24)),
      bronzeCapMat,
    );
    endDisc.position.y = sign * (anchorHeight * 0.5 + 0.112);
    endDisc.rotation.x = sign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    anchorGroup.add(endDisc);
  }
  anchorGroup.position.set(-config.sheetWidth * 0.5, 0, 0.01);
  scrollLocal.add(anchorGroup);

  // --- 2. Dynamic Curved Paper Sheet ---
  const paperGeo = track(
    new THREE.PlaneGeometry(config.sheetWidth, config.sheetHeight, PAPER_COLS, PAPER_ROWS),
  );
  const paperMesh = new THREE.Mesh(paperGeo, paperFrontMat);
  paperMesh.name = 'scroll_paper_front';
  paperMesh.receiveShadow = true;
  paperMesh.castShadow = true;
  scrollLocal.add(paperMesh);

  const paperBackMesh = new THREE.Mesh(paperGeo, paperBackMat);
  paperBackMesh.name = 'scroll_paper_back';
  scrollLocal.add(paperBackMesh);

  // --- 3. Rotating Single Right Cylindrical Roller ---
  const rollerGroup = new THREE.Group();
  rollerGroup.name = 'scroll_right_roller';

  const barrelH = config.sheetHeight + 0.04;
  const baseR = config.baseRollerRadius;
  const barrelGeo = track(new THREE.CylinderGeometry(baseR, baseR, barrelH, 48, 1, false));
  const barrelMesh = new THREE.Mesh(barrelGeo, leatherMat);
  barrelMesh.name = 'roller_barrel';
  barrelMesh.castShadow = true;
  barrelMesh.receiveShadow = true;
  rollerGroup.add(barrelMesh);

  // Raised metallic seam ribs at the orange cuff / weave / black leather transitions
  const seamOffsets = [0.335, 0.245, -0.245, -0.335];
  const seamRingGeo = track(new THREE.TorusGeometry(baseR * 1.012, 0.018, 12, 48));
  const trimRingGeo = track(new THREE.TorusGeometry(baseR * 1.016, 0.008, 10, 48));
  for (const frac of seamOffsets) {
    const seam = new THREE.Mesh(seamRingGeo, darkMetalMat);
    seam.rotation.x = Math.PI * 0.5;
    seam.position.y = barrelH * frac;
    rollerGroup.add(seam);

    const trim = new THREE.Mesh(trimRingGeo, stitchRingMat);
    trim.rotation.x = Math.PI * 0.5;
    trim.position.y = barrelH * frac + (frac > 0 ? -0.025 : 0.025);
    rollerGroup.add(trim);
  }

  // Sculpted LatheGeometry dark antique-bronze end ferrules protruding outside the orange cuffs
  const ferrulePoints = [
    new THREE.Vector2(baseR * 0.72, 0.0),
    new THREE.Vector2(baseR * 0.78, 0.04),
    new THREE.Vector2(baseR * 0.74, 0.12),
    new THREE.Vector2(baseR * 0.76, 0.22),
    new THREE.Vector2(baseR * 0.82, 0.28),
    new THREE.Vector2(baseR * 0.84, 0.34),
    new THREE.Vector2(baseR * 0.74, 0.38),
    new THREE.Vector2(baseR * 0.68, 0.4),
  ];
  const ferruleGeo = track(new THREE.LatheGeometry(ferrulePoints, 36));
  const spiralDiscGeo = track(new THREE.CircleGeometry(baseR * 0.7, 32));
  const capMedallionGeo = track(new THREE.CircleGeometry(baseR * 0.72, 32));
  const rimCollarGeo = track(new THREE.TorusGeometry(baseR * 0.8, 0.032, 12, 36));

  for (const sign of [-1, 1]) {
    // Stepped metallic rim collar framing the orange spiral end
    const collar = new THREE.Mesh(rimCollarGeo, darkMetalMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = sign * (barrelH * 0.5 + 0.005);
    rollerGroup.add(collar);

    const ferrule = new THREE.Mesh(ferruleGeo, darkMetalMat);
    ferrule.position.y = sign * (barrelH * 0.5);
    if (sign < 0) ferrule.rotation.z = Math.PI;
    ferrule.castShadow = true;
    rollerGroup.add(ferrule);

    // Rolled concentric paper interior shadow
    const spiral = new THREE.Mesh(spiralDiscGeo, spiralMat);
    spiral.position.y = sign * (barrelH * 0.5 + 0.02);
    spiral.rotation.x = sign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    rollerGroup.add(spiral);

    // Bronze carved outer end medallion
    const capMesh = new THREE.Mesh(capMedallionGeo, bronzeCapMat);
    capMesh.position.y = sign * (barrelH * 0.5 + 0.402);
    capMesh.rotation.x = sign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    rollerGroup.add(capMesh);

    // Subtle brass accent ring around ferrule tip
    const brassRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(baseR * 0.77, 0.014, 10, 36)),
      bronzeBuckleMat,
    );
    brassRing.rotation.x = Math.PI * 0.5;
    brassRing.position.y = sign * (barrelH * 0.5 + 0.34);
    rollerGroup.add(brassRing);
  }
  scrollLocal.add(rollerGroup);

  // --- 4. Burnished Leather Central Strap (wraps cylinder & releases in Stage 4) ---
  const strapGroup = new THREE.Group();
  strapGroup.name = 'scroll_leather_strap';

  const strapWidth = 0.46;
  const strapR = baseR * 1.055;
  const strapGeo = track(
    new THREE.CylinderGeometry(strapR, strapR, strapWidth, 40, 1, true),
  );
  const strapBand = new THREE.Mesh(strapGeo, strapMat);
  strapBand.castShadow = true;
  strapBand.receiveShadow = true;
  strapGroup.add(strapBand);

  // Thick leather edges (top & bottom rims of strap)
  const strapRimGeo = track(new THREE.TorusGeometry(strapR, 0.015, 8, 40));
  for (const sy of [-strapWidth * 0.5, strapWidth * 0.5]) {
    const rim = new THREE.Mesh(strapRimGeo, strapMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = sy;
    strapGroup.add(rim);
  }

  // Front strap keeper tongue (slides back during unlock)
  const tongueGeo = track(new THREE.BoxGeometry(0.18, strapWidth * 0.86, 0.036));
  const strapTongue = new THREE.Mesh(tongueGeo, strapMat);
  strapTongue.position.set(0.24, 0, strapR + 0.025);
  strapGroup.add(strapTongue);
  scrollLocal.add(strapGroup);

  // --- 5. Multi-Part Antique Metal Buckle (frame + keeper bar + pivoting prong) ---
  const buckleGroup = new THREE.Group();
  buckleGroup.name = 'scroll_metal_buckle';

  const bW = 0.38; // width across strap
  const bH = strapWidth + 0.14; // height across strap width
  const barT = 0.046;
  const barD = 0.055;

  const hBarGeo = track(new THREE.BoxGeometry(bW + barT, barT, barD));
  const vBarGeo = track(new THREE.BoxGeometry(barT, bH, barD));

  const topBar = new THREE.Mesh(hBarGeo, bronzeBuckleMat);
  topBar.position.y = bH * 0.5 - barT * 0.5;
  buckleGroup.add(topBar);

  const botBar = new THREE.Mesh(hBarGeo, bronzeBuckleMat);
  botBar.position.y = -bH * 0.5 + barT * 0.5;
  buckleGroup.add(botBar);

  const leftBar = new THREE.Mesh(vBarGeo, bronzeBuckleMat);
  leftBar.position.x = -bW * 0.5;
  buckleGroup.add(leftBar);

  const rightBar = new THREE.Mesh(vBarGeo, bronzeBuckleMat);
  rightBar.position.x = bW * 0.5;
  buckleGroup.add(rightBar);

  // Center steel keeper bar beneath prong
  const centerBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.036, bH * 0.9, 0.04)),
    darkMetalMat,
  );
  centerBar.position.set(-0.02, 0, -0.008);
  buckleGroup.add(centerBar);

  // Metal strap loop keeper tucked cleanly beneath the buckle
  const keeperLoop = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.055, strapWidth + 0.04, 0.068)),
    darkMetalMat,
  );
  keeperLoop.position.set(-0.27, 0, -0.015);
  buckleGroup.add(keeperLoop);

  // Pivoting prong pin anchored on left bar
  const prongPivot = new THREE.Group();
  prongPivot.name = 'buckle_prong_pivot';
  prongPivot.position.set(-bW * 0.42, 0, 0.018);

  const prongMesh = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.014, bW * 0.72, 12)),
    bronzeBuckleMat,
  );
  prongMesh.rotation.z = -Math.PI * 0.5;
  prongMesh.position.x = bW * 0.34;
  prongPivot.add(prongMesh);
  buckleGroup.add(prongPivot);

  // Position buckle cleanly on front (+Z) of the closed scroll strap
  buckleGroup.position.set(0, 0, strapR + 0.045);
  strapGroup.add(buckleGroup);

  // Soft contact shadow backdrop behind scroll
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d');
  if (shCtx) {
    const g = shCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
    g.addColorStop(0, 'rgba(0,0,0,0.72)');
    g.addColorStop(0.58, 'rgba(0,0,0,0.24)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    shCtx.fillStyle = g;
    shCtx.fillRect(0, 0, 256, 256);
  }
  const shadowTex = track(new THREE.CanvasTexture(shadowCanvas));
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    }),
  );
  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(config.sheetWidth * 1.35, config.sheetHeight * 1.45)),
    shadowMat,
  );
  shadowPlane.position.set(0, -0.15, -0.78);
  scrollLocal.add(shadowPlane);

  const posAttr = paperGeo.attributes.position as THREE.BufferAttribute;

  const updateFromState = (state: ScrollFrameState) => {
    // 1. Rotate scroll pivot cleanly from horizontal (PI/2) to vertical (0) in Stage 3
    scrollPivot.rotation.z = state.scrollRotationZ;
    scrollPivot.rotation.y = state.scrollTurnSwingY;
    scrollLocal.position.x = state.rigCenterOffsetX;

    // 2. Update single-sided curved paper sheet vertices column by column
    for (let c = 0; c <= PAPER_COLS; c++) {
      const u = c / PAPER_COLS;
      const { x, z } = computePaperColumnVertex(u, state, config);
      for (let r = 0; r <= PAPER_ROWS; r++) {
        const v = r / PAPER_ROWS;
        const y = (0.5 - v) * config.sheetHeight;
        const idx = r * (PAPER_COLS + 1) + c;
        posAttr.setXYZ(idx, x, y, z);
      }
    }
    posAttr.needsUpdate = true;
    paperGeo.computeVertexNormals();

    // 3. Hide paper sheet cleanly until unrolling starts so closed horizontal scroll silhouette stays pure
    const paperVisible = state.unrollAmount > 0.002;
    paperMesh.visible = paperVisible;
    paperBackMesh.visible = paperVisible;

    // 4. Sync single roller translation, radius thinning, and exact Y rotation
    const radScale = state.rollerRadius / config.baseRollerRadius;
    rollerGroup.position.set(
      state.rollerX + state.zoomAmount * 2.4,
      0,
      state.rollerRadius + 0.015,
    );
    barrelMesh.scale.set(radScale, 1, radScale);
    rollerGroup.rotation.y = -state.rollerRotationY;

    // 5. Left anchor remains strictly fixed until Stage 7 slides borders out of frame
    anchorGroup.visible = state.unrollAmount > 0.002 && state.scrollHardwareOpacity > 0.01;
    anchorGroup.position.set(
      state.leftEdgeX - state.zoomAmount * 2.4,
      0,
      0.01,
    );

    // 6. Stage 4: Physical metal buckle unlock & leather strap release
    const openBuckle = state.buckleOpenAmount;
    const rel = state.strapReleaseAmount;

    // Prong pivots outward sharply away from the leather hole
    prongPivot.rotation.y = -openBuckle * 1.15;
    strapTongue.position.x = 0.24 - openBuckle * 0.22;
    strapTongue.position.z = strapR + 0.025 + openBuckle * 0.14;

    // Strap uncinches outward, drops smoothly with gravity, tilts, and fades
    const strapScale = 1 + rel * 0.42;
    strapGroup.position.set(
      state.rollerX + rel * 0.42,
      -rel * 1.55,
      state.rollerRadius + 0.015 + rel * 0.55,
    );
    strapGroup.scale.set(strapScale, 1, strapScale);
    strapGroup.rotation.z = rel * 0.28;
    strapGroup.rotation.x = rel * 0.22;
    strapGroup.visible = rel < 0.99;

    // 7. Opacities for seamless Stage 7 transition
    const hwOpacity = state.scrollHardwareOpacity;
    const strapOpacity = Math.max(0, hwOpacity * (1 - Math.max(0, (rel - 0.35) / 0.65)));
    const paperOpacity = Math.max(0, 1 - Math.max(0, (state.backdropOpacity - 0.12) * 1.25));

    leatherMat.opacity = hwOpacity;
    darkMetalMat.opacity = hwOpacity;
    bronzeCapMat.opacity = hwOpacity;
    stitchRingMat.opacity = hwOpacity;
    spiralMat.opacity = hwOpacity;
    shadowMat.opacity = hwOpacity * 0.75 * (1 - state.unrollAmount * 0.35);

    strapMat.opacity = strapOpacity;
    bronzeBuckleMat.opacity = strapOpacity > 0 ? Math.max(strapOpacity, hwOpacity * (1 - rel)) : hwOpacity;
    paperFrontMat.opacity = paperOpacity;
    paperBackMat.opacity = hwOpacity;

    rollerGroup.visible = hwOpacity > 0.01;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    scrollPivot,
    rollerGroup,
    strapGroup,
    buckleGroup,
    prongPivot,
    anchorGroup,
    paperMesh,
    paperBackMesh,
    updateFromState,
    dispose,
  };
}
