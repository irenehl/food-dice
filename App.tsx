import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import './global.css';
import './src/i18n';
import HomeScreen from './src/screens/HomeScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <HomeScreen />
    </SafeAreaProvider>
  );
}

