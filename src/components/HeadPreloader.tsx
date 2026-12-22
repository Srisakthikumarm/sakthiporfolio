"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getHolidayMode } from "@/lib/holiday";
import { createSantaHatMesh } from "@/lib/three/HolidayProps3D";
import { polishAvatarMaterials } from "@/lib/three/SakthiAvatarGLB";
import { SakthiLogo } from "./shared/SakthiLogo";

/**
 * Full-screen digital-scan preloader:
 * - Sakthi's 3D head rotates slowly while multi-axis orbital scanner rings
 *   spin faster around it, developing the face from digital wireframe lines
 *   into solid 3D via an upward laser scan plane synchronized with 00% -> 100%.
 */
export function HeadPreloader({
  avatarReady,
  onDone,
}: {
  avatarReady: boolean;
  onDone: () => void;
}) {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef(0);
  const headLoadedRef = useRef(false);
  const [pct, setPct] = useState(0);
  const [exiting, setExiting] = useState(false);

  // Synchronize scan progress with actual 3D head load so Sakthi's head ALWAYS develops cleanly before reveal
  useEffect(() => {
    const start = performance.now();
    const isMob = typeof window !== "undefined" && window.innerWidth < 768;
    const minSweepSec = isMob ? 0.68 : 1.05;
    const fallbackSec = isMob ? 2.2 : 3.8;
    let doneTriggered = false;

    const id = window.setInterval(() => {
      const elapsed = (performance.now() - start) / 1000;
      const headReady = headLoadedRef.current;

      // Sweep swiftly once 3D head mesh mounts (cuts mobile waiting time ~2x while keeping full digital scan reveal)
      let targetCap: number;
      if (!headReady && elapsed < fallbackSec) {
        targetCap = Math.min(78, Math.round((elapsed / (isMob ? 0.65 : 0.9)) * 78));
      } else if ((headReady && elapsed > minSweepSec && (avatarReady || elapsed > minSweepSec + 0.25)) || elapsed >= fallbackSec) {
        targetCap = 100;
      } else {
        targetCap = Math.min(96, Math.round((elapsed / minSweepSec) * 96));
      }

      setPct((prev) => {
        const step = targetCap === 100 ? (isMob ? 8 : 5) : headReady ? (isMob ? 7 : 5) : (isMob ? 5 : 3);
        const next = prev >= targetCap ? prev : Math.min(targetCap, prev + step);
        pctRef.current = next;
        return next;
      });

      if (pctRef.current >= 100 && !doneTriggered) {
        doneTriggered = true;
        window.setTimeout(() => {
          setExiting(true);
          window.setTimeout(onDone, isMob ? 190 : 240);
        }, isMob ? 45 : 80);
      }
    }, 20);

    return () => window.clearInterval(id);
  }, [avatarReady, onDone]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let raf = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let disposed = false;
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
      camera.position.set(0, 0.035, 0.86);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.15 : 1.4));
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.localClippingEnabled = true;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.22;
      host.innerHTML = "";
      host.appendChild(renderer.domElement);

      // Lightweight instant studio 3-point lighting (no heavy PMREM bake on startup)
      scene.add(new THREE.HemisphereLight(0xf6f9ff, 0x262930, 1.65));
      const key = new THREE.DirectionalLight(0xfffaf0, 2.35);
      key.position.set(1.6, 2.0, 2.2);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xc7dcf7, 0.95);
      fill.position.set(-1.5, 0.4, 1.6);
      scene.add(fill);
      const rim = new THREE.PointLight(0xcee49f, 2.8, 5);
      rim.position.set(-1.3, 0.5, -1.0);
      scene.add(rim);

      // Slow-rotating head assembly (solid lower half + wireframe digital upper half)
      const headGroup = new THREE.Group();
      scene.add(headGroup);

      // Clip planes in world space so scan sweeps cleanly bottom -> top as pct goes 0 -> 100
      const solidClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), -0.18);
      const wireClipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.18);

      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xcee49f,
        wireframe: true,
        transparent: true,
        opacity: 0.48,
        clippingPlanes: [wireClipPlane],
      });

      const scanGhostMat = new THREE.MeshBasicMaterial({
        color: 0x5eead4,
        transparent: true,
        opacity: 0.12,
        clippingPlanes: [wireClipPlane],
      });

      // Independent faster-spinning orbital scanner rings around the face
      const ringsGroup = new THREE.Group();
      scene.add(ringsGroup);

      const outerGeoA = new THREE.TorusGeometry(0.198, 0.0024, 12, 96);
      const outerMatA = new THREE.MeshBasicMaterial({
        color: 0xcee49f,
        transparent: true,
        opacity: 0.85,
      });
      const outerRingA = new THREE.Mesh(outerGeoA, outerMatA);
      outerRingA.rotation.x = Math.PI * 0.37;
      ringsGroup.add(outerRingA);

      const outerGeoB = new THREE.TorusGeometry(0.175, 0.0016, 12, 96);
      const outerMatB = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.55,
      });
      const outerRingB = new THREE.Mesh(outerGeoB, outerMatB);
      outerRingB.rotation.x = -Math.PI * 0.32;
      outerRingB.rotation.y = Math.PI * 0.25;
      ringsGroup.add(outerRingB);

      // Active laser scanner ring riding right on the developing Y slice!
      const scanRingGeo = new THREE.TorusGeometry(0.145, 0.0026, 12, 72);
      const scanRingMat = new THREE.MeshBasicMaterial({
        color: 0xd9f99d,
        transparent: true,
        opacity: 0.92,
      });
      const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
      scanRing.rotation.x = Math.PI * 0.5;
      scene.add(scanRing);

      // Subtle glowing horizontal laser disc inside the scan slice
      const scanDiscGeo = new THREE.RingGeometry(0.08, 0.145, 64);
      const scanDiscMat = new THREE.MeshBasicMaterial({
        color: 0xcee49f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.18,
      });
      const scanDisc = new THREE.Mesh(scanDiscGeo, scanDiscMat);
      scanDisc.rotation.x = Math.PI * 0.5;
      scene.add(scanDisc);

      let minY = -0.16;
      let maxY = 0.16;

      // Instant wireframe digital-head proxy visible on frame 0 until sakthi_head.glb finishes mounting
      const proxyGeo = new THREE.SphereGeometry(0.112, 16, 14);
      proxyGeo.scale(0.84, 1.15, 0.96);
      const proxyMat = new THREE.MeshBasicMaterial({
        color: 0xcee49f,
        wireframe: true,
        transparent: true,
        opacity: 0.36,
      });
      const proxyMesh = new THREE.Mesh(proxyGeo, proxyMat);
      headGroup.add(proxyMesh);

      let preHatRef: THREE.Group | null = null;

      const gltfLoader = new GLTFLoader();
      gltfLoader.load(
        "/models/sakthi_head.glb",
        (gltf) => {
          if (disposed) return;
          headGroup.remove(proxyMesh);
          const solidBust = gltf.scene;
          solidBust.updateMatrixWorld(true);
          polishAvatarMaterials(solidBust);

          const box = new THREE.Box3().setFromObject(solidBust);
          minY = box.min.y - 0.01;
          maxY = box.max.y + 0.01;

          const wireBust = solidBust.clone(true);

          solidBust.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              const clonedMats = mats.map((m) => {
                const cm = m.clone();
                cm.clippingPlanes = [solidClipPlane];
                cm.clipShadows = true;
                return cm;
              });
              mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0];
            }
          });

          wireBust.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              mesh.material = mesh.name.includes("Head") || mesh.name.includes("hair")
                ? wireMat
                : scanGhostMat;
            }
          });

          headGroup.add(wireBust);
          headGroup.add(solidBust);

          if (getHolidayMode()) {
            const preHat = createSantaHatMesh();
            preHat.position.set(0.003, box.max.y - 0.072, 0.012);
            preHat.rotation.set(-0.08, 0.05, -0.02);
            preHat.visible = false;
            preHatRef = preHat;
            headGroup.add(preHat);
          }
          headLoadedRef.current = true;
        },
        undefined,
        () => {
          headLoadedRef.current = true;
        }
      );

      let smoothProgress = 0;
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const t = now * 0.001;
        const targetProgress = Math.max(0.04, Math.min(1, pctRef.current / 100));
        smoothProgress += (targetProgress - smoothProgress) * 0.14;

        // Sweep scan plane smoothly from bottom of neck/chin to top of hair
        const scanY = minY + (maxY - minY) * smoothProgress;
        solidClipPlane.constant = scanY;
        wireClipPlane.constant = -scanY;

        if (preHatRef) {
          preHatRef.visible = smoothProgress > 0.72;
        }

        // Slowly rotate head so face developing scan is clearly readable
        headGroup.rotation.y = t * 0.42;
        headGroup.position.y = Math.sin(t * 1.8) * 0.005;

        // Orbital scanner rings spin much faster on independent tilted axes (building the face!)
        outerRingA.rotation.y = t * 2.35;
        outerRingA.rotation.z = t * 1.15;
        outerRingB.rotation.y = -t * 2.9;
        outerRingB.rotation.z = -t * 1.45;

        // Active slice scanner ring tracks scanY and pulses slightly wider around mid-face
        const midCurve = Math.sin(smoothProgress * Math.PI);
        const ringScale = 0.72 + midCurve * 0.38;
        scanRing.position.y = scanY;
        scanRing.scale.setScalar(ringScale);
        scanRing.rotation.z = t * 3.6;
        scanRingMat.opacity = smoothProgress > 0.985 ? 0.0 : 0.9;

        scanDisc.position.y = scanY;
        scanDisc.scale.setScalar(ringScale);
        scanDiscMat.opacity = smoothProgress > 0.985 ? 0.0 : 0.18;

        renderer!.render(scene, camera);
      };
      raf = requestAnimationFrame(tick);

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        outerGeoA.dispose();
        outerMatA.dispose();
        outerGeoB.dispose();
        outerMatB.dispose();
        scanRingGeo.dispose();
        scanRingMat.dispose();
        scanDiscGeo.dispose();
        scanDiscMat.dispose();
        wireMat.dispose();
        scanGhostMat.dispose();
        proxyGeo.dispose();
        proxyMat.dispose();
        renderer?.dispose();
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0C0C0E] text-[#FAF8F4] transition-transform duration-400 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting ? "-translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 font-sans text-xs font-medium text-[#DDE4C3]">
        <SakthiLogo className="h-5 w-5" />
        <span>{pct < 100 ? "Preparing 3D Studio" : "Sky Studio Ready"}</span>
      </div>

      {/* Digital Scan Developing 3D Head Stage */}
      <div className="relative my-6 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
        <div ref={canvasHostRef} className="h-full w-full" />
        {/* Subtle circular alignment frame around scanner rings */}
        <span className="pointer-events-none absolute inset-4 rounded-full border border-[#DDE4C3]/15" />
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="font-mono text-4xl font-semibold tracking-tight sm:text-5xl">
          {String(pct).padStart(2, "0")}%
        </div>
        <div className="h-1.5 w-56 overflow-hidden rounded-full bg-white/12">
          <div
            className="h-full rounded-full bg-[#DDE4C3] transition-all duration-100"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="font-sans text-xs text-white/60">
          Sri Sakthi Kumar M · UI/UX Designer &amp; UI Developer
        </div>
      </div>
    </div>
  );
}
