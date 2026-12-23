"use client";

import {
  CloudRain,
  CloudSnow,
  Compass,
  Eye,
  EyeOff,
  Globe2,
  MapPin,
  Mountain,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Waves,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { playMicroClick } from "@/lib/audio";

export type TimeMode = "auto" | "live" | "manual";
export type SeasonId = "spring" | "summer" | "monsoon" | "autumn" | "winter";
export type WeatherId = "clear" | "cloudy" | "mist" | "rain" | "thunder" | "snow";
export type BiomeId = "vista" | "mountains" | "sea" | "land" | "sky";

export interface WorldLocation {
  id: string;
  label: string;
  timeZone: string | null; // null = browser local timezone
  defaultSeason: SeasonId;
  defaultBiome: BiomeId;
}

export const WORLD_LOCATIONS: WorldLocation[] = [
  { id: "local", label: "My Location", timeZone: null, defaultSeason: "spring", defaultBiome: "vista" },
  { id: "bengaluru", label: "Bengaluru", timeZone: "Asia/Kolkata", defaultSeason: "monsoon", defaultBiome: "vista" },
  { id: "tokyo", label: "Tokyo", timeZone: "Asia/Tokyo", defaultSeason: "spring", defaultBiome: "mountains" },
  { id: "london", label: "London", timeZone: "Europe/London", defaultSeason: "autumn", defaultBiome: "land" },
  { id: "newyork", label: "New York", timeZone: "America/New_York", defaultSeason: "summer", defaultBiome: "sea" },
  { id: "reykjavik", label: "Reykjavik", timeZone: "Atlantic/Reykjavik", defaultSeason: "winter", defaultBiome: "mountains" },
  { id: "zurich", label: "Swiss Alps", timeZone: "Europe/Zurich", defaultSeason: "winter", defaultBiome: "mountains" },
  { id: "maldives", label: "Maldives", timeZone: "Indian/Maldives", defaultSeason: "summer", defaultBiome: "sea" },
];

export interface HeroWorldConfig {
  timeMode: TimeMode;
  manualHour: number; // 0 .. 24
  locationId: string;
  gpsLabel: string | null;
  season: SeasonId;
  weather: WeatherId;
  biome: BiomeId;
  cornerGaze: boolean;
  hideHeroText: boolean;
}

export const DEFAULT_HERO_WORLD: HeroWorldConfig = {
  timeMode: "auto",
  manualHour: 10.5,
  locationId: "local",
  gpsLabel: null,
  season: "spring",
  weather: "clear",
  biome: "vista",
  cornerGaze: false,
  hideHeroText: false,
};

export function getZonedDecimalHour(timeZone: string | null, date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      ...(timeZone ? { timeZone } : {}),
    }).formatToParts(date);
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 12) % 24;
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return h + m / 60;
  } catch {
    return date.getHours() + date.getMinutes() / 60;
  }
}

export function formatHourLabel(hour: number): string {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

const SEASON_OPTIONS: { id: SeasonId; label: string }[] = [
  { id: "spring", label: "Spring" },
  { id: "summer", label: "Summer" },
  { id: "monsoon", label: "Monsoon" },
  { id: "autumn", label: "Autumn" },
  { id: "winter", label: "Winter" },
];

const WEATHER_OPTIONS: { id: WeatherId; label: string }[] = [
  { id: "clear", label: "Clear Sky" },
  { id: "cloudy", label: "Clouds" },
  { id: "mist", label: "Mist" },
  { id: "rain", label: "Rain" },
  { id: "thunder", label: "Storm" },
  { id: "snow", label: "Snowfall" },
];

const BIOME_OPTIONS: { id: BiomeId; label: string }[] = [
  { id: "vista", label: "All Vista" },
  { id: "mountains", label: "Mountains" },
  { id: "sea", label: "Ocean / Sea" },
  { id: "land", label: "Green Land" },
  { id: "sky", label: "Sky Only" },
];

const TIME_PRESETS = [
  { label: "Dawn", hour: 6.1 },
  { label: "Morning", hour: 8.5 },
  { label: "Noon", hour: 12.6 },
  { label: "Sunset", hour: 18.1 },
  { label: "Night", hour: 22.3 },
];

export function HeroWorldControls({
  config,
  onChange,
  compactDock = false,
}: {
  config: HeroWorldConfig;
  onChange: (next: HeroWorldConfig) => void;
  isLightInk?: boolean;
  compactDock?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [clockTick, setClockTick] = useState(0);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setClockTick((c) => c + 1), 15000);
    return () => window.clearInterval(id);
  }, [open]);

  const activeLoc =
    WORLD_LOCATIONS.find((l) => l.id === config.locationId) ?? WORLD_LOCATIONS[0];
  const currentHour =
    config.timeMode === "live"
      ? getZonedDecimalHour(activeLoc.timeZone)
      : config.manualHour;
  void clockTick;

  const requestGps = () => {
    playMicroClick(700);
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
        onChange({
          ...config,
          locationId: "local",
          timeMode: "live",
          gpsLabel: `${tz.split("/").pop()?.replace("_", " ")} (${pos.coords.latitude.toFixed(1)}°, ${pos.coords.longitude.toFixed(1)}°)`,
        });
      },
      () => {
        onChange({ ...config, locationId: "local", timeMode: "live" });
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="pointer-events-auto relative z-30">
      {/* Compact Trigger (shows only 1 discreet Reset pill when Hero text is hidden for pure scenic view) */}
      {config.hideHeroText ? (
        <button
          onClick={() => {
            playMicroClick(620);
            onChange({ ...config, hideHeroText: false });
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FAF8F4]/95 px-4 py-2 font-sans text-xs font-semibold text-[#18181B] shadow-lg transition hover:bg-white md:backdrop-blur-md"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Show UI</span>
        </button>
      ) : (
        <div className="flex flex-nowrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playMicroClick();
              setOpen((v) => !v);
            }}
            className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border px-2.5 py-1 font-sans text-[10px] font-medium transition sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px] ${
              open
                ? "border-[#18181B] bg-[#18181B] text-[#FAF8F4]"
                : compactDock
                ? "border-black/10 bg-white/85 text-[#18181B] hover:bg-white"
                : "border-black/12 bg-[#FAF8F4]/90 text-[#18181B] hover:bg-white"
            }`}
          >
            <SlidersHorizontal className="h-2.5 w-2.5 opacity-75 sm:h-3 sm:w-3" />
            <span>Atmosphere</span>
            <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold capitalize sm:px-2 sm:text-[10px] ${open ? "bg-white/15 text-[#FAF8F4]" : "bg-[#DDE4C3] text-[#18181B]"}`}>
              {config.season}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playMicroClick(680);
              onChange({
                ...config,
                cornerGaze: !config.cornerGaze,
              });
            }}
            className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border px-2.5 py-1 font-sans text-[10px] font-medium transition sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px] ${
              config.cornerGaze
                ? "border-[#18181B] bg-[#18181B] text-[#FAF8F4]"
                : "border-black/10 bg-white/85 text-[#18181B] hover:bg-white"
            }`}
            title="Move Sakthi to corner facing out at the sky"
          >
            <Compass className="h-2.5 w-2.5 opacity-75 sm:h-3 sm:w-3" />
            <span>{config.cornerGaze ? "Center" : "Sight sky"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playMicroClick(640);
              setOpen(false);
              onChange({ ...config, hideHeroText: true });
            }}
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-black/10 bg-white/85 px-2.5 py-1 font-sans text-[10px] font-medium text-[#18181B] transition hover:bg-white sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px]"
            title="Hide hero text and top navigation bar to admire the sky"
          >
            <EyeOff className="h-2.5 w-2.5 opacity-75 sm:h-3 sm:w-3" />
            <span>Hide UI</span>
          </button>
        </div>
      )}

      {/* Tactile Editorial Paper Studio Drawer (matches site palette naturally) */}
      {open && !config.hideHeroText && (
        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="fixed bottom-3 left-3 right-3 z-[95] max-h-[78dvh] overflow-y-auto overscroll-contain rounded-2xl border border-black/12 bg-[#FAF8F4] p-4 text-[#18181B] shadow-[0_24px_64px_rgba(15,23,42,0.22)] md:bg-[#FAF8F4]/95 md:backdrop-blur-2xl sm:bottom-4 sm:left-8 sm:right-auto sm:w-[430px] sm:p-5"
        >
          <div className="flex items-center justify-between border-b border-black/10 pb-3">
            <div>
              <div className="font-sans text-xs font-medium text-[#6B6964]">
                World &amp; atmosphere controls
              </div>
              <div className="text-base font-semibold tracking-tight">Time, Location, Climate &amp; Terrain</div>
            </div>
            <button
              onClick={() => {
                playMicroClick();
                setOpen(false);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/12 bg-white text-[#18181B] transition hover:bg-[#18181B] hover:text-white"
              aria-label="Close world controls"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3.5 text-xs">
            {/* 1. Time Mode & Live Location Time */}
            <div className="rounded-xl border border-black/8 bg-white/80 p-3">
              <div className="mb-2 flex items-center justify-between font-sans text-xs font-medium text-[#6B6964]">
                <span className="inline-flex items-center gap-1.5 text-[#18181B]">
                  <Sun className="h-3.5 w-3.5" /> Time &amp; live clock
                </span>
                <span className="rounded-full bg-[#DDE4C3] px-2.5 py-0.5 text-[11px] font-semibold text-[#18181B]">
                  {config.timeMode === "auto"
                    ? "24h Forward Cycle"
                    : `${formatHourLabel(currentHour)} · ${config.gpsLabel ?? activeLoc.label}`}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "auto", label: "Auto Cycle", icon: Sparkles },
                    { id: "live", label: "Live Time", icon: Globe2 },
                    { id: "manual", label: "Pick Hour", icon: Compass },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => {
                      playMicroClick();
                      onChange({ ...config, timeMode: id });
                    }}
                    className={`flex items-center justify-center gap-1 whitespace-nowrap rounded-full px-1.5 py-2 font-sans text-[10.5px] font-medium transition sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                      config.timeMode === id
                        ? "bg-[#18181B] text-[#FAF8F4]"
                        : "border border-black/10 bg-[#FAF8F4] text-[#18181B] hover:bg-[#DDE4C3]/50"
                    }`}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-2.5 grid grid-cols-6 gap-1.5 sm:grid-cols-5">
                {TIME_PRESETS.map((p, idx) => (
                  <button
                    key={p.label}
                    onClick={() => {
                      playMicroClick(620);
                      onChange({ ...config, timeMode: "manual", manualHour: p.hour });
                    }}
                    className={`whitespace-nowrap rounded-full px-2 py-1.5 text-center font-sans text-[10.5px] font-medium transition sm:text-[11px] ${
                      idx < 3 ? "col-span-2 sm:col-span-1" : "col-span-3 sm:col-span-1"
                    } ${
                      config.timeMode === "manual" && Math.abs(config.manualHour - p.hour) < 0.7
                        ? "bg-[#DDE4C3] font-semibold text-[#18181B]"
                        : "border border-black/10 bg-[#FAF8F4] text-[#18181B]/80 hover:bg-black/5"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={23.95}
                  step={0.05}
                  value={currentHour}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      timeMode: "manual",
                      manualHour: parseFloat(e.target.value),
                    })
                  }
                  className="h-1.5 flex-1 accent-[#18181B]"
                  aria-label="Time of day slider"
                />
              </div>
            </div>

            {/* 2. World Locations */}
            <div className="rounded-xl border border-black/8 bg-white/80 p-3">
              <div className="mb-2 flex items-center justify-between font-sans text-xs font-medium text-[#6B6964]">
                <span className="inline-flex items-center gap-1.5 text-[#18181B]">
                  <MapPin className="h-3.5 w-3.5" /> City &amp; timezone
                </span>
                <button
                  onClick={requestGps}
                  className="font-sans text-[11px] font-semibold text-[#18181B] underline decoration-[#98A869] decoration-2 underline-offset-2 hover:opacity-75"
                >
                  Use my GPS
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {WORLD_LOCATIONS.map((loc) => {
                  const active = config.locationId === loc.id;
                  const locTime = formatHourLabel(getZonedDecimalHour(loc.timeZone));
                  return (
                    <button
                      key={loc.id}
                      onClick={() => {
                        playMicroClick();
                        onChange({
                          ...config,
                          locationId: loc.id,
                          timeMode: "live",
                          gpsLabel: null,
                          biome: loc.defaultBiome,
                          season:
                            loc.id === "reykjavik" || loc.id === "zurich"
                              ? "winter"
                              : loc.id === "maldives"
                              ? "summer"
                              : config.season,
                        });
                      }}
                      className={`truncate rounded-full px-2.5 py-1.5 text-center font-sans text-[10.5px] font-medium transition sm:text-[11px] ${
                        active
                          ? "bg-[#18181B] text-[#FAF8F4]"
                          : "border border-black/10 bg-[#FAF8F4] text-[#18181B]/85 hover:bg-[#DDE4C3]/60"
                      }`}
                    >
                      {loc.label} · {locTime}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Season + Weather */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-black/8 bg-white/80 p-3">
                <div className="mb-2 flex items-center gap-1.5 font-sans text-xs font-medium text-[#18181B]">
                  <CloudSnow className="h-3.5 w-3.5" /> Season
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {SEASON_OPTIONS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        playMicroClick();
                        onChange({
                          ...config,
                          season: s.id,
                          weather:
                            s.id === "monsoon"
                              ? "rain"
                              : s.id === "winter" && config.weather === "rain"
                              ? "snow"
                              : config.weather,
                        });
                      }}
                      className={`rounded-full px-2.5 py-1.5 text-center font-sans text-[11px] font-medium transition last:col-span-2 ${
                        config.season === s.id
                          ? "bg-[#18181B] text-[#FAF8F4]"
                          : "border border-black/10 bg-[#FAF8F4] text-[#18181B] hover:bg-[#DDE4C3]/60"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-black/8 bg-white/80 p-3">
                <div className="mb-2 flex items-center gap-1.5 font-sans text-xs font-medium text-[#18181B]">
                  <CloudRain className="h-3.5 w-3.5" /> Weather
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {WEATHER_OPTIONS.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        playMicroClick();
                        onChange({ ...config, weather: w.id });
                      }}
                      className={`whitespace-nowrap rounded-full px-2 py-1.5 text-center font-sans text-[10.5px] font-medium transition sm:px-2.5 sm:text-[11px] ${
                        config.weather === w.id
                          ? "bg-[#DDE4C3] font-semibold text-[#18181B]"
                          : "border border-black/10 bg-[#FAF8F4] text-[#18181B] hover:bg-[#DDE4C3]/60"
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Quick Presets + Landscape Terrain */}
            <div className="rounded-xl border border-black/8 bg-white/80 p-3 space-y-2.5">
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 font-sans text-xs font-medium text-[#18181B]">
                  <Mountain className="h-3.5 w-3.5" /> Landscape terrain
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {BIOME_OPTIONS.map((b, idx) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        playMicroClick();
                        onChange({ ...config, biome: b.id });
                      }}
                      className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1.5 font-sans text-[10.5px] font-medium transition sm:px-2.5 sm:text-[11px] ${
                        idx < 3 ? "col-span-2" : "col-span-3"
                      } ${
                        config.biome === b.id
                          ? "bg-[#18181B] text-[#FAF8F4]"
                          : "border border-black/10 bg-[#FAF8F4] text-[#18181B] hover:bg-[#DDE4C3]/60"
                      }`}
                    >
                      {b.id === "sea" && <Waves className="h-3 w-3 shrink-0" />}
                      <span>{b.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 border-t border-black/8 pt-2.5">
                <div className="font-sans text-[11px] font-medium text-[#6B6964]">
                  Quick presets
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {[
                    { label: "Winter Morning", season: "winter" as SeasonId, weather: "mist" as WeatherId, hour: 8.1, biome: "mountains" as BiomeId },
                    { label: "Winter Sunny", season: "winter" as SeasonId, weather: "clear" as WeatherId, hour: 12.8, biome: "vista" as BiomeId },
                    { label: "Monsoon Storm", season: "monsoon" as SeasonId, weather: "thunder" as WeatherId, hour: 16.5, biome: "sea" as BiomeId },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        playMicroClick(680);
                        onChange({
                          ...config,
                          timeMode: "manual",
                          manualHour: preset.hour,
                          season: preset.season,
                          weather: preset.weather,
                          biome: preset.biome,
                        });
                      }}
                      className="whitespace-nowrap rounded-full border border-black/10 bg-[#FAF8F4] px-2 py-1.5 text-center font-sans text-[10.5px] font-medium text-[#18181B] transition last:col-span-2 hover:bg-[#18181B] hover:text-[#FAF8F4] sm:text-[11px] sm:last:col-span-1"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. Sighting Controls */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  playMicroClick();
                  onChange({ ...config, cornerGaze: !config.cornerGaze });
                }}
                className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 font-sans text-[11px] font-medium transition sm:px-3 sm:text-xs ${
                  config.cornerGaze
                    ? "bg-[#18181B] text-[#FAF8F4]"
                    : "border border-black/12 bg-white text-[#18181B] hover:bg-[#DDE4C3]/60"
                }`}
              >
                <Compass className="h-3.5 w-3.5 shrink-0" />
                <span>{config.cornerGaze ? "Center Sakthi" : "Corner Gaze Sky"}</span>
              </button>

              <button
                onClick={() => {
                  playMicroClick();
                  const nextHide = !config.hideHeroText;
                  onChange({ ...config, hideHeroText: nextHide });
                  if (nextHide) setOpen(false);
                }}
                className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-black/12 bg-white px-2.5 py-2 font-sans text-[11px] font-medium text-[#18181B] transition hover:bg-[#18181B] hover:text-[#FAF8F4] sm:px-3 sm:text-xs"
              >
                {config.hideHeroText ? <Eye className="h-3.5 w-3.5 shrink-0" /> : <EyeOff className="h-3.5 w-3.5 shrink-0" />}
                <span>{config.hideHeroText ? "Show Hero Text" : "Hide Hero UI"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
