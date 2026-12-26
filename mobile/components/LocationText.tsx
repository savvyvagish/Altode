import React, { useEffect } from 'react';
import { StyleSheet, Text, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface LocationTextProps {
  locationName: string | null;
  isLoading: boolean;
  errorMsg: string | null;
  visible?: boolean;
}

export function LocationText({ locationName, isLoading, errorMsg, visible = true }: LocationTextProps) {
  const opacity = useSharedValue(0);
  const visibilityOpacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.ease) });
  }, [isLoading, locationName, opacity]);

  useEffect(() => {
    visibilityOpacity.value = withTiming(visible ? 1 : 0, { duration: 400 });
  }, [visibilityOpacity, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value * visibilityOpacity.value,
  }));

  let displayText = locationName || 'Unknown Location';
  if (isLoading) {
    displayText = 'Locating...';
  } else if (errorMsg) {
    displayText = 'Unknown Location';
  }

  if (isLoading) {
    return (
      <Animated.View style={[styles.container, animatedStyle]}>
        <ActivityIndicator color="rgba(255,255,255,0.3)" />
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      {/* Location Pin Icon */}
      {!errorMsg && <Ionicons name="location-sharp" size={14} color="rgba(255,255,255,0.25)" style={styles.icon} />}
      
      <Text style={styles.text}>
        {displayText}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  icon: {
    marginRight: 4,
    marginTop: 2,
  },
  text: {
    fontFamily: 'Inter',
    fontSize: 18,
    color: 'rgba(255,255,255,0.25)',
    letterSpacing: 0.5,
  },
});
