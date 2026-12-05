"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Globe,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import type { AssistantMessage, LanguageCode } from "@/types/agronova";
import { cn } from "@/lib/utils";

const SUGGESTED_QUESTIONS: Record<LanguageCode, string[]> = {
  en: [
    "Should I irrigate my wheat field today?",
    "How do I improve low soil nitrogen safely?",
    "Best preventive steps against yellow rust?",
    "When is the ideal spraying window?",
  ],
  hi: [
    "क्या आज गेहूं की सिंचाई करना सही रहेगा?",
    "मिट्टी में नाइट्रोजन की कमी कैसे सुधारें?",
    "पीला रतुआ रोग से बचाव के उपाय बताएं।",
    "फसल पर छिड़काव का सही समय क्या है?",
  ],
  bn: [
    "আজ কি গম বা ধানে সেচ দেওয়া উচিত হবে?",
    "মাটিতে নাইট্রোজেনের ঘাটতি কীভাবে পূরণ করবো?",
    "হলুদ মরিচা বা পাতার দাগ থেকে রক্ষার উপায় কী?",
    "কখন স্প্রে করা সবচেয়ে নিরাপদ?",
  ],
};

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: "English",
  hi: "हिन्दी",
  bn: "বাংলা",
};

export function AIAssistantPanel() {
  const { assistantOpen, setAssistantOpen, data } = useAgronova();
  const [language, setLanguage] = useState<LanguageCode>(
    data?.profile.preferredLanguage || "en"
  );
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      language: "en",
      content:
        "Namaste! I am your AGRONOVA AI Farming Assistant. Ask me about irrigation timing, soil NPK health, fertilizer scheduling, pest prevention, or weather interpretation in English, हिन्दी, or বাংলা.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (data?.profile.preferredLanguage) {
      setLanguage(data.profile.preferredLanguage);
    }
  }, [data?.profile.preferredLanguage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, assistantOpen]);

  async function handleSend(text?: string) {
    const promptText = (text ?? input).trim();
    if (!promptText || sending) return;

    setError(null);
    const userMsg: AssistantMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: promptText,
      language,
      createdAt: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!text) setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptText,
          language,
          history: nextMessages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Unable to reach AI Assistant.");
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: json.reply,
          language,
          isDemoFallback: json.isDemoFallback,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Assistant connection error."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {/* Floating launcher button */}
      {!assistantOpen && (
        <motion.button
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setAssistantOpen(true)}
          aria-label="Open AGRONOVA AI Farming Assistant"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full border border-lime-400/40 bg-gradient-to-r from-emerald-800/95 via-emerald-700/95 to-lime-600/85 px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_38px_rgba(0,0,0,0.6),0_0_24px_rgba(132,204,22,0.3)] backdrop-blur-xl cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-lime-200" />
          <span className="hidden sm:inline">AI Farming Assistant</span>
          <span className="sm:hidden">Ask AI</span>
        </motion.button>
      )}

      {/* Conversational Drawer */}
      <AnimatePresence>
        {assistantOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 40, y: 12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 40, y: 12 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-4 right-4 z-50 flex h-[min(640px,calc(100vh-2rem))] w-[min(430px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl agro-popover"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-emerald-400/15 bg-emerald-950/60 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400/15 border border-lime-400/30 text-lime-300">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-white">
                    AGRONOVA AI Assistant
                  </h3>
                  <p className="text-[11px] text-emerald-200/70">
                    English • हिन्दी • বাংলা
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() =>
                    setMessages((prev) => prev.slice(0, 1))
                  }
                  title="Clear chat history"
                  className="rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setAssistantOpen(false)}
                  aria-label="Close AI Assistant"
                  className="rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Language switcher */}
            <div className="flex items-center justify-between border-b border-emerald-400/10 bg-emerald-950/40 px-4 py-2">
              <div className="flex items-center gap-1.5 text-xs text-emerald-200/75">
                <Globe className="h-3.5 w-3.5 text-lime-300" />
                <span>Response Language</span>
              </div>
              <div className="flex items-center gap-1">
                {(["en", "hi", "bn"] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    onClick={() => setLanguage(code)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer",
                      language === code
                        ? "bg-lime-400/20 text-lime-200 border border-lime-400/35"
                        : "text-emerald-200/70 hover:bg-emerald-500/15"
                    )}
                  >
                    {LANGUAGE_LABELS[code]}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col max-w-[88%]",
                    msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap",
                      msg.role === "user"
                        ? "bg-gradient-to-br from-lime-500/30 to-emerald-600/35 border border-lime-400/30 text-white rounded-br-sm"
                        : "bg-emerald-950/75 border border-emerald-400/15 text-emerald-50 rounded-bl-sm"
                    )}
                  >
                    {msg.content}
                    {msg.isDemoFallback && (
                      <div className="mt-2 border-t border-amber-400/20 pt-1.5 text-[10px] text-amber-200/85">
                        Offline reference mode — connect GEMINI_API_KEY for live farm-tailored AI responses.
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-2 text-xs text-emerald-200/75 bg-emerald-950/60 border border-emerald-400/15 rounded-2xl px-3.5 py-2.5 w-fit">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-lime-300" />
                  <span>Analyzing farm context...</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs text-red-200">
                  {error}
                </div>
              )}
            </div>

            {/* Suggested quick prompts */}
            <div className="border-t border-emerald-400/10 bg-emerald-950/35 px-3 py-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {SUGGESTED_QUESTIONS[language].map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    disabled={sending}
                    className="shrink-0 rounded-full border border-emerald-400/20 bg-emerald-900/40 px-2.5 py-1 text-[11px] text-emerald-100/85 hover:border-lime-400/40 hover:bg-emerald-800/50 transition cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 border-t border-emerald-400/15 bg-emerald-950/75 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  language === "hi"
                    ? "फसल, मिट्टी या सिंचाई के बारे में पूछें..."
                    : language === "bn"
                      ? "ফসল, মাটি বা সেচ সম্পর্কে জিজ্ঞাসা করুন..."
                      : "Ask about crops, irrigation, soil, or pests..."
                }
                className="flex-1 rounded-xl border border-emerald-400/20 bg-emerald-950/80 px-3 py-2 text-xs text-white placeholder:text-emerald-200/45 focus:border-lime-400/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-lime-400 to-emerald-500 text-[#05160f] font-semibold disabled:opacity-45 hover:brightness-105 transition cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
