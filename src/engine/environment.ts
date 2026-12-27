export type Ctx = CanvasRenderingContext2D;
export type Bleed = { l: number; t: number; r: number; b: number };

const ZERO: Bleed = { l: 0, t: 0, r: 0, b: 0 };

function seeded(seed: number): () => number {
  let s = seed | 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function softShadow(c: Ctx, x: number, y: number, rx: number, ry: number, alpha = .28): void {
  c.save();
  const g = c.createRadialGradient(x, y, rx * 0.08, x, y, rx);
  g.addColorStop(0, 'rgba(42,22,10,' + alpha.toFixed(3) + ')');
  g.addColorStop(0.55, 'rgba(54,28,12,' + (alpha * 0.5).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(54,28,12,0)');
  c.save();
  c.translate(x, y);
  c.scale(1, ry / Math.max(1, rx));
  c.beginPath();
  c.arc(0, 0, rx, 0, Math.PI * 2);
  c.fillStyle = g;
  c.fill();
  c.restore();
  c.restore();
}

export function wood(c: Ctx, x: number, y: number, w: number, h: number, base = '#c98846', seed = 1, radius = 5): void {
  c.save();
  // 3D beveled wooden slab
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, lighten(base, 26));
  g.addColorStop(0.28, base);
  g.addColorStop(0.82, darken(base, 18));
  g.addColorStop(1, darken(base, 36));
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fillStyle = g;
  c.fill();

  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.clip();
  const r = seeded(seed * 31 + 7);
  for (let i = 0; i < Math.max(6, Math.floor(h * 0.55)); i++) {
    const yy = y + r() * h;
    const amp = 0.6 + r() * 1.8;
    c.beginPath();
    c.moveTo(x - 2, yy);
    for (let xx = x; xx <= x + w + 12; xx += 20) {
      c.lineTo(xx, yy + Math.sin(xx * 0.024 + i * 1.7) * amp);
    }
    c.strokeStyle = i % 3 === 0 ? 'rgba(255,236,196,.24)' : 'rgba(84,42,14,.18)';
    c.lineWidth = 0.7 + r() * 0.8;
    c.stroke();
  }
  // Top specular rim highlight
  c.fillStyle = 'rgba(255,244,218,.38)';
  c.fillRect(x + 2, y + 1, w - 4, Math.max(2, h * 0.16));
  c.restore();

  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.strokeStyle = 'rgba(72,38,16,.48)';
  c.lineWidth = 1.3;
  c.stroke();
  c.restore();
}

export function fabricPillow(c: Ctx, x: number, y: number, w: number, h: number, color = '#e37e72'): void {
  c.save();
  c.translate(x, y);
  // Plump 3D rounded cushion shape
  const hw = w / 2, hh = h / 2;
  c.beginPath();
  c.moveTo(-hw + 8, -hh + 2);
  c.quadraticCurveTo(0, -hh - 9, hw - 8, -hh + 2);
  c.quadraticCurveTo(hw + 5, 0, hw - 8, hh - 2);
  c.quadraticCurveTo(0, hh + 9, -hw + 8, hh - 2);
  c.quadraticCurveTo(-hw - 5, 0, -hw + 8, -hh + 2);
  c.closePath();

  const g = c.createRadialGradient(-hw * 0.2, -hh * 0.45, 4, 0, 2, hw * 1.15);
  g.addColorStop(0, lighten(color, 38));
  g.addColorStop(0.45, color);
  g.addColorStop(0.85, darken(color, 26));
  g.addColorStop(1, darken(color, 44));
  c.fillStyle = g;
  c.fill();

  // Soft velvet rim sheen
  c.save();
  c.clip();
  c.beginPath();
  c.ellipse(0, -hh * 0.55, hw * 0.72, hh * 0.45, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,250,242,.26)';
  c.fill();
  // Subtle quilt dimples
  for (const bx of [-hw * 0.45, 0, hw * 0.45]) {
    const dg = c.createRadialGradient(bx, 1, 0.5, bx, 1, 7);
    dg.addColorStop(0, 'rgba(55,24,18,.32)');
    dg.addColorStop(1, 'rgba(55,24,18,0)');
    c.beginPath();
    c.arc(bx, 1, 7, 0, Math.PI * 2);
    c.fillStyle = dg;
    c.fill();
    // Glossy pearl button
    const bg = c.createRadialGradient(bx - 1.2, -0.5, 0.5, bx, 1, 4);
    bg.addColorStop(0, '#fffdf7');
    bg.addColorStop(0.6, '#f4dfc1');
    bg.addColorStop(1, '#c39a6d');
    c.beginPath();
    c.arc(bx, 1, 3.6, 0, Math.PI * 2);
    c.fillStyle = bg;
    c.fill();
  }
  c.restore();

  c.strokeStyle = 'rgba(72,34,24,.36)';
  c.lineWidth = 1.4;
  c.stroke();
  c.restore();
}

export function drawRug(c: Ctx, x: number, y: number, rx: number, ry: number, theme: string): void {
  c.save();
  // Grounded drop shadow
  softShadow(c, x, y + 6, rx * 1.05, ry * 1.12, 0.22);
  const palettes: Record<string, string[]> = {
    kitchen: ['#d96b43', '#f4c77b', '#5d9e89', '#f7e5c3', '#e08952', '#4c8272'],
    rainbow: ['#ee6c85', '#f9c75a', '#5ec2a6', '#6ca8ee', '#b782e6', '#ffe3a8'],
    fort: ['#62568c', '#8b7cb8', '#e8be74', '#4d4473', '#a698d1', '#f3d89c'],
    garden: ['#6c9c59', '#f0cf7b', '#d98157', '#e8dfba', '#538249', '#f6e8c8'],
  };
  const cols = palettes[theme] ?? palettes.kitchen;
  for (let i = 0; i < cols.length; i++) {
    const f = 1 - i * 0.145;
    c.beginPath();
    c.ellipse(x, y, rx * f, ry * f, 0, 0, Math.PI * 2);
    const rg = c.createLinearGradient(x - rx * f, y - ry * f, x + rx * f, y + ry * f);
    rg.addColorStop(0, lighten(cols[i], 14));
    rg.addColorStop(0.55, cols[i]);
    rg.addColorStop(1, darken(cols[i], 18));
    c.fillStyle = rg;
    c.fill();
    c.strokeStyle = 'rgba(72,40,20,.14)';
    c.lineWidth = 1;
    c.stroke();
  }
  // Subtle braided radial texture
  c.save();
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.clip();
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    c.beginPath();
    c.moveTo(x + Math.cos(ang) * rx * 0.15, y + Math.sin(ang) * ry * 0.15);
    c.lineTo(x + Math.cos(ang) * rx, y + Math.sin(ang) * ry);
    c.strokeStyle = a % 2 === 0 ? 'rgba(255,248,232,.11)' : 'rgba(62,32,14,.09)';
    c.lineWidth = 1.1;
    c.stroke();
  }
  // Warm sunlight pool across the rug
  const sun = c.createRadialGradient(x - rx * 0.15, y - ry * 0.2, 8, x, y, rx * 0.9);
  sun.addColorStop(0, 'rgba(255,246,204,.22)');
  sun.addColorStop(1, 'rgba(255,246,204,0)');
  c.fillStyle = sun;
  c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  c.restore();
  c.restore();
}

export function drawPetBowl(c: Ctx, x: number, y: number, scale = 1, pulse = 0): void {
  c.save();
  c.translate(x, y);
  const s = scale * (1 + Math.sin(pulse * Math.PI) * 0.08);
  c.scale(s, s);
  softShadow(c, 0, 12, 38, 13, 0.3);

  // Ceramic bowl outer body (3D trapezoid frustum)
  c.beginPath();
  c.moveTo(-28, -4);
  c.lineTo(-34, 12);
  c.quadraticCurveTo(0, 24, 34, 12);
  c.lineTo(28, -4);
  c.closePath();
  const bodyG = c.createLinearGradient(-34, 0, 34, 0);
  bodyG.addColorStop(0, '#c84b39');
  bodyG.addColorStop(0.28, '#f0715b');
  bodyG.addColorStop(0.55, '#e25943');
  bodyG.addColorStop(1, '#962e21');
  c.fillStyle = bodyG;
  c.fill();
  c.strokeStyle = 'rgba(72,20,14,.42)';
  c.lineWidth = 1.4;
  c.stroke();

  // Ceramic glossy highlight stripe
  c.beginPath();
  c.ellipse(-15, 6, 4.5, 9, -0.18, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,245,235,.32)';
  c.fill();

  // Little golden paw emblem on front of bowl
  c.fillStyle = '#ffe59c';
  c.beginPath();
  c.ellipse(0, 9, 4.2, 3.2, 0, 0, Math.PI * 2);
  c.fill();
  for (const [px, py] of [[-4.5, 5], [-1.6, 3.6], [1.6, 3.6], [4.5, 5]]) {
    c.beginPath();
    c.arc(px, py, 1.5, 0, Math.PI * 2);
    c.fill();
  }

  // Rim & inner dark recess
  c.beginPath();
  c.ellipse(0, -4, 28, 9.5, 0, 0, Math.PI * 2);
  const rimG = c.createLinearGradient(-28, -4, 28, -4);
  rimG.addColorStop(0, '#f5d9c6');
  rimG.addColorStop(0.4, '#ffffff');
  rimG.addColorStop(1, '#d4b39e');
  c.fillStyle = rimG;
  c.fill();
  c.strokeStyle = 'rgba(92,38,24,.35)';
  c.lineWidth = 1.2;
  c.stroke();

  c.beginPath();
  c.ellipse(0, -3.5, 23, 6.8, 0, 0, Math.PI * 2);
  c.fillStyle = '#733824';
  c.fill();

  // Mound of golden crunchy treats / fish kibbles inside
  const kibbles: [number, number, number, string][] = [
    [-11, -4, 4.5, '#d98838'], [-4, -6, 5, '#e89d46'], [4, -6, 5, '#d47f30'],
    [11, -4, 4.2, '#e8a24b'], [-7, -2, 4.4, '#c46f26'], [0, -3, 5.2, '#f0ad56'],
    [7, -2, 4.5, '#cf792d'], [-2, -7.5, 4.2, '#f5bd67'], [5, -7.2, 3.8, '#e3963f'],
  ];
  for (const [kx, ky, kr, kc] of kibbles) {
    const kg = c.createRadialGradient(kx - 1.2, ky - 1.4, 0.5, kx, ky, kr);
    kg.addColorStop(0, lighten(kc, 35));
    kg.addColorStop(0.6, kc);
    kg.addColorStop(1, darken(kc, 28));
    c.beginPath();
    c.ellipse(kx, ky, kr, kr * 0.72, 0.2, 0, Math.PI * 2);
    c.fillStyle = kg;
    c.fill();
  }
  c.restore();
}

export function drawRoomStage(
  c: Ctx,
  theme: string,
  w: number,
  h: number,
  t: number,
  bleed: Bleed = ZERO,
  mode: 'home' | 'game' = 'home',
  bowlPulse = 0,
): void {
  const L = -bleed.l, T = -bleed.t, W = w + bleed.l + bleed.r, H = h + bleed.t + bleed.b;
  const isFort = theme === 'fort';
  const isGarden = theme === 'garden';
  const isRainbow = theme === 'rainbow';

  // Horizon where back wall meets perspective hardwood floor
  const floorY = mode === 'home' ? h * 0.655 : h * 0.77;
  const sideInset = Math.min(w * 0.11, 56);

  // 1. Back wall warm painted base
  const wallTop = isFort ? '#2b2852' : isGarden ? '#f6efe0' : isRainbow ? '#fff1e8' : '#fcebd2';
  const wallBot = isFort ? '#413970' : isGarden ? '#e7d9bc' : isRainbow ? '#f9d8cf' : '#ebd0a8';
  const wallG = c.createLinearGradient(0, T, 0, floorY);
  wallG.addColorStop(0, wallTop);
  wallG.addColorStop(1, wallBot);
  c.fillStyle = wallG;
  c.fillRect(L, T, W, floorY - T + 4);

  // Subtle wallpaper / plaster warmth
  if (isFort) {
    // Twinkling cozy night-fort fairy stars
    const r = seeded(404);
    for (let i = 0; i < 42; i++) {
      const sx = L + r() * W;
      const sy = T + r() * (floorY - T) * 0.7;
      const tw = 0.45 + 0.55 * Math.sin(t * 2.2 + i * 1.7);
      c.beginPath();
      c.arc(sx, sy, 1.2 + r() * 2, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,238,176,' + (tw * 0.7).toFixed(2) + ')';
      c.fill();
    }
  } else {
    // Soft vertical sunlit stripes on upper wall (classic cozy Pixar kitchen wall)
    c.save();
    for (let x = L - 20; x < L + W + 20; x += 36) {
      c.fillStyle = isRainbow
        ? 'rgba(255,180,196,.12)'
        : isGarden
          ? 'rgba(130,176,118,.09)'
          : 'rgba(218,162,98,.085)';
      c.fillRect(x, T, 18, floorY - T);
    }
    c.restore();
  }

  // Lower wainscoting / beadboard paneling for architectural 3D realism
  const wainscotY = floorY - (mode === 'home' ? 115 : 88);
  const wainscotColor = isFort ? '#393263' : isGarden ? '#dde5cc' : isRainbow ? '#f7e5dc' : '#f4e3c6';
  const wainscotG = c.createLinearGradient(0, wainscotY, 0, floorY);
  wainscotG.addColorStop(0, lighten(wainscotColor, 10));
  wainscotG.addColorStop(1, darken(wainscotColor, 16));
  c.fillStyle = wainscotG;
  c.fillRect(L, wainscotY, W, floorY - wainscotY);

  // Vertical beadboard grooves
  for (let x = L; x < L + W; x += 22) {
    c.fillStyle = 'rgba(72,42,18,.09)';
    c.fillRect(x, wainscotY, 1.4, floorY - wainscotY);
    c.fillStyle = 'rgba(255,252,244,.22)';
    c.fillRect(x + 1.4, wainscotY, 1.2, floorY - wainscotY);
  }
  // Chair rail molding
  const railG = c.createLinearGradient(0, wainscotY - 6, 0, wainscotY + 6);
  railG.addColorStop(0, '#fff9ee');
  railG.addColorStop(0.5, darken(wainscotColor, 8));
  railG.addColorStop(1, 'rgba(65,38,18,.32)');
  c.fillStyle = railG;
  c.fillRect(L, wainscotY - 5, W, 10);

  // 2. Angled 3D Left & Right Side Walls (gives real room depth like My Talking Tom!)
  if (mode === 'home') {
    const leftEdge = Math.max(L, -24);
    const rightEdge = Math.min(L + W, w + 24);
    const lx = sideInset;
    const rx = w - sideInset;

    // Left angled wall shadow
    const lg = c.createLinearGradient(leftEdge, 0, lx, 0);
    lg.addColorStop(0, 'rgba(54,30,14,.28)');
    lg.addColorStop(0.7, 'rgba(54,30,14,.10)');
    lg.addColorStop(1, 'rgba(54,30,14,.02)');
    c.beginPath();
    c.moveTo(L, T);
    c.lineTo(lx, T);
    c.lineTo(lx, floorY);
    c.lineTo(L, floorY + 75);
    c.closePath();
    c.fillStyle = lg;
    c.fill();

    // Right angled wall shadow
    const rg = c.createLinearGradient(rightEdge, 0, rx, 0);
    rg.addColorStop(0, 'rgba(54,30,14,.30)');
    rg.addColorStop(0.7, 'rgba(54,30,14,.10)');
    rg.addColorStop(1, 'rgba(54,30,14,.02)');
    c.beginPath();
    c.moveTo(L + W, T);
    c.lineTo(rx, T);
    c.lineTo(rx, floorY);
    c.lineTo(L + W, floorY + 75);
    c.closePath();
    c.fillStyle = rg;
    c.fill();

    // Subtle vertical corner crease lines
    c.strokeStyle = 'rgba(72,42,18,.16)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(lx, T); c.lineTo(lx, floorY);
    c.moveTo(rx, T); c.lineTo(rx, floorY);
    c.stroke();
  }

  // Baseboard molding + ambient occlusion
  const baseH = 18;
  const baseG = c.createLinearGradient(0, floorY - baseH, 0, floorY);
  baseG.addColorStop(0, isFort ? '#564b8c' : '#fff8ec');
  baseG.addColorStop(0.65, isFort ? '#40366e' : '#e6d3b5');
  baseG.addColorStop(1, isFort ? '#2c254d' : '#c6ab86');
  c.fillStyle = baseG;
  c.fillRect(L, floorY - baseH, W, baseH);

  // 3. Sunlit Window with Vibrant Outdoor Backyard View
  const winW = mode === 'home' ? Math.min(w * 0.56, 238) : Math.min(w * 0.48, 210);
  const winH = mode === 'home' ? Math.min(h * 0.25, 192) : Math.min(h * 0.23, 180);
  const winX = w / 2 - winW / 2;
  const winY = mode === 'home' ? Math.max(78, floorY - winH - 165) : 78;

  drawSunlitWindow(c, winX, winY, winW, winH, theme, t);

  // 4. Cozy Room Wall Decor (Ticking Wall Clock + Framed Cat Art on home stage)
  if (mode === 'home') {
    const clockX = Math.min(w - 44, winX + winW + 46);
    const clockY = winY + 38;
    if (clockX < w - 18) drawWallClock(c, clockX, clockY, 24, t);

    const frameX = Math.max(44, winX - 48);
    const frameY = winY + 44;
    if (frameX > 18) drawWallFrame(c, frameX, frameY, 44, 54);
  }

  // 5. Perspective 3D Hardwood Floor Planks
  const floorH = T + H - floorY;
  const floorG = c.createLinearGradient(0, floorY, 0, T + H);
  if (isFort) {
    floorG.addColorStop(0, '#5a4337');
    floorG.addColorStop(0.5, '#735645');
    floorG.addColorStop(1, '#4c362c');
  } else if (isGarden) {
    floorG.addColorStop(0, '#b58451');
    floorG.addColorStop(0.45, '#ca9860');
    floorG.addColorStop(1, '#986a3d');
  } else {
    floorG.addColorStop(0, '#b87a42');
    floorG.addColorStop(0.38, '#d49456');
    floorG.addColorStop(0.82, '#c28044');
    floorG.addColorStop(1, '#965d2c');
  }
  c.fillStyle = floorG;
  c.fillRect(L, floorY, W, floorH);

  // Perspective converging plank seams (vanishing point at center-top!)
  const vx = w * 0.5;
  const vy = floorY - h * 0.42;
  c.save();
  c.beginPath();
  c.rect(L, floorY, W, floorH);
  c.clip();

  // Horizontal perspective plank rows (closer together near wall, wider near foreground)
  const rowCount = 11;
  const rowYs: number[] = [];
  for (let i = 0; i <= rowCount; i++) {
    const p = i / rowCount;
    const ry = floorY + Math.pow(p, 1.55) * floorH;
    rowYs.push(ry);
  }

  // Alternating warm plank tone variation
  const rand = seeded(77);
  for (let r = 0; r < rowCount; r++) {
    const y0 = rowYs[r], y1 = rowYs[r + 1];
    const cols = 7;
    const offset = (r % 2) * 0.5;
    for (let k = -cols; k <= cols; k++) {
      const t0 = (k + offset) / 3.2;
      const t1 = (k + 1 + offset) / 3.2;
      const xTop0 = vx + t0 * (w * 0.42);
      const xTop1 = vx + t1 * (w * 0.42);
      const scale0 = (y0 - vy) / (floorY - vy);
      const scale1 = (y1 - vy) / (floorY - vy);
      const p0x = vx + (xTop0 - vx) * scale0;
      const p1x = vx + (xTop1 - vx) * scale0;
      const p2x = vx + (xTop1 - vx) * scale1;
      const p3x = vx + (xTop0 - vx) * scale1;
      const shade = (rand() - 0.5) * 20;
      c.beginPath();
      c.moveTo(p0x, y0);
      c.lineTo(p1x, y0);
      c.lineTo(p2x, y1);
      c.lineTo(p3x, y1);
      c.closePath();
      c.fillStyle = shade > 0
        ? 'rgba(255,232,192,' + (shade * 0.006).toFixed(3) + ')'
        : 'rgba(68,32,10,' + (-shade * 0.006).toFixed(3) + ')';
      c.fill();
      c.strokeStyle = 'rgba(66,33,12,.22)';
      c.lineWidth = 1.1;
      c.stroke();
    }
  }

  // Specular sunlit window reflection glow on the hardwood floor
  if (!isFort) {
    const sheen = c.createRadialGradient(w * 0.5, floorY + floorH * 0.25, 16, w * 0.5, floorY + floorH * 0.35, w * 0.65);
    sheen.addColorStop(0, 'rgba(255,244,205,.32)');
    sheen.addColorStop(0.55, 'rgba(255,234,178,.11)');
    sheen.addColorStop(1, 'rgba(255,234,178,0)');
    c.fillStyle = sheen;
    c.fillRect(L, floorY, W, floorH);
  }

  // Ambient occlusion shadow right along the wall/floor baseboard seam
  const ao = c.createLinearGradient(0, floorY, 0, floorY + 26);
  ao.addColorStop(0, 'rgba(42,20,8,.34)');
  ao.addColorStop(1, 'rgba(42,20,8,0)');
  c.fillStyle = ao;
  c.fillRect(L, floorY, W, 26);
  c.restore();

  // 6. Volumetric Sunbeams streaming diagonally from the window
  if (!isFort) {
    c.save();
    const beamG = c.createLinearGradient(winX + winW * 0.3, winY, w * 0.65, floorY + 130);
    beamG.addColorStop(0, 'rgba(255,248,214,.22)');
    beamG.addColorStop(0.55, 'rgba(255,243,198,.09)');
    beamG.addColorStop(1, 'rgba(255,243,198,0)');
    c.fillStyle = beamG;
    c.beginPath();
    c.moveTo(winX + 12, winY + 12);
    c.lineTo(winX + winW - 10, winY + 12);
    c.lineTo(w * 0.92, floorY + 170);
    c.lineTo(w * 0.14, floorY + 170);
    c.closePath();
    c.fill();
    c.restore();
  }

  // 7. Home-Stage 3D Furniture (Sideboard Counter, Potted Plant, Cozy Rug, Pet Bowl)
  if (mode === 'home') {
    // Wooden kitchen sideboard/counter tucked on the left-back wall
    const counterW = Math.min(130, w * 0.32);
    const counterH = 74;
    const counterX = Math.max(8, sideInset - 14);
    const counterY = floorY - counterH + 14;
    drawSideboard(c, counterX, counterY, counterW, counterH, theme);

    // Lush potted house plant on the right-back corner
    const plantX = Math.min(w - 36, w - sideInset + 4);
    drawPottedPlant(c, plantX, floorY + 10, t);

    // Cozy woven rug right in the center of the room where Cinnamon stands
    drawRug(c, w * 0.5, floorY + Math.min(92, floorH * 0.34), Math.min(168, w * 0.42), Math.min(44, floorH * 0.16), theme);

    // Interactive ceramic pet food bowl filled with golden treats
    const bowlPos = petBowlPos(w, h);
    drawPetBowl(c, bowlPos.x, bowlPos.y, 1, bowlPulse);
  } else {
    // Subtle rug on gameplay floor
    drawRug(c, w * 0.5, floorY + 56, 170, 32, theme);
  }

  // Soft cinematic edge vignette so the center stage pops warmly
  const vig = c.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, isFort ? 'rgba(14,10,32,.38)' : 'rgba(56,28,10,.20)');
  c.fillStyle = vig;
  c.fillRect(L, T, W, H);
}

export function petBowlPos(w: number, h: number): { x: number; y: number } {
  return { x: w * 0.21, y: h * 0.755 };
}

function drawSunlitWindow(c: Ctx, x: number, y: number, w: number, h: number, theme: string, t: number): void {
  c.save();
  const isFort = theme === 'fort';
  const isGarden = theme === 'garden';
  const isRainbow = theme === 'rainbow';
  // Drop shadow behind window frame
  c.fillStyle = 'rgba(54,28,10,.18)';
  c.beginPath();
  c.roundRect(x - 6, y - 4, w + 16, h + 18, 12);
  c.fill();

  // Outdoor backyard scene clipped inside window pane
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 8);
  c.clip();

  const sky = c.createLinearGradient(x, y, x, y + h);
  if (isFort) {
    sky.addColorStop(0, '#171c45');
    sky.addColorStop(0.6, '#2e3875');
    sky.addColorStop(1, '#585c99');
  } else {
    sky.addColorStop(0, '#58b7f5');
    sky.addColorStop(0.55, '#9edbff');
    sky.addColorStop(1, '#fff1c7');
  }
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);

  // Glowing sun or crescent moon
  const orbX = x + w * 0.74;
  const orbY = y + h * 0.26;
  const orbG = c.createRadialGradient(orbX, orbY, 4, orbX, orbY, 44);
  orbG.addColorStop(0, isFort ? '#fff8d4' : '#fffbe0');
  orbG.addColorStop(0.4, isFort ? 'rgba(255,244,196,.5)' : 'rgba(255,232,140,.65)');
  orbG.addColorStop(1, 'rgba(255,232,140,0)');
  c.fillStyle = orbG;
  c.beginPath();
  c.arc(orbX, orbY, 44, 0, Math.PI * 2);
  c.fill();

  c.beginPath();
  c.arc(orbX, orbY, 16, 0, Math.PI * 2);
  c.fillStyle = isFort ? '#fff4c4' : '#ffe885';
  c.fill();

  // Fluffy drifting clouds
  const drift = Math.sin(t * 0.25) * 10;
  drawCloudPuff(c, x + w * 0.28 + drift, y + h * 0.28, 18, isFort ? 'rgba(200,210,255,.35)' : 'rgba(255,255,255,.9)');
  drawCloudPuff(c, x + w * 0.54 - drift * 0.6, y + h * 0.4, 13, isFort ? 'rgba(200,210,255,.25)' : 'rgba(255,255,255,.8)');

  // Rolling sunlit backyard hills
  c.beginPath();
  c.moveTo(x - 10, y + h + 10);
  c.quadraticCurveTo(x + w * 0.3, y + h * 0.62, x + w * 0.62, y + h * 0.78);
  c.quadraticCurveTo(x + w * 0.85, y + h * 0.66, x + w + 10, y + h * 0.82);
  c.lineTo(x + w + 10, y + h + 10);
  c.closePath();
  c.fillStyle = isFort ? '#284552' : '#7ac261';
  c.fill();

  c.beginPath();
  c.moveTo(x - 10, y + h + 10);
  c.quadraticCurveTo(x + w * 0.45, y + h * 0.74, x + w + 10, y + h * 0.84);
  c.lineTo(x + w + 10, y + h + 10);
  c.closePath();
  c.fillStyle = isFort ? '#1f3642' : '#5aa648';
  c.fill();

  // Backyard wooden fence posts & sunlit foliage bush
  for (let fx = x + 8; fx < x + w; fx += 18) {
    c.fillStyle = isFort ? '#4a4f66' : '#f2e6cf';
    c.fillRect(fx, y + h - 26, 8, 28);
  }
  const sway = Math.sin(t * 1.6) * 2.5;
  c.fillStyle = isFort ? '#1b3d3a' : '#4a913d';
  c.beginPath();
  c.arc(x + 14 + sway, y + h - 18, 22, 0, Math.PI * 2);
  c.arc(x + w - 12 - sway, y + h - 20, 24, 0, Math.PI * 2);
  c.fill();

  // Window pane glossy glass reflection diagonal
  c.fillStyle = 'rgba(255,255,255,.16)';
  c.beginPath();
  c.moveTo(x + 18, y);
  c.lineTo(x + 54, y);
  c.lineTo(x + 10, y + h);
  c.lineTo(x - 20, y + h);
  c.closePath();
  c.fill();
  c.restore();

  // 3D sculpted white/cream wooden window mullions & outer frame
  c.strokeStyle = '#fff9ee';
  c.lineWidth = 10;
  c.beginPath();
  c.roundRect(x, y, w, h, 8);
  c.stroke();

  c.strokeStyle = 'rgba(84,48,22,.32)';
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(x - 5, y - 5, w + 10, h + 10, 10);
  c.stroke();

  // Crossbar mullions
  c.fillStyle = '#fff8eb';
  c.fillRect(x + w / 2 - 4, y, 8, h);
  c.fillRect(x, y + h * 0.52 - 4, w, 8);
  c.fillStyle = 'rgba(84,48,22,.16)';
  c.fillRect(x + w / 2 + 3, y, 1.5, h);
  c.fillRect(x, y + h * 0.52 + 3, w, 1.5);

  // Chunky 3D window sill
  wood(c, x - 14, y + h + 1, w + 28, 13, '#f2e4cc', 9, 4);

  // Cozy warm fabric curtains framing left & right edges
  const curtainCol = isFort ? '#6d5ca8' : isGarden ? '#6ea678' : isRainbow ? '#ec7d96' : '#d96e52';
  for (const side of [-1, 1]) {
    const cx = side === -1 ? x - 8 : x + w + 8;
    c.beginPath();
    c.moveTo(cx, y - 8);
    c.lineTo(cx - side * 28, y - 8);
    c.quadraticCurveTo(cx - side * 14, y + h * 0.45, cx - side * 26, y + h + 14);
    c.lineTo(cx + side * 6, y + h + 14);
    c.closePath();
    const cg = c.createLinearGradient(cx - 24, y, cx + 24, y);
    cg.addColorStop(0, darken(curtainCol, 20));
    cg.addColorStop(0.5, lighten(curtainCol, 14));
    cg.addColorStop(1, darken(curtainCol, 26));
    c.fillStyle = cg;
    c.fill();
    c.strokeStyle = 'rgba(72,32,16,.24)';
    c.lineWidth = 1.1;
    c.stroke();
  }
  // Curtain rod
  wood(c, x - 20, y - 13, w + 40, 7, '#a86b3a', 11, 3);
  c.restore();
}

function drawCloudPuff(c: Ctx, x: number, y: number, r: number, color: string): void {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.arc(x - r * 0.85, y + r * 0.25, r * 0.72, 0, Math.PI * 2);
  c.arc(x + r * 0.85, y + r * 0.2, r * 0.76, 0, Math.PI * 2);
  c.fill();
}

function drawSideboard(c: Ctx, x: number, y: number, w: number, h: number, theme: string): void {
  c.save();
  softShadow(c, x + w * 0.5, y + h + 2, w * 0.54, 10, 0.25);
  const cabCol = theme === 'fort' ? '#584e82' : theme === 'rainbow' ? '#e8938b' : theme === 'garden' ? '#7b9c6e' : '#659684';
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, lighten(cabCol, 16));
  g.addColorStop(0.6, cabCol);
  g.addColorStop(1, darken(cabCol, 24));
  c.beginPath();
  c.roundRect(x + 4, y + 10, w - 8, h - 10, 5);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = 'rgba(48,32,20,.38)';
  c.lineWidth = 1.3;
  c.stroke();

  // Two cabinet doors with brass knobs
  const dw = (w - 22) / 2;
  for (let i = 0; i < 2; i++) {
    const dx = x + 9 + i * (dw + 4);
    c.beginPath();
    c.roundRect(dx, y + 18, dw, h - 26, 3);
    c.strokeStyle = 'rgba(255,244,224,.32)';
    c.lineWidth = 1.4;
    c.stroke();
    // Brass knob
    const kx = i === 0 ? dx + dw - 8 : dx + 8;
    const kg = c.createRadialGradient(kx - 1, y + h * 0.52 - 1, 0.5, kx, y + h * 0.52, 4);
    kg.addColorStop(0, '#fff7cc');
    kg.addColorStop(0.6, '#e6b85c');
    kg.addColorStop(1, '#8c6120');
    c.beginPath();
    c.arc(kx, y + h * 0.52, 3.6, 0, Math.PI * 2);
    c.fillStyle = kg;
    c.fill();
  }
  // 3D wooden countertop
  wood(c, x, y, w, 13, '#d49553', 5, 4);

  // Cute glass cookie/treat jar sitting on top of the counter
  const jx = x + w * 0.65, jy = y - 14;
  c.beginPath();
  c.roundRect(jx - 11, jy - 8, 22, 22, 7);
  c.fillStyle = 'rgba(255,250,240,.65)';
  c.fill();
  c.strokeStyle = 'rgba(130,108,88,.45)';
  c.lineWidth = 1.2;
  c.stroke();
  c.fillStyle = '#d9893d';
  c.beginPath();
  c.arc(jx - 3, jy + 7, 4, 0, Math.PI * 2);
  c.arc(jx + 4, jy + 8, 4, 0, Math.PI * 2);
  c.arc(jx, jy + 2, 4, 0, Math.PI * 2);
  c.fill();
  wood(c, jx - 9, jy - 13, 18, 6, '#b8763e', 3, 2);
  c.restore();
}

function drawPottedPlant(c: Ctx, x: number, y: number, t: number): void {
  c.save();
  softShadow(c, x, y + 6, 24, 8, 0.26);
  const sway = Math.sin(t * 1.4) * 3;
  // Lush leaves
  const leaves: [number, number, number, number, string][] = [
    [-16, -42, -0.55, 22, '#3d8242'],
    [16, -44, 0.5, 22, '#4a944d'],
    [-22, -26, -0.95, 18, '#4f9e51'],
    [20, -28, 0.9, 18, '#3b7d3f'],
    [0, -52, 0.04, 24, '#5cb35c'],
  ];
  for (const [lx, ly, ang, len, col] of leaves) {
    c.save();
    c.translate(x, y - 16);
    c.rotate(ang + sway * 0.012);
    const lg = c.createLinearGradient(0, 0, lx, ly);
    lg.addColorStop(0, darken(col, 16));
    lg.addColorStop(0.6, col);
    lg.addColorStop(1, lighten(col, 24));
    c.beginPath();
    c.ellipse(0, -len, 9, len, 0, 0, Math.PI * 2);
    c.fillStyle = lg;
    c.fill();
    c.strokeStyle = 'rgba(255,255,230,.25)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, -3);
    c.lineTo(0, -len * 1.7);
    c.stroke();
    c.restore();
  }
  // Terracotta pot
  c.beginPath();
  c.moveTo(x - 16, y - 20);
  c.lineTo(x + 16, y - 20);
  c.lineTo(x + 12, y + 6);
  c.lineTo(x - 12, y + 6);
  c.closePath();
  const pg = c.createLinearGradient(x - 16, y, x + 16, y);
  pg.addColorStop(0, '#a85132');
  pg.addColorStop(0.35, '#df7952');
  pg.addColorStop(1, '#8c3d22');
  c.fillStyle = pg;
  c.fill();
  c.beginPath();
  c.roundRect(x - 19, y - 24, 38, 7, 3);
  c.fillStyle = pg;
  c.fill();
  c.restore();
}

function drawWallClock(c: Ctx, x: number, y: number, r: number, t: number): void {
  c.save();
  softShadow(c, x + 2, y + 4, r, r, 0.22);
  const rim = c.createLinearGradient(x - r, y - r, x + r, y + r);
  rim.addColorStop(0, '#e8b36d');
  rim.addColorStop(0.5, '#b87639');
  rim.addColorStop(1, '#78451b');
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = rim;
  c.fill();

  const face = c.createRadialGradient(x - 4, y - 4, 2, x, y, r - 4);
  face.addColorStop(0, '#fffdf7');
  face.addColorStop(1, '#f0e2c8');
  c.beginPath();
  c.arc(x, y, r - 4, 0, Math.PI * 2);
  c.fillStyle = face;
  c.fill();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    c.lineTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6));
    c.strokeStyle = '#6b472a';
    c.lineWidth = i % 3 === 0 ? 1.8 : 1;
    c.stroke();
  }
  // Animated hands
  c.strokeStyle = '#4a2e19';
  c.lineCap = 'round';
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + Math.cos(-1.1) * (r * 0.42), y + Math.sin(-1.1) * (r * 0.42));
  c.stroke();
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + Math.cos(t * 0.12 - 0.5) * (r * 0.62), y + Math.sin(t * 0.12 - 0.5) * (r * 0.62));
  c.stroke();
  c.beginPath();
  c.arc(x, y, 2.4, 0, Math.PI * 2);
  c.fillStyle = '#d96b38';
  c.fill();
  c.restore();
}

function drawWallFrame(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.save();
  c.fillStyle = 'rgba(54,28,10,.18)';
  c.beginPath();
  c.roundRect(x - w / 2 + 2, y - h / 2 + 4, w, h, 6);
  c.fill();
  wood(c, x - w / 2, y - h / 2, w, h, '#c28344', 19, 5);
  c.fillStyle = '#fff9ee';
  c.fillRect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10);
  // Cute mini paw print art inside frame
  c.fillStyle = '#e58742';
  c.beginPath();
  c.ellipse(x, y + 6, 7, 5.5, 0, 0, Math.PI * 2);
  c.fill();
  for (const [px, py] of [[-7, -3], [-2.5, -7], [2.5, -7], [7, -3]]) {
    c.beginPath();
    c.arc(x + px, y + py, 2.6, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export function lighten(hex: string, amount: number): string {
  return shiftHex(hex, amount);
}

export function darken(hex: string, amount: number): string {
  return shiftHex(hex, -amount);
}

function shiftHex(hex: string, delta: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const n = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (n & 255) + delta));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
