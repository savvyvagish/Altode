"use client";

import { motion, AnimatePresence } from "framer-motion";

export function AltitudeDisplay({ value }: { value: number }) {
  // Convert value to string to map over characters
  const valueStr = value.toString();
  const digits = valueStr.split("");

  return (
    <div className="relative inline-flex items-start justify-center">
      <div className="flex overflow-hidden relative">
        <AnimatePresence mode="popLayout">
          {digits.map((digit, index) => (
            <motion.span
              layout
              key={`${index}-${digit}`}
              initial={{ y: "50%", opacity: 0, filter: "blur(8px)" }}
              animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
              exit={{ y: "-50%", opacity: 0, filter: "blur(8px)", position: "absolute" }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
                mass: 1,
              }}
              className="tabular-nums text-[300px] sm:text-[40vh] md:text-[50vh] leading-none tracking-tight text-white inline-block font-[family-name:var(--font-six-caps)]"
            >
              {digit}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <span className="absolute left-full text-2xl md:text-3xl font-bold text-white/40 bottom-6 md:bottom-8 ml-2">
        m
      </span>
    </div>
  );
}
