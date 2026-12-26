import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from 'moti';

interface BouncingDotsProps {
  dots?: number;
}

export function BouncingDots({ dots = 3 }: BouncingDotsProps) {
  return (
    <View style={styles.container}>
      {Array(dots)
        .fill(undefined)
        .map((_, index) => (
          <MotiView
            key={index}
            from={{ translateY: 0 }}
            animate={{ translateY: -6 }}
            transition={{
              type: 'timing',
              duration: 300,
              delay: index * 200,
              loop: true,
            }}
            style={styles.dot}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});
