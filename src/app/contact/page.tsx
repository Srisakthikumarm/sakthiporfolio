"use client";

import { CalendarClock, CheckCircle2, Copy, FileText, Radio, Send, Sparkles } from "lucide-react";
import { FormEvent, useState, useSyncExternalStore } from "react";
import { LiveClock } from "@/components/shared/LiveClock";
import { SakthiPoseCanvas } from "@/components/shared/SakthiPoseCanvas";
import { SubpageWrapper } from "@/components/shared/SubpageWrapper";
import { PROFILE } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";
import { AvatarPose } from "@/lib/three/SakthiAvatarGLB";

const INTENT_STAMPS = [
  {
    id: "role",
    label: "Full-Time UI/UX Role",
    prompt: "Hi Sakthi! We're hiring for a UI/UX Designer / UI Developer role and loved your Flow Logistics & Namma Vazhi work.",
  },
  {
    id: "sprint",
    label: "Freelance Product Sprint",
    prompt: "Hi Sakthi! We need help redesigning a product workflow in Figma and shipping responsive UI.",
  },
  {
    id: "audit",
    label: "Design System / A11y Audit",
    prompt: "Hi Sakthi! Could we schedule a quick walkthrough of your WCAG 2.1 AA and Figma token work?",
  },
  {
    id: "coffee",
    label: "Say Hi / Coffee Chat",
    prompt: "Hey Sakthi! Just wanted to connect about product design, 3D web motion, or photography.",
  },
];

const IST_SLOTS = [
  { id: "morning", istHour: 10, istMin: 30, label: "10:30 AM IST", format: "Portfolio Walkthrough" },
  { id: "afternoon", istHour: 15, istMin: 0, label: "3:00 PM IST", format: "Product & UX Deep-Dive" },
  { id: "evening", istHour: 18, istMin: 30, label: "6:30 PM IST", format: "US / EU Friendly Overlap" },
] as const;

function formatLocalSlot(istHour: number, istMin: number): string {
  if (typeof window === "undefined") return "";
  try {
    const now = new Date();
    const utcMinutes = istHour * 60 + istMin - 330; // IST = UTC+5:30
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, utcMinutes));
    const localTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(d);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop()?.replace("_", " ") ?? "Local";
    return `${localTime} (${tz})`;
  } catch {
    return "";
  }
}

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [greetPose, setGreetPose] = useState<AvatarPose>("farewell");
  const [selectedIntent, setSelectedIntent] = useState<string>("");
  const [selectedSlotId, setSelectedSlotId] = useState<(typeof IST_SLOTS)[number]["id"]>("afternoon");
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const activeSlot = IST_SLOTS.find((s) => s.id === selectedSlotId) ?? IST_SLOTS[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (res.ok) {
        setSent(true);
        setGreetPose("educate");
        setName("");
        setEmail("");
        setMessage("");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <SubpageWrapper>
      {({ onOpenResume }) => (
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-10 sm:py-8">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: Live Radar Availability + Big Greeting Sakthi */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/15 bg-white/90 px-3.5 py-2 font-mono text-[9px] font-bold sm:rounded-full sm:px-4 sm:text-[10px]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-emerald-700">
                  <Radio className="h-3.5 w-3.5 shrink-0 animate-pulse" />
                  <span>AVAILABLE · PRODUCT TEAMS</span>
                </span>
                <LiveClock />
              </div>

              <div className="relative flex flex-col items-center">
                <div className="pointer-events-none select-none text-7xl font-black tracking-tighter text-[#171717]/12 sm:text-9xl">
                  HELLO
                </div>
                <SakthiPoseCanvas
                  pose={greetPose}
                  className="-mt-6 h-72 w-full sm:h-[440px]"
                  scale={1.36}
                  cameraZ={4.0}
                  cameraY={0.12}
                  offsetY={-1.12}
                />
              </div>

              {/* Interactive Live IST <-> Local Timezone Interview Slot Matcher */}
              <div className="rounded-3xl border border-black/15 bg-white p-4 shadow-sm">
                <div className="flex flex-col items-start gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D8A84] sm:flex-row sm:items-center sm:justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#171717]" />
                    <span>PREFERRED INTERVIEW WINDOW</span>
                  </span>
                  <span className="whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] text-emerald-700 sm:bg-transparent sm:p-0 sm:text-[10px]">
                    {activeSlot.format}
                  </span>
                </div>
                <div className="mt-2.5 grid gap-1.5 sm:grid-cols-3">
                  {IST_SLOTS.map((sl) => {
                    const active = selectedSlotId === sl.id;
                    const localText = isClient ? formatLocalSlot(sl.istHour, sl.istMin) : "";
                    return (
                      <button
                        key={sl.id}
                        type="button"
                        onClick={() => {
                          playMicroClick(660);
                          setSelectedSlotId(sl.id);
                        }}
                        className={`rounded-2xl border px-3 py-2 text-left transition ${
                          active
                            ? "border-[#171717] bg-[#171717] text-[#CEE49F]"
                            : "border-black/10 bg-[#FAF8F4] text-[#171717] hover:bg-[#DDE4C3]"
                        }`}
                      >
                        <div className="font-mono text-[10px] font-bold">{sl.label}</div>
                        <div className={`mt-0.5 text-[10px] ${active ? "text-white/75" : "text-[#8D8A84]"}`}>
                          {localText || sl.format}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid w-full grid-cols-1 gap-2 pt-1 sm:flex sm:flex-wrap sm:justify-center">
                <button
                  onClick={() => {
                    playMicroClick();
                    navigator.clipboard?.writeText(PROFILE.email);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="inline-flex w-full max-w-full items-center justify-center gap-1.5 rounded-full bg-[#171717] px-4 py-2.5 font-mono text-[11px] font-bold text-[#CEE49F] sm:w-auto sm:py-2 sm:text-xs"
                >
                  <Copy className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{copied ? "Copied Email!" : PROFILE.email}</span>
                </button>
                <button
                  onClick={onOpenResume}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-black/20 bg-white px-4 py-2.5 font-mono text-xs font-bold sm:w-auto sm:py-2"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span>Resume PDF</span>
                </button>
              </div>
            </div>

            {/* Right: Interactive Inquiry Postcard with 1-Click Intent Stamps */}
            <div className="rounded-[2.2rem] border border-black/15 bg-[#FAF8F4] p-7 shadow-sm lg:col-span-7 sm:p-10">
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#8D8A84]">
                DIRECT POSTCARD · INTERVIEW &amp; PRODUCT ROLES
              </div>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
                Tell me what you&apos;re{" "}
                <span className="font-serif font-normal italic">hiring or building.</span>
              </h1>

              {/* Interactive Topic Stamps */}
              <div className="mt-5">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8D8A84]">
                  <Sparkles className="h-3 w-3 text-[#171717]" />
                  <span>QUICK TOPIC STAMP (AUTO-DRAFT MESSAGE):</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {INTENT_STAMPS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        playMicroClick(680);
                        setSelectedIntent(st.id);
                        const slotNote = `\n\nPreferred call slot: ${activeSlot.label} (${activeSlot.format}).`;
                        setMessage(`${st.prompt}${slotNote}`);
                      }}
                      className={`flex min-h-[40px] items-center justify-center rounded-2xl px-2.5 py-1.5 text-center font-mono text-[10px] font-bold leading-tight transition sm:min-h-0 sm:rounded-full sm:px-3.5 sm:py-1.5 sm:text-[11px] ${
                        selectedIntent === st.id
                          ? "bg-[#171717] text-[#CEE49F]"
                          : "border border-black/15 bg-white hover:bg-[#DDE4C3]"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {sent ? (
                <div className="mt-8 flex items-center gap-3 rounded-2xl bg-[#CEE49F]/45 p-6 text-sm font-semibold">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  <span>Message stamped &amp; received! I&apos;ll reply promptly via email.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-7 space-y-6 rounded-2xl border border-black/10 bg-white p-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="font-mono text-[11px] font-bold uppercase text-[#8D8A84]">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Priya / Hiring Lead"
                        className="mt-2 w-full border-b border-black/25 bg-transparent py-2 text-sm outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="font-mono text-[11px] font-bold uppercase text-[#8D8A84]">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="mt-2 w-full border-b border-black/25 bg-transparent py-2 text-sm outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="font-mono text-[11px] font-bold uppercase text-[#8D8A84]">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Role scope, timeline, or case study you'd like to discuss..."
                      className="mt-2 w-full resize-none border-b border-black/25 bg-transparent py-2 text-sm outline-none focus:border-black"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#CEE49F] px-6 py-3 font-mono text-xs font-bold text-[#0F0F0F] transition hover:brightness-95 disabled:opacity-50 sm:w-auto"
                  >
                    <span>{sending ? "Sending..." : "Send Postcard"}</span>
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}
    </SubpageWrapper>
  );
}
