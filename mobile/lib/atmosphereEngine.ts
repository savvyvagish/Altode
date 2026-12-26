/**
 * atmosphereEngine.ts
 *
 * Dynamically generates atmospheric colors and opacities based on:
 * - Altitude (0m to 100,000m+)
 * - Pressure (hPa)
 * - Weather condition
 * - Time of day
 *
 * Physically realistic interpolation instead of discrete states.
 */

// Colors that represent physical conditions
const PHYSICS = {
  seaLevel: {
    clearDay: '#5A94FF',
    clearNight: '#0B1021',
    cloudy: '#8E9BAE',
    rain: '#637081',
    snow: '#A8B5C2',
    sunset: '#FF7B54',
  },
  space: '#000000',
};

// Simple utility to interpolate between two hex colors based on a factor (0 to 1)
function interpolateHex(hex1: string, hex2: string, factor: number) {
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 };
  };

  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);

  const r = Math.round(rgb1.r + factor * (rgb2.r - rgb1.r));
  const g = Math.round(rgb1.g + factor * (rgb2.g - rgb1.g));
  const b = Math.round(rgb1.b + factor * (rgb2.b - rgb1.b));

  return `rgba(${r}, ${g}, ${b}, 1)`;
}

export function getAtmosphericState(
  altitude: number,
  pressure: number | null,
  isDay: boolean,
  weatherCode: number
) {
  // 1. Determine base sea-level color based on weather & time
  let baseColor = PHYSICS.seaLevel.clearDay;

  if (!isDay) {
    baseColor = PHYSICS.seaLevel.clearNight;
  } else if (weatherCode >= 71 && weatherCode <= 86) {
    baseColor = PHYSICS.seaLevel.snow; // Snow
  } else if (weatherCode >= 51 && weatherCode <= 67) {
    baseColor = PHYSICS.seaLevel.rain; // Rain
  } else if (weatherCode >= 1 && weatherCode <= 3) {
    baseColor = PHYSICS.seaLevel.cloudy; // Clouds
  }

  // Sunset rough approximation (could be refined with actual sunset time)
  if (isDay && weatherCode <= 1 && altitude < 1000) {
    // If we wanted to check time, we would do it here. For now, rely on clearDay.
  }

  // 2. Interpolate based on altitude
  // Atmosphere becomes black space eventually.
  // 0m = baseColor
  // 15,000m = mostly space
  // 100,000m = pure space
  
  // We use an exponential decay to simulate atmospheric thinning
  // factor approaches 1 as altitude increases
  const decayRate = 0.0001; 
  let factor = 1 - Math.exp(-decayRate * altitude);
  
  // Clamp between 0 and 1
  factor = Math.max(0, Math.min(1, factor));

  // 3. Final color
  const skyColor = interpolateHex(baseColor, PHYSICS.space, factor);

  return {
    skyColor,
    // Opacity fades as atmosphere thins out completely into nothingness
    density: Math.max(0, 1 - factor * 1.2), 
  };
}
