/**
 * Deterministic procedural generators for:
 * 1) The Sumi-e Japanese landscape artwork inside the scroll & fullscreen backdrop
 * 2) The matte-black Seigaiha woven scroll exterior (+ bump & roughness maps)
 * 3) The antique bronze chrysanthemum end-cap medallion (+ bump map)
 * 4) The silk cord & aged washi paper micro-grain
 */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawMapleLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  color: string,
  alpha = 0.92,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  // 5-lobed Japanese momiji maple leaf silhouette
  ctx.moveTo(0, size * 0.55);
  ctx.lineTo(-size * 0.08, size * 0.14);
  ctx.lineTo(-size * 0.65, size * 0.25);
  ctx.lineTo(-size * 0.34, -size * 0.04);
  ctx.lineTo(-size * 0.72, -size * 0.28);
  ctx.lineTo(-size * 0.25, -size * 0.24);
  ctx.lineTo(-size * 0.28, -size * 0.55);
  ctx.lineTo(-size * 0.09, -size * 0.36);
  ctx.lineTo(0, -size * 0.88);
  ctx.lineTo(size * 0.09, -size * 0.36);
  ctx.lineTo(size * 0.28, -size * 0.55);
  ctx.lineTo(size * 0.25, -size * 0.24);
  ctx.lineTo(size * 0.72, -size * 0.28);
  ctx.lineTo(size * 0.34, -size * 0.04);
  ctx.lineTo(size * 0.65, size * 0.25);
  ctx.lineTo(size * 0.08, size * 0.14);
  ctx.closePath();
  ctx.fill();
  // Delicate stem
  ctx.strokeStyle = '#382A20';
  ctx.lineWidth = Math.max(0.8, size * 0.04);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.lineTo(size * 0.05, size * 0.82);
  ctx.stroke();
  ctx.restore();
}

function drawCrane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  wingUp: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#14110F';
  ctx.strokeStyle = '#14110F';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Sleek body + long neck & beak
  ctx.beginPath();
  ctx.moveTo(-18, 2);
  ctx.quadraticCurveTo(-2, -4, 16, -2);
  ctx.lineTo(30, -4);
  ctx.lineTo(18, 1);
  ctx.quadraticCurveTo(0, 5, -18, 2);
  ctx.closePath();
  ctx.fill();

  // Trailing legs
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.lineTo(-28, 6);
  ctx.stroke();

  // Upper wing
  ctx.beginPath();
  ctx.moveTo(-4, -1);
  ctx.quadraticCurveTo(-14, -14 - wingUp * 14, -22, -20 - wingUp * 18);
  ctx.quadraticCurveTo(-10, -14 - wingUp * 8, 6, -3);
  ctx.closePath();
  ctx.fill();

  // Lower/far wing
  ctx.beginPath();
  ctx.moveTo(2, -1);
  ctx.quadraticCurveTo(4, -12 + wingUp * 10, 14, -18 + wingUp * 14);
  ctx.quadraticCurveTo(10, -6 + wingUp * 4, 8, -1);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPineBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rand: () => number,
) {
  // Layered cloud-like sumi-e pine needle cluster
  for (let pass = 0; pass < 3; pass++) {
    const shade = pass === 0 ? '#0D0C0B' : pass === 1 ? '#171513' : '#23201D';
    ctx.fillStyle = shade;
    ctx.globalAlpha = pass === 0 ? 0.96 : pass === 1 ? 0.85 : 0.45;
    const count = 18 + pass * 10;
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand());
      const px = x + Math.cos(a) * rx * dist;
      const py = y + Math.sin(a) * ry * dist - pass * 2.5;
      const pr = (0.18 + rand() * 0.24) * ry;
      ctx.beginPath();
      ctx.ellipse(px, py, pr * 2.2, pr * 0.72, (rand() - 0.5) * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawPagoda(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  scale: number,
) {
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(scale, scale);

  // Stone foundation plinth
  ctx.fillStyle = '#141210';
  ctx.beginPath();
  ctx.moveTo(-48, 8);
  ctx.lineTo(48, 8);
  ctx.lineTo(42, -10);
  ctx.lineTo(-42, -10);
  ctx.closePath();
  ctx.fill();

  const tiers = 5;
  let y = -10;
  for (let i = 0; i < tiers; i++) {
    const widthFactor = 1 - i * 0.13;
    const bodyW = 46 * widthFactor;
    const bodyH = 23 * (1 - i * 0.04);
    const roofW = 86 * widthFactor;
    const roofH = 15;

    // Wall / gallery
    ctx.fillStyle = '#181512';
    ctx.fillRect(-bodyW * 0.5, y - bodyH, bodyW, bodyH);

    // Subtle warm shoji window glimmer on lower two tiers
    if (i < 2) {
      ctx.fillStyle = 'rgba(255, 121, 38, 0.28)';
      ctx.fillRect(-bodyW * 0.14, y - bodyH * 0.72, bodyW * 0.28, bodyH * 0.48);
    }

    // Balcony rail
    ctx.fillStyle = '#0D0B0A';
    ctx.fillRect(-bodyW * 0.56, y - bodyH * 0.18, bodyW * 1.12, 2.5);

    // Upturned curved Japanese roof eaves
    const roofTop = y - bodyH - roofH;
    ctx.fillStyle = '#0B0A09';
    ctx.beginPath();
    ctx.moveTo(-roofW * 0.56, y - bodyH + 2);
    ctx.quadraticCurveTo(-roofW * 0.28, y - bodyH - 3, -bodyW * 0.42, roofTop);
    ctx.lineTo(bodyW * 0.42, roofTop);
    ctx.quadraticCurveTo(roofW * 0.28, y - bodyH - 3, roofW * 0.56, y - bodyH + 2);
    // Crisp upturned wing tips
    ctx.lineTo(roofW * 0.62, y - bodyH - 5);
    ctx.quadraticCurveTo(roofW * 0.34, y - bodyH + 5, 0, y - bodyH + 4);
    ctx.quadraticCurveTo(-roofW * 0.34, y - bodyH + 5, -roofW * 0.62, y - bodyH - 5);
    ctx.closePath();
    ctx.fill();

    // Subtle moonlit ridge highlight
    ctx.strokeStyle = 'rgba(245, 242, 235, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-roofW * 0.58, y - bodyH - 4);
    ctx.quadraticCurveTo(-roofW * 0.25, y - bodyH - 2, -bodyW * 0.42, roofTop);
    ctx.lineTo(bodyW * 0.42, roofTop);
    ctx.quadraticCurveTo(roofW * 0.25, y - bodyH - 2, roofW * 0.58, y - bodyH - 4);
    ctx.stroke();

    y = roofTop + 3;
  }

  // Tall sōrin finial spire with decorative rings
  ctx.fillStyle = '#0B0A09';
  ctx.fillRect(-2.5, y - 56, 5, 56);
  for (let r = 0; r < 6; r++) {
    ctx.fillRect(-5.5, y - 16 - r * 5.2, 11, 1.8);
  }
  ctx.beginPath();
  ctx.arc(0, y - 56, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Generates the signature 2048x1152 Japanese Sumi-e landscape artwork
 * matching the supplied design reference: burnt-orange sun, flying cranes,
 * snow-capped Mount Fuji, ink-wash mountains, mist, right-side pagoda,
 * sculpted dark pines, aged charcoal washi texture, and subtle maple leaves.
 */
export function createSumieLandscapeCanvas(width = 1920, height = 1080): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const rand = mulberry32(20261219);

  // 1. Aged charcoal ink-wash sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, '#1B1917');
  skyGrad.addColorStop(0.28, '#2D2925');
  skyGrad.addColorStop(0.54, '#443E38');
  skyGrad.addColorStop(0.76, '#272320');
  skyGrad.addColorStop(1, '#12100E');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Soft horizontal sumi-e ink clouds across the sky
  for (let i = 0; i < 42; i++) {
    const cx = rand() * width;
    const cy = rand() * height * 0.68;
    const rx = width * (0.09 + rand() * 0.24);
    const ry = height * (0.025 + rand() * 0.085);
    const g = ctx.createRadialGradient(cx, cy, ry * 0.1, cx, cy, rx);
    const light = rand() > 0.48;
    g.addColorStop(0, light ? 'rgba(218, 210, 196, 0.11)' : 'rgba(12, 10, 9, 0.24)');
    g.addColorStop(1, 'rgba(20, 18, 16, 0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(cx, cy * (rx / ry), rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Signature large burnt-orange sun (#FF7926) centered slightly right-of-center above Fuji
  const sunX = width * 0.56;
  const sunY = height * 0.34;
  const sunR = Math.min(width, height) * 0.235;

  // Atmospheric amber halo (restrained, warm, non-neon)
  const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.65, sunX, sunY, sunR * 1.9);
  halo.addColorStop(0, 'rgba(255, 121, 38, 0.24)');
  halo.addColorStop(0.5, 'rgba(255, 105, 28, 0.06)');
  halo.addColorStop(1, 'rgba(16, 16, 16, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 1.9, 0, Math.PI * 2);
  ctx.fill();

  const sunGrad = ctx.createRadialGradient(
    sunX - sunR * 0.15,
    sunY - sunR * 0.2,
    sunR * 0.12,
    sunX,
    sunY,
    sunR,
  );
  sunGrad.addColorStop(0, '#FF9342');
  sunGrad.addColorStop(0.55, '#FF7926');
  sunGrad.addColorStop(1, '#CC4A0D');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle woodblock pigment speckle inside the sun disk
  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 650; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * sunR;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(56, 42, 32, 0.12)' : 'rgba(255, 224, 194, 0.12)';
    ctx.fillRect(sunX + Math.cos(a) * r, sunY + Math.sin(a) * r, 2.5 + rand() * 3.5, 1.5);
  }
  ctx.restore();

  // 4. Five graceful flying crane silhouettes across the sun
  drawCrane(ctx, sunX - sunR * 0.16, sunY - sunR * 0.44, 0.78, 0.8);
  drawCrane(ctx, sunX + sunR * 0.18, sunY - sunR * 0.18, 0.92, -0.35);
  drawCrane(ctx, sunX - sunR * 0.34, sunY - sunR * 0.04, 0.72, 0.4);
  drawCrane(ctx, sunX + sunR * 0.46, sunY - sunR * 0.02, 0.65, 0.65);
  drawCrane(ctx, sunX - sunR * 0.04, sunY + sunR * 0.16, 0.6, -0.2);

  // 5. Distant misty mountain silhouette behind Fuji flanks
  ctx.fillStyle = '#332E29';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.67);
  for (let x = 0; x <= width; x += 24) {
    const n =
      Math.sin(x * 0.0048) * 44 +
      Math.sin(x * 0.011 + 1.4) * 20 +
      Math.cos(x * 0.0021) * 28;
    ctx.lineTo(x, height * 0.63 + n);
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // 6. Iconic snow-capped Mount Fuji centered right under the orange sun
  const peakX = sunX;
  const peakY = height * 0.395;
  const baseLeft = width * 0.16;
  const baseRight = width * 0.96;
  const baseY = height * 0.74;

  // Fuji basalt slope silhouette
  const fujiGrad = ctx.createLinearGradient(peakX, peakY, peakX, baseY);
  fujiGrad.addColorStop(0, '#D8D3C9');
  fujiGrad.addColorStop(0.28, '#8E887E');
  fujiGrad.addColorStop(0.58, '#2F2A26');
  fujiGrad.addColorStop(1, '#1A1715');
  ctx.fillStyle = fujiGrad;
  ctx.beginPath();
  ctx.moveTo(baseLeft, baseY);
  ctx.bezierCurveTo(
    width * 0.36,
    height * 0.66,
    peakX - width * 0.095,
    height * 0.51,
    peakX - 42,
    peakY + 4,
  );
  // Subtle caldera dip
  ctx.lineTo(peakX - 18, peakY);
  ctx.quadraticCurveTo(peakX, peakY + 7, peakX + 18, peakY + 1);
  ctx.lineTo(peakX + 44, peakY + 5);
  ctx.bezierCurveTo(
    peakX + width * 0.095,
    height * 0.51,
    width * 0.76,
    height * 0.66,
    baseRight,
    baseY,
  );
  ctx.closePath();
  ctx.fill();

  // Crisp off-white snow cap with irregular sumi-e fingers
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(baseLeft, baseY);
  ctx.bezierCurveTo(
    width * 0.36,
    height * 0.66,
    peakX - width * 0.095,
    height * 0.51,
    peakX - 42,
    peakY + 4,
  );
  ctx.lineTo(peakX - 18, peakY);
  ctx.quadraticCurveTo(peakX, peakY + 7, peakX + 18, peakY + 1);
  ctx.lineTo(peakX + 44, peakY + 5);
  ctx.bezierCurveTo(
    peakX + width * 0.095,
    height * 0.51,
    width * 0.76,
    height * 0.66,
    baseRight,
    baseY,
  );
  ctx.closePath();
  ctx.clip();

  // Organic windswept snow cap with natural jagged sumi-e rock ridges
  const snowGrad = ctx.createLinearGradient(peakX, peakY, peakX, peakY + height * 0.25);
  snowGrad.addColorStop(0, '#F5F2EB');
  snowGrad.addColorStop(0.55, '#E2DDD3');
  snowGrad.addColorStop(1, 'rgba(130, 122, 112, 0)');
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(peakX - 230, peakY + 210);
  const fingers = 22;
  for (let i = 0; i <= fingers; i++) {
    const t = i / fingers;
    const fx = peakX - 220 + t * 440;
    const arch = Math.sin(t * Math.PI);
    const jag = Math.sin(i * 2.7 + 0.4) * 32 + Math.cos(i * 5.3) * 18;
    const fy = peakY + 120 + (1 - arch) * 95 + jag;
    ctx.lineTo(fx, fy);
  }
  ctx.lineTo(peakX + 260, peakY - 30);
  ctx.lineTo(peakX - 260, peakY - 30);
  ctx.closePath();
  ctx.fill();

  // Soft dry-brush basalt crevices sweeping organically along slopes
  for (let i = 0; i < 16; i++) {
    const t = (i / 15) * 2 - 1;
    const startX = peakX + t * 34;
    const startY = peakY + 10 + Math.abs(t) * 14;
    const endX = peakX + t * 240 + (rand() - 0.5) * 28;
    const endY = peakY + 210 + rand() * 55;
    ctx.strokeStyle = `rgba(22, 19, 17, ${0.22 + rand() * 0.34})`;
    ctx.lineWidth = 4 + rand() * 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(
      (startX + endX) * 0.5 + (rand() - 0.5) * 18,
      (startY + endY) * 0.48,
      endX,
      endY,
    );
    ctx.stroke();
  }

  // Subtle sunlit warm rim on upper snow crown
  const crownGlow = ctx.createRadialGradient(peakX, peakY + 16, 4, peakX, peakY + 34, 150);
  crownGlow.addColorStop(0, 'rgba(255, 224, 192, 0.36)');
  crownGlow.addColorStop(1, 'rgba(255, 160, 96, 0)');
  ctx.fillStyle = crownGlow;
  ctx.fillRect(peakX - 180, peakY - 10, 360, 180);

  // Soft drifting cloud wisps softening the lower snow line
  for (let c = 0; c < 18; c++) {
    const cx = peakX - 240 + rand() * 480;
    const cy = peakY + 135 + rand() * 120;
    const rx = 55 + rand() * 120;
    const ry = 14 + rand() * 26;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, 'rgba(232, 226, 214, 0.28)');
    cg.addColorStop(1, 'rgba(232, 226, 214, 0)');
    ctx.fillStyle = cg;
    ctx.save();
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(cx, cy * (rx / ry), rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 7. First ink-wash mist band drifting across Fuji's base
  const mist1 = ctx.createLinearGradient(0, height * 0.56, 0, height * 0.78);
  mist1.addColorStop(0, 'rgba(224, 218, 206, 0)');
  mist1.addColorStop(0.5, 'rgba(224, 218, 206, 0.34)');
  mist1.addColorStop(1, 'rgba(30, 27, 24, 0)');
  ctx.fillStyle = mist1;
  ctx.fillRect(0, height * 0.56, width, height * 0.22);

  // 8. Midground layered ink-wash foothills
  const drawRidge = (
    yBase: number,
    amp: number,
    freq: number,
    phase: number,
    fill: string,
    mistAlpha: number,
  ) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 20) {
      const y =
        yBase -
        Math.abs(Math.sin(x * freq + phase)) * amp -
        Math.sin(x * freq * 2.4 + phase * 1.7) * (amp * 0.28);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    if (mistAlpha > 0) {
      const mg = ctx.createLinearGradient(0, yBase - amp * 0.25, 0, yBase + amp * 1.1);
      mg.addColorStop(0, `rgba(215, 208, 195, ${mistAlpha})`);
      mg.addColorStop(1, 'rgba(215, 208, 195, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, yBase - amp * 0.25, width, amp * 1.35);
    }
  };

  drawRidge(height * 0.72, 108, 0.0029, 0.7, '#2A2521', 0.14);
  drawRidge(height * 0.8, 92, 0.0036, 2.1, '#1C1916', 0.1);

  // 9. Rocky cliff outcrop on the right holding the traditional 5-tier pagoda
  ctx.fillStyle = '#14110F';
  ctx.beginPath();
  ctx.moveTo(width * 0.62, height);
  ctx.quadraticCurveTo(width * 0.7, height * 0.76, width * 0.76, height * 0.695);
  ctx.lineTo(width * 0.89, height * 0.685);
  ctx.quadraticCurveTo(width * 0.96, height * 0.72, width, height * 0.78);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  drawPagoda(ctx, width * 0.825, height * 0.695, Math.min(width, height) / 760);

  // Subtle dark pines framing the pagoda cliff base
  drawPineBranch(ctx, width * 0.745, height * 0.725, 58, 19, rand);
  drawPineBranch(ctx, width * 0.885, height * 0.72, 68, 22, rand);
  drawPineBranch(ctx, width * 0.935, height * 0.77, 82, 26, rand);
  drawPineBranch(ctx, width * 0.695, height * 0.78, 70, 20, rand);

  // 10. Dramatic foreground pine tree leaning from the lower-left cliff
  ctx.fillStyle = '#100E0C';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.76);
  ctx.quadraticCurveTo(width * 0.14, height * 0.77, width * 0.25, height * 0.86);
  ctx.quadraticCurveTo(width * 0.35, height * 0.91, width * 0.44, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Gnarled pine trunk & branches
  ctx.strokeStyle = '#0B0908';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(10, width * 0.011);
  ctx.beginPath();
  ctx.moveTo(width * 0.07, height * 0.96);
  ctx.bezierCurveTo(
    width * 0.08,
    height * 0.82,
    width * 0.18,
    height * 0.78,
    width * 0.26,
    height * 0.71,
  );
  ctx.stroke();

  ctx.lineWidth = Math.max(5, width * 0.0055);
  ctx.beginPath();
  ctx.moveTo(width * 0.14, height * 0.81);
  ctx.quadraticCurveTo(width * 0.22, height * 0.79, width * 0.31, height * 0.78);
  ctx.moveTo(width * 0.11, height * 0.85);
  ctx.quadraticCurveTo(width * 0.06, height * 0.77, width * 0.03, height * 0.71);
  ctx.stroke();

  drawPineBranch(ctx, width * 0.275, height * 0.7, 94, 24, rand);
  drawPineBranch(ctx, width * 0.18, height * 0.73, 86, 22, rand);
  drawPineBranch(ctx, width * 0.325, height * 0.775, 76, 18, rand);
  drawPineBranch(ctx, width * 0.055, height * 0.695, 84, 22, rand);
  drawPineBranch(ctx, width * 0.125, height * 0.87, 106, 28, rand);

  // Foreground right low ridge silhouette
  ctx.fillStyle = '#0D0B0A';
  ctx.beginPath();
  ctx.moveTo(width * 0.56, height);
  ctx.quadraticCurveTo(width * 0.74, height * 0.91, width, height * 0.86);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Soft foreground mist veiling valley floor
  const mistLow = ctx.createRadialGradient(
    width * 0.48,
    height * 0.85,
    30,
    width * 0.48,
    height * 0.85,
    width * 0.46,
  );
  mistLow.addColorStop(0, 'rgba(218, 210, 196, 0.24)');
  mistLow.addColorStop(0.55, 'rgba(200, 192, 178, 0.08)');
  mistLow.addColorStop(1, 'rgba(16, 16, 16, 0)');
  ctx.fillStyle = mistLow;
  ctx.fillRect(0, height * 0.68, width, height * 0.32);

  // 11. Subtle burnt-orange Japanese maple leaves suspended in the scene
  const leaves: [number, number, number, number, string][] = [
    [width * 0.16, height * 0.26, 22, -0.4, '#FF7926'],
    [width * 0.29, height * 0.49, 17, 0.8, '#E66318'],
    [width * 0.74, height * 0.22, 19, 1.15, '#FF7926'],
    [width * 0.9, height * 0.44, 24, -0.9, '#D95916'],
    [width * 0.42, height * 0.82, 14, 0.35, '#FF8A42'],
    [width * 0.66, height * 0.6, 13, -1.2, '#E8681E'],
  ];
  for (const [lx, ly, ls, la, lc] of leaves) {
    drawMapleLeaf(ctx, lx, ly, ls, la, lc, 0.88);
  }

  // 12. Authentic aged washi paper fibers & silk texture overlay
  ctx.save();
  for (let i = 0; i < 2400; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const w = 1 + rand() * 3.2;
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(245, 242, 235, 0.035)' : 'rgba(10, 8, 7, 0.05)';
    ctx.fillRect(x, y, w, 1);
  }
  ctx.strokeStyle = 'rgba(245, 242, 235, 0.03)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 180; i++) {
    const x = rand() * width;
    const y = rand() * height;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 28, y + (rand() - 0.5) * 14);
    ctx.stroke();
  }
  ctx.restore();

  // 13. Subtle antique scroll border patina & corner vignette
  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    Math.min(width, height) * 0.34,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72,
  );
  vignette.addColorStop(0, 'rgba(16, 16, 16, 0)');
  vignette.addColorStop(1, 'rgba(10, 9, 8, 0.56)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  return canvas;
}

/**
 * Generates seamless matte-black Seigaiha (traditional Japanese ocean wave)
 * woven silk texture and matching grayscale bump canvas for the scroll exterior.
 */
export function createSeigaihaTextures(size = 512): {
  colorCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  if (!ctx || !bctx) return { colorCanvas, bumpCanvas };

  ctx.fillStyle = '#0D0B0A';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, size, size);

  const cell = 64;
  const rows = Math.ceil(size / (cell * 0.5)) + 2;
  const cols = Math.ceil(size / cell) + 2;

  for (let r = -1; r < rows; r++) {
    const cy = r * cell * 0.5;
    const xOffset = r % 2 === 0 ? 0 : cell * 0.5;
    for (let c = -1; c < cols; c++) {
      const cx = c * cell + xOffset;
      for (let ring = 4; ring >= 1; ring--) {
        const radius = (ring / 4) * cell * 0.52;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI, Math.PI * 2);
        ctx.fillStyle = ring % 2 === 0 ? '#141210' : '#0D0B09';
        ctx.fill();
        ctx.strokeStyle = ring === 4 ? 'rgba(148, 106, 70, 0.42)' : 'rgba(156, 134, 114, 0.2)';
        ctx.lineWidth = ring === 4 ? 1.5 : 1.05;
        ctx.stroke();

        bctx.beginPath();
        bctx.arc(cx, cy, radius, Math.PI, Math.PI * 2);
        bctx.fillStyle = ring % 2 === 0 ? '#505050' : '#242424';
        bctx.fill();
        bctx.strokeStyle = '#d0d0d0';
        bctx.lineWidth = 1.6;
        bctx.stroke();
      }
    }
  }

  // Fine horizontal cloth grain
  ctx.fillStyle = 'rgba(245, 242, 235, 0.025)';
  for (let y = 0; y < size; y += 3) {
    ctx.fillRect(0, y, size, 1);
  }

  return { colorCanvas, bumpCanvas };
}

/**
 * Generates radial antique-bronze chrysanthemum end-cap medallion textures.
 */
export function createBronzeCapTextures(size = 256): {
  colorCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  if (!ctx || !bctx) return { colorCanvas, bumpCanvas };

  const cx = size * 0.5;
  const cy = size * 0.5;
  const rad = size * 0.48;

  const base = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
  base.addColorStop(0, '#8A6749');
  base.addColorStop(0.55, '#523B2B');
  base.addColorStop(0.9, '#2F2117');
  base.addColorStop(1, '#1B130E');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#383838';
  bctx.fillRect(0, 0, size, size);

  // Outer engraved rim ring
  ctx.strokeStyle = '#A8805B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, rad * 0.9, 0, Math.PI * 2);
  ctx.stroke();

  bctx.strokeStyle = '#e0e0e0';
  bctx.lineWidth = 8;
  bctx.beginPath();
  bctx.arc(cx, cy, rad * 0.9, 0, Math.PI * 2);
  bctx.stroke();

  // 16 chrysanthemum petals carved radially
  const petals = 16;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#78583E' : '#654832';
    ctx.strokeStyle = '#2B1F16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(rad * 0.46, 0, rad * 0.34, rad * 0.085, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    bctx.save();
    bctx.translate(cx, cy);
    bctx.rotate(a);
    bctx.fillStyle = '#d4d4d4';
    bctx.beginPath();
    bctx.ellipse(rad * 0.46, 0, rad * 0.34, rad * 0.085, 0, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }

  // Center jewel boss
  ctx.fillStyle = '#9C7552';
  ctx.beginPath();
  ctx.arc(cx, cy, rad * 0.16, 0, Math.PI * 2);
  ctx.fill();
  bctx.fillStyle = '#f8f8f8';
  bctx.beginPath();
  bctx.arc(cx, cy, rad * 0.16, 0, Math.PI * 2);
  bctx.fill();

  return { colorCanvas, bumpCanvas };
}

/**
 * Generates spiral concentric rolled paper layers texture for cylinder end interiors.
 */
export function createScrollSpiralCanvas(size = 256): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const cx = size * 0.5;
  const cy = size * 0.5;
  ctx.fillStyle = '#14110F';
  ctx.fillRect(0, 0, size, size);

  for (let i = 10; i >= 1; i--) {
    const r = (i / 10) * size * 0.44;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? '#705D4B' : '#3C3128';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  return canvas;
}

function drawEmbossedSpiral(
  ctx: CanvasRenderingContext2D,
  bctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxR: number,
  strokeColor: string,
  highlightColor: string,
) {
  const turns = 2.6;
  const steps = 120;

  // Recessed shadow groove
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const r = t * maxR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y + 2);
    else ctx.lineTo(x, y + 2);
  }
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(4, maxR * 0.14);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Raised embossed ridge
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const r = t * maxR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = Math.max(2.5, maxR * 0.085);
  ctx.stroke();
  ctx.restore();

  // Bump map raised spiral
  bctx.save();
  bctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const r = t * maxR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) bctx.moveTo(x, y);
    else bctx.lineTo(x, y);
  }
  bctx.strokeStyle = '#efefef';
  bctx.lineWidth = Math.max(5, maxR * 0.13);
  bctx.lineCap = 'round';
  bctx.stroke();
  bctx.restore();
}

function drawJapaneseCloudMotif(
  ctx: CanvasRenderingContext2D,
  bctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const trace = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(-88, 12);
    c.quadraticCurveTo(-55, 10, -40, -10);
    c.quadraticCurveTo(-18, -32, 6, -12);
    c.quadraticCurveTo(22, -48, 52, -26);
    c.quadraticCurveTo(72, -12, 64, 4);
    c.quadraticCurveTo(96, 2, 102, 16);
    c.lineTo(-88, 16);
    c.closePath();
  };

  trace(ctx);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(208, 134, 62, 0.65)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Inner swirl accent
  ctx.beginPath();
  ctx.arc(36, -12, 10, 0, Math.PI * 1.65);
  ctx.strokeStyle = 'rgba(220, 145, 70, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  bctx.save();
  bctx.translate(cx, cy);
  bctx.scale(scale, scale);
  trace(bctx);
  bctx.fillStyle = '#c8c8c8';
  bctx.fill();
  bctx.strokeStyle = '#ffffff';
  bctx.lineWidth = 3;
  bctx.stroke();
  bctx.restore();
}

/**
 * Generates high-detail cylinder wrap textures matching the supplied black-and-orange
 * Naruto-inspired leather scroll reference:
 * - Burnt-orange embossed spiral end sections
 * - Double golden-orange leather stitching seams
 * - Matte carbon-black pebbled leather center with embossed clouds & subtle weathering
 */
export function createNinjaLeatherScrollTextures(
  width = 1024,
  height = 1024,
): {
  colorCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
  roughnessCanvas: HTMLCanvasElement;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  const roughnessCanvas = document.createElement('canvas');
  roughnessCanvas.width = width;
  roughnessCanvas.height = height;
  const rctx = roughnessCanvas.getContext('2d');

  if (!ctx || !bctx || !rctx) {
    return { colorCanvas, bumpCanvas, roughnessCanvas };
  }

  const rand = mulberry32(991247);

  // Base zones along cylinder height Y (top & bottom = orange spiral cuffs, mid = black leather)
  const orangeEnd = height * 0.165;
  const weaveBandEnd = height * 0.255;

  // 1. Matte black leather center
  ctx.fillStyle = '#141110';
  ctx.fillRect(0, 0, width, height);
  bctx.fillStyle = '#363636';
  bctx.fillRect(0, 0, width, height);
  rctx.fillStyle = '#b4b4b4';
  rctx.fillRect(0, 0, width, height);

  // 2. Burnt-orange embossed leather end cuffs (top & bottom)
  for (const [y0, y1] of [
    [0, orangeEnd],
    [height - orangeEnd, height],
  ]) {
    const grad = ctx.createLinearGradient(0, y0, 0, y1);
    grad.addColorStop(0, '#B9460A');
    grad.addColorStop(0.5, '#E2641A');
    grad.addColorStop(1, '#A63C08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, width, y1 - y0);

    bctx.fillStyle = '#606060';
    bctx.fillRect(0, y0, width, y1 - y0);

    rctx.fillStyle = '#969696';
    rctx.fillRect(0, y0, width, y1 - y0);

    // Repeating embossed Japanese spirals around circumference
    const spiralCount = 4;
    for (let i = 0; i < spiralCount; i++) {
      const sx = ((i + 0.5) / spiralCount) * width;
      const sy = (y0 + y1) * 0.5;
      drawEmbossedSpiral(ctx, bctx, sx, sy, (y1 - y0) * 0.34, '#6E2204', '#FF9942');
    }

    // Subtle botanical/cloud embossed relief around spirals
    ctx.strokeStyle = 'rgba(92, 28, 4, 0.38)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 28; k++) {
      const rx = rand() * width;
      const ry = y0 + rand() * (y1 - y0);
      ctx.beginPath();
      ctx.arc(rx, ry, 8 + rand() * 14, rand() * Math.PI, rand() * Math.PI + 2.2);
      ctx.stroke();
    }
  }

  // 3. Textured dark-charcoal woven collar bands beside each orange cuff
  for (const [y0, y1] of [
    [orangeEnd, weaveBandEnd],
    [height - weaveBandEnd, height - orangeEnd],
  ]) {
    ctx.fillStyle = '#1D1917';
    ctx.fillRect(0, y0, width, y1 - y0);
    bctx.fillStyle = '#484848';
    bctx.fillRect(0, y0, width, y1 - y0);

    // Cross-hatch basket leather weave
    for (let y = y0; y < y1; y += 6) {
      for (let x = 0; x < width; x += 12) {
        const off = ((y / 6) % 2) * 6;
        ctx.fillStyle = (x + off) % 24 === 0 ? 'rgba(62, 52, 46, 0.55)' : 'rgba(10, 9, 8, 0.55)';
        ctx.fillRect(x + off, y, 5, 4);
        bctx.fillStyle = (x + off) % 24 === 0 ? '#787878' : '#262626';
        bctx.fillRect(x + off, y, 5, 4);
      }
    }
  }

  // 4. Pebbled leather micro-grain across entire surface
  for (let i = 0; i < 6500; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const rad = 1 + rand() * 2.4;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255, 220, 185, 0.04)' : 'rgba(0, 0, 0, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = bright ? 'rgba(220, 220, 220, 0.28)' : 'rgba(15, 15, 15, 0.35)';
    bctx.beginPath();
    bctx.arc(x, y, rad, 0, Math.PI * 2);
    bctx.fill();
  }

  // 5. Raised embossed Japanese cloud motifs along central black leather body
  const cloudSpots: [number, number, number][] = [
    [width * 0.22, height * 0.38, 0.85],
    [width * 0.22, height * 0.62, 0.85],
    [width * 0.72, height * 0.38, 0.9],
    [width * 0.72, height * 0.62, 0.9],
    [width * 0.47, height * 0.37, 0.78],
    [width * 0.97, height * 0.63, 0.78],
  ];
  for (const [cx, cy, sc] of cloudSpots) {
    drawJapaneseCloudMotif(ctx, bctx, cx, cy, sc);
  }

  // 6. Subtle crimson-orange battle scratch accents matching reference character
  const scratches: [number, number, number, number][] = [
    [width * 0.18, height * 0.24, width * 0.24, height * 0.33],
    [width * 0.76, height * 0.54, width * 0.82, height * 0.69],
    [width * 0.68, height * 0.11, width * 0.72, height * 0.18],
  ];
  for (const [x1, y1, x2, y2] of scratches) {
    ctx.strokeStyle = 'rgba(204, 38, 18, 0.55)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 130, 50, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x1 + 2, y1);
    ctx.lineTo(x2 + 2, y2);
    ctx.stroke();
  }

  // 7. Crisp double golden-orange leather stitching seams separating sections
  const seamYs = [orangeEnd, weaveBandEnd, height - weaveBandEnd, height - orangeEnd];
  for (const sy of seamYs) {
    // Dark recessed leather groove
    ctx.fillStyle = '#090706';
    ctx.fillRect(0, sy - 6, width, 12);
    // Metallic antique gold trim hairline
    ctx.fillStyle = 'rgba(182, 130, 74, 0.55)';
    ctx.fillRect(0, sy - 1.5, width, 3);
    // Orange stitched dashes flanking groove
    for (const dy of [-11, 11]) {
      ctx.fillStyle = '#FF8A2E';
      bctx.fillStyle = '#f5f5f5';
      for (let x = 4; x < width; x += 18) {
        ctx.fillRect(x, sy + dy - 2, 10, 4);
        bctx.fillRect(x, sy + dy - 2.5, 10, 5);
      }
    }
  }

  return { colorCanvas, bumpCanvas, roughnessCanvas };
}

/**
 * Generates burnished brown-orange central leather strap texture with edge stitching.
 */
export function createLeatherStrapTextures(
  width = 512,
  height = 128,
): {
  colorCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  if (!ctx || !bctx) return { colorCanvas, bumpCanvas };

  const rand = mulberry32(44109);
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#6B2F0C');
  grad.addColorStop(0.22, '#B6541C');
  grad.addColorStop(0.5, '#CC6422');
  grad.addColorStop(0.78, '#A94916');
  grad.addColorStop(1, '#582509');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#585858';
  bctx.fillRect(0, 0, width, height);

  // Subtle leather pores
  for (let i = 0; i < 1600; i++) {
    const x = rand() * width;
    const y = rand() * height;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 200, 145, 0.06)' : 'rgba(30, 10, 4, 0.14)';
    ctx.fillRect(x, y, 2, 2);
    bctx.fillStyle = rand() > 0.5 ? '#7a7a7a' : '#353535';
    bctx.fillRect(x, y, 2, 2);
  }

  // Dark burnished borders & orange double stitch
  ctx.fillStyle = '#2B1104';
  ctx.fillRect(0, 0, width, 6);
  ctx.fillRect(0, height - 6, width, 6);
  ctx.fillStyle = '#FF9C4D';
  bctx.fillStyle = '#ffffff';
  for (let x = 6; x < width; x += 22) {
    ctx.fillRect(x, 12, 12, 4);
    ctx.fillRect(x, height - 16, 12, 4);
    bctx.fillRect(x, 12, 12, 4);
    bctx.fillRect(x, height - 16, 12, 4);
  }

  // Central punched buckle holes
  for (let i = 0; i < 4; i++) {
    const hx = width * (0.38 + i * 0.07);
    ctx.fillStyle = '#1B0C05';
    ctx.beginPath();
    ctx.ellipse(hx, height * 0.5, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    bctx.fillStyle = '#080808';
    bctx.beginPath();
    bctx.ellipse(hx, height * 0.5, 6, 4.5, 0, 0, Math.PI * 2);
    bctx.fill();
  }

  return { colorCanvas, bumpCanvas };
}

