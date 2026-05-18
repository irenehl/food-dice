import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Linking from 'expo-linking';
import MapView, { Marker } from 'react-native-maps';
import { Restaurant } from '@/types';

interface ResultDisplayProps {
  restaurant: Restaurant;
  candidateCount: number;
  onRollAgain: () => void;
  onChangeFilters: () => void;
}

/** Places API (New) returns ids like `places/ChIJ...`; Universal Maps URLs need the bare Place ID. */
function queryPlaceIdForUniversalMaps(placeId: string): string {
  return placeId.startsWith('places/') ? placeId.slice('places/'.length) : placeId;
}

export default function ResultDisplay({
  restaurant,
  candidateCount,
  onRollAgain,
  onChangeFilters,
}: ResultDisplayProps) {
  const { t } = useTranslation();
  const canRollAgain = candidateCount > 1;

  const openInMaps = () => {
    const query = `${restaurant.geometry.location.lat},${restaurant.geometry.location.lng}`;
    const placeId = queryPlaceIdForUniversalMaps(restaurant.place_id);
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}&query_place_id=${encodeURIComponent(placeId)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert(t('errors.title'), t('result.mapsError'));
    });
  };

  return (
    <ScrollView className="flex-1 bg-app-bg px-5 pb-10 pt-4">
      <Text className="font-display mb-1 text-center text-3xl text-app-text">{t('result.title')}</Text>
      <Text className="font-body mb-6 text-center text-base text-app-textMuted">
        {t('result.chosenFrom', { count: candidateCount })}
      </Text>

      <View className="mb-5 rounded-3xl border border-app-border bg-app-card p-5 shadow-md shadow-app-text/10">
        <Text className="font-bodyMedium text-xs uppercase tracking-wide text-primary-600">
          {t('result.name')}
        </Text>
        <Text className="font-displaySemi mt-1 text-xl text-app-text">{restaurant.name}</Text>

        <Text className="font-bodyMedium mt-4 text-xs uppercase tracking-wide text-app-textSubtle">
          {t('result.address')}
        </Text>
        <Text className="font-body mt-1 text-base leading-relaxed text-app-text">
          {restaurant.formatted_address}
        </Text>

        {restaurant.distance !== undefined && (
          <>
            <Text className="font-bodyMedium mt-4 text-xs uppercase tracking-wide text-app-textSubtle">
              {t('result.distance')}
            </Text>
            <Text className="font-body mt-1 text-base text-app-text">{restaurant.distance} km</Text>
          </>
        )}

        {restaurant.rating != null && (
          <>
            <Text className="font-bodyMedium mt-4 text-xs uppercase tracking-wide text-app-textSubtle">
              {t('result.rating')}
            </Text>
            <Text className="font-body mt-1 text-base text-app-text">
              {restaurant.rating.toFixed(1)} ★
            </Text>
          </>
        )}
      </View>

      <View className="mb-5 h-72 overflow-hidden rounded-3xl border border-app-border bg-app-card">
        <MapView
          className="h-full w-full"
          initialRegion={{
            latitude: restaurant.geometry.location.lat,
            longitude: restaurant.geometry.location.lng,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          userInterfaceStyle="light"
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
        className="mb-3 min-h-[52px] items-center justify-center rounded-2xl bg-primary-500 shadow-md shadow-primary-500/25"
        onPress={openInMaps}
        accessibilityRole="button"
      >
        <Text className="font-bodyMedium text-base text-white">{t('result.openInMaps')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        className={`mb-3 min-h-[52px] items-center justify-center rounded-2xl border-2 border-primary-500 bg-app-card ${
          !canRollAgain ? 'opacity-45' : ''
        }`}
        onPress={onRollAgain}
        disabled={!canRollAgain}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canRollAgain }}
      >
        <Text className="font-bodyMedium text-base text-primary-700">{t('result.rollAgain')}</Text>
      </TouchableOpacity>

      {!canRollAgain ? (
        <Text className="font-body mb-3 text-center text-sm text-app-textMuted">
          {t('result.rollAgainDisabledHint')}
        </Text>
      ) : null}

      <TouchableOpacity
        className="mb-8 min-h-[52px] items-center justify-center rounded-2xl border border-app-border bg-app-bgMuted"
        onPress={onChangeFilters}
        accessibilityRole="button"
      >
        <Text className="font-bodyMedium text-base text-app-text">{t('result.changeFilters')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
