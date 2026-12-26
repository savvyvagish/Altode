import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { MetricGrid, metricStyles, type MetricItem } from './MetricGrid';

interface MoreInfoProps {
  pressure: number | null;
  highestToday: number | null;
  accuracy: number | null;
  satellites: number | null;
  temperature: number | null;
  weatherCondition: string | null;
  visible?: boolean;
}

export function MoreInfo({ pressure, highestToday, accuracy, satellites, temperature, weatherCondition, visible = true }: MoreInfoProps) {
  const visibilityOpacity = useSharedValue(1);

  useEffect(() => {
    visibilityOpacity.value = withTiming(visible ? 1 : 0, { duration: 400 });
  }, [visibilityOpacity, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: visibilityOpacity.value,
  }));

  const metrics: MetricItem[] = [
    { label: 'ACCURACY', value: accuracy !== null ? `±${Math.round(accuracy)}m` : '--' },
    { label: 'PRESSURE', value: pressure !== null ? `${pressure} hPa` : '--' },
    { label: "TODAY'S PEAK", value: highestToday !== null ? `${highestToday}m` : '--' },
    { label: 'SATELLITES', value: satellites !== null ? `${satellites}` : '--' },
  ];

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={styles.gridContainer}>
        <MetricGrid metrics={metrics} />
        <View style={styles.weatherSection}>
          <BlurView intensity={15} tint="dark" style={styles.labelContainer}>
            <Text style={styles.label}>WEATHER</Text>
          </BlurView>
          <Text style={styles.weatherValue}>
            {weatherCondition && temperature !== null
              ? `${weatherCondition} · ${temperature}°`
              : '--'}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    marginTop: 0,
  },
  gridContainer: {
    width: '100%',
    alignItems: 'center',
  },
  labelContainer: metricStyles.labelContainer,
  label: metricStyles.label,
  weatherSection: {
    width: 'auto',
    alignItems: 'center',
    marginTop: 0, 
  },
  weatherValue: {
    fontFamily: 'Inter-Medium',
    fontSize: 14, 
    color: 'rgba(255,255,255,0.9)', 
    letterSpacing: 1,
    marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
