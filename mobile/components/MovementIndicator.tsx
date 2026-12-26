import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../lib/colors';
import { MOVEMENT_THRESHOLD } from '../constants';

interface MovementIndicatorProps {
  up: number;
  down: number;
}

export function MovementIndicator({ up, down }: MovementIndicatorProps) {
  if (up < MOVEMENT_THRESHOLD && down < MOVEMENT_THRESHOLD) {
    return (
      <View style={styles.container}>
        <Text style={styles.stableText}>↔ Stable</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.metric}>
          <Text style={styles.upText}>↑</Text>
          <Text style={styles.upText}>{up.toFixed(1)}m/min</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.downText}>↓</Text>
          <Text style={styles.downText}>{down.toFixed(1)}m/min</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 32,
  },
  metric: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  stableText: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 1,
    color: Colors.textDim,
  },
  upText: {
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.emerald,
  },
  downText: {
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.blue,
  },
});
