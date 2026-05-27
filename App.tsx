import 'react-native-gesture-handler';
import Constants from 'expo-constants';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import React, { useEffect, useMemo } from 'react';
import { useFonts, Unbounded_900Black, Unbounded_700Bold, Unbounded_600SemiBold } from '@expo-google-fonts/unbounded';
import { DMSans_400Regular, DMSans_500Medium } from '@expo-google-fonts/dm-sans';
import { SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import './global.css';
import './src/i18n';
import RootNavigator from '@/navigation/root-navigator';

SplashScreen.preventAutoHideAsync().catch(() => {});

const convexUrl =
  Constants.expoConfig?.extra?.convexUrl ?? process.env.EXPO_PUBLIC_CONVEX_URL ?? '';

export default function App() {
  const [fontsLoaded] = useFonts({
    Unbounded_900Black,
    Unbounded_700Bold,
    Unbounded_600SemiBold,
    DMSans_400Regular,
    DMSans_500Medium,
    SpaceMono_400Regular,
    SpaceMono_700Bold,
  });

  const convexClient = useMemo(
    () => (convexUrl.trim() ? new ConvexReactClient(convexUrl.trim()) : null),
    [convexUrl]
  );

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: false,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      interruptionModeIOS: InterruptionModeIOS.MixWithOthers,
      interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  const tree = (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#0E0B0A' }}>
      <SafeAreaProvider>
        <RootNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );

  if (!convexClient) {
    return tree;
  }

  return <ConvexProvider client={convexClient}>{tree}</ConvexProvider>;
}
