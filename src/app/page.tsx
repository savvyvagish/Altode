"use client";

import { useEffect, useRef, useState } from "react";
import { AltitudeDisplay } from "@/components/AltitudeDisplay";
import { VerticalMovement } from "@/components/VerticalMovement";
import { MoreInfo } from "@/components/MoreInfo";
import { BouncingDots } from "@/components/ui/bouncing-dots";
import { Atmosphere } from "@/components/Atmosphere";

export default function Home() {
  const [altitude, setAltitude] = useState(0);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  
  // New atmospheric data
  const [pressure, setPressure] = useState<number | null>(null);
  const [weatherCode, setWeatherCode] = useState<number>(0);
  const [isDay, setIsDay] = useState<boolean>(true);
  const [isAtmosphereReady, setIsAtmosphereReady] = useState<boolean>(false);
  const metadataFetched = useRef(false);
  
  // For vertical movement simulation since GPS speed on Z axis is rarely reliable or present
  const [upSpeed] = useState(0.0);
  const [downSpeed] = useState(0.0);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      const timeoutId = window.setTimeout(() => {
        setLocationName("Geolocation Unsupported");
        setIsLoadingLocation(false);
        setIsAtmosphereReady(true);
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }

    let isMounted = true;
    let watchId: number | null = null;

    const fetchLocationName = async (lat: number, lon: number) => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        if (!res.ok) throw new Error(`Reverse geocoding failed (${res.status})`);
        const data = await res.json();
        const city = data.address?.city || data.address?.town || data.address?.village || data.address?.suburb || "Unknown Location";
        if (isMounted) {
          setLocationName(city);
          setIsLoadingLocation(false);
        }
      } catch (err) {
        console.error("Failed to fetch location name:", err);
        if (isMounted) {
          setLocationName("Location Unavailable");
          setIsLoadingLocation(false);
        }
      }
    };

    const fetchWeatherAndElevation = async (lat: number, lon: number) => {
      try {
        const elRes = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`);
        if (!elRes.ok) throw new Error(`Elevation request failed (${elRes.status})`);
        const elData = await elRes.json();
        if (elData.elevation && elData.elevation.length > 0) {
          if (isMounted) setAltitude(Math.round(elData.elevation[0]));
        }

        // Fetch Weather & Pressure
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=surface_pressure,is_day,weather_code`);
        if (!weatherRes.ok) throw new Error(`Weather request failed (${weatherRes.status})`);
        const weatherData = await weatherRes.json();
        if (isMounted && weatherData.current) {
          setPressure(Math.round(weatherData.current.surface_pressure));
          setIsDay(weatherData.current.is_day === 1);
          setWeatherCode(weatherData.current.weather_code);
        }
        if (isMounted) setIsAtmosphereReady(true);
      } catch (err) {
        console.error("Failed to fetch weather/elevation from API:", err);
        if (isMounted) setIsAtmosphereReady(true);
      }
    };

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        if (!isMounted) return;
        const { latitude, longitude, altitude: gpsAltitude } = position.coords;

        if (!metadataFetched.current) {
          metadataFetched.current = true;
          void fetchLocationName(latitude, longitude);
          void fetchWeatherAndElevation(latitude, longitude);
        }

        // Fallback logic for altitude if GPS hardware doesn't provide it
        if (gpsAltitude !== null) {
          setAltitude(Math.round(gpsAltitude));
        } else {
          // The initial elevation request provides the fallback when hardware altitude is absent.
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        setLocationName("Location Disabled");
        setIsLoadingLocation(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );

    return () => {
      isMounted = false;
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-between p-8 md:p-12 lg:p-24 overflow-hidden selection:bg-white/20 bg-black">
      
      {/* Continuous Atmosphere Simulation */}
      <Atmosphere altitude={altitude} pressure={pressure} isDay={isDay} weatherCode={weatherCode} isReady={isAtmosphereReady} />
      
      {/* Top spacing */}
      <div className="flex-1 w-full" />

      {/* Main Content Area */}
      <div className="flex flex-col items-center justify-center flex-none z-10 w-full">
        <AltitudeDisplay value={altitude} />
        
        <div className="mt-0 md:mt-2 h-8 flex items-center justify-center">
          {isLoadingLocation ? (
            <BouncingDots dots={3} />
          ) : (
            <p className="text-center text-white/40 text-sm md:text-base tracking-wide font-[family-name:var(--font-baloo-tamma)]">
              {locationName}
            </p>
          )}
        </div>

        <VerticalMovement up={upSpeed} down={downSpeed} />
      </div>

      {/* Bottom section spacing and More Info */}
      <div className="flex-1 flex flex-col justify-end w-full pb-8">
        <MoreInfo pressure={pressure} />
      </div>
      
    </main>
  );
}
