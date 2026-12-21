"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  FolderOpen,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { PROFILE, PROJECTS, ProjectCaseStudy } from "@/data/portfolio";
import { playMicroClick } from "@/lib/audio";
import { AgentAction, runPortfolioAgent } from "@/lib/portfolioAgent";

interface ChatMessage {
  role: "bot" | "user";
  text: string;
  actions?: AgentAction[];
}

const STARTER_PROMPTS = [
  "What is his full name?",
  "How many projects has he done?",
  "List his certifications",
  "Open Namma Vazhi",
  "Tell me about his experience",
  "Open Resume PDF",
];

export function RecruiterAssistantModal({
  open,
  onClose,
  onSelectProject,
  onOpenResume,
}: {
  open: boolean;
  onClose: () => void;
  onSelectProject?: (project: ProjectCaseStudy) => void;
  onOpenResume?: () => void;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"assistant" | "contact">("assistant");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "bot",
      text: "Hi! I'm Sri Sakthi Kumar's portfolio AI agent. Ask about his UI/UX work, Figma systems, metrics, or availability — or tell me to open any project (e.g. \"open Namma Vazhi\") or jump to any section.",
      actions: [
        { type: "navigate", href: "/work", label: `Browse All ${PROJECTS.length} Projects` },
        { type: "open_resume", label: "Open Resume PDF" },
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const actionTimerRef = useRef<number | null>(null);

  // Contact / schedule form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("UI/UX Designer");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const executeAction = useCallback(
    (action: AgentAction) => {
      playMicroClick(780);
      if (action.type === "open_project") {
        onClose();
        if (onSelectProject) {
          onSelectProject(action.project);
        } else {
          router.push("/work");
        }
        return;
      }
      if (action.type === "navigate") {
        onClose();
        router.push(action.href);
        return;
      }
      if (action.type === "open_resume") {
        onClose();
        onOpenResume?.();
        return;
      }
      if (action.type === "book_schedule") {
        if (action.prefill && !note.trim()) {
          setNote(action.prefill);
        }
        setTab("contact");
      }
    },
    [note, onClose, onOpenResume, onSelectProject, router]
  );

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open, tab]);

  useEffect(() => {
    if (open && tab === "assistant") {
      const id = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [open, tab]);

  useEffect(() => {
    return () => {
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
    };
  }, []);

  const answerQuestion = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    playMicroClick(720);
    const reply = runPortfolioAgent(trimmed);

    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed },
      { role: "bot", text: reply.text, actions: reply.actions },
    ]);
    setInput("");

    if (reply.autoAction) {
      const auto = reply.autoAction;
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
      actionTimerRef.current = window.setTimeout(() => {
        executeAction(auto);
      }, 320);
    }
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitResult(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, role, message: note }),
      });
      const data = await res.json();
      if (data.ok) {
        playMicroClick(880);
        setSubmitResult({
          ok: true,
          text: `${data.summary} (Ref: ${data.ticketId})`,
        });
        setName("");
        setEmail("");
        setCompany("");
        setNote("");
      } else {
        setSubmitResult({
          ok: false,
          text: data.error || "Could not submit inquiry.",
        });
      }
    } catch {
      setSubmitResult({
        ok: false,
        text: "Network error — you can email srisakthikumar03@gmail.com directly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderActionIcon = (type: AgentAction["type"]) => {
    if (type === "open_project") return <FolderOpen className="h-3 w-3 shrink-0" />;
    if (type === "open_resume") return <FileText className="h-3 w-3 shrink-0" />;
    if (type === "book_schedule") return <Calendar className="h-3 w-3 shrink-0" />;
    return <ArrowUpRight className="h-3 w-3 shrink-0" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[95] flex items-end justify-end bg-black/60 p-3 sm:p-6 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            className="flex h-[82dvh] max-h-[580px] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0E0E10] text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#CEE49F] text-[#0B0B0B]">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Sakthi Portfolio AI Agent</div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#CEE49F]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#CEE49F]" />
                    LIVE NAVIGATION + PORTFOLIO Q&amp;A
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Agent"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-1.5 border-b border-white/10 bg-white/[0.02] p-2">
              <button
                type="button"
                onClick={() => setTab("assistant")}
                className={`rounded-full py-2 font-mono text-xs font-bold transition ${
                  tab === "assistant"
                    ? "bg-[#CEE49F] text-[#0B0B0B]"
                    : "text-white/65 hover:text-white"
                }`}
              >
                Ask AI Agent
              </button>
              <button
                type="button"
                onClick={() => setTab("contact")}
                className={`rounded-full py-2 font-mono text-xs font-bold transition ${
                  tab === "contact"
                    ? "bg-[#CEE49F] text-[#0B0B0B]"
                    : "text-white/65 hover:text-white"
                }`}
              >
                Schedule / Hire
              </button>
            </div>

            {tab === "assistant" ? (
              <>
                <div
                  data-lenis-prevent
                  onWheel={(e) => e.stopPropagation()}
                  onTouchMove={(e) => e.stopPropagation()}
                  className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4"
                >
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${
                        m.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.role === "user"
                            ? "bg-[#CEE49F] font-medium text-[#0B0B0B]"
                            : "border border-white/10 bg-white/[0.05] text-white/90"
                        }`}
                      >
                        {m.text}
                      </div>
                      {m.role === "bot" && m.actions && m.actions.length > 0 && (
                        <div className="mt-1.5 flex max-w-[92%] flex-wrap gap-1.5">
                          {m.actions.map((act, aIdx) => (
                            <button
                              key={`${idx}-act-${aIdx}`}
                              type="button"
                              onClick={() => executeAction(act)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#CEE49F]/40 bg-[#CEE49F]/15 px-3 py-1 font-mono text-[10px] font-semibold text-[#CEE49F] transition hover:bg-[#CEE49F] hover:text-[#0B0B0B]"
                            >
                              {renderActionIcon(act.type)}
                              <span>{act.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="pt-2">
                    <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-white/45">
                      <Sparkles className="h-3 w-3" /> Try Commands &amp; Questions
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => answerQuestion(prompt)}
                          className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-left text-[11px] text-white/80 transition hover:border-[#CEE49F]/60 hover:text-[#CEE49F]"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div ref={scrollEndRef} />
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    answerQuestion(input);
                  }}
                  className="flex items-center gap-2 border-t border-white/10 p-3"
                >
                  <input
                    ref={inputRef}
                    id="assistant-prompt-input"
                    name="assistant-prompt-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask anything or say 'open Namma Vazhi'..."
                    className="flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#CEE49F] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#CEE49F] text-[#0B0B0B] transition hover:brightness-105"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <form
                onSubmit={handleContactSubmit}
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
                className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-5"
              >
                <p className="text-xs text-white/65">
                  Send an interview invite, project brief, or schedule request directly. Replies within 24h via{" "}
                  <span className="text-[#CEE49F]">{PROFILE.email}</span>.
                </p>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#CEE49F] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Work Email *"
                    className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#CEE49F] focus:outline-none"
                  />
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company / Team"
                    className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#CEE49F] focus:outline-none"
                  />
                </div>
                <input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Target Role (e.g., Product Designer)"
                  className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#CEE49F] focus:outline-none"
                />
                <textarea
                  required
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share role details, topic to discuss, or preferred meeting time..."
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#CEE49F] focus:outline-none"
                />
                {submitResult && (
                  <div
                    className={`flex items-start gap-2 rounded-2xl border px-3 py-2 text-xs ${
                      submitResult.ok
                        ? "border-[#CEE49F]/40 bg-[#CEE49F]/10 text-[#CEE49F]"
                        : "border-rose-400/40 bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{submitResult.text}</span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-[#CEE49F] py-2.5 font-mono text-xs font-bold text-[#0B0B0B] transition hover:brightness-105 disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Send Schedule Request"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
