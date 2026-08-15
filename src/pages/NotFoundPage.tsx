/**
 * NotFoundPage — Styled 404 error page
 */

import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Shield, Home, ArrowLeft } from "lucide-react";
import { NeonButton } from "@/components/common/NeonButton";
import { AnimatedBackground } from "@/components/common/AnimatedBackground";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center px-4">
      <AnimatedBackground />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        {/* 404 Number */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-6"
        >
          <span className="text-[120px] md:text-[160px] font-black leading-none gradient-text">
            404
          </span>
        </motion.div>

        <Shield className="w-12 h-12 text-neon-cyan/30 mx-auto mb-4" />

        <h1 className="text-2xl font-bold mb-3">Signal Lost</h1>
        <p className="text-white/40 mb-8">
          This page doesn't exist or has been moved. Even AEGIS can't find it.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <NeonButton onClick={() => navigate("/dashboard")}>
            <Home className="w-4 h-4" /> Go to Dashboard
          </NeonButton>
          <NeonButton variant="secondary" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4" /> Go Back
          </NeonButton>
        </div>
      </motion.div>
    </div>
  );
}
