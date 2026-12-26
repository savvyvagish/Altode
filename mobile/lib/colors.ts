// Altode Color Palette — Extracted from the web app
// Every color used across the application, centralized for consistency.

export const Colors = {
  // Backgrounds
  background: '#000000',

  // Text
  textPrimary: '#ffffff',
  textMuted: 'rgba(255,255,255,0.4)',
  textSemi: 'rgba(255,255,255,0.9)',
  textDim: 'rgba(255,255,255,0.3)',
  textHover: 'rgba(255,255,255,0.7)',

  // Borders
  borderSubtle: 'rgba(255,255,255,0.05)',

  // Accent colors for movement
  emerald: 'rgba(52,211,153,0.6)',
  blue: 'rgba(96,165,250,0.6)',

  // Atmosphere — Sea Level Colors
  skyDayClear: '#0ea5e9',
  skyDayCloudy: '#64748b',
  skyNightClear: '#4338ca',
  skyNightCloudy: '#334155',
  skyFallback: '#0f172a',

  // Atmosphere — Altitude Interpolation
  midAltitude: '#1e293b',
  space: '#000000',
} as const;

export type ColorKey = keyof typeof Colors;
