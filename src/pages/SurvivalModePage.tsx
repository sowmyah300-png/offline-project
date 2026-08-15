/**
 * SurvivalModePage — The most important page
 *
 * Multi-step wizard:
 * 1. Select situation
 * 2. Battery level
 * 3. Money available
 * 4. Internet availability
 * 5. Transport availability
 * 6. Time available
 * 7. Trusted contact availability
 * → Show results
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle, MapPin, Battery, BatteryLow, Wallet, Car, FileX,
  WifiOff, ZapOff, PenTool, Wifi, Clock, Users, ArrowRight,
  ArrowLeft, Shield, ChevronRight,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { PageHeader } from "@/components/common/PageHeader";
import { GlassCard } from "@/components/common/GlassCard";
import { NeonButton } from "@/components/common/NeonButton";
import { RiskIndicator } from "@/components/common/RiskIndicator";
import { useAuth } from "@/hooks/useAuth";
import { mockSituations, mockSurvivalResult } from "@/data/mockData";
import * as api from "@/api/client";
import type { SurvivalFormData, SurvivalResult, SituationType } from "@/types";

// Map icon names to components
const iconMap: Record<string, React.ElementType> = {
  MapPin, AlertTriangle, BatteryLow, Wallet, Car, FileX, WifiOff, ZapOff, PenTool,
};

const STEPS = ["Situation", "Battery", "Money", "Internet", "Transport", "Time", "Contact"];

export function SurvivalModePage() {
  const { user } = useAuth();
  const [step, setStep] = useState(0); // 0 = situation selection, 1-7 = form steps
  const [result, setResult] = useState<SurvivalResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<SurvivalFormData>({
    situation: "lost",
    battery: 50,
    money: 1000,
    internet: false,
    transport: false,
    time_available: "1 hour",
    trusted_contact: false,
  });

  const handleSituationSelect = (id: SituationType) => {
    setFormData((prev) => ({ ...prev, situation: id }));
    setStep(1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    if (user) {
      const apiResult = await api.analyzeSurvival({
        user_id: user.id,
        ...formData,
      });
      if (apiResult) {
        setResult(apiResult as SurvivalResult);
      } else {
        // Fallback to mock data
        setResult(mockSurvivalResult);
      }
    } else {
      setResult(mockSurvivalResult);
    }
    setLoading(false);
    setStep(8); // Show results
  };

  const handleReset = () => {
    setStep(0);
    setResult(null);
    setFormData({
      situation: "lost",
      battery: 50,
      money: 1000,
      internet: false,
      transport: false,
      time_available: "1 hour",
      trusted_contact: false,
    });
  };

  return (
    <PageWrapper>
      <PageHeader
        title="SURVIVAL MODE"
        subtitle="Tell AEGIS what is happening."
        icon={<AlertTriangle className="w-7 h-7" />}
      />

      {/* Progress bar */}
      {step >= 1 && step <= 7 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/40">Step {step} of 7</span>
            <span className="text-xs text-white/40">{STEPS[step - 1]}</span>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-neon-cyan to-electric-purple rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(step / 7) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* Step 0: Situation Selection */}
        {step === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {mockSituations.map((sit) => {
              const Icon = iconMap[sit.icon] || AlertTriangle;
              return (
                <GlassCard
                  key={sit.id}
                  hover
                  onClick={() => handleSituationSelect(sit.id)}
                  className="cursor-pointer group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-white/5 group-hover:bg-neon-cyan/10 transition-colors">
                      <Icon className="w-6 h-6 text-white/50 group-hover:text-neon-cyan transition-colors" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{sit.label}</h3>
                      <p className="text-sm text-white/40">{sit.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-neon-cyan transition-colors mt-1" />
                  </div>
                </GlassCard>
              );
            })}
          </motion.div>
        )}

        {/* Step 1: Battery */}
        {step === 1 && (
          <FormStep key="step1" onBack={() => setStep(0)} onNext={() => setStep(2)}>
            <Battery className="w-8 h-8 text-neon-cyan mb-4" />
            <h2 className="text-xl font-bold mb-2">What's your battery level?</h2>
            <p className="text-white/40 text-sm mb-6">Your phone's current charge percentage.</p>
            <input
              type="range"
              min={0}
              max={100}
              value={formData.battery}
              onChange={(e) => setFormData((p) => ({ ...p, battery: Number(e.target.value) }))}
              className="w-full accent-neon-cyan"
            />
            <div className="flex justify-between text-sm mt-2">
              <span className="text-red-critical">0%</span>
              <span className="text-xl font-bold text-neon-cyan">{formData.battery}%</span>
              <span className="text-neon-green">100%</span>
            </div>
          </FormStep>
        )}

        {/* Step 2: Money */}
        {step === 2 && (
          <FormStep key="step2" onBack={() => setStep(1)} onNext={() => setStep(3)}>
            <Wallet className="w-8 h-8 text-neon-cyan mb-4" />
            <h2 className="text-xl font-bold mb-2">How much money do you have?</h2>
            <p className="text-white/40 text-sm mb-6">Cash + digital wallet combined (₹).</p>
            <input
              type="number"
              min={0}
              value={formData.money}
              onChange={(e) => setFormData((p) => ({ ...p, money: Number(e.target.value) }))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white text-xl font-bold text-center focus:outline-none focus:border-neon-cyan/40"
              placeholder="₹0"
            />
          </FormStep>
        )}

        {/* Step 3: Internet */}
        {step === 3 && (
          <FormStep key="step3" onBack={() => setStep(2)} onNext={() => setStep(4)}>
            <Wifi className="w-8 h-8 text-neon-cyan mb-4" />
            <h2 className="text-xl font-bold mb-2">Do you have internet access?</h2>
            <p className="text-white/40 text-sm mb-6">Wi-Fi or mobile data connectivity.</p>
            <ToggleButtons
              value={formData.internet}
              onChange={(v) => setFormData((p) => ({ ...p, internet: v }))}
              labels={["No Internet", "Yes, Connected"]}
            />
          </FormStep>
        )}

        {/* Step 4: Transport */}
        {step === 4 && (
          <FormStep key="step4" onBack={() => setStep(3)} onNext={() => setStep(5)}>
            <Car className="w-8 h-8 text-neon-cyan mb-4" />
            <h2 className="text-xl font-bold mb-2">Is transport available?</h2>
            <p className="text-white/40 text-sm mb-6">Your vehicle, taxi, public transport, etc.</p>
            <ToggleButtons
              value={formData.transport}
              onChange={(v) => setFormData((p) => ({ ...p, transport: v }))}
              labels={["No Transport", "Yes, Available"]}
            />
          </FormStep>
        )}

        {/* Step 5: Time */}
        {step === 5 && (
          <FormStep key="step5" onBack={() => setStep(4)} onNext={() => setStep(6)}>
            <Clock className="w-8 h-8 text-neon-cyan mb-4" />
            <h2 className="text-xl font-bold mb-2">How much time do you have?</h2>
            <p className="text-white/40 text-sm mb-6">How urgent is your situation?</p>
            <div className="grid grid-cols-2 gap-3">
              {["Urgent (now)", "30 minutes", "1 hour", "2+ hours", "Flexible", "Unknown"].map((t) => (
                <button
                  key={t}
                  onClick={() => setFormData((p) => ({ ...p, time_available: t }))}
                  className={`px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                    formData.time_available === t
                      ? "bg-neon-cyan/10 border-neon-cyan/30 text-neon-cyan"
                      : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </FormStep>
        )}

        {/* Step 6: Trusted Contact */}
        {step === 6 && (
          <FormStep
            key="step6"
            onBack={() => setStep(5)}
            onNext={handleSubmit}
            nextLabel={loading ? "Analyzing..." : "Analyze Situation"}
            nextDisabled={loading}
          >
            <Users className="w-8 h-8 text-neon-cyan mb-4" />
            <h2 className="text-xl font-bold mb-2">Can you reach a trusted contact?</h2>
            <p className="text-white/40 text-sm mb-6">Someone who can help or come to you.</p>
            <ToggleButtons
              value={formData.trusted_contact}
              onChange={(v) => setFormData((p) => ({ ...p, trusted_contact: v }))}
              labels={["No, Can't Reach", "Yes, Available"]}
            />
          </FormStep>
        )}

        {/* Step 8: Results */}
        {step === 8 && result && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Source indicator + Risk Level */}
            <div className="flex flex-col items-center gap-3">
              {result.source && (
                <div className={`px-3 py-1 rounded-full text-xs font-medium border ${
                  result.source === "ai" || result.source === "hybrid"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                }`}>
                  {result.source === "hybrid" ? "AI-Enhanced Analysis" :
                   result.source === "ai" ? "AI-Powered Analysis" : "Rule-Based Analysis"}
                </div>
              )}
              <RiskIndicator level={result.risk_level} score={result.risk_score} size="lg" />
            </div>

            {/* Summary */}
            {result.summary && (
              <GlassCard>
                <p className="text-sm text-white/70 leading-relaxed text-center">
                  {result.summary}
                </p>
              </GlassCard>
            )}

            {/* DO NOW */}
            <ResultSection title="DO NOW" items={result.do_now} color="neon-green" />

            {/* DO NEXT */}
            <ResultSection title="DO NEXT" items={result.do_next} color="neon-cyan" />

            {/* AVOID */}
            <ResultSection title="AVOID" items={result.avoid} color="red-critical" />

            {/* WHEN ONLINE */}
            <ResultSection title="WHEN ONLINE" items={result.when_online} color="electric-purple" />

            {/* PREPARATION — Phase 3 */}
            {result.preparation && result.preparation.length > 0 && (
              <ResultSection title="PREPARE FOR NEXT TIME" items={result.preparation} color="amber-400" />
            )}

            {/* Reset button */}
            <div className="flex justify-center pt-4">
              <NeonButton variant="secondary" onClick={handleReset}>
                <ArrowLeft className="w-4 h-4" /> Run Another Analysis
              </NeonButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}

// ── Helper Components ──

function FormStep({
  children,
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled = false,
}: {
  children: React.ReactNode;
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
    >
      <GlassCard className="max-w-lg mx-auto text-center">
        {children}
        <div className="flex gap-3 mt-8">
          <NeonButton variant="ghost" onClick={onBack} className="flex-1">
            <ArrowLeft className="w-4 h-4" /> Back
          </NeonButton>
          <NeonButton onClick={onNext} disabled={nextDisabled} className="flex-1">
            {nextLabel} <ArrowRight className="w-4 h-4" />
          </NeonButton>
        </div>
      </GlassCard>
    </motion.div>
  );
}

function ToggleButtons({
  value,
  onChange,
  labels,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  labels: [string, string];
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        onClick={() => onChange(false)}
        className={`px-4 py-4 rounded-lg border text-sm font-medium transition-all ${
          !value
            ? "bg-red-critical/10 border-red-critical/30 text-red-critical"
            : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
        }`}
      >
        {labels[0]}
      </button>
      <button
        onClick={() => onChange(true)}
        className={`px-4 py-4 rounded-lg border text-sm font-medium transition-all ${
          value
            ? "bg-neon-green/10 border-neon-green/30 text-neon-green"
            : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
        }`}
      >
        {labels[1]}
      </button>
    </div>
  );
}

function ResultSection({ title, items, color }: { title: string; items: string[]; color: string }) {
  if (items.length === 0) return null;
  return (
    <GlassCard>
      <h3 className={`text-lg font-bold mb-3 text-${color}`}>{title}</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-start gap-2 text-sm text-white/70"
          >
            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-white/30 shrink-0" />
            {item}
          </motion.li>
        ))}
      </ul>
    </GlassCard>
  );
}
