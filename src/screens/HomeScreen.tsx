import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import FoodInputFields from '../components/FoodInputFields';
import DistanceInput from '../components/DistanceInput';
import LocationInput from '../components/LocationInput';
import SearchButton from '../components/SearchButton';
import ResultDisplay from '../components/ResultDisplay';
import { searchRestaurants, selectRandomRestaurant } from '../services/places';
import { getCurrentLocation } from '../services/location';
import { Restaurant, Location } from '../types';

export default function HomeScreen() {
  const { t } = useTranslation();
  const [foodTypes, setFoodTypes] = useState<string[]>([]);
  const [distance, setDistance] = useState('');
  const [location, setLocation] = useState<Location | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);

  useEffect(() => {
    loadInitialLocation();
  }, []);

  const loadInitialLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const currentLocation = await getCurrentLocation();
      setLocation(currentLocation);
      if (!currentLocation) {
        console.warn('Could not get initial location');
      }
    } catch (error) {
      console.error('Error loading initial location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleSearch = async () => {
    // Validation
    if (foodTypes.length === 0) {
      Alert.alert('Error', t('errors.noFoodTypes'));
      return;
    }

    if (!distance || isNaN(parseFloat(distance)) || parseFloat(distance) <= 0) {
      Alert.alert('Error', t('errors.noDistance'));
      return;
    }

    if (!location) {
      Alert.alert('Error', t('errors.noLocation'));
      return;
    }

    setIsLoading(true);
    try {
      const restaurants = await searchRestaurants(
        foodTypes,
        location,
        parseFloat(distance)
      );

      if (restaurants.length === 0) {
        Alert.alert(
          t('search.noResults'),
          t('search.noResultsDescription', { distance, foodTypes: foodTypes.join(', ') })
        );
        setIsLoading(false);
        return;
      }

      const randomRestaurant = selectRandomRestaurant(restaurants);
      setSelectedRestaurant(randomRestaurant);
    } catch (error: any) {
      console.error('Search error:', error);
      let errorMessage = error?.message || String(error);
      
      // Check for API errors
      if (error?.response?.data?.error_message) {
        errorMessage = error.response.data.error_message;
      }
      
      // Provide helpful messages for common errors
      if (errorMessage.includes('REQUEST_DENIED') || errorMessage.includes('access denied')) {
        errorMessage = 'API key denegado. Verifica que:\n1. Places API esté habilitada\n2. Tu API key tenga permisos\n3. La facturación esté activada';
      } else if (errorMessage.includes('not configured')) {
        errorMessage = 'API key no configurada. Agrega EXPO_PUBLIC_GOOGLE_MAPS_API_KEY a tu archivo .env';
      }
      
      Alert.alert(t('search.error'), errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTryAgain = () => {
    setSelectedRestaurant(null);
  };

  if (selectedRestaurant) {
    return (
      <View className="flex-1 bg-slate-950">
        <StatusBar style="auto" />
        <ResultDisplay restaurant={selectedRestaurant} onTryAgain={handleTryAgain} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-950"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 64,
          paddingBottom: 32,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-8 items-center">
          <Text className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Food Dice
          </Text>
          <Text className="mt-2 text-center text-3xl font-bold text-slate-50">
            {t('appName')}
          </Text>
          <Text className="mt-2 text-center text-sm text-slate-400">
            Deja que la app elija tu próximo lugar para comer.
          </Text>
        </View>

        <View className="rounded-3xl bg-slate-900/80 p-5 shadow-lg shadow-black/40">
          <FoodInputFields foodTypes={foodTypes} onChange={setFoodTypes} />

          <DistanceInput distance={distance} onChange={setDistance} />

          <LocationInput location={location} onLocationChange={setLocation} />

          <View className="mt-6">
            <SearchButton
              onPress={handleSearch}
              isLoading={isLoading}
              disabled={isLoadingLocation || !location}
            />
          </View>
        </View>

        <Text className="mt-6 text-center text-xs text-slate-500">
          Usa tu tipo de comida favorito, distancia y ubicación para lanzar el dado.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
