/**
 * SkyEngine — Dynamic atmospheric color system.
 *
 * Continuously interpolates sky colors based on the current time of day
 * and altitude. Returns gradient colors that represent the real sky
 * above the user at any given moment.
 *
 * Inspired by Apple Weather, Flighty, and high-altitude photography.
 */

// ────────────────────────────────────────────
// Color utilities
// ────────────────────────────────────────────

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    clamp(r).toString(16).padStart(2, '0') +
    clamp(g).toString(16).padStart(2, '0') +
    clamp(b).toString(16).padStart(2, '0')
  );
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const [r, g, b_] = lerpRgb(a, b, t);
  return rgbToHex(r, g, b_);
}

/** Darken a hex color by a factor (0 = black, 1 = unchanged). */
function darken(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * factor, g * factor, b * factor);
}

/** Desaturate toward gray by a factor (0 = full color, 1 = fully gray). */
function desaturate(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const gray = 0.299 * r + 0.587 * g + 0.114 * b;
  return rgbToHex(
    r + (gray - r) * amount,
    g + (gray - g) * amount,
    b + (gray - b) * amount,
  );
}

// ────────────────────────────────────────────
// Sky keyframes (hour → colors)
// ────────────────────────────────────────────

interface SkyKeyframe {
  hour: number;
  top: string;
  middle: string;
  hazeColor: string;  // Dominant haze tint for radial blobs
}

const SKY_KEYFRAMES: SkyKeyframe[] = [
  // Night — deep but VISIBLE navy, not black
  { hour: 0,    top: '#2a5298', middle: '#1a3a6a', hazeColor: '#2a4a7a' },
  { hour: 4.5,  top: '#2a5298', middle: '#1a3a6a', hazeColor: '#2a4a7a' },
  // Dawn — sky awakening
  { hour: 5.5,  top: '#5a7aaa', middle: '#3a5a8a', hazeColor: '#4a6a9a' },
  // Morning — fresh soft blue
  { hour: 7,    top: '#87CEEB', middle: '#6FA8DC', hazeColor: '#7ab8e0' },
  { hour: 9.5,  top: '#87CEEB', middle: '#6FA8DC', hazeColor: '#7ab8e0' },
  // Late morning → Afternoon — bright clear
  { hour: 11,   top: '#6AA8FF', middle: '#3D6FCC', hazeColor: '#5590e0' },
  { hour: 15,   top: '#6AA8FF', middle: '#3D6FCC', hazeColor: '#5590e0' },
  // Golden hour — warm cinematic
  { hour: 17,   top: '#F8B56A', middle: '#D67D57', hazeColor: '#e09060' },
  // Sunset — dreamlike
  { hour: 18.5, top: '#E68AC7', middle: '#7C5AC2', hazeColor: '#b070c0' },
  // Dusk → Night transition
  { hour: 20,   top: '#4a5a8a', middle: '#2a3a5a', hazeColor: '#3a4a7a' },
  { hour: 21,   top: '#2a5298', middle: '#1a3a6a', hazeColor: '#2a4a7a' },
  { hour: 24,   top: '#2a5298', middle: '#1a3a6a', hazeColor: '#2a4a7a' },
];

// ────────────────────────────────────────────
// Interpolation engine
// ────────────────────────────────────────────

function interpolateKeyframes(hour: number): { top: string; middle: string; hazeColor: string } {
  // Wrap hour into [0, 24)
  const h = ((hour % 24) + 24) % 24;

  // Find the two surrounding keyframes
  let before = SKY_KEYFRAMES[0];
  let after = SKY_KEYFRAMES[SKY_KEYFRAMES.length - 1];

  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i++) {
    if (h >= SKY_KEYFRAMES[i].hour && h < SKY_KEYFRAMES[i + 1].hour) {
      before = SKY_KEYFRAMES[i];
      after = SKY_KEYFRAMES[i + 1];
      break;
    }
  }

  const range = after.hour - before.hour;
  const t = range === 0 ? 0 : (h - before.hour) / range;

  // Smooth-step for more organic transitions
  const s = t * t * (3 - 2 * t);

  return {
    top: lerpColor(before.top, after.top, s),
    middle: lerpColor(before.middle, after.middle, s),
    hazeColor: lerpColor(before.hazeColor, after.hazeColor, s),
  };
}

// ────────────────────────────────────────────
// Altitude modifiers
// ────────────────────────────────────────────

/**
 * At higher altitudes, the atmosphere is thinner:
 *   - Colors darken
 *   - Colors desaturate
 *   - Opacity of the sky gradient decreases
 *
 * Effect ramps smoothly from 0m (no effect) to ~5000m (strong effect).
 */
function applyAltitudeModifiers(
  colors: { top: string; middle: string; hazeColor: string },
  altitude: number,
): { top: string; middle: string; hazeColor: string; opacity: number } {
  // Normalized altitude factor: 0 at sea level, 1 at 5000m+
  const altFactor = Math.min(1, Math.max(0, altitude) / 5000);

  // Smooth curve so the effect is gentle at low altitudes
  const effect = altFactor * altFactor;

  const brightnessKeep = 1 - effect * 0.4;  // Lose up to 40% brightness
  const desatAmount = effect * 0.5;          // Lose up to 50% saturation
  const opacityScale = 1 - effect * 0.3;     // Lose up to 30% opacity

  return {
    top: desaturate(darken(colors.top, brightnessKeep), desatAmount),
    middle: desaturate(darken(colors.middle, brightnessKeep), desatAmount),
    hazeColor: desaturate(darken(colors.hazeColor, brightnessKeep), desatAmount),
    opacity: opacityScale,
  };
}

// ────────────────────────────────────────────
// Public API
// ────────────────────────────────────────────

export interface SkyColors {
  /** Hex color for the top of the gradient */
  top: string;
  /** Hex color for the middle of the gradient */
  middle: string;
  /** Dominant haze color for radial blobs */
  hazeColor: string;
  /** Overall opacity multiplier (altitude-influenced) */
  opacity: number;
}

/**
 * Compute the current sky colors.
 *
 * @param hour - Current hour as a decimal (e.g. 14.5 = 2:30 PM)
 * @param altitude - Current altitude in meters
 */
export function computeSkyColors(hour: number, altitude: number): SkyColors {
  const baseColors = interpolateKeyframes(hour);
  return applyAltitudeModifiers(baseColors, altitude);
}

/**
 * Get the local solar time as a decimal hour from GPS longitude.
 *
 * Solar time is derived from UTC + the longitude offset:
 *   every 15° of longitude = 1 hour.
 *
 * This gives us the actual position of the sun in the sky at the
 * user's physical location, independent of device timezone settings.
 *
 * @param longitude - GPS longitude in degrees (-180 to 180)
 */
export function getSolarHour(longitude: number | null): number {
  if (longitude === null) {
    // Fallback to device local time if no GPS fix yet
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }

  const now = new Date();
  const utcHour =
    now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;

  // Longitude offset: +180° = +12h, -180° = -12h
  const solarOffset = longitude / 15;
  const solarHour = (utcHour + solarOffset + 24) % 24;

  return solarHour;
}
