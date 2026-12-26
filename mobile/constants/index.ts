// Altode Constants

export const ALTITUDE_COLOR_BREAKPOINTS = [0, 3000, 10000, 15000] as const;
export const ALTITUDE_OPACITY_BREAKPOINTS = [0, 5000, 15000] as const;
export const ALTITUDE_OPACITY_VALUES = [0.6, 0.2, 0.0] as const;

export const SPRING_SNAPPY = { damping: 30, stiffness: 300 };
export const SPRING_ALTITUDE_DIGIT = { damping: 30, stiffness: 400, mass: 1 };
export const SPRING_ATMOSPHERE = { damping: 20, stiffness: 40, mass: 1 };

export const MOVEMENT_THRESHOLD = 0.1;

// API Endpoints
export const API = {
  NOMINATIM_REVERSE: 'https://nominatim.openstreetmap.org/reverse',
  OPEN_METEO_ELEVATION: 'https://api.open-meteo.com/v1/elevation',
  OPEN_METEO_FORECAST: 'https://api.open-meteo.com/v1/forecast',
} as const;
