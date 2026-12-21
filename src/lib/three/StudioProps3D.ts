import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

function makeWoodGrainTexture(baseHex: string, streakHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 110; i++) {
    ctx.strokeStyle = streakHex;
    ctx.globalAlpha = 0.08 + ((i * 7) % 12) * 0.012;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    const y = (i / 110) * 512;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 8, 340, y - Math.cos(i) * 8, 512, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeStoneTexture(baseHex: string, fleckA: string, fleckB: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  let seed = 42;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? fleckA : fleckB;
    ctx.globalAlpha = 0.05 + rnd() * 0.09;
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 1 + rnd() * 11;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.4, r * 0.65, rnd() * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeDeskMonitorTexture(mode: "figma" | "code"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0B1120";
  ctx.fillRect(0, 0, 1024, 600);

  // Subtle background grid
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 600);
    ctx.stroke();
  }

  // Top studio titlebar
  ctx.fillStyle = "#162033";
  ctx.fillRect(0, 0, 1024, 52);
  ctx.fillStyle = "#EF4444";
  ctx.beginPath();
  ctx.arc(28, 26, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F59E0B";
  ctx.beginPath();
  ctx.arc(52, 26, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#10B981";
  ctx.beginPath();
  ctx.arc(76, 26, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 18px monospace";
  ctx.fillText(
    mode === "figma" ? "Figma — Flow SaaS System (59 Modules)" : "Portfolio_Shell.tsx — Live Production",
    112,
    32
  );

  ctx.fillStyle = "#CEE49F";
  ctx.fillRect(820, 14, 176, 24);
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 13px monospace";
  ctx.fillText("WCAG AA 97/100", 844, 31);

  // Left Layers Sidebar
  ctx.fillStyle = "#111827";
  ctx.fillRect(16, 68, 200, 514);
  ctx.fillStyle = "#94A3B8";
  ctx.font = "bold 14px monospace";
  ctx.fillText("DESIGN TOKENS", 34, 98);
  const layers = ["Hero / Plinth", "Booking Flow", "Accessible CTA", "WCAG Palette", "Card Elevation", "Motion Curve"];
  layers.forEach((lbl, idx) => {
    ctx.fillStyle = idx === 1 ? "rgba(206,228,159,0.18)" : "rgba(255,255,255,0.04)";
    ctx.fillRect(28, 118 + idx * 46, 176, 36);
    ctx.fillStyle = idx === 1 ? "#CEE49F" : "#CBD5E1";
    ctx.font = "14px sans-serif";
    ctx.fillText(lbl, 42, 141 + idx * 46);
  });

  // Center Prototype Artboard
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(236, 68, 492, 514);
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("Shipped UX Outcomes", 268, 120);
  ctx.fillStyle = "#475569";
  ctx.font = "16px sans-serif";
  ctx.fillText("Validated with 15+ B2B operators · 59 SaaS modules", 268, 150);

  // KPI cards inside prototype screen
  const kpis = [
    ["-75%", "Booking Errors", "#1D4ED8"],
    ["-35%", "Task Time", "#059669"],
    ["97/100", "Lighthouse A11y", "#0F172A"],
  ];
  kpis.forEach(([val, sub, col], i) => {
    const cx = 268 + i * 148;
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.fillRect(cx, 178, 134, 110);
    ctx.strokeRect(cx, 178, 134, 110);
    ctx.fillStyle = col;
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(val, cx + 14, 224);
    ctx.fillStyle = "#64748B";
    ctx.font = "13px monospace";
    ctx.fillText(sub, cx + 14, 260);
  });

  // Prototype flow chart block
  ctx.fillStyle = "#EEF2FF";
  ctx.fillRect(268, 310, 428, 240);
  ctx.fillStyle = "#1D4ED8";
  ctx.fillRect(294, 340, 140, 42);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("Create Dispatch ↗", 306, 366);
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(294, 404, 376, 116);
  ctx.fillStyle = "#CEE49F";
  ctx.fillRect(316, 428, 180, 14);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.fillRect(316, 456, 320, 12);
  ctx.fillRect(316, 480, 260, 12);

  // Right Inspector Panel
  ctx.fillStyle = "#111827";
  ctx.fillRect(746, 68, 262, 514);
  ctx.fillStyle = "#38BDF8";
  ctx.font = "bold 15px monospace";
  ctx.fillText("CODE & TOKENS", 768, 102);
  ctx.fillStyle = "#00F5A0";
  ctx.font = "14px monospace";
  const lines = [
    "radius: 16px;",
    "contrast: 12.4:1",
    "focus-ring: 2px solid;",
    "motion: cubic(0.2,1);",
    "fps: 60 / smooth;",
    "status: PRODUCTION",
  ];
  lines.forEach((ln, idx) => {
    ctx.fillStyle = idx === 5 ? "#CEE49F" : "#94A3B8";
    ctx.fillText(ln, 768, 148 + idx * 42);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}

function makeNotepadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FFFAF2";
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = "#E6E0D4";
  ctx.lineWidth = 1.5;
  for (let y = 56; y < 610; y += 36) {
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(484, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#1F2937";
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 76, 400, 140);
  ctx.strokeRect(56, 246, 188, 190);
  ctx.strokeRect(268, 246, 188, 190);
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 20px monospace";
  ctx.fillText("USER FLOW · STEP 01", 76, 114);
  ctx.fillStyle = "#A3B18A";
  ctx.fillRect(76, 140, 180, 38);
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(76, 470, 360, 110);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  return tex;
}

const loader = new GLTFLoader();

function loadBlenderProp(
  url: string,
  screenTextures?: Record<string, THREE.CanvasTexture>,
  surfaceTextures?: Record<string, THREE.CanvasTexture>
): THREE.Group {
  const wrapper = new THREE.Group();
  loader.load(
    url,
    (gltf) => {
      const root = gltf.scene;
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (screenTextures && screenTextures[mesh.name]) {
            const tex = screenTextures[mesh.name];
            tex.flipY = false;
            tex.needsUpdate = true;
            mesh.material = new THREE.MeshBasicMaterial({
              map: tex,
              side: THREE.DoubleSide,
            });
          } else if (surfaceTextures && surfaceTextures[mesh.name]) {
            const tex = surfaceTextures[mesh.name];
            const prev = mesh.material as THREE.MeshStandardMaterial;
            mesh.material = new THREE.MeshStandardMaterial({
              map: tex,
              roughness: prev?.roughness ?? 0.58,
              metalness: prev?.metalness ?? 0.05,
            });
          }
        }
      });
      wrapper.add(root);
    },
    undefined,
    (err) => {
      console.error(`Failed loading prop ${url}`, err);
    }
  );
  return wrapper;
}

export function createDesignCraftIsland(): THREE.Group {
  const travertineTex = makeStoneTexture("#EAE3D7", "#DCD3C4", "#F5F0E7");
  const walnutTex = makeWoodGrainTexture("#6B442A", "#462B19");
  return loadBlenderProp("/models/hero_plinth.glb", undefined, {
    TravertineSlab: travertineTex,
    WalnutCoaster: walnutTex,
  });
}

export function createStudioDeskSetup(): THREE.Group {
  const walnutTex = makeWoodGrainTexture("#785133", "#4F331E");
  return loadBlenderProp(
    "/models/studio_workstation.glb",
    {
      DeskScreen: makeDeskMonitorTexture("figma"),
    },
    {
      StudioTop: walnutTex,
    }
  );
}

function makeExperiencePortalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d")!;

  // Rich Dark Aurora Backdrop matching #experience seamlessly
  const bg = ctx.createLinearGradient(0, 0, 0, 1280);
  bg.addColorStop(0, "#070B13");
  bg.addColorStop(0.55, "#0B1622");
  bg.addColorStop(1, "#0B1E24");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 2048, 1280);

  const glow1 = ctx.createRadialGradient(1320, 340, 40, 1320, 340, 880);
  glow1.addColorStop(0, "rgba(74, 222, 128, 0.26)");
  glow1.addColorStop(0.55, "rgba(45, 212, 191, 0.12)");
  glow1.addColorStop(1, "rgba(11, 30, 36, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 2048, 1280);

  const glow2 = ctx.createRadialGradient(540, 620, 20, 540, 620, 660);
  glow2.addColorStop(0, "rgba(206, 228, 159, 0.18)");
  glow2.addColorStop(1, "rgba(11, 30, 36, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 2048, 1280);

  // Subtle twinkling starfield
  ctx.fillStyle = "rgba(255,255,255,0.68)";
  for (let i = 0; i < 120; i++) {
    const sx = ((i * 293) % 1960) + 44;
    const sy = ((i * 419) % 1020) + 32;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) * 1.1 + 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp vector typography & production proof pills painted directly onto the 3D screen!
  ctx.fillStyle = "#CEE49F";
  ctx.font = "bold 26px monospace";
  ctx.fillText("BUILT IN PRODUCTION · 59+ SAAS MODULES", 180, 260);

  ctx.fillStyle = "#FFFAF3";
  ctx.font = "600 108px sans-serif";
  ctx.fillText("In Good Company.", 180, 390);

  ctx.fillStyle = "rgba(255,250,243,0.68)";
  ctx.font = "400 34px sans-serif";
  ctx.fillText("Enterprise B2B SaaS, WCAG AA systems, and live shipped products.", 180, 460);

  // Clean Partner / Project badges inside screen (like reference screen contents)
  const badges = [
    ["FLOW LOGISTICS", "75% Error Drop"],
    ["CLIENTFLOW", "3-Step Onboarding"],
    ["NAMMA VAZHI", "45,403 Bus Stops"],
    ["ATTENDANCE", "Designed in 48h"],
    ["ACADINTERN", "Live Prototype"],
    ["SKS VET CARE", "Guided Booking"],
  ];
  badges.forEach(([title, stat], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = 180 + col * 565;
    const by = 560 + row * 240;
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    ctx.strokeStyle = "rgba(206, 228, 159, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, 520, 195, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFAF3";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(title, bx + 42, by + 84);

    ctx.fillStyle = "#CEE49F";
    ctx.font = "bold 24px monospace";
    ctx.fillText(stat, bx + 42, by + 136);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

function makeWhiteboardDiagramTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d")!;

  // Matches #process Pure White + #FAF8F4 studio blueprint frame 1:1
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 2048, 1280);

  // Subtle blueprint board backing matching #process card
  ctx.fillStyle = "#FAF8F4";
  ctx.strokeStyle = "rgba(23,23,23,0.16)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(72, 260, 1904, 940, 44);
  ctx.fill();
  ctx.stroke();

  // Graph grid inside board matching #wbGrid in #process
  ctx.strokeStyle = "#E5E0D6";
  ctx.lineWidth = 2;
  for (let x = 120; x < 1940; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.lineTo(x, 1160);
    ctx.stroke();
  }
  for (let y = 300; y < 1160; y += 64) {
    ctx.beginPath();
    ctx.moveTo(120, y);
    ctx.lineTo(1940, y);
    ctx.stroke();
  }

  // Eyebrow + Exact #process Title ("How I Design & Ship")
  ctx.fillStyle = "#8D8A84";
  ctx.font = "bold 28px monospace";
  ctx.fillText("WHITEBOARD ARCHITECTURE DIAGRAM  ·  4 CONNECTED STAGES", 84, 110);

  ctx.fillStyle = "#171717";
  ctx.font = "600 92px sans-serif";
  ctx.fillText("How I Design & Ship", 84, 210);

  // Dashed connecting arrows 01 -> 02 -> 03 -> 04
  ctx.strokeStyle = "#171717";
  ctx.lineWidth = 6;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(760, 520);
  ctx.lineTo(960, 520);
  ctx.moveTo(1480, 620);
  ctx.bezierCurveTo(1640, 620, 1640, 860, 1480, 860);
  ctx.moveTo(960, 940);
  ctx.lineTo(760, 940);
  ctx.stroke();
  ctx.setLineDash([]);

  const nodes = [
    ["01 · LISTEN", "Listen & Diagnose", "22 User Interviews · Heuristic Audit", 220, 380, "#171717", "#CEE49F", "#FFFAF3"],
    ["02 · SHAPE", "Shape & Flow", "5+ Steps -> 3 Streamlined Actions", 980, 380, "#FFFFFF", "#8D8A84", "#171717"],
    ["03 · CRAFT", "Craft & Systemize", "Figma Tokens · WCAG 2.1 AA (97)", 980, 790, "#FFFFFF", "#8D8A84", "#171717"],
    ["04 · IMPACT", "Measure & Iterate", "-75% Errors  |  -35% Task Time", 220, 790, "#FFFFFF", "#8D8A84", "#171717"],
  ] as const;

  nodes.forEach(([badge, title, sub, nx, ny, fill, accent, ink]) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = "#171717";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(nx, ny, 520, 260, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = "bold 24px monospace";
    ctx.fillText(badge, nx + 38, ny + 66);

    ctx.fillStyle = ink;
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(title, nx + 38, ny + 140);

    ctx.globalAlpha = 0.72;
    ctx.font = "28px sans-serif";
    ctx.fillText(sub, nx + 38, ny + 206);
    ctx.globalAlpha = 1;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.flipY = false;
  return tex;
}

export function createLaptopPortal(): {
  group: THREE.Group;
  lid: THREE.Group;
} {
  const group = new THREE.Group();
  const lid = new THREE.Group();
  lid.position.set(0, 0.055, -0.62);
  group.add(lid);

  // PortalScreen displays exact next screen (#experience Dark Aurora "In Good Company.") inside laptop!
  const screenTex = makeExperiencePortalTexture();
  const slateTex = makeStoneTexture("#323837", "#232827", "#48524C");

  loader.load(
    "/models/laptop_portal.glb",
    (gltf) => {
      const root = gltf.scene;
      const glbLid = root.getObjectByName("LaptopLid");
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.name === "PortalScreen") {
            screenTex.flipY = false;
            screenTex.needsUpdate = true;
            mesh.material = new THREE.MeshBasicMaterial({
              map: screenTex,
              side: THREE.DoubleSide,
            });
          } else if (mesh.name === "PortalPlinth") {
            mesh.material = new THREE.MeshStandardMaterial({
              map: slateTex,
              roughness: 0.88,
            });
          }
        }
      });

      if (glbLid) {
        while (glbLid.children.length > 0) {
          lid.add(glbLid.children[0]);
        }
        glbLid.removeFromParent();
      }
      group.add(root);
    },
    undefined,
    (err) => {
      console.error("Failed loading /models/laptop_portal.glb", err);
    }
  );

  return { group, lid };
}

export function createRockSeat(): THREE.Group {
  const basaltTex = makeStoneTexture("#7F796F", "#5F5950", "#9A9388");
  return loadBlenderProp("/models/sculpted_boulder.glb", undefined, {
    FloatingBoulder: basaltTex,
  });
}

export function createCafeSketchDesk(): THREE.Group {
  const teakTex = makeWoodGrainTexture("#8D5B37", "#5A371E");
  const wrapper = loadBlenderProp(
    "/models/cafe_drafting_desk.glb",
    {
      NotepadCanvas: makeNotepadTexture(),
      CafeScreen: makeDeskMonitorTexture("figma"),
    },
    {
      CafeTop: teakTex,
    }
  );
  const interval = setInterval(() => {
    const chair = wrapper.getObjectByName("ChairRoot");
    if (chair) {
      chair.visible = false;
      clearInterval(interval);
    }
  }, 50);
  setTimeout(() => clearInterval(interval), 5000);
  return wrapper;
}

export function createStudioWhiteboard(): {
  group: THREE.Group;
  setFlatAlignment: (blend: number) => void;
} {
  const oakTex = makeWoodGrainTexture("#A47449", "#724E2D");
  const boardTex = makeWhiteboardDiagramTexture();
  const group = new THREE.Group();
  let boardStageObj: THREE.Object3D | null = null;
  const restQuat = new THREE.Quaternion();
  const flatQuat = new THREE.Quaternion();

  loader.load(
    "/models/studio_whiteboard.glb",
    (gltf) => {
      const root = gltf.scene;
      boardStageObj = root.getObjectByName("BoardStage") ?? null;
      if (boardStageObj) {
        restQuat.copy(boardStageObj.quaternion);
      }
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.name === "WhiteboardCanvas") {
            boardTex.flipY = false;
            boardTex.needsUpdate = true;
            mesh.material = new THREE.MeshBasicMaterial({
              map: boardTex,
              side: THREE.DoubleSide,
            });
          } else if (mesh.name === "EaselFrontLeg") {
            const prev = mesh.material as THREE.MeshStandardMaterial;
            mesh.material = new THREE.MeshStandardMaterial({
              map: oakTex,
              roughness: prev?.roughness ?? 0.58,
              metalness: prev?.metalness ?? 0.05,
            });
          }
        }
      });
      group.add(root);
    },
    undefined,
    (err) => {
      console.error("Failed loading /models/studio_whiteboard.glb", err);
    }
  );

  const setFlatAlignment = (blend: number) => {
    if (!boardStageObj) return;
    const b = Math.max(0, Math.min(1, blend));
    boardStageObj.quaternion.copy(restQuat).slerp(flatQuat, b);
  };

  return { group, setFlatAlignment };
}

export function createHeroLaptop(): THREE.Group {
  return loadBlenderProp("/models/hero_laptop.glb");
}

export function createContactShadow(): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, "rgba(15, 20, 28, 0.34)");
  grad.addColorStop(0.55, "rgba(15, 20, 28, 0.14)");
  grad.addColorStop(1, "rgba(15, 20, 28, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  const geo = new THREE.PlaneGeometry(1.45, 0.85);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI * 0.5;
  return mesh;
}
