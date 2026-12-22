import * as THREE from "three";
import { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { createSantaHatMesh } from "./HolidayProps3D";

THREE.Cache.enabled = true;
let sharedAvatarGLTFPromise: Promise<GLTF> | null = null;

function getSharedAvatarGLTF(): Promise<GLTF> {
  if (!sharedAvatarGLTFPromise) {
    const loader = new GLTFLoader();
    sharedAvatarGLTFPromise = loader.loadAsync("/models/sakthi_animated.glb");
  }
  return sharedAvatarGLTFPromise;
}

/** Generate calibrated RoomEnvironment IBL reflection texture for PBR skin, leather, and eye catchlights. */
export function attachStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  intensity = 0.72
): () => void {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  room.dispose();
  scene.environment = envRT.texture;
  scene.environmentIntensity = intensity;
  return () => {
    scene.environment = null;
    envRT.dispose();
    pmrem.dispose();
  };
}

type TextureGradeKind = "hair" | "head" | "body" | "eyes";
const gradedTextureCache = new WeakMap<object, Map<TextureGradeKind, THREE.CanvasTexture>>();

function smoothEllipseWeight(u: number, v: number, cu: number, cv: number, ru: number, rv: number): number {
  const dx = (u - cu) / ru;
  const dy = (v - cv) / rv;
  const d2 = dx * dx + dy * dy;
  if (d2 >= 1) return 0;
  const t = 1 - d2;
  return t * t;
}

/**
 * Re-grade Avaturn baseColor textures in memory (cached once per texture bitmap) to match Sakthi's reference photos:
 * - Rich jet-black hair strands & scalp (replacing pale reddish-brown)
 * - Warm South Indian golden-brown skin tone across face & hands (removing red glabella blotches & dark cheek streak)
 * - Crisp charcoal-black eyebrows, neat mustache, chin goatee shadow & deep espresso eyes
 */
function regradeTextureToSakthiPhotos(
  rawTex: THREE.Texture | null | undefined,
  kind: TextureGradeKind
): THREE.Texture | null | undefined {
  if (!rawTex || !rawTex.image || typeof document === "undefined") return rawTex;
  const imgObj = rawTex.image as HTMLImageElement | ImageBitmap;
  const w = (imgObj as { width?: number }).width || 0;
  const h = (imgObj as { height?: number }).height || 0;
  if (w < 4 || h < 4) return rawTex;

  let kindMap = gradedTextureCache.get(imgObj as object);
  if (!kindMap) {
    kindMap = new Map();
    gradedTextureCache.set(imgObj as object, kindMap);
  }
  const existing = kindMap.get(kind);
  if (existing) return existing;

  const isMob = typeof window !== "undefined" && window.innerWidth < 768;
  const maxTex = isMob ? 1024 : 2048;
  const texScale = Math.min(1, maxTex / Math.max(w, h));
  const tw = Math.max(4, Math.round(w * texScale));
  const th = Math.max(4, Math.round(h * texScale));

  const canvas = document.createElement("canvas");
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext("2d");
  if (!ctx) return rawTex;

  ctx.drawImage(imgObj as CanvasImageSource, 0, 0, tw, th);
  const imgData = ctx.getImageData(0, 0, tw, th);
  const px = imgData.data;

  for (let y = 0; y < th; y++) {
    const v = y / th;
    for (let x = 0; x < tw; x++) {
      const u = x / tw;
      const idx = (y * tw + x) * 4;
      let r = px[idx];
      let g = px[idx + 1];
      let b = px[idx + 2];
      const a = px[idx + 3];
      if (a < 8) continue;

      if (kind === "hair") {
        // Shift warm brown hair cards into jet-black hair with soft charcoal highlights
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        r = Math.min(255, Math.round(lum * 0.24));
        g = Math.min(255, Math.round(lum * 0.24));
        b = Math.min(255, Math.round(lum * 0.27));
      } else if (kind === "eyes") {
        // Deep espresso-brown iris + calm bright sclera
        const dist = Math.hypot(u - 0.5, v - 0.5);
        if (dist >= 0.055 && dist <= 0.155) {
          const irisBlend = dist < 0.08 ? (dist - 0.055) / 0.025 : dist > 0.13 ? (0.155 - dist) / 0.025 : 1;
          const k = 1 - irisBlend * 0.48;
          r = Math.round(r * k);
          g = Math.round(g * (k * 0.94));
          b = Math.round(b * (k * 0.90));
        } else if (dist > 0.16 && dist < 0.36) {
          const redExcess = Math.max(0, r - g);
          r = Math.round(r - redExcess * 0.28);
        }
      } else if (kind === "body") {
        // Hands & neck skin matched to portrait golden-brown complexion (ignore blue-grey clothing seams)
        if (r > b + 6 && r + g + b > 90) {
          const redExcess = Math.max(0, r - g - 16);
          r = Math.round((r - redExcess * 0.32) * 0.85 + 4);
          g = Math.round(g * 0.80 + 4);
          b = Math.round(b * 0.72);
        }
      } else if (kind === "head") {
        if (r + g + b < 28) continue;

        const isScalpHairZone =
          v < 0.205 ||
          (v < 0.48 && (u < 0.24 || u > 0.76)) ||
          smoothEllipseWeight(u, v, 0.24, 0.26, 0.08, 0.11) > 0.25 ||
          smoothEllipseWeight(u, v, 0.76, 0.26, 0.08, 0.11) > 0.25;

        if (isScalpHairZone) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          r = Math.round(lum * 0.24);
          g = Math.round(lum * 0.24);
          b = Math.round(lum * 0.27);
        } else {
          // Neutralize reddish forehead/glabella blotch & smooth dark under-eye diagonal crease
          const glabellaW = smoothEllipseWeight(u, v, 0.50, 0.285, 0.11, 0.065);
          if (glabellaW > 0) {
            const redEx = Math.max(0, r - g);
            r = Math.round(r - redEx * 0.45 * glabellaW);
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (lum < 145) {
              const lift = (145 - lum) * 0.55 * glabellaW;
              r += lift;
              g += lift * 0.92;
              b += lift * 0.82;
            }
          }

          const cheekCreaseW = smoothEllipseWeight(u, v, 0.585, 0.395, 0.055, 0.065);
          if (cheekCreaseW > 0) {
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (lum < 148) {
              const lift = (148 - lum) * 0.62 * cheekCreaseW;
              r += lift;
              g += lift * 0.88;
              b += lift * 0.76;
            }
          }

          // Match Sakthi's portrait warm medium-deep golden-brown complexion (preserving natural lip & eye depth)
          const isLips = smoothEllipseWeight(u, v, 0.50, 0.495, 0.052, 0.025);
          const redExcess = Math.max(0, r - g - 16);
          const toneMix = 1 - isLips * 0.55;
          r = Math.round((r - redExcess * 0.30 * toneMix) * (1 - 0.15 * toneMix) + 4 * toneMix);
          g = Math.round(g * (1 - 0.20 * toneMix) + 4 * toneMix);
          b = Math.round(b * (1 - 0.28 * toneMix));

          // Subtle charcoal-black definition on eyebrows, mustache & chin goatee matching reference portraits
          const browW = Math.max(
            smoothEllipseWeight(u, v, 0.415, 0.312, 0.052, 0.015),
            smoothEllipseWeight(u, v, 0.585, 0.312, 0.052, 0.015)
          );
          const mustW = Math.max(
            smoothEllipseWeight(u, v, 0.468, 0.456, 0.042, 0.015),
            smoothEllipseWeight(u, v, 0.532, 0.456, 0.042, 0.015)
          );
          const goateeW = smoothEllipseWeight(u, v, 0.50, 0.578, 0.050, 0.028);

          const hairOverlay = Math.min(1, browW * 0.44 + mustW * 0.42 + goateeW * 0.28);
          if (hairOverlay > 0.01) {
            r = Math.round(r * (1 - hairOverlay) + 22 * hairOverlay);
            g = Math.round(g * (1 - hairOverlay) + 18 * hairOverlay);
            b = Math.round(b * (1 - hairOverlay) + 16 * hairOverlay);
          }
        }
      }

      px[idx] = Math.max(0, Math.min(255, r));
      px[idx + 1] = Math.max(0, Math.min(255, g));
      px[idx + 2] = Math.max(0, Math.min(255, b));
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const outTex = new THREE.CanvasTexture(canvas);
  outTex.flipY = rawTex.flipY;
  outTex.colorSpace = rawTex.colorSpace;
  outTex.wrapS = rawTex.wrapS;
  outTex.wrapT = rawTex.wrapT;
  outTex.anisotropy = isMob ? 4 : 8;
  outTex.needsUpdate = true;
  kindMap.set(kind, outTex);
  return outTex;
}

/** Calibrate Avaturn GLB materials & textures to match Sakthi's portrait photos. */
export function polishAvatarMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const tuned = mats.map((raw) => {
      if (!raw) return raw;
      const m = raw.clone() as THREE.MeshStandardMaterial;
      const name = (m.name || mesh.name || "").toLowerCase();

      if (name === "eyes" || mesh.name === "Eye_Mesh") {
        m.map = regradeTextureToSakthiPhotos(m.map, "eyes") ?? m.map;
        m.metalness = 0.0;
        m.roughness = 0.05;
        m.envMapIntensity = 2.15;
      } else if (name.includes("hair")) {
        m.map = regradeTextureToSakthiPhotos(m.map, "hair") ?? m.map;
        m.metalness = 0.0;
        m.roughness = 0.42;
        m.envMapIntensity = 1.1;
      } else if (name === "head" || mesh.name === "Head_Mesh") {
        m.map = regradeTextureToSakthiPhotos(m.map, "head") ?? m.map;
        m.metalness = 0.0;
        m.roughness = Math.max(m.roughness ?? 0.62, 0.56);
        m.envMapIntensity = 0.58;
        m.emissive = new THREE.Color(0x1f0f08);
        m.emissiveIntensity = 0.04;
        if (m.normalMap) m.normalScale.set(1.08, 1.08);
      } else if (name === "body" || mesh.name === "Body_Mesh") {
        m.map = regradeTextureToSakthiPhotos(m.map, "body") ?? m.map;
        m.metalness = 0.0;
        m.roughness = Math.max(m.roughness ?? 0.62, 0.56);
        m.envMapIntensity = 0.58;
        m.emissive = new THREE.Color(0x1f0f08);
        m.emissiveIntensity = 0.04;
      } else if (name.includes("look")) {
        m.envMapIntensity = 1.28;
        if (m.normalMap) m.normalScale.set(1.24, 1.24);
      } else if (name.includes("shoes")) {
        m.envMapIntensity = 1.18;
        if (m.normalMap) m.normalScale.set(1.16, 1.16);
      } else {
        m.envMapIntensity = 0.95;
      }

      // Boost texture filtering so outfit stitching, skin tone, and sneakers render razor-sharp
      [m.map, m.normalMap, m.roughnessMap, m.aoMap, m.metalnessMap].forEach((tex) => {
        if (tex) {
          tex.anisotropy = 8;
          tex.needsUpdate = true;
        }
      });

      m.needsUpdate = true;
      return m;
    });
    mesh.material = Array.isArray(mesh.material) ? tuned : tuned[0];
  });
}

export type DanceStyle =
  | "hiphop"
  | "samba"
  | "running"
  | "wave"
  | "freeze"
  | "guitar";

export type AvatarPose =
  | "hero_sit"
  | "hero_calm"
  | "perched"
  | "push"
  | "push_stop"
  | "leap"
  | "type_sit"
  | "desk"
  | "standup"
  | "present"
  | "orbit"
  | "pull_card"
  | "walk"
  | "shoved"
  | "oops"
  | "roll"
  | "kipup"
  | "climb"
  | "rock"
  | "educate"
  | "dance_hiphop"
  | "dance_samba"
  | "dance_running"
  | "dance_wave"
  | "dance_freeze"
  | "dance_guitar"
  | "swing"
  | "flair"
  | "ready"
  | "freeze2"
  | "salute"
  | "jump_down"
  | "board"
  | "farewell";

interface MorphMeshEntry {
  mesh: THREE.Mesh;
  dict: Record<string, number>;
}

export interface GLBAvatarRig {
  root: THREE.Group;
  modelRoot: THREE.Group;
  pencilMesh: THREE.Mesh;
  santaHat: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  actions: Record<string, THREE.AnimationAction>;
  activeAction: THREE.AnimationAction | null;
  activePose: AvatarPose | null;
  headBone: THREE.Bone | null;
  rightHandBone: THREE.Bone | null;
  morphMeshes: MorphMeshEntry[];
  loaded: boolean;
}

export function loadSakthiGLBAvatar(onReady?: () => void): GLBAvatarRig {
  const root = new THREE.Group();
  const modelRoot = new THREE.Group();
  root.add(modelRoot);

  // Yellow sketching marker attached to RightHand during Whiteboard Planning
  const pencilMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.005, 0.19, 8),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 })
  );
  pencilMesh.visible = false;

  // Fitted plush Santa Hat attached to Head bone for Holiday mode
  const santaHat = createSantaHatMesh();
  santaHat.visible = false;

  const rig: GLBAvatarRig = {
    root,
    modelRoot,
    pencilMesh,
    santaHat,
    mixer: null,
    actions: {},
    activeAction: null,
    activePose: null,
    headBone: null,
    rightHandBone: null,
    morphMeshes: [],
    loaded: false,
  };

  getSharedAvatarGLTF()
    .then((gltf) => {
      const scene = cloneSkinned(gltf.scene) as THREE.Group;
      polishAvatarMaterials(scene);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.frustumCulled = false;
          if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
            rig.morphMeshes.push({ mesh, dict: mesh.morphTargetDictionary });
            mesh.morphTargetInfluences.fill(0);
          }
        }
        if ((obj as THREE.Bone).isBone) {
          const b = obj as THREE.Bone;
          if (b.name === "Head") {
            rig.headBone = b;
          } else if (b.name === "RightHand") {
            rig.rightHandBone = b;
          }
        }
      });

      if (rig.rightHandBone) {
        pencilMesh.position.set(0.018, 0.085, 0.04);
        pencilMesh.rotation.set(Math.PI * 0.45, 0, -0.25);
        rig.rightHandBone.add(pencilMesh);
      }

      if (rig.headBone) {
        santaHat.position.set(0.0, 0.138, -0.028);
        santaHat.rotation.set(-0.14, 0.05, -0.02);
        rig.headBone.add(santaHat);
      }

      modelRoot.add(scene);

      const mixer = new THREE.AnimationMixer(scene);
      rig.mixer = mixer;

      gltf.animations.forEach((clip) => {
        const action = mixer.clipAction(clip);
        if (
          clip.name === "Sit_To_Stand" ||
          clip.name === "Type_To_Sit" ||
          clip.name === "Jump" ||
          clip.name === "Jumping_Down" ||
          clip.name === "Push_Stop" ||
          clip.name === "Snatch" ||
          clip.name === "Kip_Up" ||
          clip.name === "Falling_To_Roll" ||
          clip.name === "Climbing_To_Top"
        ) {
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
        } else {
          action.setLoop(THREE.LoopRepeat, Infinity);
        }
        rig.actions[clip.name] = action;
      });

      rig.loaded = true;
      onReady?.();
    })
    .catch((err) => {
      console.error("Failed loading /models/sakthi_animated.glb", err);
    });

  return rig;
}

function getClipForPose(pose: AvatarPose): {
  clip: string;
  timeScale: number;
  scrub: boolean;
  staticFraction?: number;
} {
  switch (pose) {
    case "hero_sit":
      return { clip: "Sitting", timeScale: 0.72, scrub: false };
    case "hero_calm":
      // Same hip height & flush plinth contact as Sitting & Sitting_And_Pointing
      return { clip: "Typing", timeScale: 0.68, scrub: false };
    case "perched":
      return { clip: "Sitting_And_Pointing", timeScale: 0.74, scrub: false };
    case "push":
      return { clip: "Push", timeScale: 0.96, scrub: false };
    case "push_stop":
      return { clip: "Push_Stop", timeScale: 1.0, scrub: true };
    case "leap":
      return { clip: "Jump", timeScale: 1.0, scrub: true };
    case "type_sit":
      return { clip: "Type_To_Sit", timeScale: 1.0, scrub: true };
    case "desk":
      return { clip: "Typing", timeScale: 0.85, scrub: false };
    case "standup":
      return { clip: "Sit_To_Stand", timeScale: 1.0, scrub: true };
    case "present":
      return { clip: "Idle", timeScale: 0.78, scrub: false };
    case "orbit":
      return { clip: "Breakdance_Uprock", timeScale: 0.82, scrub: false };
    case "pull_card":
      return { clip: "Snatch", timeScale: 0.95, scrub: false };
    case "walk":
      return { clip: "Start_Walking", timeScale: 0.92, scrub: false };
    case "shoved":
      return { clip: "Shoved", timeScale: 0.95, scrub: false };
    case "oops":
      return { clip: "Falling", timeScale: 0.92, scrub: false };
    case "roll":
      return { clip: "Falling_To_Roll", timeScale: 1.0, scrub: true };
    case "kipup":
      return { clip: "Kip_Up", timeScale: 1.0, scrub: true };
    case "climb":
      return { clip: "Climbing_To_Top", timeScale: 1.0, scrub: true };
    case "rock":
      return { clip: "Kneeling_Pointing", timeScale: 0.78, scrub: false };
    case "educate":
      return { clip: "Excited", timeScale: 0.82, scrub: false };
    case "dance_hiphop":
      return { clip: "Hip_Hop_Dancing_1", timeScale: 0.85, scrub: false };
    case "dance_samba":
      return { clip: "Samba_Dancing", timeScale: 0.85, scrub: false };
    case "dance_running":
      return { clip: "Dancing_Running_Man", timeScale: 0.85, scrub: false };
    case "dance_wave":
      return { clip: "Wave_Hip_Hop_Dance", timeScale: 0.85, scrub: false };
    case "dance_freeze":
      return { clip: "Breakdance_1990", timeScale: 0.82, scrub: false };
    case "dance_guitar":
      return { clip: "Guitar_Playing", timeScale: 0.84, scrub: false };
    case "swing":
      return { clip: "Swinging", timeScale: 0.9, scrub: false };
    case "flair":
      return { clip: "Flair", timeScale: 0.88, scrub: false };
    case "ready":
      return { clip: "Breakdance_Ready", timeScale: 0.82, scrub: false };
    case "freeze2":
      return { clip: "Breakdance_Freeze", timeScale: 0.82, scrub: false };
    case "salute":
      return { clip: "Salute", timeScale: 0.86, scrub: false };
    case "jump_down":
      return { clip: "Jumping_Down", timeScale: 1.0, scrub: true };
    case "board":
      return { clip: "Board_Planning", timeScale: 0.76, scrub: false };
    case "farewell":
      return { clip: "Waving_Gesture", timeScale: 0.82, scrub: false };
  }
}

const _euler = new THREE.Euler();
const _lookQ = new THREE.Quaternion();

export function updateGLBAvatarPose(
  rig: GLBAvatarRig,
  pose: AvatarPose,
  t: number,
  dt: number,
  mouseX: number,
  mouseY: number,
  scrubProgress = 0,
  targetFacingY?: number,
  showHat = false
) {
  if (!rig.loaded || !rig.mixer) return;
  rig.santaHat.visible = showHat;

  const cfg = getClipForPose(pose);
  const nextAction = rig.actions[cfg.clip];

  if (nextAction && rig.activePose !== pose) {
    nextAction.reset();
    if (cfg.staticFraction !== undefined) {
      nextAction.time = nextAction.getClip().duration * cfg.staticFraction;
      nextAction.paused = true;
      nextAction.timeScale = 0;
    } else {
      nextAction.paused = cfg.scrub;
      nextAction.timeScale = cfg.scrub ? 0 : cfg.timeScale;
    }
    nextAction.play();

    if (rig.activeAction && rig.activeAction !== nextAction) {
      rig.activeAction.crossFadeTo(nextAction, 0.34, false);
    }
    rig.activeAction = nextAction;
    rig.activePose = pose;
  }

  if (nextAction) {
    if (cfg.staticFraction !== undefined) {
      nextAction.paused = true;
      nextAction.time = nextAction.getClip().duration * cfg.staticFraction;
    } else if (cfg.scrub) {
      nextAction.paused = true;
      const dur = nextAction.getClip().duration;
      nextAction.time = Math.max(0.001, Math.min(dur - 0.01, dur * scrubProgress));
    } else {
      nextAction.paused = false;
      nextAction.timeScale = cfg.timeScale;
    }
  }

  rig.mixer.update(Math.min(dt, 0.05));
  rig.pencilMesh.visible = pose === "board";

  const rotDamp = 1 - Math.exp(-8 * Math.min(dt, 0.05));
  let desiredY = 0;
  const desiredRotX = 0;
  let desiredRotY = 0;
  let desiredRotZ = 0;

  if (pose === "hero_sit" || pose === "hero_calm" || pose === "perched") {
    // All 3 Hero animations sit flush in the exact same position with legs clear of the plinth!
    desiredY = -0.46;
    desiredRotY = 0.14;
  } else if (pose === "push" || pose === "push_stop") {
    desiredY = 0;
    desiredRotY = Math.PI * 0.48;
  } else if (pose === "leap") {
    desiredY = 0;
    desiredRotY = 0.52;
  } else if (pose === "type_sit" || pose === "desk") {
    desiredY = -0.44;
    desiredRotY = 1.15;
  } else if (pose === "standup") {
    desiredY = -0.44 * (1 - scrubProgress);
    desiredRotY = 1.15 * (1 - scrubProgress);
  } else if (pose === "present") {
    desiredY = 0;
    desiredRotY = Math.sin(t * 0.4) * 0.08;
  } else if (pose === "orbit") {
    desiredY = 0.02;
    desiredRotY = Math.sin(t * 0.5) * 0.22;
  } else if (pose === "pull_card") {
    desiredY = 0.02;
    desiredRotY = -0.15;
  } else if (pose === "walk" || pose === "shoved") {
    desiredY = 0;
    desiredRotY = Math.PI * 0.48;
  } else if (pose === "oops") {
    desiredY = 0.04;
    desiredRotY = 0.4;
    desiredRotZ = -0.18;
  } else if (pose === "roll" || pose === "kipup") {
    desiredY = -0.04;
    desiredRotY = Math.PI * 0.48;
  } else if (pose === "climb") {
    desiredY = 0.0;
    desiredRotY = Math.PI * 0.85;
  } else if (pose === "rock") {
    desiredY = 0.032;
    desiredRotY = -0.35;
  } else if (pose === "educate") {
    desiredY = 0;
    desiredRotY = 0.34;
  } else if (pose === "swing") {
    // Swinging animation hangs ~1.12m higher than floor origin; drop cleanly so full body stays framed!
    desiredY = -1.16;
    desiredRotY = Math.sin(t * 0.45) * 0.22;
  } else if (
    pose.startsWith("dance_") ||
    pose === "flair" ||
    pose === "ready" ||
    pose === "freeze2"
  ) {
    desiredY = 0;
    desiredRotY = -0.18 + Math.sin(t * 0.4) * 0.08;
  } else if (pose === "salute") {
    desiredY = 0;
    desiredRotY = 0.22;
  } else if (pose === "jump_down") {
    desiredY = 0;
    desiredRotY = 0.35;
  } else if (pose === "board") {
    desiredY = 0;
    desiredRotY = 0.85;
  } else if (pose === "farewell") {
    desiredY = 0;
    desiredRotY = 0.22;
  }

  if (targetFacingY !== undefined) desiredRotY = targetFacingY;

  rig.modelRoot.position.y += (desiredY - rig.modelRoot.position.y) * rotDamp;
  rig.modelRoot.rotation.x += (desiredRotX - rig.modelRoot.rotation.x) * rotDamp;
  rig.modelRoot.rotation.y += (desiredRotY - rig.modelRoot.rotation.y) * rotDamp;
  rig.modelRoot.rotation.z += (desiredRotZ - rig.modelRoot.rotation.z) * rotDamp;

  // Live calm eyes + natural ~3.8s blink pulse + confident portrait warmth matching reference photos
  const blinkCycle = t % 3.8;
  const blinkAmt =
    blinkCycle < 0.14 ? Math.sin((blinkCycle / 0.14) * Math.PI) : 0.0;
  const eyeWide = pose === "oops" ? 0.52 : 0.12;
  const smile = pose === "oops" ? 0.0 : 0.2;

  for (const { mesh, dict } of rig.morphMeshes) {
    const inf = mesh.morphTargetInfluences;
    if (!inf) continue;
    if (dict["eyeBlinkLeft"] !== undefined) inf[dict["eyeBlinkLeft"]] = blinkAmt;
    if (dict["eyeBlinkRight"] !== undefined) inf[dict["eyeBlinkRight"]] = blinkAmt;
    if (dict["eyeWideLeft"] !== undefined) inf[dict["eyeWideLeft"]] = eyeWide;
    if (dict["eyeWideRight"] !== undefined) inf[dict["eyeWideRight"]] = eyeWide;
    if (dict["mouthSmileLeft"] !== undefined) inf[dict["mouthSmileLeft"]] = smile;
    if (dict["mouthSmileRight"] !== undefined) inf[dict["mouthSmileRight"]] = smile;
    if (dict["browInnerUp"] !== undefined) {
      inf[dict["browInnerUp"]] = pose === "oops" ? 0.45 : 0.03;
    }
  }

  // Only apply subtle mouse look-at on calm front-facing poses (never twist rock/board/climb!)
  const allowHeadLook =
    pose === "hero_sit" ||
    pose === "hero_calm" ||
    pose === "perched" ||
    pose === "present" ||
    pose === "educate" ||
    pose === "farewell";
  if (rig.headBone && allowHeadLook) {
    const yaw = (mouseX - 0.5) * 0.22;
    const pitch = (mouseY - 0.5) * 0.1;
    _euler.set(pitch, yaw, 0, "XYZ");
    _lookQ.setFromEuler(_euler);
    rig.headBone.quaternion.multiply(_lookQ);
  }
}
