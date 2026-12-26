import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/elevation';

export interface AltitudeState {
  altitude: number;
  isLoading: boolean;
  highestToday: number | null;
  lowestToday: number | null;
  climbAmount: number;
}

export function useAltitude(latitude: number | null, longitude: number | null): AltitudeState {
  const [altitude, setAltitude] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  const [highestToday, setHighestToday] = useState<number | null>(null);
  const [lowestToday, setLowestToday] = useState<number | null>(null);
  const [climbAmount, setClimbAmount] = useState(0);
  
  const lastAlt = useRef<number | null>(null);
  const lastFetchCoords = useRef<{ lat: number, lon: number } | null>(null);

  useEffect(() => {
    let subscriber: Location.LocationSubscription | null = null;

    const fetchMSL = async (lat: number, lon: number) => {
      try {
        const res = await fetch(`${OPEN_METEO_URL}?latitude=${lat}&longitude=${lon}`);
        const data = await res.json();
        
        if (data.elevation && data.elevation.length > 0) {
          const msl = Math.round(data.elevation[0]);
          
          setAltitude(msl);
          
          setHighestToday(prev => prev === null ? msl : Math.max(prev, msl));
          setLowestToday(prev => prev === null ? msl : Math.min(prev, msl));
          
          if (lastAlt.current !== null && msl > lastAlt.current) {
            setClimbAmount(prev => prev + (msl - lastAlt.current!));
          }
          lastAlt.current = msl;
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Failed MSL fetch:', err);
      }
    };

    (async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        setIsLoading(false);
        return;
      }

      // Initial fetch if we have coords from props
      if (latitude !== null && longitude !== null && !lastFetchCoords.current) {
        lastFetchCoords.current = { lat: latitude, lon: longitude };
        fetchMSL(latitude, longitude);
      }

      subscriber = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 5000,
          distanceInterval: 10, // Only trigger if moved 10 meters horizontally
        },
        (loc) => {
          const { latitude: lat, longitude: lon } = loc.coords;
          
          // Check distance to prevent API spam
          let shouldFetch = true;
          if (lastFetchCoords.current) {
            const dist = getDistanceFromLatLonInM(lat, lon, lastFetchCoords.current.lat, lastFetchCoords.current.lon);
            if (dist < 20) shouldFetch = false; // Only fetch new MSL if moved 20 meters
          }

          if (shouldFetch) {
            lastFetchCoords.current = { lat, lon };
            fetchMSL(lat, lon);
          }
        }
      );
    })();

    return () => {
      if (subscriber) subscriber.remove();
    };
  }, [latitude, longitude]);

  return { altitude, isLoading, highestToday, lowestToday, climbAmount };
}

function getDistanceFromLatLonInM(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // Radius of the earth in meters
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1); 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
}

function deg2rad(deg: number) {
  return deg * (Math.PI/180);
}
