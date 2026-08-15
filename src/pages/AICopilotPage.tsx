/**
 * AICopilotPage — AI-Powered Chat Interface
 *
 * Phase 3: Connected to real backend with layered intelligence pipeline.
 *
 * FEATURES:
 * - Real API calls to /api/copilot/chat
 * - AI status indicator (online/offline)
 * - Source badge on each response (AI / Offline / Hybrid)
 * - Action cards for structured recommendations
 * - Typing animation during API calls
 * - Graceful fallback when backend is unavailable
 */

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot, Send, Sparkles, User as UserIcon, Wifi, WifiOff,
  AlertTriangle, CheckCircle2, Zap, Shield,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { GlassCard } from "@/components/common/GlassCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { sendCopilotMessage, checkAiStatus } from "@/api/client";
import { useAuth } from "@/hooks/useAuth";
import type { ChatMessage, AIStatus } from "@/types";

// Suggested prompts for the user
const suggestedPrompts = [
  "I'm lost in an unfamiliar area with low battery",
  "My wallet was stolen and I have no money",
  "I'm travelling tomorrow and have no power bank",
  "My train got cancelled and I'm stranded",
  "There's a power outage and my phone is at 15%",
  "I lost my passport while travelling",
];

export function AICopilotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm AEGIS, your offline survival intelligence assistant. " +
        "Tell me about your situation and I'll create a personalized action plan. " +
        "I work even when AI is offline — using built-in safety procedures.",
      timestamp: new Date().toISOString(),
      source: "offline",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check AI status on mount
  useEffect(() => {
    checkAiStatus().then((status) => {
      if (status) setAiStatus(status);
    });
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isTyping) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: messageText,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      // Call the real API
      const result = await sendCopilotMessage(messageText, user?.id);

      if (result) {
        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: result.response,
          timestamp: new Date().toISOString(),
          source: result.source,
          actions: result.actions,
          situation: result.situation,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        // API call returned null — use local fallback
        const fallbackMsg: ChatMessage = {
          id: `fallback-${Date.now()}`,
          role: "assistant",
          content:
            "I'm currently unable to reach the AEGIS server. Here's general advice:\n\n" +
            "1. Stay calm and assess your immediate safety\n" +
            "2. Contact a trusted person if possible\n" +
            "3. If in danger, call 112 (unified emergency)\n" +
            "4. Conserve your phone battery\n" +
            "5. Head to the nearest safe public location",
          timestamp: new Date().toISOString(),
          source: "offline",
          actions: [
            "Assess immediate safety",
            "Contact a trusted person",
            "Call 112 if in danger",
          ],
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      }
    } catch {
      // Network error
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content:
          "Connection lost. AEGIS is using offline mode.\n\n" +
          "Basic guidance: Stay safe, conserve battery, and contact trusted people when possible.",
        timestamp: new Date().toISOString(),
        source: "offline",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const getSourceBadge = (source?: string) => {
    switch (source) {
      case "ai":
        return <StatusBadge status="good" label="AI-Powered" />;
      case "hybrid":
        return <StatusBadge status="good" label="AI + Rules" />;
      case "offline":
        return <StatusBadge status="warning" label="Offline Mode" />;
      default:
        return null;
    }
  };

  return (
    <PageWrapper>
      <div className="h-[calc(100vh-7rem)] flex flex-col">
        {/* Header with AI status */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">AI Copilot</h1>
            <p className="text-gray-400 text-sm">
              Your intelligent survival assistant
            </p>
          </div>
          <div className="flex items-center gap-2">
            {aiStatus?.ai_available ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400 text-xs font-medium">
                  AI Online
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30">
                <WifiOff className="w-3 h-3 text-amber-400" />
                <span className="text-amber-400 text-xs font-medium">
                  Offline Mode
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Chat messages */}
        <GlassCard className="flex-1 flex flex-col overflow-hidden p-0">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-3 ${
                    msg.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      msg.role === "user"
                        ? "bg-neon-cyan/20 text-neon-cyan"
                        : "bg-purple-500/20 text-purple-400"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <UserIcon className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>

                  {/* Message bubble */}
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                      msg.role === "user"
                        ? "bg-neon-cyan/10 border border-neon-cyan/20 text-white"
                        : "bg-white/5 border border-white/10 text-gray-200"
                    }`}
                  >
                    {/* Source badge for assistant messages */}
                    {msg.role === "assistant" && msg.source && (
                      <div className="mb-2">{getSourceBadge(msg.source)}</div>
                    )}

                    {/* Message text */}
                    <p className="text-sm whitespace-pre-line leading-relaxed">
                      {msg.content}
                    </p>

                    {/* Action cards */}
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">
                          Action Steps
                        </p>
                        {msg.actions.map((action, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2 p-2 rounded-lg bg-white/5 border border-white/5"
                          >
                            <div className="flex-shrink-0 w-5 h-5 rounded-full bg-neon-cyan/20 flex items-center justify-center mt-0.5">
                              <span className="text-[10px] text-neon-cyan font-bold">
                                {i + 1}
                              </span>
                            </div>
                            <span className="text-xs text-gray-300">
                              {action}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Timestamp */}
                    <p className="text-[10px] text-gray-500 mt-2">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-purple-400" />
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested prompts — only show when few messages */}
          {messages.length <= 2 && (
            <div className="px-4 pb-2">
              <p className="text-xs text-gray-500 mb-2">Try asking:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    disabled={isTyping}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-neon-cyan hover:border-neon-cyan/30 transition-all disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input bar */}
          <div className="p-4 border-t border-white/5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your situation..."
                disabled={isTyping}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan/50 transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-neon-cyan to-electric-purple text-white font-medium disabled:opacity-30 hover:shadow-lg hover:shadow-neon-cyan/20 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </GlassCard>
      </div>
    </PageWrapper>
  );
}
