export default {
  expo: {
    name: 'Food Dice',
    slug: 'food-dice',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash.png',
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
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      package: 'com.fooddice.app',
      permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION'],
    },
    web: {
      favicon: './assets/favicon.png',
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

