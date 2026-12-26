import React, { useState } from 'react';
import { View, StyleSheet, StatusBar, Image } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts, Inter_300Light, Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import sixCapsFont from './assets/fonts/SixCaps-Regular.ttf';
import noiseTexture from './assets/images/noise.png';

// Hooks
import { useLocation } from './hooks/useLocation';
import { useWeather } from './hooks/useWeather';
import { useAltitudeEngine } from './lib/AltitudeEngine';

// Components
import { Atmosphere } from './components/Atmosphere';
import { AltitudeDisplay } from './components/AltitudeDisplay';
import { LocationText } from './components/LocationText';
import { StatusIndicator } from './components/StatusIndicator';
import { MoreInfo } from './components/MoreInfo';
import { ContourLines } from './components/ContourLines';
import { SignalFinder } from './components/SignalFinder';
import { SignalCompass } from './components/SignalCompass';
import { SignalMetrics } from './components/SignalMetrics';
import { useSignalEngine } from './lib/SignalEngine';

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter: Inter_400Regular,
    'Inter-Light': Inter_300Light,
    'Inter-Medium': Inter_500Medium,
    SixCaps: sixCapsFont,
  });

  const [towerMode, setTowerMode] = useState(false);

  const signalEngine = useSignalEngine(towerMode);

  const { coords, locationName, isLoading: locLoading, errorMsg, accuracy } = useLocation();
  const weather = useWeather(coords?.latitude ?? null, coords?.longitude ?? null);
  
  const { 
    altitude, 
    verticalSpeed, 
    isStable, 
    isLoading: altLoading, 
    highestToday,
  } = useAltitudeEngine(
    coords?.latitude ?? null,
    coords?.longitude ?? null
  );

  const isReady = fontsLoaded && !altLoading;

  if (!fontsLoaded) {
    return <View style={styles.baseCanvas} />;
  }

  return (
    <SafeAreaProvider>
      <View style={styles.baseCanvas}>
        <StatusBar barStyle="light-content" backgroundColor="#08111E" />
        
        {/* Layer 1: Base Canvas (#08111E) */}
        
        {/* Layer 2 & 3: Moonlight Atmosphere & Haze */}
        <Atmosphere
          altitude={altitude}
          pressure={weather.pressure}
          isDay={weather.isDay}
          weatherCode={weather.weatherCode}
          isReady={isReady || weather.isReady}
          longitude={coords?.longitude ?? null}
        />
        
        {/* Layer 4: Topographic Contours (Organic, massive, faint) */}
        <ContourLines altitude={altitude} isReady={isReady} />

        {/* Layer 5: Film Grain (35mm monochrome grain, ultra faint) */}
        <View style={styles.filmGrain} pointerEvents="none">
          <Image source={noiseTexture} style={StyleSheet.absoluteFill} resizeMode="repeat" />
        </View>

        <SafeAreaView style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <SignalFinder isActive={towerMode} onToggle={setTowerMode} signalState={towerMode ? signalEngine.state : 'idle'} />
          <View style={styles.mainContentContainer} pointerEvents="box-none">
            
            <View style={styles.topSection} pointerEvents="box-none">
              <AltitudeDisplay altitude={altitude} towerMode={towerMode} />
              {!towerMode && (
                <>
                  <LocationText locationName={locationName} isLoading={locLoading} errorMsg={errorMsg} visible={!towerMode} />
                  <StatusIndicator verticalSpeed={verticalSpeed} isStable={isStable} visible={!towerMode} />
                </>
              )}
            </View>

            <View style={styles.middleSection} pointerEvents="none">
              <SignalCompass 
                visible={towerMode} 
                targetBearing={signalEngine.targetBearing} 
                deviceHeading={signalEngine.deviceHeading} 
                state={towerMode ? signalEngine.state : 'idle'}
              />
            </View>

            <View style={styles.bottomSection} pointerEvents="box-none">
              <MoreInfo
                pressure={weather.pressure}
                highestToday={highestToday}
                accuracy={accuracy}
                satellites={null}
                temperature={weather.temperature}
                weatherCondition={weather.condition}
                visible={!towerMode}
              />
              <SignalMetrics 
                visible={towerMode} 
                distanceMeters={signalEngine.distanceMeters}
              />
            </View>
          </View>
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  baseCanvas: {
    flex: 1,
    backgroundColor: '#000000', // Pure black canvas
  },
  filmGrain: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.015, // 1.5% opacity
    width: '100%',
    height: '100%',
  },
  mainContentContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 40,
    // The display is intentionally held slightly below the system area for a calmer composition.
    transform: [{ translateY: 48 }],
  },
  topSection: {
    alignItems: 'center',
    // Keep the large altitude reading below the system area and the signal control.
    paddingTop: 44,
    width: '100%',
  },
  middleSection: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
  },
});
