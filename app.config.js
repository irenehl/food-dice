export default {
  expo: {
    name: 'Food Dice',
    slug: 'food-dice',
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    splash: {
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.fooddice.app',
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          'Esta aplicación necesita acceso a tu ubicación para buscar restaurantes cercanos.',
        NSLocationAlwaysAndWhenInUseUsageDescription:
          'Esta aplicación necesita acceso a tu ubicación para buscar restaurantes cercanos.',
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#ffffff',
      },
      package: 'com.fooddice.app',
      permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION'],
    },
    web: {
      // Use Expo default favicon
    },
    plugins: [
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission:
            'Permite a Food Dice usar tu ubicación para encontrar restaurantes cercanos.',
        },
      ],
    ],
    extra: {
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
    },
  },
};

