import React, { useEffect } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

interface ContourLinesProps {
  altitude: number;
  isReady: boolean;
}

export const ContourLines = React.memo(function ContourLines({ isReady }: ContourLinesProps) {
  const drift = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (isReady) {
      // Fade in extremely slowly to an almost invisible 3% opacity
      opacity.value = withTiming(0.03, { duration: 4000, easing: Easing.inOut(Easing.ease) });
    }
  }, [isReady, opacity]);

  useEffect(() => {
    // Geological movement: 10 minutes to complete one slow horizontal drift
    drift.value = withRepeat(
      withTiming(1, { duration: 600000, easing: Easing.linear }),
      -1,
      false
    );
  }, [drift]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [
        { translateX: (drift.value * -SCREEN_WIDTH) * 1.5 },
      ],
    };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.container]} pointerEvents="none">
      <AnimatedSvg
        width={SCREEN_WIDTH * 3} // Triple width to support massive drift
        height={SCREEN_HEIGHT * 1.5}
        style={animatedStyle}
      >
        {/* Massive geological contour paths */}
        <Path
          d={`M -${SCREEN_WIDTH} ${SCREEN_HEIGHT * 0.1} C ${SCREEN_WIDTH * 0.5} ${SCREEN_HEIGHT * -0.2}, ${SCREEN_WIDTH * 1.5} ${SCREEN_HEIGHT * 0.6}, ${SCREEN_WIDTH * 3} ${SCREEN_HEIGHT * 0.2}`}
          stroke="#FFFFFF"
          strokeWidth="1"
          fill="none"
        />
        <Path
          d={`M -${SCREEN_WIDTH} ${SCREEN_HEIGHT * 0.3} C ${SCREEN_WIDTH * 0.2} ${SCREEN_HEIGHT * 0.8}, ${SCREEN_WIDTH * 1.8} ${SCREEN_HEIGHT * 0.1}, ${SCREEN_WIDTH * 3} ${SCREEN_HEIGHT * 0.5}`}
          stroke="#FFFFFF"
          strokeWidth="1"
          fill="none"
        />
        <Path
          d={`M -${SCREEN_WIDTH} ${SCREEN_HEIGHT * 0.7} C ${SCREEN_WIDTH * 1.0} ${SCREEN_HEIGHT * 0.4}, ${SCREEN_WIDTH * 2.0} ${SCREEN_HEIGHT * 1.2}, ${SCREEN_WIDTH * 3} ${SCREEN_HEIGHT * 0.8}`}
          stroke="#FFFFFF"
          strokeWidth="1"
          fill="none"
        />
        <Path
          d={`M -${SCREEN_WIDTH} ${SCREEN_HEIGHT * 0.9} C ${SCREEN_WIDTH * 0.6} ${SCREEN_HEIGHT * 1.1}, ${SCREEN_WIDTH * 2.5} ${SCREEN_HEIGHT * 0.7}, ${SCREEN_WIDTH * 3} ${SCREEN_HEIGHT * 1.3}`}
          stroke="#FFFFFF"
          strokeWidth="1"
          fill="none"
        />
      </AnimatedSvg>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    // Naturally layered by DOM position
  },
});
