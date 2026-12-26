import { useState, useEffect, useRef } from 'react';
import { API } from '../constants';

interface WeatherState {
  pressure: number | null;
  temperature: number | null;
  condition: string | null;
  weatherCode: number;
  isDay: boolean;
  isReady: boolean;
}

/**
 * Hook for fetching weather data from Open-Meteo.
 */
export function useWeather(latitude: number | null, longitude: number | null): WeatherState {
  const [pressure, setPressure] = useState<number | null>(null);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [condition, setCondition] = useState<string | null>(null);
  const [weatherCode, setWeatherCode] = useState(0);
  const [isDay, setIsDay] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const lastFetchCoords = useRef<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    if (latitude === null || longitude === null) return;

    if (lastFetchCoords.current) {
      const latDelta = Math.abs(latitude - lastFetchCoords.current.latitude);
      const lonDelta = Math.abs(longitude - lastFetchCoords.current.longitude);
      if (latDelta < 0.01 && lonDelta < 0.01) return;
    }

    lastFetchCoords.current = { latitude, longitude };
    let isMounted = true;

    const fetchWeather = async () => {
      try {
        const res = await fetch(
          `${API.OPEN_METEO_FORECAST}?latitude=${latitude}&longitude=${longitude}&current=surface_pressure,is_day,weather_code,temperature_2m`
        );
        const data = await res.json();
        if (isMounted && data.current) {
          setPressure(Math.round(data.current.surface_pressure));
          setIsDay(data.current.is_day === 1);
          setWeatherCode(data.current.weather_code);
          setTemperature(Math.round(data.current.temperature_2m));
          setCondition(getWeatherCondition(data.current.weather_code));
        }
      } catch (err) {
        console.error('Failed to fetch weather:', err);
      } finally {
        if (isMounted) setIsReady(true);
      }
    };

    fetchWeather();

    return () => {
      isMounted = false;
    };
  }, [latitude, longitude]);

  return { pressure, temperature, condition, weatherCode, isDay, isReady };
}

function getWeatherCondition(code: number): string {
  if (code === 0) return 'Clear';
  if (code === 1 || code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Cloudy';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 86) return 'Snow';
  if (code >= 95) return 'Storm';
  return 'Haze';
}
