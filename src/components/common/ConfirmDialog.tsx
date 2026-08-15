/**
 * ConfirmDialog — Reusable confirmation modal for destructive actions
 *
 * USAGE:
 *   <ConfirmDialog
 *     isOpen={showConfirm}
 *     title="Delete Contact"
 *     message="This action cannot be undone."
 *     confirmLabel="Delete"
 *     variant="danger"
 *     onConfirm={handleDelete}
 *     onCancel={() => setShowConfirm(false)}
 *   />
 */

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Trash2 } from "lucide-react";
import { NeonButton } from "./NeonButton";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="glass rounded-2xl p-6 max-w-sm w-full text-center"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirm-title"
              aria-describedby="confirm-message"
            >
              {/* Icon */}
              <div className={`w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center ${
                variant === "danger"
                  ? "bg-red-critical/10 text-red-critical"
                  : "bg-amber-warning/10 text-amber-warning"
              }`}>
                {variant === "danger" ? (
                  <Trash2 className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>

              {/* Text */}
              <h3 id="confirm-title" className="text-lg font-bold text-white mb-2">
                {title}
              </h3>
              <p id="confirm-message" className="text-sm text-white/50 mb-6">
                {message}
              </p>

              {/* Actions */}
              <div className="flex gap-3">
                <NeonButton
                  variant="ghost"
                  onClick={onCancel}
                  className="flex-1"
                >
                  {cancelLabel}
                </NeonButton>
                <NeonButton
                  variant="danger"
                  onClick={() => { onConfirm(); onCancel(); }}
                  className="flex-1"
                >
                  {confirmLabel}
                </NeonButton>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
