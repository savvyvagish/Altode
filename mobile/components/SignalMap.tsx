import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import MapView, { UrlTile } from 'react-native-maps';
import MaskedView from '@react-native-masked-view/masked-view';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// We want the map to occupy 45% of the height, roughly 400px.
// But to ensure the mask fades out nicely without showing the actual edges of the MapView,
// we'll make the MapView slightly larger than the mask, or just use the mask perfectly.
const MAP_HEIGHT = SCREEN_HEIGHT * 0.45;
const MAP_WIDTH = SCREEN_WIDTH * 0.9;

const MAPTILER_KEY = 'RfjRBXRWVis3MtpKA8U5';
// "toner-v2" is a high-contrast dark monochrome map. Perfect for an instrument feel.
const TILE_URL = `https://api.maptiler.com/maps/toner-v2/256/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`;

interface SignalMapProps {
  visible: boolean;
  latitude: number | null;
  longitude: number | null;
}

export const SignalMap = React.memo(function SignalMap({
  visible,
  latitude,
  longitude,
}: SignalMapProps) {
  const mapOpacity = useSharedValue(0);

  useEffect(() => {
    // Fade in to 40% opacity when visible so it's more visible as requested.
    mapOpacity.value = withTiming(visible ? 0.4 : 0, { duration: 800, easing: Easing.out(Easing.ease) });
  }, [visible, mapOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: mapOpacity.value,
  }));

  // Render nothing if we don't have coordinates yet to prevent jumping
  if (!latitude || !longitude) return null;

  return (
    <Animated.View style={[styles.container, animatedStyle]} pointerEvents="none">
      <MaskedView
        style={styles.maskedView}
        maskElement={
          <View style={styles.maskContainer}>
            <Svg width="100%" height="100%">
              <Defs>
                <RadialGradient id="fadeMask" cx="50%" cy="50%" rx="50%" ry="50%">
                  <Stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                  <Stop offset="60%" stopColor="#ffffff" stopOpacity="0.8" />
                  <Stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#fadeMask)" />
            </Svg>
          </View>
        }
      >
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            mapType="none" // Completely disables Apple/Google maps rendering
            pitchEnabled={false}
            rotateEnabled={false}
            scrollEnabled={false}
            zoomEnabled={false}
            showsUserLocation={true} // Add current location icon
            initialRegion={{
              latitude,
              longitude,
              latitudeDelta: 0.01, // Zoomed in much closer to user
              longitudeDelta: 0.01,
            }}
          >
            <UrlTile
              urlTemplate={TILE_URL}
              maximumZ={19}
              flipY={false}
            />
          </MapView>
          
          {/* Smoked glass blur effect directly on top of the Map */}
          <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFillObject} />
        </View>
      </MaskedView>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maskedView: {
    width: '100%',
    height: '100%',
  },
  maskContainer: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    flex: 1,
    borderRadius: 40,
    overflow: 'hidden', // Ensures the MapView respects the borderRadius
  },
  map: {
    width: '120%', // Slightly larger to prevent edge artifacts
    height: '120%',
    left: '-10%',
    top: '-10%',
  },
});
