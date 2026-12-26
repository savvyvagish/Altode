import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DIGIT_SIZE = Math.min(SCREEN_HEIGHT * 0.55, 420);
const DISPLAY_HEIGHT = DIGIT_SIZE;

const SPRING_CONFIG = { damping: 20, stiffness: 90, mass: 1 };

interface AltitudeDisplayProps {
  altitude: number;
  towerMode?: boolean;
}

export const AltitudeDisplay = React.memo(function AltitudeDisplay({ altitude, towerMode = false }: AltitudeDisplayProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const displayValueRef = useRef(0);
  const animationRef = useRef<number | null>(null);

  // Tower mode animation values
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const unitScale = useSharedValue(1);
  const unitTranslateX = useSharedValue(0);
  const unitTranslateY = useSharedValue(0);

  // Physical layout height needs to shrink so it doesn't push the map down
  const containerHeight = useSharedValue(DISPLAY_HEIGHT);

  useEffect(() => {
    // In tower mode, we just want it to disappear gracefully so the screen is clean
    scale.value = withSpring(towerMode ? 0.8 : 1, SPRING_CONFIG);
    opacity.value = withSpring(towerMode ? 0 : 1, SPRING_CONFIG);
    containerHeight.value = withSpring(towerMode ? 0 : DISPLAY_HEIGHT, SPRING_CONFIG);
    
    // Reset the translations just in case
    translateX.value = withSpring(0, SPRING_CONFIG);
    translateY.value = withSpring(0, SPRING_CONFIG);
    unitScale.value = withSpring(1, SPRING_CONFIG);
    unitTranslateY.value = withSpring(0, SPRING_CONFIG);
    unitTranslateX.value = withSpring(0, SPRING_CONFIG);
  }, [scale, opacity, containerHeight, towerMode, translateX, translateY, unitScale, unitTranslateX, unitTranslateY]);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = displayValueRef.current;
    const endValue = altitude;
    const duration = 1500;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * easeProgress);
      
      displayValueRef.current = current;
      setDisplayValue(current);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(step);
      }
    };

    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = requestAnimationFrame(step);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [altitude]);

  const animatedStyle = useAnimatedStyle(() => ({
    height: containerHeight.value,
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const animatedUnitStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: unitScale.value },
      { translateY: unitTranslateY.value },
      { translateX: unitTranslateX.value },
    ],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={styles.hoverContainer}>
        {/* Solid white text */}
        <Text style={[styles.digit, { color: '#FFFFFF' }]}>{displayValue}</Text>
      </View>

      <Animated.Text style={[styles.unit, animatedUnitStyle]}>m</Animated.Text>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    width: '100%',
    overflow: 'hidden', // Add hidden so when it shrinks to 0 height it vanishes
  },
  hoverContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center', // Changed to center
    marginLeft: 15,
  },
  digit: {
    fontFamily: 'SixCaps',
    fontSize: DIGIT_SIZE,
    letterSpacing: -2,
    padding: 0,
    margin: 0,
    includeFontPadding: false,
    textAlignVertical: 'bottom',
    marginBottom: -40, 
  },
  unit: {
    fontFamily: 'Inter-Medium',
    fontSize: 24,
    color: 'rgba(255,255,255,0.35)',
    marginLeft: 8,
    marginBottom: DIGIT_SIZE * 0.15, 
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 10 },
    textShadowRadius: 15,
  },
});
