"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  DEFAULT_HERO_WORLD,
  HeroWorldConfig,
  WORLD_LOCATIONS,
  getZonedDecimalHour,
} from "@/components/HeroWorldControls";
import {
  animateHolidayTree,
  createChristmasTree,
  createGiftCluster,
} from "@/lib/three/HolidayProps3D";
import {
  AvatarPose,
  DanceStyle,
  attachStudioEnvironment,
  loadSakthiGLBAvatar,
  updateGLBAvatarPose,
} from "@/lib/three/SakthiAvatarGLB";
import {
  createContactShadow,
  createDesignCraftIsland,
  createHeroLaptop,
  createLaptopPortal,
  createRockSeat,
  createStudioDeskSetup,
  createStudioWhiteboard,
} from "@/lib/three/StudioProps3D";

export type SkyState = "auto" | "day" | "sunset" | "night";

const SKY_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const SKY_FRAG = `
  uniform float uTime;
  uniform float uState;
  uniform float uHour;
  uniform float uSeason;       // 0=spring, 1=summer, 2=monsoon, 3=autumn, 4=winter
  uniform float uWeather;      // 0=clear, 1=cloudy, 2=mist, 3=rain, 4=thunder, 5=snow
  uniform float uBiome;        // 0=vista, 1=mountains, 2=sea, 3=land, 4=sky only
  uniform float uWorldBlend;   // 1.0 in hero, fades cleanly into white/dark story panels
  uniform float uWhiteOverride;
  uniform float uDarkOverride;
  uniform float uPeelProgress;
  uniform float uAspect;
  uniform vec2 uMouse;
  uniform vec4 uTrail[6];
  uniform sampler2D uWorldTex;
  uniform float uTexReady;
  uniform float uHoliday;
  uniform float uMobile;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec2(2.3, 6.1);
      a *= 0.5;
    }
    return v;
  }

  float fbm2(vec2 p) {
    return 0.5 * noise(p) + 0.25 * noise(p * 2.04 + vec2(1.7, 9.2));
  }

  float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    vec2 uv = vUv;

    // Fast path for pure-white story & craft sections (skips all sky/weather/ocean ALU)
    if (uWhiteOverride > 0.995 && uDarkOverride < 0.005) {
      gl_FragColor = vec4(1.0);
      return;
    }

    // 1) Interactive Cursor Field: Parting Clouds + Open-Sky Airflow Wind Ribbons (desktop pointer)
    float cloudClear = 0.0;
    float skyWindRibbon = 0.0;
    vec2 skyPush = vec2(0.0);
    if (uMobile < 0.5) {
      for (int i = 0; i < 6; i++) {
        vec4 tp = uTrail[i];
        if (tp.w > 0.01) {
          vec2 tDiff = vec2((uv.x - tp.x) * uAspect, uv.y - tp.y);
          float tDist = length(tDiff);
          float clearEnv = smoothstep(0.14, 0.02, tDist) * tp.w * min(1.0, tp.z * 0.45 + 0.35);
          cloudClear = max(cloudClear, clearEnv);
          skyPush += normalize(tDiff + vec2(0.0001)) * clearEnv * 0.028;

          vec2 mDiff = vec2((uMouse.x - tp.x) * uAspect, uMouse.y - tp.y);
          float mLen = length(mDiff);
          if (mLen > 0.004 && tp.z > 0.04) {
            vec2 dir = mDiff / mLen;
            vec2 perpDir = vec2(-dir.y, dir.x);
            float along = dot(tDiff, dir);
            float crossDist = dot(tDiff, perpDir);
            float wave = sin(along * 46.0 - uTime * 8.0 + float(i)) * 0.0045;
            float line1 = exp(-pow((crossDist - wave) / 0.0022, 2.0));
            float line2 = exp(-pow((crossDist + 0.012 + wave * 0.7) / 0.0018, 2.0)) * 0.65;
            float segMask = exp(-pow(along / 0.055, 2.0)) * smoothstep(0.0, 0.65, tp.w) * min(1.0, tp.z * 0.4);
            skyWindRibbon += (line1 + line2) * segMask;
          }
        }
      }
    }

    vec2 liqUv = uv + skyPush * smoothstep(0.28, 0.72, uv.y);
    vec2 drift = vec2(uTime * 0.012, uTime * 0.003) + (uMouse - 0.5) * 0.018;
    float c1 = uMobile > 0.5 ? fbm2(liqUv * vec2(2.4, 3.6) + drift) : fbm(liqUv * vec2(2.4, 3.6) + drift);
    float c2 = uMobile > 0.5 ? fbm2(liqUv * vec2(5.2, 7.0) - drift * 0.45 + c1 * 0.65) : fbm(liqUv * vec2(5.2, 7.0) - drift * 0.45 + c1 * 0.65);
    float cloudDensity = uWeather < 0.5 ? 0.30 : (uWeather < 1.5 ? 0.66 : 0.86);
    float cloudBase = c1 * 0.68 + c2 * 0.38;
    float cloudMask = smoothstep(0.66 - cloudDensity * 0.42, 0.94 - cloudDensity * 0.24, cloudBase);
    cloudMask *= (1.0 - clamp(cloudClear * 0.92, 0.0, 0.94));

    // 2) Solar & Lunar Time-of-Day Physics
    float dayNorm = clamp((uHour - 5.5) / 13.0, 0.0, 1.0);
    float isDaytime = smoothstep(5.2, 6.4, uHour) * (1.0 - smoothstep(17.8, 19.2, uHour));
    float sunsetBand = max(
      exp(-pow((uHour - 6.1) * 1.15, 2.0)),
      exp(-pow((uHour - 18.1) * 1.15, 2.0))
    );
    float nightBand = 1.0 - clamp(isDaytime + sunsetBand * 0.72, 0.0, 1.0);

    float isWinter = smoothstep(3.2, 4.0, uSeason);
    float isMonsoon = 1.0 - abs(clamp(uSeason, 1.0, 3.0) - 2.0);
    float isAutumn = 1.0 - abs(clamp(uSeason, 2.0, 4.0) - 3.0);

    float maxSunY = mix(0.84, 0.68, isWinter);
    vec2 sunPos = vec2(mix(0.14, 0.86, dayNorm), 0.28 + sin(dayNorm * 3.14159) * (maxSunY - 0.28));
    float nightFrac = clamp(mod(uHour - 18.2 + 24.0, 24.0) / 11.4, 0.0, 1.0);
    vec2 moonPos = vec2(mix(0.16, 0.84, nightFrac), 0.32 + sin(nightFrac * 3.14159) * 0.50);

    // Cloud self-shadowing vector toward Sun / Moon
    vec2 aspUv = vec2(uv.x * uAspect, uv.y);
    vec2 lightScreenPos = mix(vec2(moonPos.x * uAspect, moonPos.y), vec2(sunPos.x * uAspect, sunPos.y), clamp(isDaytime + sunsetBand * 0.8, 0.0, 1.0));
    vec2 toLight = normalize(lightScreenPos - aspUv + vec2(0.0001));
    float cShadowSample = uMobile > 0.5 ? c1 * 1.04 : fbm((liqUv + toLight * vec2(0.025, 0.025)) * vec2(2.4, 3.6) + drift);
    float cloudLit = clamp((cShadowSample - c1) * 3.6 + 0.55, 0.0, 1.0);

    // 3) Atmospheric Sky Scattering, Volumetric Self-Lit Clouds & Deep Starfield
    vec3 dayTop = mix(vec3(0.28, 0.52, 0.82), vec3(0.22, 0.48, 0.84), isWinter);
    vec3 dayBot = mix(vec3(0.76, 0.86, 0.94), vec3(0.84, 0.92, 0.98), isWinter);
    dayTop = mix(dayTop, vec3(0.26, 0.35, 0.44), isMonsoon * 0.68);
    dayBot = mix(dayBot, vec3(0.58, 0.65, 0.72), isMonsoon * 0.68);
    vec3 skyDay = mix(dayBot, dayTop, pow(max(clamp(liqUv.y, 0.0, 1.0), 0.001), 0.68));
    // Realistic sunlit silver-white cloud tops & cool slate undersides
    vec3 cloudShadeDay = mix(vec3(0.68, 0.75, 0.84), vec3(0.45, 0.51, 0.58), clamp(isMonsoon * 0.5 + step(2.5, uWeather) * 0.55, 0.0, 1.0));
    vec3 cloudBrightDay = mix(vec3(1.0, 0.995, 0.985), vec3(0.74, 0.79, 0.85), clamp(isMonsoon * 0.4 + step(2.5, uWeather) * 0.5, 0.0, 1.0));
    vec3 cloudDayCol = mix(cloudShadeDay, cloudBrightDay, cloudLit);
    skyDay = mix(skyDay, cloudDayCol, cloudMask * mix(0.78, 0.94, step(0.5, uWeather)));

    vec3 sunTop = mix(vec3(0.11, 0.13, 0.28), vec3(0.18, 0.28, 0.48), isWinter * 0.65);
    vec3 sunMid = mix(vec3(0.84, 0.40, 0.30), vec3(0.82, 0.58, 0.60), isWinter * 0.55);
    sunMid = mix(sunMid, vec3(0.92, 0.46, 0.20), isAutumn * 0.45);
    vec3 sunBot = mix(vec3(0.99, 0.74, 0.44), vec3(0.95, 0.80, 0.72), isWinter * 0.45);
    vec3 skySunset = mix(sunBot, sunMid, smoothstep(0.0, 0.52, liqUv.y));
    skySunset = mix(skySunset, sunTop, smoothstep(0.42, 1.0, liqUv.y));
    // Underlit golden-crimson cloud rims near the horizon during dusk/dawn
    vec3 cloudSunsetCol = mix(vec3(0.32, 0.24, 0.36), vec3(1.0, 0.68, 0.42), cloudLit * 0.85 + 0.15);
    skySunset = mix(skySunset, cloudSunsetCol, cloudMask * 0.62);

    vec3 nightTop = vec3(0.014, 0.024, 0.052);
    vec3 nightBot = mix(vec3(0.032, 0.082, 0.118), vec3(0.042, 0.112, 0.175), isWinter * 0.7);
    vec3 skyNight = mix(nightBot, nightTop, liqUv.y);
    float needNight = step(0.02, nightBand + uDarkOverride);
    float isMtnOrWinter = clamp(isWinter + (1.0 - smoothstep(0.0, 0.5, abs(uBiome - 1.0))) * 0.85, 0.0, 1.0);
    float aurN = fbm3(vec2(liqUv.x * 3.8 + sin(liqUv.y * 2.8 + uTime * 0.18) * 0.35, liqUv.y * 0.9 - uTime * 0.07));
    float aurRib = sin(liqUv.x * 22.0 + aurN * 6.5 + uTime * 0.75) * 0.5 + 0.5;
    float auroraWave = smoothstep(0.32, 0.78, aurN) * mix(0.45, 1.0, aurRib);
    float auroraBand = smoothstep(0.34, 0.68, liqUv.y) * smoothstep(0.98, 0.56, liqUv.y) * auroraWave;
    vec3 auroraCol = mix(
      vec3(0.10, 0.88, 0.58),
      mix(vec3(0.16, 0.74, 0.96), vec3(0.64, 0.34, 0.94), smoothstep(0.54, 0.86, liqUv.y)),
      smoothstep(0.42, 0.76, liqUv.y)
    );
    vec3 starField = vec3(0.0);
    if (needNight > 0.5) {
      skyNight += auroraCol * auroraBand * (0.18 + 0.72 * isMtnOrWinter) * (1.0 - cloudMask * 0.45);
      float skyMask = smoothstep(0.26, 0.88, uv.y) * (1.0 - cloudMask * 0.75);
      float milky = fbm3(uv * vec2(4.0, 2.2) + vec2(0.8, 0.2)) * smoothstep(0.45, 0.0, abs(uv.y - (0.58 + (uv.x - 0.5) * 0.32)));
      skyNight += vec3(0.10, 0.13, 0.20) * milky * skyMask;
      for (int sl = 0; sl < 2; sl++) {
        float sf = float(sl);
        vec2 sg = uv * vec2(220.0 + sf * 140.0, 124.0 + sf * 78.0);
        vec2 scell = floor(sg + vec2(sf * 37.0, sf * 19.0));
        float sh = hash(scell);
        float sdist = length(fract(sg) - 0.5 - (vec2(hash(scell + 3.1), hash(scell + 8.7)) - 0.5) * 0.55);
        float tw = 0.62 + 0.38 * sin(uTime * (1.8 + sf * 1.4) + sh * 94.0);
        float pt = step(0.992 - sf * 0.002, sh) * exp(-sdist * sdist * (85.0 + sf * 45.0)) * tw;
        vec3 starHue = mix(vec3(0.82, 0.90, 1.0), vec3(1.0, 0.92, 0.78), fract(sh * 73.1));
        starField += starHue * pt * (1.15 - sf * 0.45);
      }
      skyNight += starField * skyMask;
      skyNight = mix(skyNight, vec3(0.06, 0.09, 0.15) + vec3(0.08, 0.11, 0.16) * cloudLit, cloudMask * 0.45);
    }

    float dawnTint = smoothstep(6.0, 9.6, uHour) * (1.0 - smoothstep(9.6, 12.0, uHour)) * isWinter * 0.28;
    vec3 skyCol = skyNight;
    skyCol = mix(skyCol, skySunset, clamp(sunsetBand + dawnTint, 0.0, 1.0));
    skyCol = mix(skyCol, skyDay, isDaytime * (1.0 - sunsetBand * 0.35));

    float stormDim = smoothstep(1.5, 4.0, uWeather) * 0.35;
    skyCol = mix(skyCol, skyCol * 0.68 + vec3(0.18, 0.21, 0.25) * 0.32, stormDim * (1.0 - nightBand * 0.6));
    if (uWeather > 3.5 && uWeather < 4.5) {
      float flashSeed = floor(uTime * 0.7);
      float trig = step(0.84, fract(sin(flashSeed * 91.7) * 43758.5));
      float pulse = exp(-fract(uTime * 0.7) * 14.0) * trig;
      skyCol += vec3(0.82, 0.88, 1.0) * pulse * 0.55;
    }

    // 4) Photorealistic Sun Corona, Illuminated Textured Lunar Sphere, and Night-Only Teardrop Shooting Stars
    if (uWorldBlend > 0.02) {
      float clearSkyVis = 1.0 - smoothstep(2.0, 4.5, uWeather) * 0.78;

      float sunVis = (isDaytime + sunsetBand * 0.90) * uWorldBlend * clearSkyVis;
      if (sunVis > 0.01) {
        vec2 sp = vec2(sunPos.x * uAspect, sunPos.y);
        float dSun = length(aspUv - sp);
        // Atmospheric Mie scatter glow + crisp limb-darkened solar photosphere disc
        float core = smoothstep(0.024, 0.018, dSun);
        float mie = exp(-dSun * 14.0) * 0.65 + exp(-dSun * 4.2) * 0.26 + exp(-dSun * 1.6) * 0.10;
        vec3 sunColor = mix(vec3(1.0, 0.54, 0.26), vec3(1.0, 0.97, 0.88), isDaytime);
        skyCol += sunColor * (core * 1.1 + mie) * sunVis;
      }

      float moonVis = clamp(nightBand + sunsetBand * 0.35, 0.0, 1.0) * uWorldBlend * clearSkyVis;
      if (moonVis > 0.01) {
        vec2 mp = vec2(moonPos.x * uAspect, moonPos.y);
        vec2 mLocal = (aspUv - mp) / 0.028;
        float mR2 = dot(mLocal, mLocal);
        if (mR2 < 1.0) {
          float mz = sqrt(max(0.0, 1.0 - mR2));
          vec3 mNorm = vec3(mLocal.x, mLocal.y, mz);
          vec3 sunDir3 = normalize(vec3(-0.72, 0.34, 0.55));
          float ndotl = smoothstep(-0.06, 0.26, dot(mNorm, sunDir3));
          float maria = fbm(mLocal * 3.8 + vec2(2.4, 1.7));
          vec3 moonAlbedo = mix(vec3(0.58, 0.63, 0.70), vec3(0.95, 0.97, 1.0), smoothstep(0.35, 0.72, maria));
          float edgeAA = smoothstep(1.0, 0.86, mR2);
          // Lit crescent + subtle blue earthshine on the unlit limb
          vec3 moonLitCol = moonAlbedo * (0.08 + ndotl * 0.95);
          skyCol = mix(skyCol, moonLitCol + skyCol * 0.22, edgeAA * moonVis);
        }
        float dMoon = length(aspUv - mp);
        float mGlow = exp(-dMoon * 16.0) * 0.22 + exp(-dMoon * 4.5) * 0.08;
        skyCol += vec3(0.72, 0.85, 0.98) * mGlow * moonVis;
      }

      // Photorealistic Night-Only Shooting Stars (intermittent trajectories, pinpoint fiery head + tapered plasma wake)
      float meteorVis = smoothstep(0.45, 0.88, nightBand) * uWorldBlend * clearSkyVis;
      if (meteorVis > 0.02) {
        float slot = floor(uTime * 0.24);
        float slotT = fract(uTime * 0.24);
        float chance = fract(sin(slot * 127.1 + 19.3) * 43758.54);
        // Only spawn intermittently (~38% of windows) and streak rapidly over slotT 0.06..0.28
        if (chance > 0.62 && slotT > 0.06 && slotT < 0.28) {
          float mp = (slotT - 0.06) / 0.22;
          float sx0 = mix(0.18, uAspect * 0.88, fract(chance * 13.7));
          float sy0 = mix(0.56, 0.92, fract(chance * 29.1));
          float dirSign = fract(chance * 7.3) > 0.5 ? 1.0 : -1.0;
          vec2 mDir = normalize(vec2(dirSign * 0.92, -0.39));
          float travel = mp * 0.58;
          vec2 head = vec2(sx0, sy0) + mDir * travel;
          vec2 tail = head - mDir * (0.14 * sin(mp * 3.14159));

          float dSeg = segDist(aspUv, tail, head);
          float segLen = max(length(head - tail), 0.0001);
          float tailFrac = clamp(dot(aspUv - tail, normalize(head - tail)) / segLen, 0.0, 1.0);
          float halfWidth = mix(0.0003, 0.0022, tailFrac);
          float trailCore = exp(-(dSeg * dSeg) / (halfWidth * halfWidth + 0.0000006)) * pow(max(tailFrac, 0.0001), 1.65);
          float headFlash = exp(-length(aspUv - head) * 185.0) * 1.4;
          float env = sin(mp * 3.14159);
          vec3 meteorCol = mix(vec3(0.55, 0.88, 1.0), vec3(1.0, 0.97, 0.90), tailFrac);
          skyCol += meteorCol * (trailCore + headFlash) * env * meteorVis;
        }
      }
    }

    // 5) Photorealistic Nano Banana World Plate Compositing + True Normal-Mapped Fresnel Waves!
    vec3 col = skyCol;
    if (uWorldBlend > 0.01 && uBiome < 3.5 && uTexReady > 0.5) {
      // Aspect-fit (cover) plate coordinates cleanly
      float texAsp = 16.0 / 9.0;
      vec2 pUv = uv;
      if (uAspect > texAsp) {
        float sc = texAsp / uAspect;
        pUv.y = (uv.y - 0.5) * sc + 0.5;
      } else {
        float sc = uAspect / texAsp;
        pUv.x = (uv.x - 0.5) * sc + 0.5;
      }
      pUv += (uMouse - 0.5) * vec2(0.012, 0.006);

      // Perspective-accurate Ocean Water Zone (shoreHeight varies slightly per ocean/vista plate)
      float shoreLine = abs(uBiome - 2.0) < 0.3 ? 0.34 : 0.25;
      float rawWaterMask = abs(uBiome - 3.0) > 0.3 ? smoothstep(shoreLine, shoreLine - 0.05, pUv.y) : 0.0;
      float distDepth = clamp((shoreLine - pUv.y) / max(shoreLine, 0.01), 0.0, 1.0);
      float perspY = 1.0 / (distDepth + 0.085);

      // Directional Multi-Octave Ocean Wave Surface Normals (fine at horizon -> broader swells near camera)
      float w1 = sin(pUv.x * 16.0 + perspY * 5.2 - uTime * 1.85 + noise(vec2(pUv.x * 7.0, perspY)) * 2.5);
      float w2 = cos(pUv.x * 34.0 - perspY * 8.4 - uTime * 2.55 + noise(vec2(pUv.x * 14.0, perspY * 2.0)) * 2.2);
      float w3 = sin(pUv.x * 68.0 + perspY * 14.0 + uTime * 3.2) * 0.45;
      float waveGradX = (cos(pUv.x * 16.0 + perspY * 5.2 - uTime * 1.85) * 0.45 + w2 * 0.35 + w3 * 0.2) * rawWaterMask;
      float waveGradY = (w1 * 0.55 + w2 * 0.35 + w3 * 0.25) * rawWaterMask;

      // Interactive concentric water ripples driven by pointer trail over the bottom ocean!
      float rippleDispX = 0.0;
      float rippleDispY = 0.0;
      float rippleGlint = 0.0;
      if (rawWaterMask > 0.02 && uMobile < 0.5) {
        for (int i = 0; i < 6; i++) {
          vec4 tp = uTrail[i];
          if (tp.w > 0.01) {
            vec2 rDiff = vec2((uv.x - tp.x) * uAspect, (uv.y - tp.y) * 1.35);
            float rDist = length(rDiff);
            float ageRadius = (1.0 - tp.w) * 0.24;
            float ringEnv = exp(-pow((rDist - ageRadius) / 0.055, 2.0)) * tp.w;
            float ringOsc = sin((rDist - ageRadius) * 85.0 - uTime * 4.5);
            vec2 rDir = normalize(rDiff + vec2(0.0001));
            rippleDispX += rDir.x * ringOsc * ringEnv;
            rippleDispY += rDir.y * ringOsc * ringEnv;
            rippleGlint += max(0.0, ringOsc) * ringEnv;
          }
        }
      }

      // Interactive Meadow Grass Wind Sway + Cursor Breeze Parting (active on Land biome)
      float isLandBiome = 1.0 - smoothstep(0.0, 0.4, abs(uBiome - 3.0));
      vec2 grassDisp = vec2(0.0);
      if (isLandBiome > 0.02 && pUv.y < 0.48) {
        float gMask = smoothstep(0.48, 0.10, pUv.y) * isLandBiome;
        float windGust = sin(pUv.x * 20.0 - uTime * 2.2 + noise(pUv * 9.0) * 3.2) * 0.0045
                       + cos(pUv.x * 46.0 - uTime * 3.4) * 0.0022;
        vec2 gDiff = vec2((uv.x - uMouse.x) * uAspect, uv.y - uMouse.y);
        float gDist = length(gDiff);
        float cursorBreeze = smoothstep(0.18, 0.01, gDist);
        grassDisp.x = (windGust + normalize(gDiff + vec2(0.0001)).x * cursorBreeze * 0.024) * gMask;
        grassDisp.y = -cursorBreeze * 0.008 * gMask;
      }

      // Live optical liquid refraction across ocean swells, ripples & interactive meadow grass
      vec2 waterDisp = vec2(
        waveGradX * 0.0028 + rippleDispX * 0.0095,
        waveGradY * 0.0046 + rippleDispY * 0.0125
      ) * smoothstep(0.0, 0.16, distDepth) * rawWaterMask;
      vec3 rawPhoto = texture2D(uWorldTex, clamp(pUv + waterDisp + grassDisp, 0.001, 0.999)).rgb;

      // Refine water mask so rocky headland cliffs intersecting water aren't lit like flat ocean
      float skyOrRockCut = smoothstep(0.08, 0.32, rawPhoto.b + rawPhoto.g * 0.5 - rawPhoto.r * 0.7);
      float isWaterBand = rawWaterMask * mix(0.45, 1.0, skyOrRockCut);

      // Sky vs Terrain separation mask using photo blue/luminance + height curve
      float photoLum = dot(rawPhoto, vec3(0.299, 0.587, 0.114));
      float isBrightSkyPixel = smoothstep(0.58, 0.82, photoLum) * smoothstep(0.28, 0.56, pUv.y);
      float upperFade = 1.0 - smoothstep(0.36, 0.56, pUv.y);
      float terrainMask = clamp(max(1.0 - isBrightSkyPixel, 0.0) * (1.0 - smoothstep(0.45, 0.62, pUv.y)), 0.0, 1.0);
      terrainMask = max(terrainMask, smoothstep(0.24, 0.12, pUv.y));

      // Physically re-grade photo terrain by live Season, Time of Day, Sunset & Night Moonlight
      vec3 graded = rawPhoto;

      if (isAutumn > 0.15) {
        float greenness = clamp((rawPhoto.g - rawPhoto.r) * 3.0, 0.0, 1.0);
        graded = mix(graded, vec3(graded.r * 1.25 + 0.08, graded.g * 0.88, graded.b * 0.52), greenness * isAutumn * 0.85);
      }
      if (isWinter > 0.15) {
        float snowLuma = smoothstep(0.42, 0.72, photoLum);
        vec3 frostCol = mix(graded * vec3(0.88, 0.93, 1.04), vec3(0.93, 0.96, 1.0), snowLuma * 0.55);
        graded = mix(graded, frostCol, isWinter * 0.78);
      }
      if (isMonsoon > 0.15) {
        graded = mix(graded, graded * vec3(0.76, 0.88, 0.86), isMonsoon * 0.55);
      }

      // Diurnal lighting: Sunset golden warm bounce -> Night deep moonlight tint
      graded = mix(graded, graded * vec3(1.14, 0.76, 0.62) + vec3(0.08, 0.03, 0.02), sunsetBand * 0.68);
      graded = mix(graded, graded * vec3(0.18, 0.25, 0.36), nightBand * 0.90);

      // Aerial perspective horizon mist blending distant ridges cleanly into live sky!
      float ridgeHaze = smoothstep(0.18, 0.48, pUv.y) * (0.28 + isWinter * 0.12 + smoothstep(1.0, 3.0, uWeather) * 0.35);
      graded = mix(graded, skyCol, clamp(ridgeHaze * (1.0 - upperFade * 0.45), 0.0, 0.72));

      // Physically-Based Ocean Wave Fresnel Reflection & Sparkling Specular Glint Path
      if (isWaterBand > 0.04) {
        vec3 waveNormal = normalize(vec3(waveGradX * 0.26 + rippleDispX * 0.42, 1.0, waveGradY * 0.40 + rippleDispY * 0.48));
        vec3 viewDir = normalize(vec3((uv.x - 0.5) * 0.8, 0.32 + distDepth * 0.65, 1.0));
        float fresnel = pow(max(clamp(1.0 - max(dot(viewDir, waveNormal), 0.0), 0.0, 1.0), 0.0001), 3.0);
        // Reflect overhead sky colors across angled wave facets
        vec3 skyRefl = mix(skyCol * 0.95, graded, 0.32);
        graded = mix(graded, skyRefl, fresnel * 0.48 * isWaterBand);

        // Anisotropic sunlight / moonlight glitter facets dancing on real wave peaks + ripple crests
        vec2 activeLight = isDaytime + sunsetBand * 0.5 > 0.35 ? sunPos : moonPos;
        float spread = mix(0.045, 0.18, distDepth);
        float pathMask = exp(-pow((uv.x - activeLight.x) / spread, 2.0));
        float facetSpark = smoothstep(0.40, 0.94, waveGradY * 0.5 + 0.5) * smoothstep(0.35, 0.95, waveGradX * 0.5 + 0.5);
        float sharpGlint = pow(max(facetSpark, 0.001), 3.8) * pathMask * isWaterBand;
        vec3 glintCol = isDaytime + sunsetBand * 0.5 > 0.35
          ? mix(vec3(1.0, 0.72, 0.38), vec3(1.0, 0.98, 0.90), isDaytime)
          : vec3(0.86, 0.94, 1.0);
        graded += glintCol * (sharpGlint * 1.15 + rippleGlint * 0.26 * isWaterBand) * (1.0 - stormDim * 0.5);

        // Subtle wind-capillary surface crest shimmer
        float crest = smoothstep(0.76, 0.98, waveGradY * 0.6 + w3 * 0.4) * (1.0 - nightBand * 0.75);
        graded += vec3(0.92, 0.97, 1.0) * crest * 0.09 * isWaterBand * smoothstep(0.04, 0.35, distDepth);
      }

      col = mix(col, graded, terrainMask * uWorldBlend);
    }

    // 5b) Empty-Sky Delicate Breeze Wind Ribbons Following Fast Cursor Motion
    if (skyWindRibbon > 0.005 && uWorldBlend > 0.05) {
      float openSkyWeight = smoothstep(0.18, 0.42, uv.y) * (1.0 - cloudMask * 0.55);
      vec3 windRibbonCol = mix(vec3(0.95, 0.98, 1.0), vec3(0.74, 0.88, 1.0), nightBand);
      col += windRibbonCol * clamp(skyWindRibbon * 0.26, 0.0, 0.35) * openSkyWeight * uWorldBlend;
    }

    // 5c) Morning Butterflies (Day), Night Fireflies (Night), and Falling Autumn Leaves!
    if (uWorldBlend > 0.05 && uBiome < 3.6 && uWeather < 2.4) {
      float dayBio = clamp(isDaytime + sunsetBand * 0.4, 0.0, 1.0) * (1.0 - isWinter * 0.75);
      if (dayBio > 0.12) {
        for (int bi = 0; bi < 5; bi++) {
          float bf = float(bi);
          vec2 home = vec2(
            fract(0.14 + bf * 0.19 + sin(uTime * 0.28 + bf * 2.1) * 0.08 + uTime * 0.018),
            0.12 + bf * 0.045 + sin(uTime * 1.9 + bf * 3.7) * 0.03
          );
          vec2 mD = vec2((home.x - uMouse.x) * uAspect, home.y - uMouse.y);
          float mDist = length(mD);
          if (mDist < 0.16) {
            home += normalize(mD + vec2(0.0001)) * (0.16 - mDist) * 0.65;
          }
          vec2 bPos = vec2(home.x * uAspect, home.y);
          vec2 dB = aspUv - bPos;
          float flap = max(0.22, abs(sin(uTime * (13.5 + bf * 1.8) + bf)));
          float dLeft = length(vec2((dB.x + 0.0045 * flap) / (0.0055 * flap), (dB.y - abs(dB.x) * 0.35) / 0.0065));
          float dRight = length(vec2((dB.x - 0.0045 * flap) / (0.0055 * flap), (dB.y - abs(dB.x) * 0.35) / 0.0065));
          float wing = smoothstep(1.0, 0.35, min(dLeft, dRight));
          vec3 wingCol = bf < 1.5 ? vec3(1.0, 0.60, 0.16) : (bf < 3.5 ? vec3(0.36, 0.84, 1.0) : vec3(0.86, 0.96, 0.45));
          col = mix(col, wingCol, wing * 0.92 * dayBio * uWorldBlend);
        }
      }

      if (nightBand > 0.25) {
        for (int fi = 0; fi < 12; fi++) {
          float ff = float(fi);
          vec2 fPos = vec2(
            fract(hash(vec2(ff, 3.1)) + sin(uTime * 0.35 + ff * 2.4) * 0.05),
            0.06 + hash(vec2(ff, 7.7)) * 0.38 + cos(uTime * 0.48 + ff * 1.9) * 0.03
          );
          vec2 fD = vec2((fPos.x - uMouse.x) * uAspect, fPos.y - uMouse.y);
          float fLen = length(fD);
          if (fLen < 0.14) {
            fPos += normalize(fD + vec2(0.0001)) * (0.14 - fLen) * 0.5;
          }
          float dFly = length(aspUv - vec2(fPos.x * uAspect, fPos.y));
          float pulse = pow(0.5 + 0.5 * sin(uTime * (2.2 + mod(ff, 3.0) * 0.6) + ff * 4.1), 2.0);
          float glow = exp(-dFly * 180.0) * 1.15 + exp(-dFly * 52.0) * 0.28;
          col += vec3(0.82, 0.99, 0.42) * glow * pulse * nightBand * uWorldBlend;
        }
      }

      if (isAutumn > 0.25) {
        for (int li = 0; li < 6; li++) {
          float lf = float(li);
          float lx = fract(hash(vec2(lf, 11.3)) + uTime * 0.045 + sin(uTime * 1.2 + lf) * 0.03);
          float ly = fract(1.0 - (hash(vec2(lf, 5.7)) + uTime * (0.09 + lf * 0.015)));
          vec2 lDiff = vec2((lx - uMouse.x) * uAspect, ly - uMouse.y);
          float lD = length(lDiff);
          if (lD < 0.16) {
            lx += normalize(lDiff + vec2(0.0001)).x * (0.16 - lD) * 0.45;
          }
          float dLeaf = length((aspUv - vec2(lx * uAspect, ly)) * vec2(1.0, 1.8));
          float leaf = smoothstep(0.0065, 0.0025, dLeaf);
          vec3 leafCol = mod(lf, 2.0) < 0.5 ? vec3(0.92, 0.44, 0.14) : vec3(0.98, 0.72, 0.20);
          col = mix(col, leafCol, leaf * 0.9 * isAutumn * (1.0 - nightBand * 0.65) * uWorldBlend);
        }
      }
    }

    // 6) Photorealistic Multi-Layer Weather Particles (Cursor-Scattering Rain + Swirling Snow + Mist)
    if (uWorldBlend > 0.04) {
      vec2 curDiff = vec2((uv.x - uMouse.x) * uAspect, uv.y - uMouse.y);
      float curDist = length(curDiff);
      vec2 curDir = normalize(curDiff + vec2(0.0001));

      if (abs(uWeather - 2.0) < 0.45) {
        // Interactive mist parting gently around pointer
        float mistClear = uMobile > 0.5 ? 0.0 : smoothstep(0.16, 0.02, curDist) * 0.45;
        float m1 = uMobile > 0.5 ? fbm2(uv * vec2(3.2, 5.0) + vec2(uTime * 0.04, 0.0)) : fbm(uv * vec2(3.2, 5.0) + vec2(uTime * 0.04, 0.0));
        float mist = smoothstep(0.60, 0.02, uv.y) * (0.30 + 0.32 * m1) * (1.0 - mistClear);
        col = mix(col, vec3(0.89, 0.92, 0.95) * mix(1.0, 0.30, nightBand), mist * uWorldBlend);
      } else if (uWeather > 2.5 && uWeather < 4.5) {
        // Rain scatters & deflects outward around the moving cursor!
        float rainClear = uMobile > 0.5 ? 1.0 : smoothstep(0.035, 0.125, curDist);
        float scatterAmt = uMobile > 0.5 ? 0.0 : smoothstep(0.16, 0.015, curDist);
        vec2 rainUv = uv + curDir * scatterAmt * 0.035;

        float wind = 0.095 * rainUv.y;
        float rainAcc = 0.0;
        for (int layer = 0; layer < 3; layer++) {
          if (uMobile > 0.5 && layer == 2) break;
          float lf = float(layer);
          float scaleX = 52.0 + lf * 38.0;
          float scaleY = 7.5 + lf * 5.0;
          float speed = 11.5 + lf * 4.2;
          vec2 rUv = vec2((rainUv.x + wind + lf * 0.17) * scaleX, rainUv.y * scaleY + uTime * speed);
          vec2 cell = floor(rUv);
          float rnd = hash(cell + vec2(lf * 13.7, lf * 7.1));
          vec2 f = fract(rUv);
          float activeDrop = step(0.84 - lf * 0.03, rnd);
          float xDist = abs(f.x - 0.5 - (rnd - 0.5) * 0.25);
          float streakThick = smoothstep(0.08 - lf * 0.018, 0.008, xDist);
          float headTail = smoothstep(0.05, 0.55, f.y) * smoothstep(0.98, 0.60, f.y);
          rainAcc += activeDrop * streakThick * headTail * (0.22 - lf * 0.045);
        }
        // Subtle scattered droplets right on the deflection rim
        float splashRim = exp(-pow((curDist - 0.075) / 0.025, 2.0)) * 0.22;
        vec3 rainTint = mix(vec3(0.78, 0.86, 0.95), vec3(0.42, 0.54, 0.68), nightBand);
        col += rainTint * (rainAcc * mix(0.25, 1.0, rainClear) + splashRim * rainAcc) * uWorldBlend;

        // Subtle splash glints on ocean/lake water during rain
        if (uv.y < 0.24 && abs(uBiome - 3.0) > 0.3) {
          vec2 spUv = vec2(uv.x * 48.0, uv.y * 28.0);
          vec2 sc = floor(spUv);
          float sr = hash(sc);
          float phase = fract(uTime * 1.8 + sr * 6.28);
          float ringDist = length(fract(spUv) - 0.5);
          float splash = step(0.82, sr) * smoothstep(0.05, 0.0, abs(ringDist - phase * 0.42)) * (1.0 - phase);
          col += rainTint * splash * 0.28 * uWorldBlend;
        }
      } else if (uWeather > 4.5 || uHoliday > 0.04) {
        // Snow swirls and scatters outward smoothly around pointer turbulence (active in Snow OR Holiday mode!)
        float snowStrength = max(step(4.5, uWeather), uHoliday * (uWeather > 2.5 ? 0.25 : 0.72));
        float snowPush = smoothstep(0.18, 0.015, curDist);
        vec2 swirl = vec2(-curDir.y, curDir.x);
        vec2 snowUv = uv - (curDir * 0.032 + swirl * 0.024) * snowPush;

        float snowAcc = 0.0;
        for (int layer = 0; layer < 3; layer++) {
          if (uMobile > 0.5 && layer == 2) break;
          float lf = float(layer);
          float gridScale = 26.0 - lf * 7.5;
          float fallSpeed = 0.85 + lf * 0.52;
          float sway = sin(uTime * (0.8 + lf * 0.3) + snowUv.y * 4.5 + lf * 2.1) * (0.28 + lf * 0.18);
          vec2 sUv = snowUv * vec2(gridScale * uAspect, gridScale) + vec2(sway, uTime * fallSpeed);
          vec2 cell = floor(sUv);
          float rnd = hash(cell + vec2(lf * 19.3, lf * 31.7));
          vec2 jitter = vec2(hash(cell + 1.3), hash(cell + 7.9)) * 0.48 - 0.24;
          float d = length(fract(sUv) - 0.5 - jitter);
          float sizeRadius = 0.14 + lf * 0.08;
          float flake = step(0.88 + lf * 0.03, rnd) * exp(- (d * d) / (sizeRadius * sizeRadius * 0.32));
          snowAcc += flake * (0.34 + (2.0 - lf) * 0.14);
        }
        vec3 snowTint = mix(vec3(0.97, 0.99, 1.0), vec3(0.68, 0.78, 0.92), nightBand * 0.75);
        col += snowTint * clamp(snowAcc, 0.0, 0.95) * snowStrength * uWorldBlend;
      }
    }

    col = mix(col, vec3(1.0, 1.0, 1.0), clamp(uWhiteOverride, 0.0, 1.0));

    if (uPeelProgress > 0.001 && uPeelProgress < 0.999) {
      vec2 p = vec2((uv.x - 1.0) * uAspect, uv.y);
      vec2 dir = normalize(vec2(-uAspect, 1.08));
      vec2 tang = vec2(-dir.y, dir.x);
      float maxSpan = length(vec2(uAspect, 1.0)) * 1.14;
      float foldPos = mix(-0.08, maxSpan + 0.32, uPeelProgress);
      float perp = dot(p, tang);
      float d = foldPos - dot(p, dir) - 0.055 * (perp * perp);

      float rCurl = 0.24;
      if (d < 0.0) {
        float preShadow = smoothstep(-0.09, 0.0, d);
        col = mix(col, col * 0.86, preShadow * 0.26);
      } else if (d <= rCurl) {
        float phase = (d / rCurl) * 3.14159265;
        float cyl = sin(phase);
        vec3 creamBack = mix(vec3(0.89, 0.875, 0.845), vec3(0.99, 0.985, 0.97), cyl);
        float edgeCrease = smoothstep(rCurl - 0.018, rCurl, d);
        col = mix(creamBack, vec3(0.83, 0.815, 0.785), edgeCrease * 0.55);
      } else {
        float dropShadow = smoothstep(rCurl + 0.19, rCurl, d);
        col = mix(vec3(1.0), vec3(0.84, 0.86, 0.89), dropShadow * 0.36);
      }
    } else if (uPeelProgress >= 0.999) {
      col = vec3(1.0);
    }

    vec3 portalNight = mix(nightBot, nightTop, liqUv.y) + auroraCol * auroraBand * 0.42 + starField * 0.85 * smoothstep(0.15, 0.9, uv.y);
    col = mix(col, portalNight, clamp(uDarkOverride, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SECTION_IDS = [
  "hero",
  "why-custom",
  "services-intro",
  "work",
  "laptop-portal",
  "experience",
  "skills-rock",
  "education-certs",
  "connections-hub",
  "craft",
  "process",
  "contact",
] as const;

export function SkyStudioStage({
  skyState,
  worldConfig = DEFAULT_HERO_WORLD,
  holidayMode = true,
  workView,
  danceStyle,
  orbitPullCount,
  onAvatarReady,
  onAutoPhaseChange,
  onSkyValueChange,
  onSkyHourChange,
}: {
  skyState: SkyState;
  worldConfig?: HeroWorldConfig;
  holidayMode?: boolean;
  workView: "orbit" | "grid";
  danceStyle: DanceStyle;
  orbitPullCount: number;
  onAvatarReady?: () => void;
  onAutoPhaseChange?: (phase: "day" | "sunset" | "night") => void;
  onSkyValueChange?: (uState: number) => void;
  onSkyHourChange?: (hour24: number) => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const skyModeRef = useRef<SkyState>(skyState);
  const worldRef = useRef<HeroWorldConfig>(worldConfig);
  const holidayRef = useRef<boolean>(holidayMode);
  const workViewRef = useRef(workView);
  const danceStyleRef = useRef<DanceStyle>(danceStyle);
  const orbitPullTimeRef = useRef(0);
  const onReadyRef = useRef(onAvatarReady);
  const onPhaseRef = useRef(onAutoPhaseChange);
  const onSkyValRef = useRef(onSkyValueChange);
  const onSkyHourRef = useRef(onSkyHourChange);
  const lastPhaseRef = useRef<"day" | "sunset" | "night">("day");

  useEffect(() => {
    skyModeRef.current = skyState;
  }, [skyState]);

  useEffect(() => {
    worldRef.current = worldConfig;
  }, [worldConfig]);

  useEffect(() => {
    holidayRef.current = holidayMode;
  }, [holidayMode]);

  useEffect(() => {
    workViewRef.current = workView;
  }, [workView]);

  useEffect(() => {
    danceStyleRef.current = danceStyle;
  }, [danceStyle]);

  useEffect(() => {
    if (orbitPullCount > 0) {
      orbitPullTimeRef.current = performance.now();
    }
  }, [orbitPullCount]);

  useEffect(() => {
    onReadyRef.current = onAvatarReady;
  }, [onAvatarReady]);

  useEffect(() => {
    onPhaseRef.current = onAutoPhaseChange;
  }, [onAutoPhaseChange]);

  useEffect(() => {
    onSkyValRef.current = onSkyValueChange;
  }, [onSkyValueChange]);

  useEffect(() => {
    onSkyHourRef.current = onSkyHourChange;
  }, [onSkyHourChange]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        36,
        container.clientWidth / Math.max(container.clientHeight, 1),
        0.1,
        100
      );
      camera.position.set(0, 0.06, 4.55);

      const isTouchOrSmall =
        window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, isTouchOrSmall ? 1.35 : 1.25)
      );
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.autoClear = false;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      // Load Nano Banana photorealistic landscape textures into WebGL
      const texLoader = new THREE.TextureLoader();
      const plateUrls = {
        vista: "/worlds/vista_alpine_sea.jpg",
        winter: "/worlds/winter_mountains.jpg",
        sea: "/worlds/ocean_horizon.jpg",
        land: "/worlds/green_meadows.jpg",
      };
      const loadedPlates: Partial<Record<keyof typeof plateUrls, THREE.Texture>> = {};
      const dummyTex = new THREE.DataTexture(new Uint8Array([120, 140, 160, 255]), 1, 1);
      dummyTex.needsUpdate = true;

      // Load initial coastal landscape immediately for instant first paint; defer remaining 3 plates
      const loadPlate = (k: keyof typeof plateUrls) => {
        if (loadedPlates[k]) return;
        texLoader.load(plateUrls[k], (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          loadedPlates[k] = tex;
        });
      };
      loadPlate("vista");
      const deferredPlateTimer = window.setTimeout(() => {
        loadPlate("winter");
        loadPlate("sea");
        loadPlate("land");
      }, isTouchOrSmall ? 2800 : 1400);

      const bgScene = new THREE.Scene();
      const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const trailVecs = Array.from({ length: 6 }, () => new THREE.Vector4(0.5, 0.15, 0, 0));
      const skyUniforms = {
        uTime: { value: 0 },
        uState: { value: 0 },
        uHour: { value: 10.5 },
        uSeason: { value: 0 },
        uWeather: { value: 0 },
        uBiome: { value: 0 },
        uWorldBlend: { value: 1 },
        uWhiteOverride: { value: 0 },
        uDarkOverride: { value: 0 },
        uPeelProgress: { value: 0 },
        uAspect: { value: container.clientWidth / Math.max(container.clientHeight, 1) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uTrail: { value: trailVecs },
        uWorldTex: { value: dummyTex as THREE.Texture },
        uTexReady: { value: 0 },
        uHoliday: { value: holidayRef.current ? 1 : 0 },
        uMobile: { value: isTouchOrSmall ? 1 : 0 },
      };
      const bgMat = new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: skyUniforms,
        depthWrite: false,
      });
      bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat));

      const disposeEnv = attachStudioEnvironment(renderer, scene, 0.72);
      const hemiLight = new THREE.HemisphereLight(0xf3f7ff, 0x45433c, 1.35);
      scene.add(hemiLight);
      const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.25);
      keyLight.position.set(4.5, 6.5, 5.5);
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0xc7dcf7, 0.95);
      fillLight.position.set(-5, 2.5, 4);
      scene.add(fillLight);
      const rimLight = new THREE.PointLight(0xcee49f, 1.75, 18);
      rimLight.position.set(-3.2, 2.8, -2.6);
      scene.add(rimLight);

      const avatar = loadSakthiGLBAvatar(() => {
        onReadyRef.current?.();
      });
      scene.add(avatar.root);

      const craftIsland = createDesignCraftIsland();
      scene.add(craftIsland);

      const heroLaptop = createHeroLaptop();
      scene.add(heroLaptop);

      const groundShadow = createContactShadow();
      scene.add(groundShadow);

      const studioDesk = createStudioDeskSetup();
      scene.add(studioDesk);

      const laptop = createLaptopPortal();
      scene.add(laptop.group);

      const rockSeat = createRockSeat();
      scene.add(rockSeat);

      const whiteboard = createStudioWhiteboard();
      scene.add(whiteboard.group);

      const holidayTree = createChristmasTree(true);
      holidayTree.group.visible = false;
      scene.add(holidayTree.group);

      const heroRightGifts = createGiftCluster();
      heroRightGifts.visible = false;
      scene.add(heroRightGifts);

      let sectionBounds: { id: string; top: number; height: number }[] = [];
      const measureSections = () => {
        const sy = window.scrollY;
        sectionBounds = SECTION_IDS.map((id) => {
          const el = document.getElementById(id);
          if (!el) return { id, top: 0, height: 1 };
          const r = el.getBoundingClientRect();
          return { id, top: r.top + sy, height: Math.max(r.height, 1) };
        });
      };
      measureSections();

      let measureRaf = 0;
      const scheduleMeasure = () => {
        if (measureRaf) return;
        measureRaf = requestAnimationFrame(() => {
          measureRaf = 0;
          measureSections();
        });
      };

      const ro = new ResizeObserver(scheduleMeasure);
      ro.observe(document.body);
      window.addEventListener("resize", scheduleMeasure, { passive: true });

      const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, lastDistTime: 0, lastActiveTime: 0 };
      let trailIdx = 0;
      const onPointerMove = (e: PointerEvent) => {
        const nx = e.clientX / Math.max(window.innerWidth, 1);
        const ny = e.clientY / Math.max(window.innerHeight, 1);
        const speed = Math.hypot(nx - mouse.x, ny - mouse.y);
        mouse.x = nx;
        mouse.y = ny;

        const now = performance.now();
        if (speed > 0.0015) {
          mouse.lastActiveTime = now;
        }
        if (now - mouse.lastDistTime > 28 && speed > 0.002) {
          mouse.lastDistTime = now;
          trailVecs[trailIdx].set(nx, 1 - ny, speed * 8, 1.0);
          trailIdx = (trailIdx + 1) % trailVecs.length;
        }
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      let vpW = container.clientWidth || window.innerWidth;
      const onResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth;
        const h = Math.max(container.clientHeight, 1);
        vpW = w;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        skyUniforms.uAspect.value = w / h;
        renderer.setSize(w, h);
        measureSections();
      };
      window.addEventListener("resize", onResize);

      const damp = (cur: number, target: number, lambda: number, dt: number) =>
        cur + (target - cur) * (1 - Math.exp(-lambda * dt));
      // Shortest-arc circular 24h angular damping so midnight 23.99 -> 0.00 wraps forward seamlessly
      const dampHour24 = (cur: number, target: number, lambda: number, dt: number) => {
        const diff = ((target - cur + 36) % 24) - 12;
        const next = cur + diff * (1 - Math.exp(-lambda * dt));
        return ((next % 24) + 24) % 24;
      };
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
      const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
      const smoothstep = (e0: number, e1: number, x: number) => {
        const t = clamp01((x - e0) / Math.max(e1 - e0, 0.0001));
        return t * t * (3 - 2 * t);
      };

      const getStage = () => {
        if (sectionBounds.length === 0) return { idx: 0, prog: 0 };
        const sy = window.scrollY;
        const vh = Math.max(window.innerHeight, 1);

        // Pre-trigger non-sticky sections (#education-certs, #connections-hub) early as header enters!
        for (let i = 0; i < sectionBounds.length; i++) {
          const b = sectionBounds[i];
          const nextTop =
            i + 1 < sectionBounds.length ? sectionBounds[i + 1].top : b.top + b.height;
          const enterLead = i === 7 || i === 8 ? vh * 0.36 : 0;
          const nextLead = i + 1 === 7 || i + 1 === 8 ? vh * 0.36 : 0;
          const start = b.top - enterLead;
          const end = nextTop - nextLead;
          const span = Math.max(end - start, 1);
          if (sy >= start && sy < end) {
            return { idx: i, prog: clamp01((sy - start) / span) };
          }
        }
        if (sy < sectionBounds[0].top) return { idx: 0, prog: 0 };
        return { idx: sectionBounds.length - 1, prog: 1 };
      };

      const seasonIdxMap = { spring: 0, summer: 1, monsoon: 2, autumn: 3, winter: 4 } as const;
      const weatherIdxMap = { clear: 0, cloudy: 1, mist: 2, rain: 3, thunder: 4, snow: 5 } as const;
      const biomeIdxMap = { vista: 0, mountains: 1, sea: 2, land: 3, sky: 4 } as const;

      let lastTime = performance.now();
      const cycleStartSec = lastTime * 0.001;
      let smoothDark = 0;
      let smoothWhite = 0;
      let smoothPeel = 0;
      let smoothWorldBlend = 1;
      let lastClockCheck = 0;
      let cachedLiveHour = 12;
      let lastSentSv = -1;
      let lastSentMin = -1;
      const _cWarmKey = new THREE.Color(0xffb578);
      const _cNightKey = new THREE.Color(0xa5c8ff);
      const _cWarmFill = new THREE.Color(0xd8b4fe);
      const _cNightFill = new THREE.Color(0x64748b);
      const _cWarmRim = new THREE.Color(0xfdba74);

      const animate = (now: number) => {
        rafId = requestAnimationFrame(animate);
        const dt = Math.min((now - lastTime) * 0.001, 0.05);
        lastTime = now;
        const t = now * 0.001;

        for (let i = 0; i < trailVecs.length; i++) {
          trailVecs[i].w = Math.max(0, trailVecs[i].w - dt * 0.72);
        }

        mouse.sx = damp(mouse.sx, mouse.x, 8, dt);
        mouse.sy = damp(mouse.sy, mouse.y, 8, dt);
        skyUniforms.uTime.value = t;
        skyUniforms.uMouse.value.set(mouse.sx, 1 - mouse.sy);

        const wc = worldRef.current;
        const mode = skyModeRef.current;

        // Bind matching Nano Banana photorealistic plate texture
        const plateKey: keyof typeof plateUrls =
          wc.biome === "sea"
            ? "sea"
            : wc.biome === "land"
            ? "land"
            : wc.biome === "mountains" || wc.season === "winter"
            ? "winter"
            : "vista";
        const activePlate = loadedPlates[plateKey] ?? loadedPlates.vista;
        if (!loadedPlates[plateKey] && plateKey !== "vista") {
          loadPlate(plateKey);
        }
        if (activePlate) {
          skyUniforms.uWorldTex.value = activePlate;
          skyUniforms.uTexReady.value = 1;
        }

        let targetHour = 9.0;
        let isContinuousAuto = false;
        if (wc.timeMode === "live") {
          if (now - lastClockCheck > 2000) {
            lastClockCheck = now;
            const loc = WORLD_LOCATIONS.find((l) => l.id === wc.locationId);
            cachedLiveHour = getZonedDecimalHour(loc?.timeZone ?? null);
          }
          targetHour = cachedLiveHour;
        } else if (wc.timeMode === "manual") {
          targetHour = wc.manualHour;
        } else if (mode === "auto") {
          // True unhurried forward 24h Earth rotation (72s per full Day -> Sunset -> Night -> Dawn -> Day cycle)
          isContinuousAuto = true;
          const cycleSec = 72.0;
          const elapsed = Math.max(0, t - cycleStartSec);
          targetHour = (10.5 + (elapsed / cycleSec) * 24.0) % 24.0;
        }

        if (wc.timeMode === "auto" && mode !== "auto") {
          targetHour = mode === "day" ? 12.2 : mode === "sunset" ? 18.1 : 22.4;
        }

        // Direct smooth advance in auto mode so celestial motion stays forward & calm; gentle ~2.2s crossfade on manual clicks
        skyUniforms.uHour.value = isContinuousAuto
          ? dampHour24(skyUniforms.uHour.value, targetHour, 2.4, dt)
          : dampHour24(skyUniforms.uHour.value, targetHour, 1.45, dt);

        const curH = skyUniforms.uHour.value;
        let desiredSky = 0;
        if (curH >= 16.8 && curH <= 19.3) {
          desiredSky = curH < 18.0 ? smoothstep(16.8, 18.0, curH) : 1.0 + smoothstep(18.0, 19.3, curH);
        } else if (curH > 19.3 || curH < 5.5) {
          desiredSky = 2.0;
        } else if (curH >= 5.5 && curH < 8.0) {
          desiredSky = curH < 6.4 ? 2.0 - smoothstep(5.5, 6.4, curH) : 1.0 - smoothstep(6.4, 8.0, curH);
        } else {
          desiredSky = 0.0;
        }

        skyUniforms.uState.value = damp(skyUniforms.uState.value, desiredSky, 1.65, dt);
        skyUniforms.uSeason.value = damp(skyUniforms.uSeason.value, seasonIdxMap[wc.season], 3.2, dt);
        skyUniforms.uWeather.value = damp(skyUniforms.uWeather.value, weatherIdxMap[wc.weather], 3.2, dt);
        skyUniforms.uBiome.value = biomeIdxMap[wc.biome];

        const sv = skyUniforms.uState.value;
        if (Math.abs(sv - lastSentSv) > 0.002) {
          lastSentSv = sv;
          onSkyValRef.current?.(sv);
        }
        const curMin = Math.floor(curH * 60);
        if (curMin !== lastSentMin) {
          lastSentMin = curMin;
          onSkyHourRef.current?.(curH);
        }
        const phase: "day" | "sunset" | "night" =
          sv < 0.72 ? "day" : sv < 1.38 ? "sunset" : "night";
        if (phase !== lastPhaseRef.current) {
          lastPhaseRef.current = phase;
          onPhaseRef.current?.(phase);
        }

        const { idx, prog } = getStage();
        const isMobile = vpW < 768;
        const isStacked = vpW < 1024;
        const mobileScale = isMobile ? 0.56 : isStacked ? 0.72 : 1.0;
        const baseCamZ = isMobile ? 5.75 : isStacked ? 5.1 : 4.55;

        let pose: AvatarPose = "hero_calm";
        let targetFacingY: number | undefined = undefined;
        let scrub = 0;
        let showAvatar = true;
        let targetX = 0;
        let targetY = -1.08;
        let targetZ = 0.05;
        let targetScale = 1.26 * mobileScale;
        let camX = 0;
        let camY = 0.06;
        let camZ = baseCamZ;
        let camRotX = 0;
        let targetDark = 0;
        let targetWhite = 0;
        let targetPeel = 0;
        let targetWorldBlend = idx === 0 ? 1.0 : 0.0;

        craftIsland.visible = false;
        heroLaptop.visible = false;
        groundShadow.visible = false;
        studioDesk.visible = false;
        laptop.group.visible = false;
        rockSeat.visible = false;
        whiteboard.group.visible = false;
        holidayTree.group.visible = false;
        heroRightGifts.visible = false;

        const isHoliday = holidayRef.current;
        skyUniforms.uHoliday.value = damp(skyUniforms.uHoliday.value, isHoliday ? 1.0 : 0.0, 4.0, dt);

        let shadowScale = 1.0;

        if (idx === 0) {
          // ACT 1 HERO: Corner Sky-Gazing mode faces outward toward the horizon sky & mountains!
          const bob = Math.sin(t * 1.1) * 0.014;
          const cursorActive = now - mouse.lastActiveTime < 1550;
          if (prog < 0.24) {
            if (wc.cornerGaze) {
              // Small companion scale in bottom-right corner seated cleanly unclipped facing outward at mountains & sky!
              pose = "hero_sit";
              targetFacingY = Math.PI * 0.84;
              const cx = isMobile ? 0.22 : 1.56 * mobileScale;
              const cy = isMobile ? -0.14 : -0.74;
              craftIsland.visible = true;
              craftIsland.scale.setScalar(isMobile ? 0.44 : 0.74 * mobileScale);
              craftIsland.position.set(cx, cy + bob, 0.22);
              craftIsland.rotation.y = Math.PI * 0.78;

              heroLaptop.visible = false;
              targetX = cx;
              targetY = cy + bob;
              targetZ = 0.22;
              targetScale = isMobile ? 0.48 : 0.76 * mobileScale;
            } else {
              const cycleSlot = Math.floor(t / 4.2) % 2;
              pose = cursorActive ? "perched" : cycleSlot === 0 ? "hero_calm" : "hero_sit";
              const hy = isMobile ? -0.12 : -0.56;
              const hLapScale = isMobile ? 0.78 : 1.02 * mobileScale;

              craftIsland.visible = true;
              craftIsland.scale.setScalar(isMobile ? 0.82 : 1.08 * mobileScale);
              craftIsland.position.set(0, hy + bob, -0.04);
              craftIsland.rotation.y = (mouse.sx - 0.5) * 0.05;

              heroLaptop.visible = true;
              heroLaptop.scale.setScalar(hLapScale);
              heroLaptop.position.set(
                -0.01 * mobileScale,
                hy + 0.28 * (isMobile ? 0.82 : mobileScale) + bob,
                0.65 * (isMobile ? 0.82 : mobileScale)
              );
              heroLaptop.rotation.set(0.0, 0.14 + (mouse.sx - 0.5) * 0.04, 0);

              targetX = -0.02 * mobileScale;
              targetY = hy + bob;
              targetZ = 0.0;
              targetScale = isMobile ? 0.86 : 1.12 * mobileScale;

              if (isHoliday) {
                const plinthS = isMobile ? 0.82 : 1.08 * mobileScale;
                holidayTree.group.visible = true;
                holidayTree.group.scale.setScalar(isMobile ? 0.34 : 0.52 * mobileScale);
                holidayTree.group.position.set(
                  isMobile ? -0.52 : -0.76 * mobileScale,
                  hy + bob,
                  -0.20 * plinthS
                );
                heroRightGifts.visible = true;
                heroRightGifts.scale.setScalar(isMobile ? 0.38 : 0.56 * mobileScale);
                heroRightGifts.position.set(
                  isMobile ? 0.50 : 0.72 * mobileScale,
                  hy + bob,
                  -0.14 * plinthS
                );
              }
            }
          } else if (prog < 0.36) {
            const sub = (prog - 0.24) / 0.12;
            pose = "leap";
            scrub = sub;
            shadowScale = 1.0 - Math.sin(sub * Math.PI) * 0.45;
            craftIsland.visible = sub < 0.52;
            craftIsland.scale.setScalar(1.24 * mobileScale);
            craftIsland.position.set(lerp(0, -4.4, sub) * mobileScale, lerp(-0.78, -3.1, sub), -0.04);

            targetX = lerp(-0.04, -2.0, sub) * mobileScale;
            targetY = lerp(-0.78, -1.08, sub) + Math.sin(sub * Math.PI) * 0.65;
            targetZ = 0.12;
            targetScale = 1.26 * mobileScale;
          } else if (prog < 0.50) {
            const sub = (prog - 0.36) / 0.14;
            pose = sub < 0.78 ? "push" : "push_stop";
            scrub = (sub - 0.78) / 0.22;
            const deskX = lerp(-2.1, -0.95, smoothstep(0, 1, sub)) * mobileScale;
            studioDesk.visible = true;
            studioDesk.scale.setScalar(1.06 * mobileScale);
            studioDesk.position.set(deskX, -0.22, -0.15);

            targetX = deskX - 1.24 * mobileScale;
            targetY = -1.08;
            targetZ = 0.05;
            targetScale = 1.26 * mobileScale;
          } else {
            const sub = (prog - 0.50) / 0.50;
            if (sub < 0.28) {
              pose = "type_sit";
              scrub = sub / 0.28;
            } else {
              pose = "desk";
            }
            targetPeel = smoothstep(0.14, 0.72, sub);
            targetWhite = smoothstep(0.60, 0.86, sub);
            targetWorldBlend = 1.0 - smoothstep(0.25, 0.65, sub);

            // In stacked <1024px viewports, place Desk + Sakthi cleanly in upper clear sky/stage (+0.64) above bottom cards!
            const deskScaleMob = isMobile ? 0.48 : mobileScale;
            const deskEndTarget = isStacked ? 0.22 : -1.46 * mobileScale;
            const deskX = lerp(-0.95 * mobileScale, deskEndTarget, smoothstep(0, 0.45, sub));
            const deskY = isStacked ? 0.64 : -0.22;
            const dScale = isStacked ? deskScaleMob * 1.02 : 1.06 * mobileScale;
            studioDesk.visible = true;
            studioDesk.scale.setScalar(dScale);
            studioDesk.position.set(deskX, deskY, -0.15);

            targetX = deskX - 0.62 * (isStacked ? deskScaleMob : mobileScale);
            targetY = deskY - 0.46 * (isStacked ? deskScaleMob : mobileScale);
            targetZ = -0.065;
            targetScale = isStacked ? deskScaleMob * 1.12 : 1.24 * mobileScale;
          }
        } else if (idx === 1) {
          targetWhite = 1.0;
          targetPeel = 0;
          smoothPeel = 0;
          const deskScaleMob = isMobile ? 0.48 : mobileScale;
          const deskRestX = isStacked ? 0.22 : -1.46 * mobileScale;
          const deskY = isStacked ? 0.64 : -0.22;
          const dScale = isStacked ? deskScaleMob * 1.02 : 1.06 * mobileScale;

          if (isHoliday && prog < 0.88) {
            heroRightGifts.visible = true;
            heroRightGifts.scale.setScalar(isStacked ? 0.38 : 0.66 * mobileScale);
            heroRightGifts.position.set(
              isStacked ? 0.56 : -0.32 * mobileScale,
              isStacked ? deskY - 0.46 * deskScaleMob : -1.08,
              0.24
            );
          }

          if (prog < 0.30) {
            pose = "desk";
            studioDesk.visible = true;
            studioDesk.scale.setScalar(dScale);
            studioDesk.position.set(deskRestX, deskY, -0.15);
            targetX = deskRestX - 0.62 * (isStacked ? deskScaleMob : mobileScale);
            targetY = deskY - 0.46 * (isStacked ? deskScaleMob : mobileScale);
            targetZ = -0.065;
            targetScale = isStacked ? deskScaleMob * 1.12 : 1.24 * mobileScale;
          } else if (prog < 0.48) {
            const sub = (prog - 0.30) / 0.18;
            pose = "standup";
            scrub = smoothstep(0, 1, sub);
            const deskX = lerp(deskRestX, -6.2 * mobileScale, smoothstep(0, 1, sub));
            studioDesk.visible = sub < 0.85;
            studioDesk.scale.setScalar(dScale);
            studioDesk.position.set(deskX, deskY, -0.15);

            targetX = lerp(
              deskRestX - 0.62 * (isStacked ? deskScaleMob : mobileScale),
              isStacked ? -0.1 : -1.18 * mobileScale,
              smoothstep(0, 1, sub)
            );
            targetY = lerp(
              deskY - 0.46 * (isStacked ? deskScaleMob : mobileScale),
              isStacked ? 0.18 : -1.08,
              smoothstep(0, 1, sub)
            );
            targetZ = lerp(-0.065, 0.22, smoothstep(0, 1, sub));
            targetScale = isStacked ? deskScaleMob * 1.12 : 1.26 * mobileScale;
          } else {
            const jsub = (prog - 0.48) / 0.52;
            pose = "leap";
            scrub = jsub;
            shadowScale = 1.0 - Math.sin(jsub * Math.PI) * 0.55;
            targetX = lerp(isStacked ? -0.1 : -1.18 * mobileScale, 0.0, smoothstep(0, 1, jsub));
            targetY = (isStacked ? 0.18 : -1.08) + Math.sin(jsub * Math.PI) * 0.68;
            targetZ = lerp(0.22, 0.30, jsub);
            targetScale = isStacked ? deskScaleMob * 1.18 : 1.26 * mobileScale;
          }
        } else if (idx === 2) {
          targetWhite = 1.0;
          if (prog < 0.48) {
            pose = "present";
            targetX = 0;
            targetY = isMobile ? -0.96 : -1.08;
            targetZ = 0.30;
            targetScale = (isMobile ? 1.06 : 1.26) * mobileScale;
          } else {
            const jsub = (prog - 0.48) / 0.52;
            pose = "leap";
            scrub = jsub;
            shadowScale = 1.0 - Math.sin(jsub * Math.PI) * 0.55;
            targetX = 0;
            targetY = lerp(-1.08, -1.02, jsub) + Math.sin(jsub * Math.PI) * 0.78;
            targetZ = lerp(0.30, -0.35, jsub);
            targetScale = lerp(1.26, 1.22, jsub) * mobileScale;
          }
        } else if (idx === 3) {
          targetWhite = 1.0;
          if (workViewRef.current === "grid") {
            showAvatar = false;
          } else {
            const recentlyPulled = now - orbitPullTimeRef.current < 760;
            pose = recentlyPulled ? "pull_card" : "orbit";
            const exitSub = smoothstep(0.68, 0.96, prog);
            const workRestY = isMobile ? -0.44 : isStacked ? -0.72 : -1.02;
            showAvatar = prog < 0.96;
            targetX = 0;
            targetY = lerp(workRestY, -3.2, exitSub);
            targetZ = -0.35;
            targetScale = (isMobile ? 1.16 : 1.22) * mobileScale;
          }
        } else if (idx === 4) {
          pose = "present";
          showAvatar = false;
          // Keep bright white backdrop until bezel exits viewport, then match dark aurora 1:1
          targetWhite = 1.0 - smoothstep(0.60, 0.74, prog);
          targetDark = smoothstep(0.60, 0.75, prog);

          const lapScale = isMobile ? 0.90 : 1.24 * mobileScale;
          const restLapY = isStacked ? -0.18 : -0.52;
          const lapY = lerp(isStacked ? -1.05 : -1.55, restLapY, smoothstep(0.0, 0.14, prog));
          laptop.group.visible = prog < 0.77;
          laptop.group.scale.setScalar(lapScale);
          laptop.group.position.set(0, lapY, 0);
          laptop.group.rotation.y = 0;
          laptop.lid.rotation.x = lerp(1.25, 0.0, smoothstep(0.02, 0.24, prog));

          // PortalScreen center in world space when lid open (0, 0.665 * S, -0.599 * S)
          const screenCenterY = restLapY + 0.665 * lapScale;
          const screenCenterZ = -0.599 * lapScale;
          const zoomSub = smoothstep(0.24, 0.75, prog);
          camY = lerp(0.06, screenCenterY, zoomSub);
          camZ = lerp(baseCamZ, screenCenterZ + 0.72 * lapScale, zoomSub);
        } else if (idx === 5) {
          targetDark = 1.0;
          if (prog > 0.36 && prog < 0.96) {
            const sub = (prog - 0.36) / 0.60;
            if (sub < 0.44) {
              pose = "walk";
              targetX = lerp(-3.4, 0.65, sub / 0.44) * mobileScale;
              targetY = -1.14;
            } else if (sub < 0.6) {
              pose = "shoved";
              targetX = lerp(0.65, 1.05, (sub - 0.44) / 0.16) * mobileScale;
              targetY = -1.14;
            } else if (sub < 0.78) {
              pose = "oops";
              targetX = 1.05 * mobileScale;
              targetY = lerp(-1.12, -1.2, (sub - 0.6) / 0.18);
            } else {
              pose = "roll";
              const rsub = (sub - 0.78) / 0.22;
              scrub = rsub;
              targetX = lerp(1.05, 4.1, rsub) * mobileScale;
              targetY = -1.16;
              showAvatar = rsub < 0.92;
            }
            targetZ = 0.25;
            targetScale = 1.16 * mobileScale;
          } else {
            showAvatar = false;
          }
        } else if (idx === 6) {
          const bob = Math.sin(t * 1.15) * 0.016;
          // On stacked <1024px viewports, elevate boulder + Sakthi cleanly into upper clear band (+0.36) above Skills card!
          const restRockY = isStacked ? 0.36 : -0.78;
          const rockEnterY = lerp(-2.6, restRockY, smoothstep(0.0, 0.15, prog));
          const exitX = lerp(isStacked ? 0.0 : -1.42 * mobileScale, -5.6 * mobileScale, smoothstep(0.76, 1.0, prog));

          targetDark = 0.0;
          targetWhite = 0.0;
          rockSeat.visible = prog < 0.96;
          const rScale = isStacked ? (isMobile ? 0.44 : 0.68) : mobileScale;
          rockSeat.scale.set(1.02 * rScale, 1.08 * rScale, 0.90 * rScale);
          rockSeat.position.set(exitX, rockEnterY + bob, -0.15);

          if (prog < 0.30) {
            const climbSub = prog / 0.30;
            pose = "climb";
            scrub = climbSub;
            targetX = exitX;
            targetY = rockEnterY + bob;
            targetZ = lerp(0.56, 0.04, smoothstep(0.45, 1.0, climbSub));
          } else {
            pose = "rock";
            targetX = exitX;
            targetY = rockEnterY + bob;
            targetZ = 0.04;
          }
          targetScale = 1.18 * rScale;
          showAvatar = prog < 0.95;
        } else if (idx === 7) {
          pose = "educate";
          targetWhite = 0.0;
          targetDark = 0.0;
          const enterX = lerp(-3.6 * mobileScale, -1.28 * mobileScale, smoothstep(0.0, 0.10, prog));
          const exitX = lerp(enterX, -4.4 * mobileScale, smoothstep(0.88, 1.0, prog));
          targetX = exitX;
          targetY = -1.08;
          targetZ = 0.18;
          targetScale = 1.22 * mobileScale;
          // In stacked <1024px viewports, an inline SakthiPoseCanvas renders cleanly in-flow above cards so model never hides behind Education cards
          showAvatar = !isStacked && prog < 0.97;
        } else if (idx === 8) {
          pose = (`dance_${danceStyleRef.current}`) as AvatarPose;
          targetWhite = 0.0;
          targetDark = 0.0;
          const enterX = lerp(3.6 * mobileScale, 1.28 * mobileScale, smoothstep(0.0, 0.10, prog));
          const exitX = lerp(enterX, 4.4 * mobileScale, smoothstep(0.88, 1.0, prog));
          targetX = exitX;
          targetY = -1.08;
          targetZ = 0.18;
          targetScale = 1.22 * mobileScale;
          showAvatar = !isStacked && prog < 0.97;
          if (isHoliday && showAvatar) {
            holidayTree.group.visible = true;
            holidayTree.group.scale.setScalar(0.68 * mobileScale);
            holidayTree.group.position.set(exitX + 1.05 * mobileScale, -1.08, -0.05);
          }
        } else if (idx === 9) {
          // ACT 10 CRAFT WHITEBOARD: Sakthi & easel in upper clear zone on mobile -> board squares cleanly and fills viewport edge-to-edge!
          targetWhite = 1.0;
          targetDark = 0.0;

          const wbScale = (isStacked ? (isMobile ? 0.54 : 0.78) : 1.14) * 1.0;
          const dive = smoothstep(0.42, 0.75, prog);
          const restBoardX = lerp(4.6, isStacked ? 0.24 : 0.56, smoothstep(0.0, 0.18, prog)) * (isStacked ? 0.85 : mobileScale);
          const restBoardY = isStacked ? 0.12 : -0.54;
          const boardX = lerp(restBoardX, 0, dive);
          const boardY = lerp(restBoardY, -0.36 * wbScale + 0.06, dive);
          whiteboard.group.visible = prog < 0.77;
          whiteboard.group.scale.setScalar(wbScale);
          whiteboard.group.position.set(boardX, boardY, -0.1);
          whiteboard.setFlatAlignment(dive);

          if (prog < 0.20) {
            pose = "jump_down";
            const jsub = prog / 0.20;
            scrub = jsub;
            shadowScale = 1.0 - Math.sin(jsub * Math.PI) * 0.5;
            targetX = restBoardX - (isStacked ? 0.60 : 1.38 * mobileScale);
            targetY = lerp(0.85, isStacked ? -0.20 : -1.22, smoothstep(0, 1, jsub));
          } else {
            pose = "board";
            const xOff = isStacked ? 0.60 : 1.38 * mobileScale;
            targetX = restBoardX - lerp(xOff, 3.6 * mobileScale, smoothstep(0.40, 0.62, prog));
            targetY = isStacked ? -0.20 : -1.22;
          }
          targetZ = 0.22;
          targetScale = isStacked ? (isMobile ? 0.58 : 0.76) : 1.12 * mobileScale;
          showAvatar = prog < 0.60;

          if (prog > 0.42) {
            const wbCenterZ = -0.1 + 0.096 * wbScale;
            camX = 0;
            camY = 0.06;
            camZ = lerp(baseCamZ, wbCenterZ + 0.92 * wbScale, dive);
            camRotX = 0;
          }
        } else if (idx === 10) {
          // Smoothly bring atmospheric sky back across the final 25% of #process so #contact HELLO. enters against readable sky
          targetWhite = 1.0 - smoothstep(0.75, 1.0, prog);
          targetDark = 0.0;
          showAvatar = false;
        } else {
          pose = "farewell";
          targetWhite = 0.0;
          targetDark = 0.0;
          showAvatar = !isStacked && prog < 0.78;
          targetX = -1.32 * mobileScale;
          targetY = -1.08;
          targetZ = 0.18;
          targetScale = 1.24 * mobileScale;
          if (isHoliday && showAvatar) {
            holidayTree.group.visible = true;
            holidayTree.group.scale.setScalar(0.68 * mobileScale);
            holidayTree.group.position.set(-2.36 * mobileScale, -1.08, 0.05);
          }
        }

        if (
          showAvatar &&
          targetDark < 0.35 &&
          pose !== "hero_sit" &&
          pose !== "hero_calm" &&
          pose !== "perched" &&
          pose !== "desk" &&
          pose !== "type_sit" &&
          pose !== "climb" &&
          pose !== "rock"
        ) {
          groundShadow.visible = true;
          const groundY = pose === "leap" || pose === "jump_down" ? -1.10 : targetY - 0.03;
          groundShadow.position.set(targetX, groundY, targetZ);
          groundShadow.scale.setScalar(mobileScale * shadowScale);
        }

        smoothWhite = damp(smoothWhite, targetWhite, 8, dt);
        smoothDark = damp(smoothDark, targetDark, 8, dt);
        smoothPeel = damp(smoothPeel, targetPeel, 12, dt);
        smoothWorldBlend = damp(smoothWorldBlend, targetWorldBlend, 6, dt);
        skyUniforms.uWhiteOverride.value = smoothWhite;
        skyUniforms.uDarkOverride.value = smoothDark;
        skyUniforms.uPeelProgress.value = smoothPeel;
        skyUniforms.uWorldBlend.value = smoothWorldBlend;

        // Sync 3-point cinema rig & IBL intensity dynamically with Day / Sunset / Night sky & white editorial sections
        const sunsetAmt = 1 - Math.min(1, Math.abs(sv - 1.0));
        const nightAmt = Math.max(0, Math.min(1, sv - 1.0));
        const openSkyFactor = Math.max(0, 1 - smoothWhite * 0.85);
        keyLight.color
          .setHex(0xfffaf2)
          .lerp(_cWarmKey, sunsetAmt * openSkyFactor * 0.72)
          .lerp(_cNightKey, nightAmt * openSkyFactor * 0.65);
        keyLight.intensity = 2.25 - nightAmt * openSkyFactor * 0.55;
        fillLight.color
          .setHex(0xc7dcf7)
          .lerp(_cWarmFill, sunsetAmt * openSkyFactor * 0.45)
          .lerp(_cNightFill, nightAmt * openSkyFactor * 0.5);
        rimLight.color
          .setHex(0xcee49f)
          .lerp(_cWarmRim, sunsetAmt * openSkyFactor * 0.65);
        rimLight.intensity = 1.65 + (sunsetAmt + nightAmt) * openSkyFactor * 0.55;
        scene.environmentIntensity = 0.72 - nightAmt * openSkyFactor * 0.24;

        const wasVisible = avatar.root.visible;
        avatar.root.visible = showAvatar;
        if (!wasVisible && showAvatar) {
          avatar.root.position.set(targetX, targetY, targetZ);
          avatar.root.scale.setScalar(targetScale);
        } else if (showAvatar) {
          avatar.root.position.x = damp(avatar.root.position.x, targetX, 12, dt);
          avatar.root.position.y = damp(avatar.root.position.y, targetY, 12, dt);
          avatar.root.position.z = damp(avatar.root.position.z, targetZ, 12, dt);
          avatar.root.scale.setScalar(damp(avatar.root.scale.x, targetScale, 12, dt));
        }

        camera.position.x = damp(camera.position.x, camX, 8, dt);
        camera.position.y = damp(camera.position.y, camY, 8, dt);
        camera.position.z = damp(camera.position.z, camZ, 8, dt);
        camera.rotation.x = damp(camera.rotation.x, camRotX, 8, dt);

        if (isHoliday && holidayTree.group.visible) {
          animateHolidayTree(holidayTree, t);
        }

        if (showAvatar) {
          updateGLBAvatarPose(
            avatar,
            pose,
            t,
            dt,
            mouse.sx,
            mouse.sy,
            scrub,
            targetFacingY,
            isHoliday
          );
        }

        renderer!.clear();
        renderer!.render(bgScene, bgCam);
        renderer!.clearDepth();
        renderer!.render(scene, camera);
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        if (measureRaf) cancelAnimationFrame(measureRaf);
        window.clearTimeout(deferredPlateTimer);
        cancelAnimationFrame(rafId);
        ro.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("resize", scheduleMeasure);
        Object.values(loadedPlates).forEach((tex) => tex?.dispose());
        dummyTex.dispose();
        bgMat.dispose();
        disposeEnv();
        renderer?.dispose();
      };
    } catch {
      return undefined;
    }
  }, []);

  const fallbackBg =
    skyState === "day" || skyState === "auto"
      ? "bg-gradient-to-b from-[#8CB0D4] via-[#C3D7EB] to-[#EDF1F6]"
      : skyState === "sunset"
      ? "bg-gradient-to-b from-[#2A2246] via-[#D67056] to-[#F7C27B]"
      : "bg-gradient-to-b from-[#090B12] via-[#111926] to-[#0D1E22]";

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700 ${fallbackBg}`}
    />
  );
}
