import { useState, useEffect, useRef } from 'react';

export function useVerticalSpeed(altitude: number) {
  const [speed, setSpeed] = useState(0); // m/min
  const lastAlt = useRef(altitude);
  const lastTime = useRef<number | null>(null);

  useEffect(() => {
    const now = Date.now();
    if (lastTime.current === null) {
      lastTime.current = now;
      lastAlt.current = altitude;
      return;
    }

    const timeDiffMinutes = (now - lastTime.current) / 60000;
    
    if (timeDiffMinutes >= 0.05) { // Calculate every ~3 seconds minimum to smooth out GPS jitter
      const altDiff = altitude - lastAlt.current;
      const calculatedSpeed = altDiff / timeDiffMinutes;
      
      // Smooth the speed reading
      setSpeed(prev => (prev * 0.6) + (calculatedSpeed * 0.4));
      
      lastAlt.current = altitude;
      lastTime.current = now;
    }
  }, [altitude]);

  return { verticalSpeed: speed };
}
