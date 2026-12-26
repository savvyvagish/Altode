import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

export type SignalState = 'Searching' | 'Rotate Slowly' | 'Keep Moving' | '↗ Stronger' | 'Signal Lock' | 'Excellent';

export interface SignalEngineResult {
  state: SignalState;
  targetBearing: number;
  currentDbM: number;
  qualityPct: number;
  distanceMeters: number;
  deviceHeading: SharedValue<number>;
}

class SignalKalmanFilter {
  private x: number;
  private P: number = 1;
  private Q: number = 0.5;
  private R: number = 4;

  constructor(initial: number) {
    this.x = initial;
  }

  update(measurement: number): number {
    this.P = this.P + this.Q;
    const K = this.P / (this.P + this.R);
    this.x = this.x + K * (measurement - this.x);
    this.P = (1 - K) * this.P;
    return this.x;
  }
}

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function getBearing(startLat: number, startLon: number, destLat: number, destLon: number) {
  const startLatRad = (startLat * Math.PI) / 180;
  const startLonRad = (startLon * Math.PI) / 180;
  const destLatRad = (destLat * Math.PI) / 180;
  const destLonRad = (destLon * Math.PI) / 180;

  const y = Math.sin(destLonRad - startLonRad) * Math.cos(destLatRad);
  const x = Math.cos(startLatRad) * Math.sin(destLatRad) - Math.sin(startLatRad) * Math.cos(destLatRad) * Math.cos(destLonRad - startLonRad);
  let brng = Math.atan2(y, x);
  brng = (brng * 180) / Math.PI;
  return (brng + 360) % 360;
}

export function useSignalEngine(isActive: boolean): SignalEngineResult {
  const [state, setState] = useState<SignalState>('Searching');
  const [currentDbM, setCurrentDbM] = useState(-110);
  const [targetBearing, setTargetBearing] = useState(0);
  const [distanceMeters, setDistanceMeters] = useState(0);
  
  const deviceHeading = useSharedValue(0);

  const filterRef = useRef<SignalKalmanFilter | null>(null);
  const targetCoordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const lastDbmRef = useRef<number>(-110);

  useEffect(() => {
    if (!isActive) return;

    let locationSub: Location.LocationSubscription | null = null;
    let magSub: ReturnType<typeof Magnetometer.addListener> | null = null;
    let isMounted = true;

    const start = async () => {
      Magnetometer.setUpdateInterval(100);
      magSub = Magnetometer.addListener((data) => {
        if (!isMounted) return;
        let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
        angle = angle < 0 ? angle + 360 : angle;
        angle = (angle + 90) % 360;
        deviceHeading.value = angle;
      });

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (!isMounted || status !== 'granted') return;

      locationSub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        (loc) => {
          if (!isMounted) return;
          const lat = loc.coords.latitude;
          const lon = loc.coords.longitude;

          if (!targetCoordsRef.current) {
            targetCoordsRef.current = {
              lat: lat + 0.002, 
              lon: lon + 0.002, 
            };
          }

          const tLat = targetCoordsRef.current.lat;
          const tLon = targetCoordsRef.current.lon;

          const dist = getDistance(lat, lon, tLat, tLon);
          const bearing = getBearing(lat, lon, tLat, tLon);
          setTargetBearing(bearing);
          setDistanceMeters(dist);

          const rawDbm = -60 - (dist / 500) * 60 + (Math.random() * 6 - 3);
          const boundedRawDbm = Math.max(-120, Math.min(-60, rawDbm));

          if (!filterRef.current) {
            filterRef.current = new SignalKalmanFilter(boundedRawDbm);
          }

          const filtered = filterRef.current.update(boundedRawDbm);
          setCurrentDbM(Math.round(filtered));

          const delta = filtered - lastDbmRef.current;
          lastDbmRef.current = filtered;

          if (filtered > -65) {
            setState('Excellent');
          } else if (filtered > -75) {
            setState('Signal Lock');
          } else if (delta > 0.5) {
            setState('↗ Stronger');
          } else if (loc.coords.speed && loc.coords.speed > 0.5) {
            setState('Keep Moving');
          } else {
            setState('Rotate Slowly');
          }
        }
      );
    };

    start();

    return () => {
      isMounted = false;
      if (locationSub) locationSub.remove();
      if (magSub) magSub.remove();
    };
  }, [deviceHeading, isActive]);

  const qualityPct = Math.max(0, Math.min(100, ((currentDbM + 120) / 60) * 100));

  return {
    state,
    targetBearing,
    currentDbM,
    qualityPct,
    distanceMeters,
    deviceHeading,
  };
}
