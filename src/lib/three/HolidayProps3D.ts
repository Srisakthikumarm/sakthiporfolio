import * as THREE from "three";

export interface HolidayTreeRig {
  group: THREE.Group;
  ornaments: { mesh: THREE.Mesh; phase: number; baseEmissive: number }[];
  star: THREE.Group;
}

interface HolidayTextureSet {
  velvetColor: THREE.CanvasTexture;
  velvetBump: THREE.CanvasTexture;
  fleeceBump: THREE.CanvasTexture;
  pineColor: THREE.CanvasTexture;
  pineBump: THREE.CanvasTexture;
  barkColor: THREE.CanvasTexture;
  plaidWrap: THREE.CanvasTexture;
  emeraldWrap: THREE.CanvasTexture;
  studioWrap: THREE.CanvasTexture;
}

let cachedTextures: HolidayTextureSet | null = null;

function createSeededRand(seed = 1337) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true,
  repeat = 1
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function getHolidayTextures(): HolidayTextureSet {
  if (cachedTextures) return cachedTextures;
  const rnd = createSeededRand(2026);

  const velvetColor = makeCanvasTex(256, 256, (ctx, w, h) => {
    const grd = ctx.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, "#9B111E");
    grd.addColorStop(0.5, "#B41926");
    grd.addColorStop(1, "#7F0D17");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,215,215,0.04)" : "rgba(35,0,4,0.09)";
      ctx.fillRect(rnd() * w, rnd() * h, 2, 1);
    }
  });

  const velvetBump = makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const shade = Math.floor(105 + rnd() * 55);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
    },
    false
  );

  const fleeceBump = makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#7C7C7C";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const v = Math.floor(95 + rnd() * 115);
        ctx.fillStyle = `rgba(${v},${v},${v},0.42)`;
        ctx.beginPath();
        ctx.arc(rnd() * w, rnd() * h, 2 + rnd() * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    false,
    2
  );

  const pineColor = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#0F311C";
    ctx.fillRect(0, 0, w, h);
    const needles = ["#164A29", "#1E5C34", "#0C2917", "#23693D", "#123C22"];
    for (let i = 0; i < 3600; i++) {
      ctx.strokeStyle = needles[i % needles.length];
      ctx.lineWidth = 1.2 + rnd() * 1.4;
      const x = rnd() * w;
      const y = rnd() * h;
      const ang = (rnd() - 0.5) * 0.95 + Math.PI * 0.5;
      const len = 7 + rnd() * 13;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    // Frosty needle highlights along top strokes
    for (let i = 0; i < 240; i++) {
      ctx.strokeStyle = "rgba(235, 250, 242, 0.22)";
      ctx.lineWidth = 1;
      const x = rnd() * w;
      const y = rnd() * h * 0.45;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rnd() - 0.5) * 6, y + 7);
      ctx.stroke();
    }
  });

  const pineBump = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#555555";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3200; i++) {
        const g = Math.floor(80 + rnd() * 150);
        ctx.strokeStyle = `rgb(${g},${g},${g})`;
        ctx.lineWidth = 1.5;
        const x = rnd() * w;
        const y = rnd() * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rnd() - 0.5) * 7, y + 9 + rnd() * 8);
        ctx.stroke();
      }
    },
    false,
    2
  );

  const barkColor = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#3E2314";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "#24130A" : "#56341F";
      ctx.lineWidth = 1 + rnd() * 3;
      const x = rnd() * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (rnd() - 0.5) * 14, h);
      ctx.stroke();
    }
  });

  const plaidWrap = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#9F1822";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(18, 72, 42, 0.55)";
    for (let p = 0; p < w; p += 64) {
      ctx.fillRect(p, 0, 22, h);
      ctx.fillRect(0, p, w, 22);
    }
    ctx.fillStyle = "rgba(251, 191, 36, 0.72)";
    for (let p = 30; p < w; p += 64) {
      ctx.fillRect(p, 0, 3, h);
      ctx.fillRect(0, p, w, 3);
    }
  });

  const emeraldWrap = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#114B2F";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(250, 248, 244, 0.2)";
    ctx.lineWidth = 2;
    for (let y = -h; y < h * 2; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + w * 0.5);
      ctx.stroke();
    }
  });

  const studioWrap = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#191B1F";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(206, 228, 159, 0.24)";
    for (let y = 12; y < h; y += 32) {
      for (let x = 12; x < w; x += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  cachedTextures = {
    velvetColor,
    velvetBump,
    fleeceBump,
    pineColor,
    pineBump,
    barkColor,
    plaidWrap,
    emeraldWrap,
    studioWrap,
  };
  return cachedTextures;
}

/**
 * Tailored realistic cloth Santa Hat sculpted over a head-hugging skullcap dome + smooth draped velvet tail.
 */
export function createSantaHatMesh(): THREE.Group {
  const tex = getHolidayTextures();
  const hat = new THREE.Group();

  const redVelvet = new THREE.MeshStandardMaterial({
    map: tex.velvetColor,
    bumpMap: tex.velvetBump,
    bumpScale: 0.008,
    roughness: 0.86,
    metalness: 0.02,
  });

  const whiteFleece = new THREE.MeshStandardMaterial({
    color: 0xf7f4ee,
    bumpMap: tex.fleeceBump,
    bumpScale: 0.012,
    roughness: 0.94,
    metalness: 0.0,
  });

  // 1) Slim tailored faux-fur headband cuff contoured snugly to Sakthi's head
  const cuffGeo = new THREE.TorusGeometry(0.100, 0.014, 18, 44);
  const posAttr = cuffGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const ang = Math.atan2(y, x);
    const puff = 1 + 0.05 * Math.sin(ang * 14);
    posAttr.setXYZ(i, x * 1.00 * puff, y * 1.24 * puff, z);
  }
  cuffGeo.computeVertexNormals();
  const cuff = new THREE.Mesh(cuffGeo, whiteFleece);
  cuff.rotation.x = Math.PI * 0.5;
  hat.add(cuff);

  // 2) Sleek head-hugging crimson crown dome enclosing hair without bulky overhang
  const crownGeo = new THREE.SphereGeometry(0.105, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.54);
  crownGeo.scale(1.01, 0.98, 1.26);
  const crown = new THREE.Mesh(crownGeo, redVelvet);
  crown.position.set(0, 0.0, 0.0);
  hat.add(crown);

  // 3) Proportional draped velvet tail folding naturally to the side-back
  const spine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.068, -0.004),
    new THREE.Vector3(0.016, 0.110, -0.020),
    new THREE.Vector3(0.056, 0.118, -0.048),
    new THREE.Vector3(0.094, 0.080, -0.074),
    new THREE.Vector3(0.108, 0.036, -0.084),
  ]);

  const segsU = 26;
  const segsV = 22;
  const tailGeo = new THREE.TubeGeometry(spine, segsU, 1, segsV, false);
  const tPos = tailGeo.attributes.position;
  for (let u = 0; u <= segsU; u++) {
    const t = u / segsU;
    const center = spine.getPointAt(t);
    // Taper gracefully from snug crown base (0.086) down to fine tip (0.012)
    const radius = THREE.MathUtils.lerp(0.086, 0.012, Math.pow(t, 0.82));
    for (let v = 0; v <= segsV; v++) {
      const idx = u * (segsV + 1) + v;
      const vx = tPos.getX(idx) - center.x;
      const vy = tPos.getY(idx) - center.y;
      const vz = tPos.getZ(idx) - center.z;
      const ang = (v / segsV) * Math.PI * 2;
      const fold = 1 + 0.07 * Math.sin(ang * 5 + t * 4.5) * Math.sin(t * Math.PI);
      tPos.setXYZ(
        idx,
        center.x + vx * radius * fold,
        center.y + vy * radius * fold,
        center.z + vz * radius * fold
      );
    }
  }
  tailGeo.computeVertexNormals();
  const tailMesh = new THREE.Mesh(tailGeo, redVelvet);
  hat.add(tailMesh);

  // 4) Proportional fluffy fleece pom-pom at the tail tip
  const pomGeo = new THREE.IcosahedronGeometry(0.020, 2);
  const pPos = pomGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const px = pPos.getX(i);
    const py = pPos.getY(i);
    const pz = pPos.getZ(i);
    const bump = 1 + 0.14 * Math.sin(px * 90) * Math.cos(py * 90);
    pPos.setXYZ(i, px * bump, py * bump, pz * bump);
  }
  pomGeo.computeVertexNormals();
  const pom = new THREE.Mesh(pomGeo, whiteFleece);
  pom.position.set(0.110, 0.028, -0.086);
  hat.add(pom);

  return hat;
}

/**
 * Single realistic wrapped 3D Gift Box with textured paper, folded lid lip & sculpted curved satin ribbon bow.
 */
export function createSingleGiftBox({
  w = 0.24,
  h = 0.2,
  d = 0.24,
  wrapTex,
  ribbonColor = 0xfbbf24,
}: {
  w?: number;
  h?: number;
  d?: number;
  wrapTex: THREE.CanvasTexture;
  ribbonColor?: number;
}): THREE.Group {
  const g = new THREE.Group();

  const boxMat = new THREE.MeshStandardMaterial({
    map: wrapTex,
    roughness: 0.52,
    metalness: 0.08,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.24,
    metalness: 0.58,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
  body.position.y = h * 0.5;
  g.add(body);

  // Folded crisp lid overhang
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, h * 0.20, d * 1.06), boxMat);
  lid.position.y = h * 0.93;
  g.add(lid);

  // Satin cross ribbons wrapped snugly around box + lid
  const ribA = new THREE.Mesh(new THREE.BoxGeometry(w * 1.075, h * 1.045, d * 0.14), ribMat);
  ribA.position.y = h * 0.53;
  const ribB = new THREE.Mesh(new THREE.BoxGeometry(w * 0.14, h * 1.045, d * 1.075), ribMat);
  ribB.position.y = h * 0.53;
  g.add(ribA, ribB);

  // Sculpted natural curved bow loops using spline tubes + trailing ribbon tails
  const makeBowLoop = (sign: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, h * 1.04, 0),
      new THREE.Vector3(sign * w * 0.16, h * 1.24, w * 0.05),
      new THREE.Vector3(sign * w * 0.25, h * 1.12, 0),
      new THREE.Vector3(0, h * 1.04, -w * 0.02),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, w * 0.036, 8, false), ribMat);
    mesh.scale.set(1, 0.9, 1.35);
    return mesh;
  };
  g.add(makeBowLoop(-1), makeBowLoop(1));

  // Center satin knot
  const knot = new THREE.Mesh(new THREE.SphereGeometry(w * 0.068, 14, 14), ribMat);
  knot.position.set(0, h * 1.06, 0);
  knot.scale.set(1.1, 0.8, 1.1);
  g.add(knot);

  return g;
}

/**
 * Rich cluster of 3 wrapped 3D Gift Boxes with real tartan plaid, emerald foil & studio dot wrap textures.
 */
export function createGiftCluster(): THREE.Group {
  const tex = getHolidayTextures();
  const cluster = new THREE.Group();

  const b1 = createSingleGiftBox({
    w: 0.29,
    h: 0.22,
    d: 0.26,
    wrapTex: tex.plaidWrap,
    ribbonColor: 0xf59e0b,
  });
  b1.position.set(0, 0, 0);
  b1.rotation.y = 0.22;

  const b2 = createSingleGiftBox({
    w: 0.22,
    h: 0.27,
    d: 0.22,
    wrapTex: tex.emeraldWrap,
    ribbonColor: 0xfaf8f4,
  });
  b2.position.set(0.24, 0, -0.05);
  b2.rotation.y = -0.38;

  const b3 = createSingleGiftBox({
    w: 0.18,
    h: 0.14,
    d: 0.18,
    wrapTex: tex.studioWrap,
    ribbonColor: 0xcee49f,
  });
  b3.position.set(-0.02, 0.22, 0.02);
  b3.rotation.y = 0.62;

  cluster.add(b1, b2, b3);
  return cluster;
}

/** Build an organic sculpted pine bough cone with 14 drooping needle lobes (never a flat toy triangle). */
function makeSculptedBoughCone(radius: number, height: number, lobeSeed: number): THREE.ConeGeometry {
  const geo = new THREE.ConeGeometry(radius, height, 42, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.002) continue;

    const ang = Math.atan2(z, x);
    const hNorm = (height * 0.5 - y) / Math.max(height, 0.01); // 0 top .. 1 base skirt
    const fluted =
      0.86 +
      0.20 * Math.sin(ang * 12 + lobeSeed) +
      0.08 * Math.cos(ang * 24 - lobeSeed * 1.7);
    const radialScale = THREE.MathUtils.lerp(1.0, fluted, hNorm);
    const droopY = y - Math.pow(hNorm, 1.5) * 0.036 * (0.5 + 0.5 * Math.sin(ang * 12 + lobeSeed));

    pos.setXYZ(i, x * radialScale, droopY, z * radialScale);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Multi-bough organic 3D Christmas Tree with pine-needle PBR texture, gold helical garland,
 * glossy glass baubles, twinkling LED lights, textured bark trunk & crimson knit skirt.
 */
export function createChristmasTree(withGifts = true): HolidayTreeRig {
  const tex = getHolidayTextures();
  const group = new THREE.Group();
  const ornaments: { mesh: THREE.Mesh; phase: number; baseEmissive: number }[] = [];

  // Textured velvet crimson tree skirt base
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.46, 0.028, 32),
    new THREE.MeshStandardMaterial({
      map: tex.velvetColor,
      bumpMap: tex.velvetBump,
      bumpScale: 0.008,
      roughness: 0.88,
    })
  );
  skirt.position.y = 0.014;
  group.add(skirt);

  // Textured natural wooden bark trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.092, 0.30, 16),
    new THREE.MeshStandardMaterial({
      map: tex.barkColor,
      bumpMap: tex.barkColor,
      bumpScale: 0.012,
      roughness: 0.92,
    })
  );
  trunk.position.y = 0.15;
  group.add(trunk);

  const pineMat = new THREE.MeshStandardMaterial({
    map: tex.pineColor,
    bumpMap: tex.pineBump,
    bumpScale: 0.024,
    roughness: 0.84,
    metalness: 0.02,
  });

  // 6 overlapping organic fluted evergreen pine tiers
  const tiers = [
    { r: 0.50, h: 0.38, y: 0.38, rot: 0.0 },
    { r: 0.43, h: 0.36, y: 0.56, rot: 0.28 },
    { r: 0.36, h: 0.34, y: 0.74, rot: 0.55 },
    { r: 0.29, h: 0.31, y: 0.91, rot: 0.82 },
    { r: 0.22, h: 0.28, y: 1.07, rot: 1.1 },
    { r: 0.14, h: 0.24, y: 1.21, rot: 1.4 },
  ];

  tiers.forEach((tr, idx) => {
    const bough = new THREE.Mesh(makeSculptedBoughCone(tr.r, tr.h, idx * 1.3), pineMat);
    bough.position.y = tr.y;
    bough.rotation.y = tr.rot;
    group.add(bough);
  });

  // Champagne-gold draped helical garland wrapping around branches
  const garlandPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 48; i++) {
    const f = i / 48;
    const gy = THREE.MathUtils.lerp(0.26, 1.22, f);
    const gr = THREE.MathUtils.lerp(0.45, 0.11, f) + Math.sin(f * 36) * 0.014;
    const ga = f * Math.PI * 2 * 3.8;
    garlandPts.push(new THREE.Vector3(Math.cos(ga) * gr, gy, Math.sin(ga) * gr));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
  const garland = new THREE.Mesh(
    new THREE.TubeGeometry(garlandCurve, 64, 0.012, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.78,
    })
  );
  group.add(garland);

  // Faceted metallic golden Bethlehem Star Topper
  const star = new THREE.Group();
  star.position.y = 1.37;
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.82,
  });
  const starOctA = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 0), starMat);
  starOctA.scale.set(0.95, 1.3, 0.4);
  const starOctB = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 0), starMat);
  starOctB.scale.set(1.3, 0.95, 0.4);
  starOctB.rotation.z = Math.PI * 0.25;
  star.add(starOctA, starOctB);
  group.add(star);

  // Glossy coated glass ornaments + tiny warm fairy bulbs nested inside branch tips
  const baubleColors = [0xdc2626, 0xf59e0b, 0xcee49f, 0x38bdf8, 0xfaf8f4];
  const baubleGeo = new THREE.SphereGeometry(0.028, 16, 16);
  const fairyGeo = new THREE.SphereGeometry(0.014, 10, 10);
  const orbRings = [
    { y: 0.29, r: 0.43, n: 8 },
    { y: 0.48, r: 0.36, n: 7 },
    { y: 0.67, r: 0.29, n: 6 },
    { y: 0.85, r: 0.22, n: 5 },
    { y: 1.04, r: 0.14, n: 4 },
  ];

  let idx = 0;
  orbRings.forEach((rg, ri) => {
    for (let j = 0; j < rg.n; j++) {
      const a = (j / rg.n) * Math.PI * 2 + ri * 0.62;
      const isFairy = (j + ri) % 2 === 1;
      const col = isFairy ? 0xfff3c4 : baubleColors[idx % baubleColors.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: isFairy ? 0.95 : 0.22,
        roughness: isFairy ? 0.3 : 0.08,
        metalness: isFairy ? 0.1 : 0.55,
      });
      const bulb = new THREE.Mesh(isFairy ? fairyGeo : baubleGeo, mat);
      bulb.position.set(Math.cos(a) * rg.r, rg.y, Math.sin(a) * rg.r);
      group.add(bulb);
      ornaments.push({ mesh: bulb, phase: idx * 1.15, baseEmissive: isFairy ? 0.95 : 0.22 });
      idx++;
    }
  });

  if (withGifts) {
    const gifts = createGiftCluster();
    gifts.position.set(0.24, 0.01, 0.22);
    gifts.scale.setScalar(0.84);
    group.add(gifts);
  }

  return { group, ornaments, star };
}

export function animateHolidayTree(rig: HolidayTreeRig, t: number): void {
  rig.star.rotation.y = t * 0.85;
  const starPulse = 1.15 + Math.sin(t * 2.6) * 0.35;
  rig.star.children.forEach((c) => {
    const mat = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
    if (mat) mat.emissiveIntensity = starPulse;
  });

  for (const o of rig.ornaments) {
    const mat = o.mesh.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity =
      o.baseEmissive * 0.45 + (0.5 + 0.5 * Math.sin(t * 3.1 + o.phase)) * o.baseEmissive * 0.95;
  }
}
