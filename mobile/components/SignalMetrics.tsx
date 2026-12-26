import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

interface SignalMetricsProps {
  visible: boolean;
  distanceMeters: number;
}

function formatDistance(meters: number): { value: string; unit: string } {
  if (meters < 100) {
    return { value: `${Math.round(meters)}`, unit: 'm' };
  }
  const km = meters / 1000;
  return { value: km < 10 ? km.toFixed(1) : Math.round(km).toString(), unit: 'km' };
}

export function SignalMetrics({ visible, distanceMeters }: SignalMetricsProps) {
  const visibilityOpacity = useSharedValue(0);

  useEffect(() => {
    visibilityOpacity.value = withTiming(visible ? 1 : 0, { duration: 400 });
  }, [visibilityOpacity, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: visibilityOpacity.value,
  }));

  const { value, unit } = formatDistance(distanceMeters);

  return (
    <Animated.View style={[styles.container, animatedStyle]} pointerEvents={visible ? 'auto' : 'none'}>
      <View style={styles.distanceRow}>
        <Text style={styles.distanceValue}>{value}</Text>
        <Text style={styles.distanceUnit}>{unit}</Text>
      </View>
      <Text style={styles.aheadText}>ahead</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 88,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  distanceValue: {
    fontFamily: 'Inter-Medium',
    fontSize: 50,
    color: '#EEF7FF',
    letterSpacing: -1.5,
  },
  distanceUnit: {
    fontFamily: 'Inter',
    fontSize: 20,
    color: 'rgba(255,255,255,0.5)',
    marginLeft: 4,
    marginBottom: 2,
  },
  aheadText: {
    fontFamily: 'Inter',
    fontSize: 11,
    color: 'rgba(201,224,245,0.48)',
    marginTop: 4,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
});
