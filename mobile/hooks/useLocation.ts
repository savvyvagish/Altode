import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';

interface LocationState {
  locationName: string | null;
  isLoading: boolean;
  coords: { latitude: number; longitude: number } | null;
  accuracy: number | null;
  errorMsg: string | null;
}

export function useLocation(): LocationState {
  const [locationName, setLocationName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastGeocodeCoords = useRef<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    let isMounted = true;
    let subscriber: Location.LocationSubscription | null = null;

    const fetchCityName = async (lat: number, lon: number) => {
      if (lastGeocodeCoords.current) {
        const distance = getDistanceMeters(
          lat,
          lon,
          lastGeocodeCoords.current.latitude,
          lastGeocodeCoords.current.longitude,
        );
        if (distance < 500) return;
      }

      lastGeocodeCoords.current = { latitude: lat, longitude: lon };

      try {
        const address = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
        if (!isMounted) return;

        if (address.length > 0) {
          const first = address[0];
          const city = first.city || first.subregion || first.region || first.name || 'Unknown Location';
          setLocationName(city);
        } else {
          setLocationName('Unknown Location');
        }
      } catch (err) {
        console.error('Geocoding error:', err);
        if (isMounted) setLocationName('Unknown Location');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!isMounted) return;

        if (status !== 'granted') {
          setErrorMsg('Permission to access location was denied');
          setLocationName('Location Access Denied');
          setIsLoading(false);
          return;
        }

        // Get initial coarse position quickly
        const initial = await Location.getLastKnownPositionAsync();
        if (initial && isMounted) {
          setCoords({ latitude: initial.coords.latitude, longitude: initial.coords.longitude });
          setAccuracy(initial.coords.accuracy);
          fetchCityName(initial.coords.latitude, initial.coords.longitude);
        }

        // Watch position continuously with high accuracy
        subscriber = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000,
            distanceInterval: 5, // fetch every 5 meters to prevent excessive spam
        },
        (loc) => {
          if (!isMounted) return;
          setCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
          setAccuracy(loc.coords.accuracy);
          fetchCityName(loc.coords.latitude, loc.coords.longitude);
        }
      );

      } catch (err) {
        console.error('Location error:', err);
        if (!isMounted) return;
        setErrorMsg('Failed to fetch location');
        setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
      if (subscriber) {
        subscriber.remove();
      }
    };
  }, []);

  return { locationName, isLoading, coords, accuracy, errorMsg };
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
