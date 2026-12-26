import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { SignalState } from '../lib/SignalEngine';

interface SignalFinderProps {
  onToggle?: (active: boolean) => void;
  isActive?: boolean;
  signalState?: SignalState | 'idle';
}

const statusCopy: Record<SignalState | 'idle', string> = {
  idle: 'Ready when you are',
  Searching: 'Calibrating direction',
  'Rotate Slowly': 'Turn slowly to align',
  'Keep Moving': 'Walk toward the signal',
  '↗ Stronger': 'Signal is getting stronger',
  'Signal Lock': 'Direction locked',
  Excellent: 'Excellent signal',
};

export function SignalFinder({ onToggle, isActive = false, signalState = 'idle' }: SignalFinderProps) {
  const insets = useSafeAreaInsets();
  const capsuleScale = useSharedValue(1);
  const capsuleOpacity = useSharedValue(1);
  const headerOpacity = useSharedValue(0);
  const closeOpacity = useSharedValue(0);

  useEffect(() => {
    capsuleOpacity.value = withTiming(isActive ? 0 : 1, { duration: isActive ? 180 : 360 });
    headerOpacity.value = withTiming(isActive ? 1 : 0, { duration: isActive ? 450 : 180, easing: Easing.out(Easing.cubic) });
    closeOpacity.value = withTiming(isActive ? 1 : 0, { duration: isActive ? 450 : 180, easing: Easing.out(Easing.cubic) });
  }, [capsuleOpacity, closeOpacity, headerOpacity, isActive]);

  const handleOpen = () => {
    capsuleScale.value = withSequence(withSpring(0.94, { damping: 16 }), withSpring(1, { damping: 12 }));
    onToggle?.(true);
  };

  const capsuleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: capsuleOpacity.value,
    transform: [{ scale: capsuleScale.value }],
  }));
  const headerAnimatedStyle = useAnimatedStyle(() => ({ opacity: headerOpacity.value }));
  const closeAnimatedStyle = useAnimatedStyle(() => ({ opacity: closeOpacity.value }));

  return (
    <>
      <Animated.View
        style={[styles.capsulePositioner, { top: insets.top + 12 }, capsuleAnimatedStyle]}
        pointerEvents={isActive ? 'none' : 'auto'}
      >
        <Pressable onPress={handleOpen} style={styles.pressable} android_ripple={{ color: 'rgba(255,255,255,0.12)' }}>
          <LinearGradient colors={['rgba(55,97,154,0.94)', 'rgba(22,47,83,0.94)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.capsuleContainer}>
            <View style={styles.radarIcon}>
              <Feather name="radio" size={17} color="#B9D7FF" />
            </View>
            <View>
              <Text style={styles.capsuleEyebrow}>NAVIGATION</Text>
              <Text style={styles.capsuleText}>Find signal</Text>
            </View>
            <Feather name="chevron-right" size={17} color="rgba(255,255,255,0.6)" />
          </LinearGradient>
        </Pressable>
      </Animated.View>

      <Animated.View style={[styles.headerPositioner, { top: insets.top + 16 }, headerAnimatedStyle]} pointerEvents={isActive ? 'auto' : 'none'}>
        <Text style={styles.findingLabel}>Finding signal</Text>
        <Text style={styles.statusCopy}>{statusCopy[signalState]}</Text>
      </Animated.View>

      <Animated.View style={[styles.closePositioner, { top: insets.top + 16 }, closeAnimatedStyle]} pointerEvents={isActive ? 'auto' : 'none'}>
        <Pressable onPress={() => onToggle?.(false)} style={styles.closeButton} android_ripple={{ color: 'rgba(255,255,255,0.12)' }}>
          <Feather name="x" size={19} color="rgba(255,255,255,0.9)" />
        </Pressable>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  capsulePositioner: { position: 'absolute', right: 18, zIndex: 100 },
  pressable: { borderRadius: 26, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.28, shadowRadius: 18 },
  capsuleContainer: { height: 52, minWidth: 166, borderRadius: 26, paddingHorizontal: 8, paddingRight: 13, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(196,222,255,0.32)' },
  radarIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(187,218,255,0.13)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(187,218,255,0.22)' },
  capsuleEyebrow: { fontFamily: 'Inter-Medium', fontSize: 8, letterSpacing: 1.1, color: 'rgba(210,228,255,0.58)' },
  capsuleText: { fontFamily: 'Inter-Medium', fontSize: 13, letterSpacing: 0.1, color: '#F7FAFF', marginTop: 1 },
  headerPositioner: { position: 'absolute', left: 24, zIndex: 100 },
  findingLabel: { fontFamily: 'Inter-Medium', fontSize: 15, color: 'rgba(238,246,255,0.82)', letterSpacing: -0.1 },
  statusCopy: { fontFamily: 'Inter', fontSize: 14, color: 'rgba(220,232,246,0.56)', marginTop: 5 },
  closePositioner: { position: 'absolute', right: 22, zIndex: 100 },
  closeButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(225,240,255,0.14)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(220,237,255,0.20)', overflow: 'hidden' },
});
