/**
 * LandingPage — Spectacular SaaS landing page for AEGIS
 */

import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Shield, Wifi, WifiOff, Battery, Wallet, FileText, AlertTriangle,
  Bot, Package, Lock, Zap, ArrowRight, ChevronRight, Users,
  Compass, Clock, CheckCircle2, Globe,
} from "lucide-react";
import { NeonButton } from "@/components/common/NeonButton";
import { GlassCard } from "@/components/common/GlassCard";
import { AnimatedBackground } from "@/components/common/AnimatedBackground";

// Animation variants for scroll-triggered reveals
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-dark text-white overflow-hidden">
      <AnimatedBackground />

      {/* ── Navigation ── */}
      <nav className="sticky top-0 z-50 bg-surface-dark/80 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-7 h-7 text-neon-cyan" />
            <span className="text-xl font-bold">AEGIS</span>
          </div>
          <div className="flex items-center gap-3">
            <NeonButton variant="ghost" size="sm" onClick={() => navigate("/login")}>
              Log In
            </NeonButton>
            <NeonButton size="sm" onClick={() => navigate("/signup")}>
              Get Started
            </NeonButton>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative py-20 md:py-32 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan text-sm">
                <Zap className="w-3.5 h-3.5" />
                Offline Life Survival Intelligence
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight mb-6"
            >
              <span className="text-white">When the world goes offline,</span>
              <br />
              <span className="gradient-text">you stay prepared.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10"
            >
              AEGIS helps you make safer, smarter decisions when connectivity,
              battery, money, time or information is limited.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <NeonButton size="lg" onClick={() => navigate("/signup")}>
                Enter AEGIS <ArrowRight className="w-5 h-5" />
              </NeonButton>
              <NeonButton variant="secondary" size="lg" onClick={() => navigate("/signup")}>
                Explore Survival Mode <ChevronRight className="w-5 h-5" />
              </NeonButton>
            </motion.div>
          </motion.div>

          {/* Hero visual — animated shield */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-16 relative mx-auto w-64 h-64"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/20 via-electric-purple/10 to-magenta-pink/20 rounded-full blur-3xl" />
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="w-48 h-48 rounded-full border border-neon-cyan/20 flex items-center justify-center animate-pulse-slow">
                <div className="w-32 h-32 rounded-full border border-electric-purple/20 flex items-center justify-center">
                  <Shield className="w-16 h-16 text-neon-cyan" style={{ filter: "drop-shadow(0 0 20px rgba(0,240,255,0.4))" }} />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── The Problem ── */}
      <Section title="The Problem" subtitle="Modern life is built on always-on connectivity. But what happens when it fails?">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: WifiOff, title: "No Signal", desc: "Network outages leave you without maps, payments, or communication." },
            { icon: Battery, title: "Dead Phone", desc: "A dead battery means losing your lifeline to the digital world." },
            { icon: Wallet, title: "No Money", desc: "Lost wallet with no digital backup means zero purchasing power." },
          ].map((item, i) => (
            <motion.div key={i} variants={fadeUp}>
              <GlassCard hover>
                <item.icon className="w-8 h-8 text-red-critical/70 mb-4" />
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-white/40">{item.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── Why Offline Matters ── */}
      <Section title="Why Offline Matters" subtitle="93% of people have experienced at least one offline emergency in the past year.">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { num: "4.2B", label: "People affected by outages yearly" },
            { num: "47%", label: "Can't navigate without GPS" },
            { num: "62%", label: "No emergency cash backup" },
            { num: "89%", label: "Documents only stored digitally" },
          ].map((stat, i) => (
            <motion.div key={i} variants={fadeUp}>
              <GlassCard className="text-center py-8">
                <div className="text-3xl font-black gradient-text mb-2">{stat.num}</div>
                <p className="text-xs text-white/40">{stat.label}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── How AEGIS Works ── */}
      <Section title="How AEGIS Works" subtitle="Three steps to offline resilience.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: "01", title: "Assess", desc: "Tell AEGIS your situation, resources, and constraints.", icon: AlertTriangle },
            { step: "02", title: "Analyze", desc: "Our engine calculates risk levels and generates actionable plans.", icon: Zap },
            { step: "03", title: "Act", desc: "Follow prioritized steps: DO NOW → DO NEXT → AVOID.", icon: CheckCircle2 },
          ].map((item, i) => (
            <motion.div key={i} variants={fadeUp}>
              <GlassCard hover glow="purple" className="relative">
                <span className="text-5xl font-black text-white/5 absolute top-4 right-4">{item.step}</span>
                <item.icon className="w-8 h-8 text-electric-purple mb-4" />
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-white/40">{item.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── Resource-Aware Intelligence ── */}
      <Section title="Resource-Aware Intelligence" subtitle="AEGIS adapts recommendations based on what you actually have available.">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { icon: Battery, label: "Battery Level" },
            { icon: Wifi, label: "Connectivity" },
            { icon: Wallet, label: "Financial Resources" },
            { icon: Compass, label: "Transport" },
            { icon: Clock, label: "Time Available" },
            { icon: Users, label: "Trusted Contacts" },
          ].map((item, i) => (
            <motion.div key={i} variants={fadeUp}>
              <GlassCard hover className="flex items-center gap-3 py-4">
                <item.icon className="w-5 h-5 text-neon-cyan shrink-0" />
                <span className="text-sm font-medium">{item.label}</span>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── Features: Packs + Documents + Copilot ── */}
      <Section title="Everything You Need" subtitle="A complete offline resilience platform.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Package, title: "Survival Packs", desc: "Pre-built resource packs for travel, home emergencies, and digital crises. Available offline.", color: "text-neon-cyan" },
            { icon: Lock, title: "Document Vault", desc: "Store copies of essential documents — passport, insurance, IDs — accessible when you need them most.", color: "text-electric-purple" },
            { icon: Bot, title: "AI Copilot", desc: "Your offline-first decision companion. Get guidance for any emergency situation.", color: "text-magenta-pink" },
          ].map((item, i) => (
            <motion.div key={i} variants={fadeUp}>
              <GlassCard hover glow={i === 0 ? "cyan" : i === 1 ? "purple" : "pink"}>
                <item.icon className={`w-8 h-8 ${item.color} mb-4`} />
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-white/40">{item.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── Feature Showcase ── */}
      <Section title="Feature Showcase">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Globe, label: "Offline-First Design" },
            { icon: AlertTriangle, label: "Survival Mode Engine" },
            { icon: Shield, label: "Resilience Scoring" },
            { icon: FileText, label: "Document Backup" },
            { icon: Users, label: "Emergency Contacts" },
            { icon: Package, label: "Resource Packs" },
            { icon: Clock, label: "Activity Tracking" },
            { icon: Bot, label: "AI-Powered Guidance" },
          ].map((item, i) => (
            <motion.div key={i} variants={fadeUp}>
              <GlassCard hover className="flex items-center gap-3 py-3">
                <item.icon className="w-4 h-4 text-white/50 shrink-0" />
                <span className="text-sm">{item.label}</span>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ── Final CTA ── */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-black mb-6">
              Ready to become{" "}
              <span className="gradient-text">resilient</span>?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/40 mb-10">
              Start building your offline safety net today. Free to use, zero data collected.
            </motion.p>
            <motion.div variants={fadeUp}>
              <NeonButton size="lg" onClick={() => navigate("/signup")}>
                Enter AEGIS <ArrowRight className="w-5 h-5" />
              </NeonButton>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-neon-cyan" />
            <span className="font-bold">AEGIS</span>
            <span className="text-white/30 text-sm">— Offline Life Survival Intelligence</span>
          </div>
          <p className="text-white/20 text-sm">Phase 2 • Built with React + FastAPI</p>
        </div>
      </footer>
    </div>
  );
}

// ── Reusable section wrapper with scroll animation ──
function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="py-20 px-4">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={stagger}
        className="max-w-5xl mx-auto"
      >
        <motion.div variants={fadeUp} className="text-center mb-12">
          <h2 className="text-2xl md:text-4xl font-bold mb-3">{title}</h2>
          {subtitle && <p className="text-white/40 max-w-2xl mx-auto">{subtitle}</p>}
        </motion.div>
        <motion.div variants={stagger}>{children}</motion.div>
      </motion.div>
    </section>
  );
}
