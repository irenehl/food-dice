import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Linking from 'expo-linking';
import MapView, { Marker } from 'react-native-maps';
import { Restaurant } from '../types';

interface ResultDisplayProps {
  restaurant: Restaurant;
  onTryAgain: () => void;
}

export default function ResultDisplay({ restaurant, onTryAgain }: ResultDisplayProps) {
  const { t } = useTranslation();

  const openInGoogleMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${restaurant.geometry.location.lat},${restaurant.geometry.location.lng}&query_place_id=${restaurant.place_id}`;
    Linking.openURL(url).catch(() => {
      Alert.alert(t('search.error'), t('result.mapsError'));
    });
  };

  return (
    <ScrollView className="flex-1 bg-slate-950 px-5 pt-10">
      <Text className="mb-5 text-center text-2xl font-bold text-slate-50">
        {t('result.title')}
      </Text>

      <View className="mb-5 rounded-3xl bg-slate-900/90 p-5 shadow-lg shadow-black/40">
        <Text className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
          {t('result.name')}
        </Text>
        <Text className="mt-1 text-lg font-semibold text-slate-50">
          {restaurant.name}
        </Text>

        <Text className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {t('result.address')}
        </Text>
        <Text className="mt-1 text-sm text-slate-200">
          {restaurant.formatted_address}
        </Text>

        {restaurant.distance !== undefined && (
          <>
            <Text className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
              {t('result.distance')}
            </Text>
            <Text className="mt-1 text-sm text-slate-200">
              {restaurant.distance} km
            </Text>
          </>
        )}

        {restaurant.rating && (
          <>
            <Text className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
              {t('result.rating')}
            </Text>
            <Text className="mt-1 text-sm text-slate-200">
              {restaurant.rating.toFixed(1)} ⭐
            </Text>
          </>
        )}
      </View>

      <View className="mb-5 h-72 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80">
        <MapView
          style={{ width: '100%', height: '100%' }}
          initialRegion={{
            latitude: restaurant.geometry.location.lat,
            longitude: restaurant.geometry.location.lng,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{
              latitude: restaurant.geometry.location.lat,
              longitude: restaurant.geometry.location.lng,
            }}
            title={restaurant.name}
          />
        </MapView>
      </View>

      <TouchableOpacity
        className="mb-3 h-12 items-center justify-center rounded-2xl bg-blue-500 shadow-md shadow-blue-500/30"
        onPress={openInGoogleMaps}
      >
        <Text className="text-sm font-semibold text-white">
          {t('result.openInMaps')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="mb-8 h-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900/80"
        onPress={onTryAgain}
      >
        <Text className="text-sm font-semibold text-slate-100">
          {t('result.tryAgain')}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
