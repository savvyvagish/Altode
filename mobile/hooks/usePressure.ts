import { useWeather } from './useWeather';

/**
 * Hook wrapping pressure from the weather hook.
 * Future: integrate with expo-sensors Barometer for real-time hardware pressure.
 */
export function usePressure(latitude: number | null, longitude: number | null) {
  const { pressure } = useWeather(latitude, longitude);
  return { pressure };
}
