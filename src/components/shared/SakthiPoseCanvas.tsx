"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useHolidayMode } from "@/lib/holiday";
import { animateHolidayTree, createChristmasTree } from "@/lib/three/HolidayProps3D";
import {
  AvatarPose,
  attachStudioEnvironment,
  loadSakthiGLBAvatar,
  updateGLBAvatarPose,
} from "@/lib/three/SakthiAvatarGLB";
import { createContactShadow, createHeroLaptop } from "@/lib/three/StudioProps3D";

export function SakthiPoseCanvas({
  pose,
  className = "h-80 w-full",
  scale = 1.24,
  cameraZ = 4.25,
  cameraY = 0.08,
  offsetY = -1.04,
  facingY,
}: {
  pose: AvatarPose;
  className?: string;
  scale?: number;
  cameraZ?: number;
  cameraY?: number;
  offsetY?: number;
  facingY?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<AvatarPose>(pose);
  const facingRef = useRef<number | undefined>(facingY);
  const [holidayMode] = useHolidayMode();
  const holidayRef = useRef(holidayMode);
  const [rigLoaded, setRigLoaded] = useState(false);

  useEffect(() => {
    poseRef.current = pose;
  }, [pose]);

  useEffect(() => {
    facingRef.current = facingY;
  }, [facingY]);

  useEffect(() => {
    holidayRef.current = holidayMode;
  }, [holidayMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let raf = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const scene = new THREE.Scene();
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      const effectiveCamZ = host.clientWidth < 430 ? cameraZ * 1.14 : cameraZ;
      const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 50);
      camera.position.set(0, cameraY, effectiveCamZ);

      const isTouchOrSmall =
        window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, isTouchOrSmall ? 1.6 : 1.35)
      );
      renderer.setSize(host.clientWidth, host.clientHeight, false);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      host.innerHTML = "";
      host.appendChild(renderer.domElement);

      const disposeEnv = isTouchOrSmall
        ? () => {}
        : attachStudioEnvironment(renderer, scene, 0.74);
      scene.add(new THREE.HemisphereLight(0xf3f7ff, 0x45433c, isTouchOrSmall ? 1.65 : 1.35));
      const key = new THREE.DirectionalLight(0xfffaf2, isTouchOrSmall ? 2.45 : 2.25);
      key.position.set(3.5, 5.5, 4.5);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xc7dcf7, 1.0);
      fill.position.set(-4, 2, 3);
      scene.add(fill);
      const rim = new THREE.PointLight(0xcee49f, 1.85, 12);
      rim.position.set(-2.5, 2.2, -2);
      scene.add(rim);

      const avatar = loadSakthiGLBAvatar(() => setRigLoaded(true));
      avatar.root.position.set(0, offsetY, 0);
      avatar.root.scale.setScalar(scale);
      scene.add(avatar.root);

      const lapProp = createHeroLaptop();
      lapProp.visible = false;
      scene.add(lapProp);

      const deskGroup = new THREE.Group();
      const trayTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.025, 0.34),
        new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.65 })
      );
      const trayLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.028, 0.72, 16),
        new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.4, metalness: 0.6 })
      );
      trayLeg.position.set(0.14, -0.37, 0);
      const trayFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 0.025, 24),
        new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.5, metalness: 0.5 })
      );
      trayFoot.position.set(0.14, -0.72, 0);
      deskGroup.add(trayTop, trayLeg, trayFoot);
      deskGroup.visible = false;
      scene.add(deskGroup);

      const shadow = createContactShadow();
      shadow.position.set(0, offsetY - 0.03, 0);
      scene.add(shadow);

      const holidayTree = createChristmasTree(true);
      holidayTree.group.position.set(-0.92, offsetY, -0.18);
      holidayTree.group.scale.setScalar(0.56);
      holidayTree.group.visible = holidayRef.current;
      scene.add(holidayTree.group);

      const mouse = { x: 0.5, y: 0.5 };
      const onMove = (e: PointerEvent) => {
        mouse.x = e.clientX / Math.max(window.innerWidth, 1);
        mouse.y = e.clientY / Math.max(window.innerHeight, 1);
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      const onResize = () => {
        if (!host || !renderer) return;
        const w = host.clientWidth;
        const h = Math.max(host.clientHeight, 1);
        if (w < 4 || h < 4) return;
        camera.aspect = w / h;
        camera.position.z = w < 430 ? cameraZ * 1.14 : cameraZ;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(host);
      window.addEventListener("resize", onResize);

      let inView = true;
      const io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting);
        },
        { rootMargin: "160px 0px" }
      );
      io.observe(host);

      let last = performance.now();
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        if (!inView) {
          last = now;
          return;
        }
        const dt = Math.min((now - last) * 0.001, 0.05);
        last = now;
        const curPose = poseRef.current;
        const isTyping = curPose === "desk";
        lapProp.visible = isTyping;
        deskGroup.visible = isTyping;

        if (isTyping) {
          avatar.root.position.set(-0.28, offsetY + 0.14, -0.04);
          const handX = -0.28 + 0.50 * scale;
          const handY = offsetY + 0.14 + 0.30 * scale;
          const handZ = -0.04 + 0.22 * scale;
          lapProp.scale.setScalar(1.04 * scale);
          lapProp.position.set(handX, handY, handZ);
          lapProp.rotation.set(0.0, 1.15, 0);
          deskGroup.position.set(handX + 0.02, handY - 0.022 * scale, handZ);
          deskGroup.rotation.set(0, 1.15, 0);
          deskGroup.scale.setScalar(scale);
          shadow.position.set(-0.24, offsetY - 0.03, 0);
        } else {
          avatar.root.position.set(0, offsetY, 0);
          shadow.position.set(0, offsetY - 0.03, 0);
        }

        const tSec = now * 0.001;
        const isHoliday = holidayRef.current;
        holidayTree.group.visible = isHoliday;
        if (isHoliday) {
          animateHolidayTree(holidayTree, tSec);
        }

        updateGLBAvatarPose(
          avatar,
          curPose,
          tSec,
          dt,
          mouse.x,
          mouse.y,
          0.5,
          facingRef.current,
          isHoliday
        );
        renderer!.render(scene, camera);
      };
      raf = requestAnimationFrame(tick);

      return () => {
        io.disconnect();
        ro.disconnect();
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        trayTop.geometry.dispose();
        (trayTop.material as THREE.Material).dispose();
        trayLeg.geometry.dispose();
        (trayLeg.material as THREE.Material).dispose();
        trayFoot.geometry.dispose();
        (trayFoot.material as THREE.Material).dispose();
        disposeEnv();
        renderer?.dispose();
      };
    } catch {
      return undefined;
    }
  }, [cameraY, cameraZ, offsetY, scale]);

  return (
    <div className={`relative ${className}`}>
      <div ref={hostRef} className="h-full w-full" />
      {!rigLoaded && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="rounded-full border border-black/15 bg-white/85 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#171717] shadow-sm backdrop-blur">
            Loading 3D Sakthi...
          </span>
        </div>
      )}
    </div>
  );
}
