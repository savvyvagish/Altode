import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { SignalState } from '../lib/SignalEngine';

interface SignalCompassProps {
  visible: boolean;
  targetBearing: number;
  deviceHeading: SharedValue<number>;
  state: SignalState | 'idle';
}

/** A single, distraction-free directional cue for Signal Finder. */
export const SignalCompass = React.memo(function SignalCompass({ visible, targetBearing, deviceHeading, state }: SignalCompassProps) {
  const opacity = useSharedValue(0);
  const arrowRotation = useSharedValue(0);
  const floatY = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: visible ? 420 : 160, easing: Easing.out(Easing.cubic) });
  }, [opacity, visible]);

  useEffect(() => {
    if (!visible) {
      cancelAnimation(floatY);
      floatY.value = withTiming(0, { duration: 160 });
      return;
    }
    floatY.value = withRepeat(
      withSequence(
        withTiming(-7, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(7, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
  }, [floatY, visible]);

  useEffect(() => {
    if (state === 'Searching' || state === 'idle') {
      arrowRotation.value = withRepeat(withTiming(360, { duration: 5000, easing: Easing.linear }), -1, false);
      return;
    }
    cancelAnimation(arrowRotation);
  }, [arrowRotation, state]);

  const rotation = useDerivedValue(() => {
    if (state === 'Searching' || state === 'idle') return arrowRotation.value;
    const relativeBearing = ((targetBearing - deviceHeading.value + 540) % 360) - 180;
    return withTiming(relativeBearing, { duration: 280, easing: Easing.out(Easing.cubic) });
  }, [state, targetBearing]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }, { rotate: `${rotation.value}deg` }],
  }));
  const isLocked = state === 'Excellent' || state === 'Signal Lock';
  const accent = isLocked ? '#75E3AA' : '#86BFFF';
  const message = isLocked ? 'Signal locked' : state === 'Keep Moving' ? 'Walk this way' : 'Turn slowly';

  return (
    <Animated.View style={[styles.container, containerStyle]} pointerEvents="none">
      <Animated.View style={[styles.arrow, arrowStyle]}>
        <Svg width={144} height={188} viewBox="0 0 200 200">
          {/* A custom navigation glyph based on the supplied tapered, split-tail reference. */}
          <Path d="M100 40 L151 160 L115 140 L100 160 L85 140 L49 160 Z" fill="#F4F8FF" fillOpacity="0.12" stroke="#F4F8FF" strokeOpacity="0.08" strokeWidth="10" strokeLinejoin="round" />
          <Path d="M100 40 L151 160 L115 140 L100 160 L85 140 L49 160 Z" fill="#F8FAFC" />
        </Svg>
      </Animated.View>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: accent }]} />
        <Text style={styles.statusText}>{message}</Text>
      </View>
      <Text style={styles.hint}>Keep your phone level</Text>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingTop: 10 },
  arrow: { width: 144, height: 188, alignItems: 'center', justifyContent: 'center' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 18 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontFamily: 'Inter-Medium', fontSize: 15, color: '#ECF5FF', letterSpacing: -0.1 },
  hint: { fontFamily: 'Inter', fontSize: 13, color: 'rgba(217,232,248,0.48)', marginTop: 8 },
});
