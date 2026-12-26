import { useState, useEffect, useRef } from 'react';
import { Accelerometer, Barometer } from 'expo-sensors';
import * as Location from 'expo-location';
import { AltitudeKalmanFilter } from './KalmanFilter';
import { MovingAverage, VerticalSpeedCalculator } from './MovingAverage';
import { API } from '../../constants';

export interface AltitudeEngineState {
  altitude: number;       // Smooth display altitude
  verticalSpeed: number;  // m/min
  isStable: boolean;      // No movement
  isMoving: boolean;      // Accelerometer detects motion
  isLoading: boolean;
  highestToday: number | null;
  lowestToday: number | null;
  climbAmount: number;
}

export function useAltitudeEngine(latitude: number | null, longitude: number | null): AltitudeEngineState {
  const [state, setState] = useState<AltitudeEngineState>({
    altitude: 0,
    verticalSpeed: 0,
    isStable: true,
    isMoving: false,
    isLoading: true,
    highestToday: null,
    lowestToday: null,
    climbAmount: 0,
  });

  const filterRef = useRef<AltitudeKalmanFilter | null>(null);
  const displayAvgRef = useRef(new MovingAverage(3)); // Short smoothing for display
  const vSpeedCalcRef = useRef(new VerticalSpeedCalculator());
  
  const lastAltRef = useRef<number | null>(null);
  const climbRef = useRef(0);
  const highestRef = useRef<number | null>(null);
  const lowestRef = useRef<number | null>(null);

  const accelVarianceRef = useRef(new MovingAverage(10));
  const isMovingRef = useRef(false);
  const latestCoordsRef = useRef<{ latitude: number | null; longitude: number | null }>({
    latitude,
    longitude,
  });

  useEffect(() => {
    latestCoordsRef.current = { latitude, longitude };
  }, [latitude, longitude]);

  useEffect(() => {
    let gpsSub: Location.LocationSubscription | null = null;
    let baroSub: ReturnType<typeof Barometer.addListener> | null = null;
    let accelSub: ReturnType<typeof Accelerometer.addListener> | null = null;
    let fallbackInterval: ReturnType<typeof setInterval> | null = null;
    let isMounted = true;

    let lastTickTime = Date.now();

    const initEngine = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (!isMounted) return;
      if (status !== 'granted') {
        setState(s => ({ ...s, isLoading: false }));
        return;
      }

      // 1. Initialize Accelerometer (Motion Detection)
      Accelerometer.setUpdateInterval(500); // 2Hz
      accelSub = Accelerometer.addListener(({ x, y, z }) => {
        // Simple variance metric based on magnitude deviation from 1G
        const magnitude = Math.sqrt(x*x + y*y + z*z);
        const deviation = Math.abs(magnitude - 1.0);
        accelVarianceRef.current.add(deviation);
        
        const avgDev = accelVarianceRef.current.getAverage();
        // If average deviation > 0.05G, user is likely walking/moving
        isMovingRef.current = avgDev > 0.05;
      });

      // 2. Initialize MSL Reference (Absolute Anchor for Kalman Filter)
      // We explicitly DO NOT use `loc.coords.altitude` because Android natively returns WGS84 (e.g. 60m), not True Sea Level.
      // Instead, we use a high-precision Open-Meteo DEM as our absolute anchor, and feed IT into the Kalman Filter!
      
      let lastFetchCoords: { lat: number; lon: number } | null = null;
      
      const fetchMSL = async (lat: number, lon: number) => {
        try {
          const res = await fetch(`${API.OPEN_METEO_ELEVATION}?latitude=${lat}&longitude=${lon}`);
          if (!res.ok) throw new Error(`Elevation request failed (${res.status})`);
          const data = await res.json();
          if (!isMounted) return;

          if (data.elevation && data.elevation.length > 0) {
            const msl = Math.round(data.elevation[0]);
            
            // Initialize Filter on first valid MSL lock
            if (!filterRef.current) {
              filterRef.current = new AltitudeKalmanFilter(msl);
              setState(s => ({ ...s, isLoading: false }));
            } else {
              // Update Kalman filter with true Mean Sea Level anchor
              filterRef.current.updateGPS(msl, 10.0); // R = 10m variance
            }
          }
        } catch (error) {
          console.error("MSL fetch failed", error);
          if (isMounted && !filterRef.current) {
            setState(s => ({ ...s, isLoading: false }));
          }
        }
      };

      // Initial lock if props exist
      const initialLatitude = latestCoordsRef.current.latitude;
      const initialLongitude = latestCoordsRef.current.longitude;
      if (initialLatitude !== null && initialLongitude !== null) {
        lastFetchCoords = { lat: initialLatitude, lon: initialLongitude };
        fetchMSL(initialLatitude, initialLongitude);
      }

      const nextGpsSub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 2000,
          distanceInterval: 10, // Check position every 10 meters
        },
        (loc) => {
          if (!isMounted) return;
          const lat = loc.coords.latitude;
          const lon = loc.coords.longitude;
          
          let shouldFetch = true;
          if (lastFetchCoords) {
            shouldFetch = getDistanceMeters(lat, lon, lastFetchCoords.lat, lastFetchCoords.lon) >= 20;
          }

          if (shouldFetch) {
            lastFetchCoords = { lat, lon };
            fetchMSL(lat, lon);
          }
        }
      );
      if (!isMounted) {
        nextGpsSub.remove();
        return;
      }
      gpsSub = nextGpsSub;

      // 3. Initialize Barometer (High Frequency Relative Changes)
      const hasBaro = await Barometer.isAvailableAsync();
      if (!isMounted) return;
      if (hasBaro) {
        Barometer.setUpdateInterval(200); // 5Hz
        baroSub = Barometer.addListener(({ pressure }) => {
          if (!filterRef.current) return;

          const now = Date.now();
          const dt = (now - lastTickTime) / 1000.0;
          lastTickTime = now;

          // Standard pressure to altitude formula (using 1013.25 as baseline)
          // The Kalman Filter's 'bias' state will perfectly absorb the difference 
          // between 1013.25 and the true local sea level pressure!
          const baroAlt = 44330 * (1 - Math.pow(pressure / 1013.25, 1 / 5.255));

          // Predict step (process noise scales with physical motion)
          filterRef.current.predict(dt, isMovingRef.current);

          // Update step with barometer
          filterRef.current.updateBaro(baroAlt, 0.2); // R = 0.2m (very smooth)

          const trueAlt = filterRef.current.getAltitude();
          updateUI(trueAlt, now);
        });
      } else {
        // Fallback tick loop if no barometer exists
        fallbackInterval = setInterval(() => {
          if (!filterRef.current) return;
          const now = Date.now();
          const dt = (now - lastTickTime) / 1000.0;
          lastTickTime = now;
          
          filterRef.current.predict(dt, isMovingRef.current);
          const trueAlt = filterRef.current.getAltitude();
          updateUI(trueAlt, now);
        }, 500);
      }
    };

    const updateUI = (rawAlt: number, now: number) => {
      displayAvgRef.current.add(rawAlt);
      const smoothAlt = Math.round(displayAvgRef.current.getAverage());

      vSpeedCalcRef.current.addSample(rawAlt, now);
      let vSpeed = vSpeedCalcRef.current.getVerticalSpeedPerMinute();

      // "↔ Stable" detection
      // If speed is < 1.5 m/min and user is stationary, snap to 0
      let isStable = false;
      if (!isMovingRef.current && Math.abs(vSpeed) < 1.5) {
        vSpeed = 0;
        isStable = true;
      }

      // Track Highest/Lowest/Climb based on rounded stable altitude
      if (highestRef.current === null || smoothAlt > highestRef.current) highestRef.current = smoothAlt;
      if (lowestRef.current === null || smoothAlt < lowestRef.current) lowestRef.current = smoothAlt;
      
      if (lastAltRef.current !== null && smoothAlt > lastAltRef.current) {
        climbRef.current += (smoothAlt - lastAltRef.current);
      }
      lastAltRef.current = smoothAlt;

      setState(s => ({
        ...s,
        altitude: smoothAlt,
        verticalSpeed: vSpeed,
        isStable,
        isMoving: isMovingRef.current,
        highestToday: highestRef.current,
        lowestToday: lowestRef.current,
        climbAmount: climbRef.current
      }));
    };

    initEngine();

    return () => {
      isMounted = false;
      if (gpsSub) gpsSub.remove();
      if (baroSub) baroSub.remove();
      if (accelSub) accelSub.remove();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, []); // Only init once

  return state;
}

function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const earthRadiusMeters = 6371e3;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusMeters * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}
