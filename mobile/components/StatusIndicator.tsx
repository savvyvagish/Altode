import React, { useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

interface StatusIndicatorProps {
  verticalSpeed: number; // m/min
  isStable: boolean;
  visible?: boolean;
}

export function StatusIndicator({ verticalSpeed, isStable, visible = true }: StatusIndicatorProps) {
  const visibilityOpacity = useSharedValue(1);

  useEffect(() => {
    visibilityOpacity.value = withTiming(visible ? 1 : 0, { duration: 400 });
  }, [visibilityOpacity, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: visibilityOpacity.value,
  }));

  // Split into up and down for display
  const climb = verticalSpeed > 0 ? verticalSpeed : 0;
  const descent = verticalSpeed < 0 ? Math.abs(verticalSpeed) : 0;

  if (isStable) {
    return (
      <Animated.View style={[styles.wrapper, animatedStyle]}>
        <BlurView intensity={40} tint="dark" style={styles.container}>
          <Text style={[styles.text, { color: 'rgba(255,255,255,0.6)' }]}>
            ↔ Stable
          </Text>
        </BlurView>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <BlurView intensity={40} tint="dark" style={styles.container}>
        <Text style={[styles.text, { color: 'rgba(255,255,255,0.8)' }]}>
          ↑ {climb.toFixed(1)}m/min
        </Text>
        <Text style={[styles.text, { color: 'rgba(255,255,255,0.8)', marginLeft: 16 }]}>
          ↓ {descent.toFixed(1)}m/min
        </Text>
      </BlurView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 24, // spacing below location
    alignItems: 'center',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  text: {
    fontFamily: 'monospace',
    fontSize: 12,
    letterSpacing: 1,
  },
});
