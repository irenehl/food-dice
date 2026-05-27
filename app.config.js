// expo-google-maps: enable Places (New), Geocoding, Maps SDK for Android; bill the project.
// Data safety (Play): declare approximate/precise location + third-party Google.
const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL ?? '';

/** Required on Play Console; replace before release or set PRIVACY_POLICY_URL. */
const privacyPolicyUrl =
  process.env.PRIVACY_POLICY_URL ?? 'https://example.com/food-dice/privacy';

export default {
  expo: {
    name: 'Food Dice',
    slug: 'food-dice',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#0E0B0A',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.fooddice.app',
      config: {
        googleMapsApiKey,
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          'Esta aplicación necesita acceso a tu ubicación para buscar restaurantes cercanos.',
        NSLocationAlwaysAndWhenInUseUsageDescription:
          'Esta aplicación necesita acceso a tu ubicación para buscar restaurantes cercanos.',
      },
    },
    android: {
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      package: 'com.fooddice.app',
      permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION'],
      config: {
        googleMaps: {
          apiKey: googleMapsApiKey,
        },
      },
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: [
      'expo-font',
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission:
            'Permite a Food Dice usar tu ubicación para encontrar restaurantes cercanos.',
        },
      ],
    ],
    extra: {
      googleMapsApiKey,
      privacyPolicyUrl,
      convexUrl,
    },
  },
};
