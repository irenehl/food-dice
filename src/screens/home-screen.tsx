import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import FoodInputFields from '@/components/food-input-fields';
import DistanceInput from '@/components/distance-input';
import LocationInput from '@/components/location-input';
import SearchButton from '@/components/search-button';
import ResultDisplay from '@/components/result-display';
import RollTheater from '@/components/roll-theater';
import { useRestaurantSearch } from '@/hooks/use-restaurant-search';
import type { Location } from '@/types';

const ROLL_MS = 2200;

export default function HomeScreen() {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<'setup' | 'rolling' | 'verdict'>('setup');
  const rollDoneRef = useRef(false);

  const {
    foodTypes,
    setFoodTypes,
    distance,
    setDistance,
    location,
    setLocation,
    selectedRestaurant,
    searchPool,
    candidateCount,
    isLoading,
    isLoadingLocation,
    validationErrors,
    banner,
    dismissBanner,
    beginRoll,
    pickWinnerFromPool,
    rollAgain,
    changeFilters,
    clearFieldError,
  } = useRestaurantSearch();

  const handleRollAgain = useCallback(() => {
    rollAgain();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, [rollAgain]);

  const handleChangeFilters = useCallback(() => {
    changeFilters();
    setPhase('setup');
    rollDoneRef.current = false;
  }, [changeFilters]);

  const handleReadyToRoll = useCallback(async () => {
    rollDoneRef.current = false;
    const ok = await beginRoll();
    if (!ok) return;
    setPhase('rolling');
  }, [beginRoll]);

  const handleLocationChange = useCallback((loc: Location | null) => {
    setLocation(loc);
    clearFieldError('location');
  }, [setLocation, clearFieldError]);

  useEffect(() => {
    if (phase !== 'rolling' || !searchPool?.length) {
      return undefined;
    }
    rollDoneRef.current = false;
    const id = setTimeout(() => {
      if (rollDoneRef.current) return;
      rollDoneRef.current = true;
      pickWinnerFromPool(searchPool);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setPhase('verdict');
    }, ROLL_MS);
    return () => clearTimeout(id);
  }, [phase, searchPool, pickWinnerFromPool]);

  if (phase === 'rolling' && searchPool?.length) {
    return (
      <SafeAreaView className="flex-1 bg-app-bg" edges={['top', 'left', 'right']}>
        <StatusBar style="dark" />
        <RollTheater candidateCount={searchPool.length} />
      </SafeAreaView>
    );
  }

  if (phase === 'verdict' && selectedRestaurant) {
    return (
      <SafeAreaView className="flex-1 bg-app-bg" edges={['top', 'left', 'right']}>
        <StatusBar style="dark" />
        <ResultDisplay
          restaurant={selectedRestaurant}
          candidateCount={candidateCount}
          onRollAgain={handleRollAgain}
          onChangeFilters={handleChangeFilters}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-app-bg" edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-10 pt-4"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6 items-center">
            <Text className="font-bodyMedium text-xs uppercase tracking-[0.2em] text-primary-600">
              {t('home.brandLabel')}
            </Text>
            <Text className="font-display mt-2 text-center text-4xl text-app-text">{t('appName')}</Text>
            <Text className="font-body mt-2 max-w-sm text-center text-base leading-relaxed text-app-textMuted">
              {t('home.tagline')}
            </Text>
          </View>

          {banner ? (
            <View
              className={`mb-5 rounded-2xl border px-4 py-3 ${
                banner.variant === 'error'
                  ? 'border-red-200 bg-red-50'
                  : 'border-app-border bg-app-cardMuted'
              }`}
              accessibilityRole="alert"
            >
              <Text
                className={`font-body text-sm leading-relaxed ${
                  banner.variant === 'error' ? 'text-red-900' : 'text-app-text'
                }`}
              >
                {banner.message}
              </Text>
              <TouchableOpacity onPress={dismissBanner} className="mt-2 self-end" accessibilityRole="button">
                <Text className="font-bodyMedium text-sm text-primary-700">{t('home.bannerDismiss')}</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View className="rounded-3xl border border-app-border bg-app-card p-5 shadow-lg shadow-app-text/10">
            <FoodInputFields
              foodTypes={foodTypes}
              onChange={(next) => {
                setFoodTypes(next);
                clearFieldError('foodTypes');
              }}
              error={validationErrors.foodTypes}
            />

            <DistanceInput
              distance={distance}
              onChange={(next) => {
                setDistance(next);
                clearFieldError('distance');
              }}
              error={validationErrors.distance}
            />

            <LocationInput
              location={location}
              onLocationChange={handleLocationChange}
              isInitialLocationLoading={isLoadingLocation}
              error={validationErrors.location}
            />

            <View className="mt-2">
              <SearchButton
                onPress={handleReadyToRoll}
                isLoading={isLoading}
                disabled={isLoadingLocation || !location}
              />
            </View>
          </View>

          <Text className="font-body mt-6 text-center text-sm text-app-textSubtle">{t('home.footer')}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
