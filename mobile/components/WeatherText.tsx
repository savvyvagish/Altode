import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface WeatherTextProps {
  description: string;
  temperature: number | null;
}

export function WeatherText({ description, temperature }: WeatherTextProps) {
  if (!description && temperature === null) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {description} {temperature !== null ? `· ${Math.round(temperature)}°` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 16,
  },
  text: {
    fontFamily: 'Inter',
    fontSize: 15,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.5,
  },
});
