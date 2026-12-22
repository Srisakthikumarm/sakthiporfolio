"use client";

import { Music, Pause, Play, Sparkles, Sun, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { BlurSplitText, MagneticPill, VantaFogBackdrop } from "@/components/motion/PremiumMotion";
import { SakthiPoseCanvas } from "@/components/shared/SakthiPoseCanvas";
import { SubpageWrapper } from "@/components/shared/SubpageWrapper";
import {
  playMicroClick,
  prewarmDanceAudio,
  setDanceMusicStyle,
  startDanceMusic,
  stopDanceMusic,
} from "@/lib/audio";
import { AvatarPose, DanceStyle } from "@/lib/three/SakthiAvatarGLB";

const MOVES: {
  id: AvatarPose;
  track: DanceStyle;
  label: string;
  bpm: number;
  note: string;
  mobileFeatured?: boolean;
}[] = [
  { id: "dance_hiphop", track: "hiphop", label: "Hip Hop", bpm: 94, note: "Warm boom-bap groove · Cm7", mobileFeatured: true },
  { id: "dance_samba", track: "samba", label: "Samba", bpm: 110, note: "Syncopated percussion · Dm7", mobileFeatured: true },
  { id: "dance_running", track: "running", label: "Running Man", bpm: 118, note: "Upbeat 90s house · Cmaj7" },
  { id: "dance_wave", track: "wave", label: "Wave", bpm: 92, note: "Chill liquid isolations · Am7", mobileFeatured: true },
  { id: "dance_freeze", track: "freeze", label: "1990 Spin", bpm: 104, note: "Breakbeat b-boy synth · Bm7", mobileFeatured: true },
  { id: "dance_guitar", track: "guitar", label: "Acoustic Guitar", bpm: 98, note: "Warm studio pluck · Gmaj" },
  { id: "swing", track: "hiphop", label: "Swing Groove", bpm: 94, note: "Creative mid-air swing" },
  { id: "flair", track: "freeze", label: "Creative Flair", bpm: 104, note: "Dynamic floorwork flair" },
];

const STAGE_MOODS = [
  {
    id: "studio",
    short: "Studio",
    label: "Studio Daylight",
    bgStyle: "linear-gradient(135deg, #F6F4EF 0%, #E7ECE1 55%, #F2EDE4 100%)",
    glowStyle: "radial-gradient(circle at 50% 25%, rgba(206,228,159,0.45), transparent 62%)",
    borderClass: "border-black/10 text-[#171717]",
    letterClass: "text-[#171717]/10",
    pillSurface: "bg-black/10 border-black/15 text-[#171717]",
  },
  {
    id: "club",
    short: "Club",
    label: "Club Neon Night",
    bgStyle: "linear-gradient(135deg, #070C17 0%, #0E232B 52%, #131B2E 100%)",
    glowStyle:
      "radial-gradient(circle at 30% 20%, rgba(74,222,128,0.28), transparent 52%), radial-gradient(circle at 75% 28%, rgba(56,189,248,0.28), transparent 55%)",
    borderClass: "border-white/15 text-[#FFFAF3]",
    letterClass: "text-[#CEE49F]/15",
    pillSurface: "bg-white/10 border-white/20 text-[#FFFAF3]",
  },
  {
    id: "sunset",
    short: "Golden",
    label: "Golden Stage",
    bgStyle: "linear-gradient(135deg, #2D1838 0%, #9E4133 48%, #ECA45C 100%)",
    glowStyle: "radial-gradient(circle at 52% 24%, rgba(254,240,138,0.42), transparent 58%)",
    borderClass: "border-white/20 text-[#FFFAF3]",
    letterClass: "text-[#FEF08A]/20",
    pillSurface: "bg-black/25 border-white/25 text-[#FFFAF3]",
  },
] as const;

export default function PlaygroundPage() {
  const [selectedMove, setSelectedMove] = useState<AvatarPose>("dance_hiphop");
  const [isPlaying, setIsPlaying] = useState(false);
  const [stageMood, setStageMood] = useState<(typeof STAGE_MOODS)[number]["id"]>("studio");

  const activeMove = MOVES.find((m) => m.id === selectedMove) ?? MOVES[0];
  const mood = STAGE_MOODS.find((s) => s.id === stageMood) ?? STAGE_MOODS[0];

  useEffect(() => {
    prewarmDanceAudio(activeMove.track);
  }, [activeMove.track]);

  useEffect(() => {
    return () => {
      stopDanceMusic();
    };
  }, []);

  const togglePlay = () => {
    if (isPlaying) {
      playMicroClick(520);
      stopDanceMusic();
      setIsPlaying(false);
    } else {
      const ok = startDanceMusic(activeMove.track);
      setIsPlaying(ok || true);
      playMicroClick(740);
    }
  };

  const selectMove = (m: (typeof MOVES)[number]) => {
    playMicroClick(680);
    setSelectedMove(m.id);
    prewarmDanceAudio(m.track);
    if (isPlaying) {
      setDanceMusicStyle(m.track);
    }
  };

  return (
    <SubpageWrapper>
      {() => (
        <section className="mx-auto max-w-7xl space-y-6 px-3.5 py-4 sm:px-10 sm:py-6">
          <div
            style={{ background: mood.bgStyle }}
            className={`relative flex min-h-[76dvh] flex-col justify-between overflow-hidden rounded-[1.8rem] border p-4 shadow-md transition-all duration-500 sm:min-h-[82vh] sm:rounded-[2.2rem] sm:p-8 ${mood.borderClass}`}
          >
            {/* Dynamic Stage Spotlight + Vanta Club Volumetric Fog Layer */}
            {stageMood === "club" && (
              <VantaFogBackdrop
                highlightColor={0x4ade80}
                midtoneColor={0x0e7490}
                lowlightColor={0x070c17}
                baseColor={0x060a12}
                speed={1.6}
              />
            )}
            <div
              aria-hidden="true"
              style={{ background: mood.glowStyle }}
              className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
            />

            {/* Header Controls (explicit relative z-30 so never blocked by 3D stage) */}
            <div className="relative z-30 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] opacity-70">
                  CONCERT STAGE · INSTANT STEREO AUDIO
                </div>
                <h1 className="mt-1 text-4xl font-semibold tracking-tight sm:text-6xl">
                  <BlurSplitText as="span" text="Dance With" />{" "}
                  <span className="font-serif font-normal italic">Sakthi.</span>
                </h1>
              </div>

              <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:items-center">
                {/* Concert Stage Lighting Mood Switcher */}
                <div
                  className={`grid w-full grid-cols-[auto_1fr_1fr_1fr] items-center gap-1 rounded-full border p-1 backdrop-blur-md sm:flex sm:w-auto ${mood.pillSurface}`}
                >
                  <Sun className="mx-1.5 h-3.5 w-3.5 shrink-0 opacity-80 sm:ml-2 sm:mr-0" />
                  {STAGE_MOODS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        playMicroClick(620);
                        setStageMood(s.id);
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-center font-mono text-[10px] font-bold transition sm:py-1 ${
                        stageMood === s.id
                          ? "bg-[#CEE49F] text-[#0F0F0F] shadow-sm"
                          : "opacity-80 hover:bg-white/15 hover:opacity-100"
                      }`}
                    >
                      {s.short}
                    </button>
                  ))}
                </div>

                <MagneticPill className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 font-mono text-xs font-bold shadow-md transition sm:w-[166px] ${
                      isPlaying
                        ? "bg-[#CEE49F] text-[#0F0F0F] ring-2 ring-[#171717]/15"
                        : "bg-[#171717] text-[#CEE49F] hover:scale-[1.02]"
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4 shrink-0 fill-current" />
                        <span>Pause Music</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 shrink-0 fill-current" />
                        <span>Play Music</span>
                      </>
                    )}
                  </button>
                </MagneticPill>

                <div
                  className={`hidden items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-[11px] font-bold backdrop-blur-md sm:inline-flex ${mood.pillSurface}`}
                >
                  {isPlaying ? (
                    <Volume2 className="h-3.5 w-3.5 animate-pulse text-[#CEE49F]" />
                  ) : (
                    <Music className="h-3.5 w-3.5 opacity-60" />
                  )}
                  <span>{isPlaying ? `${activeMove.bpm} BPM` : "WARM-UP"}</span>
                  {isPlaying && (
                    <span className="flex h-3 items-end gap-0.5">
                      <span className="h-2 w-0.5 animate-bounce bg-[#CEE49F]" style={{ animationDelay: "0ms" }} />
                      <span className="h-3 w-0.5 animate-bounce bg-[#CEE49F]" style={{ animationDelay: "120ms" }} />
                      <span className="h-1.5 w-0.5 animate-bounce bg-[#CEE49F]" style={{ animationDelay: "240ms" }} />
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dedicated Center 3D Stage in natural flex flow so controls NEVER cover Sakthi's face or torso */}
            <div className="relative z-10 my-3 flex flex-1 flex-col items-center justify-center">
              <div className="relative flex h-[270px] w-full max-w-2xl items-center justify-center sm:h-[430px]">
                <div
                  className={`pointer-events-none select-none text-[72px] font-black tracking-tighter transition-colors duration-500 sm:text-[210px] lg:text-[275px] ${mood.letterClass}`}
                >
                  SAKTHI
                </div>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <SakthiPoseCanvas
                    pose={isPlaying ? selectedMove : "present"}
                    className="pointer-events-none h-full w-full"
                    scale={selectedMove === "swing" && isPlaying ? 1.04 : 1.24}
                    cameraZ={selectedMove === "swing" && isPlaying ? 4.75 : 4.15}
                    cameraY={selectedMove === "swing" && isPlaying ? 0.18 : 0.10}
                    offsetY={-1.04}
                  />
                </div>
              </div>

              {!isPlaying && (
                <div className="mt-2 rounded-full border border-current/15 bg-white/90 px-3.5 py-1 font-mono text-[10px] font-bold text-[#171717] shadow-sm backdrop-blur sm:px-4 sm:py-1.5 sm:text-[11px]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                    Standing ready · {mood.label} — press Play Music to dance
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Move Controls (explicit relative z-30) */}
            <div className="relative z-30 space-y-3 border-t border-current/15 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase tracking-widest opacity-80">
                <span>
                  {isPlaying ? `NOW DANCING: ${activeMove.label}` : `QUEUED MOVE: ${activeMove.label}`}
                </span>
                <span>
                  {activeMove.bpm} BPM · {activeMove.note}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {MOVES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => selectMove(m)}
                    className={`${
                      m.mobileFeatured || selectedMove === m.id ? "inline-flex" : "hidden sm:inline-flex"
                    } cursor-pointer items-center justify-center rounded-full px-3.5 py-2 font-mono text-xs font-bold transition sm:px-4 ${
                      selectedMove === m.id
                        ? "bg-[#CEE49F] text-[#0F0F0F] shadow-md"
                        : `border hover:opacity-100 ${mood.pillSurface} opacity-85`
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </SubpageWrapper>
  );
}
