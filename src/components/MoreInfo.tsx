"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function MoreInfo({ pressure }: { pressure: number | null }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto z-10 px-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-white/40 text-sm font-medium tracking-wide hover:text-white/70 transition-colors py-4 px-6 mb-2 rounded-full flex items-center gap-2 group"
      >
        <span>{isOpen ? "Hide Info" : "More Info"}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <ChevronDown className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
            className="w-full flex flex-col items-center gap-6 overflow-hidden pt-4 pb-8"
          >
            <div className="w-full grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="flex flex-col gap-1">
                <span className="text-white/40 text-xs">Accuracy</span>
                <span className="font-medium text-white/90 text-sm">±3m</span>
              </div>
              
              <div className="flex flex-col gap-1">
                <span className="text-white/40 text-xs">Pressure</span>
                <span className="font-medium text-white/90 text-sm">
                  {pressure ? `${pressure} hPa` : "--- hPa"}
                </span>
              </div>
              
              <div className="flex flex-col gap-1">
                <span className="text-white/40 text-xs">Highest</span>
                <span className="font-medium text-white/90 text-sm">1340m</span>
              </div>
              
              <div className="flex flex-col gap-1">
                <span className="text-white/40 text-xs">Satellites</span>
                <span className="font-medium text-white/90 text-sm">12</span>
              </div>
            </div>
            
            <div className="flex flex-col items-center gap-2 pt-6 mt-2 border-t border-white/[0.05] w-full">
              <span className="text-white/30 text-xs">Coordinates</span>
              <div className="flex flex-col items-center gap-1 font-mono text-xs text-white/40">
                <span>28.4600° N</span>
                <span>77.5000° E</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
