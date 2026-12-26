import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

export interface MetricItem {
  label: string;
  value: string;
}

interface MetricGridProps {
  metrics: readonly MetricItem[];
}

export const MetricGrid = React.memo(function MetricGrid({ metrics }: MetricGridProps) {
  return (
    <View style={styles.gridContainer}>
      <View style={styles.grid}>
        {metrics.map((metric) => (
          <View key={metric.label} style={styles.gridItem}>
            <BlurView intensity={15} tint="dark" style={styles.labelContainer}>
              <Text style={styles.label}>{metric.label}</Text>
            </BlurView>
            <Text style={styles.value}>{metric.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

export const metricStyles = StyleSheet.create({
  value: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  labelContainer: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.02)',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  label: {
    fontFamily: 'Inter',
    fontSize: 9,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.25)',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});

const styles = StyleSheet.create({
  gridContainer: {
    width: '100%',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
  },
  gridItem: {
    width: 120,
    alignItems: 'center',
    marginBottom: 12,
    marginHorizontal: 8,
  },
  labelContainer: metricStyles.labelContainer,
  label: metricStyles.label,
  value: metricStyles.value,
});
