"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";

interface AtmosphereProps {
  altitude: number;
  pressure: number | null;
  isDay: boolean;
  weatherCode: number;
  isReady?: boolean;
}

export function Atmosphere({ altitude, isDay, weatherCode, isReady = true }: AtmosphereProps) {
  // Motion value for smooth continuous interpolation
  const altMV = useMotionValue(altitude);

  useEffect(() => {
    // Smoothly animate the motion value when raw altitude changes
    const controls = animate(altMV, altitude, {
      type: "spring",
      stiffness: 40,
      damping: 20,
      mass: 1,
    });
    return controls.stop;
  }, [altitude, altMV]);

  // Determine base atmospheric color at sea level based on weather & time
  let seaLevelColor = "#0f172a"; // Default fallback (slate-900)

  // WMO Weather interpretation
  // 0-1: Clear, 2-3: Cloudy, >3: Rain/Snow/Fog
  const isCloudyOrBad = weatherCode > 1;

  if (isDay) {
    if (isCloudyOrBad) {
      seaLevelColor = "#64748b"; // slate-500 (dense overcast)
    } else {
      seaLevelColor = "#0ea5e9"; // sky-500 (bright sky)
    }
  } else {
    if (isCloudyOrBad) {
      seaLevelColor = "#334155"; // slate-700 (visible night clouds)
    } else {
      seaLevelColor = "#4338ca"; // indigo-700 (luminous night sky, visible on black)
    }
  }

  // At 15,000m (stratosphere/space border), everything is pure black void.
  const atmosphericColor = useTransform(
    altMV,
    [0, 3000, 10000, 15000],
    [seaLevelColor, "#1e293b", "#000000", "#000000"]
  );

  // Boosted base opacity so the colors are actually visible against pure black
  const atmosphericOpacity = useTransform(
    altMV,
    [0, 5000, 15000],
    [0.6, 0.2, 0.0] 
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isReady ? 1 : 0 }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="absolute inset-0 pointer-events-none z-0"
    >
      <motion.div
        className="absolute inset-x-0 top-0 h-[50vh] pointer-events-none z-0"
        style={{
          backgroundColor: atmosphericColor,
          opacity: atmosphericOpacity,
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
          maskImage: "linear-gradient(to bottom, black 0%, transparent 100%)",
        }}
      />
      
      <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none mix-blend-screen">
        <motion.div
          className="w-[120vw] h-[120vw] max-w-[1000px] max-h-[1000px] rounded-full"
          style={{
            backgroundColor: atmosphericColor,
            WebkitMaskImage: "radial-gradient(circle at center, black 0%, transparent 60%)",
            maskImage: "radial-gradient(circle at center, black 0%, transparent 60%)",
          }}
          animate={{
            scale: [1, 1.02, 0.98, 1],
            opacity: [0.15, 0.25, 0.1, 0.15],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>
    </motion.div>
  );
}
