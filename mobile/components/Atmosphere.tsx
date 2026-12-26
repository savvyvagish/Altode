import React, { useEffect, useState, useCallback, useRef } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

import { computeSkyColors, getSolarHour, SkyColors } from '../lib/SkyEngine';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AtmosphereProps {
  altitude: number;
  pressure: number | null;
  isDay: boolean;
  weatherCode: number;
  isReady: boolean;
  longitude: number | null;
}

export const Atmosphere = React.memo(function Atmosphere({ altitude, isReady, longitude }: AtmosphereProps) {
  // ── Sky color state (updates every 30s) ──
  const [sky, setSky] = useState<SkyColors>(() =>
    computeSkyColors(getSolarHour(longitude), Math.max(0, altitude))
  );

  const altitudeRef = useRef(altitude);
  const longitudeRef = useRef(longitude);

  useEffect(() => {
    altitudeRef.current = altitude;
    longitudeRef.current = longitude;
  }, [altitude, longitude]);

  const updateSky = useCallback(() => {
    const hour = getSolarHour(longitudeRef.current);
    setSky(computeSkyColors(hour, Math.max(0, altitudeRef.current)));
  }, []);

  useEffect(() => {
    updateSky(); // Initial
    const interval = setInterval(updateSky, 30000);
    return () => clearInterval(interval);
  }, [updateSky]);

  // ── Fade in ──
  const fadeIn = useSharedValue(0);

  // ── Slow atmospheric drift (subtle position shift of the entire gradient) ──
  const driftX = useSharedValue(0);
  const driftY = useSharedValue(0);

  useEffect(() => {
    if (isReady) {
      fadeIn.value = withTiming(1, { duration: 2000, easing: Easing.out(Easing.ease) });

      // Very slow horizontal drift — 8 minute cycle
      driftX.value = withRepeat(
        withSequence(
          withTiming(SCREEN_WIDTH * 0.08, { duration: 240000, easing: Easing.inOut(Easing.sin) }),
          withTiming(-SCREEN_WIDTH * 0.08, { duration: 240000, easing: Easing.inOut(Easing.sin) })
        ), -1, true
      );

      // Very slow vertical drift — 10 minute cycle
      driftY.value = withRepeat(
        withSequence(
          withTiming(-SCREEN_HEIGHT * 0.03, { duration: 300000, easing: Easing.inOut(Easing.sin) }),
          withTiming(SCREEN_HEIGHT * 0.03, { duration: 300000, easing: Easing.inOut(Easing.sin) })
        ), -1, true
      );
    }
  }, [driftX, driftY, fadeIn, isReady]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeIn.value,
  }));

  const gradientDriftStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: driftX.value },
      { translateY: driftY.value },
    ],
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]} pointerEvents="none">

      {/* Main sky gradient — oversized so drift doesn't reveal edges */}
      <Animated.View style={[styles.gradientWrapper, gradientDriftStyle]}>
        <LinearGradient
          colors={[
            sky.top,
            sky.middle,
            '#000000',
          ]}
          locations={[0, 0.35, 0.85]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[StyleSheet.absoluteFillObject, { opacity: sky.opacity }]}
        />
      </Animated.View>

    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  gradientWrapper: {
    position: 'absolute',
    // Oversized to allow drift without showing edges
    top: -SCREEN_HEIGHT * 0.1,
    left: -SCREEN_WIDTH * 0.15,
    width: SCREEN_WIDTH * 1.3,
    height: SCREEN_HEIGHT * 0.65,
  },
});
