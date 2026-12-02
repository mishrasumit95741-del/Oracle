import type { ReactNode } from "react";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "./cn";

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  className?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
}: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={cn(
              "fixed left-[50%] top-[50%] z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg rounded-xl border border-oracle-border bg-oracle-card shadow-xl transition-all",
              className
            )}
          >
            <div className="flex items-center justify-between p-6 border-b border-oracle-border/50">
              <div className="flex flex-col gap-1">
                {title ? (
                  <h3 className="text-lg font-semibold text-oracle-text">{title}</h3>
                ) : null}
                {description ? (
                  <p className="text-sm text-oracle-muted">{description}</p>
                ) : null}
              </div>
              <button
                type="button"
                className="rounded-md p-2 text-oracle-muted hover:bg-oracle-elevated hover:text-oracle-text transition-colors"
                onClick={() => onOpenChange(false)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
