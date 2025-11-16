import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { getCurrentLocation, geocodeAddress } from '../services/location';
import { Location } from '../types';

interface LocationInputProps {
  location: Location | null;
  onLocationChange: (location: Location | null) => void;
}

export default function LocationInput({ location, onLocationChange }: LocationInputProps) {
  const { t } = useTranslation();
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [manualAddress, setManualAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (useCurrentLocation) {
      loadCurrentLocation();
    }
  }, [useCurrentLocation]);

  const loadCurrentLocation = async () => {
    setIsLoading(true);
    try {
      const currentLocation = await getCurrentLocation();
      onLocationChange(currentLocation);
      if (!currentLocation) {
        // Location failed, but we still want to stop loading
        console.warn('Failed to get current location');
      }
    } catch (error) {
      console.error('Error loading location:', error);
      onLocationChange(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualAddress = async () => {
    if (!manualAddress.trim()) return;

    setIsLoading(true);
    const geocodedLocation = await geocodeAddress(manualAddress);
    if (geocodedLocation) {
      onLocationChange(geocodedLocation);
    }
    setIsLoading(false);
  };

  return (
    <View className="mb-5">
      <Text className="mb-2 text-base font-semibold text-slate-100">
        {t('locationInput.label')}
      </Text>

      <View className="mb-3 flex-row rounded-2xl bg-slate-800/70 p-1">
        <TouchableOpacity
          className={`flex-1 rounded-2xl px-3 py-2 ${
            useCurrentLocation ? 'bg-emerald-500' : 'bg-transparent'
          }`}
          onPress={() => {
            setUseCurrentLocation(true);
            setManualAddress('');
          }}
        >
          <Text
            className={`text-center text-xs font-semibold ${
              useCurrentLocation ? 'text-white' : 'text-slate-300'
            }`}
          >
            {t('locationInput.currentLocation')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 rounded-2xl px-3 py-2 ${
            !useCurrentLocation ? 'bg-emerald-500' : 'bg-transparent'
          }`}
          onPress={() => setUseCurrentLocation(false)}
        >
          <Text
            className={`text-center text-xs font-semibold ${
              !useCurrentLocation ? 'text-white' : 'text-slate-300'
            }`}
          >
            {t('locationInput.manualLocation')}
          </Text>
        </TouchableOpacity>
      </View>

      {!useCurrentLocation && (
        <View className="mt-1 flex-row gap-2">
          <TextInput
            className="flex-1 rounded-2xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500"
            placeholder={t('locationInput.placeholder')}
            value={manualAddress}
            onChangeText={setManualAddress}
            onSubmitEditing={handleManualAddress}
          />
          <TouchableOpacity
            className="justify-center rounded-2xl bg-emerald-500 px-4 py-3 shadow-sm shadow-emerald-500/30"
            onPress={handleManualAddress}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-lg">🔍</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {isLoading && (
        <View className="mt-2 flex-row items-center gap-2">
          <ActivityIndicator size="small" color="#22c55e" />
          <Text className="text-xs text-slate-400">
            {t('locationInput.searching')}
          </Text>
        </View>
      )}

      {location && (
        <Text className="mt-2 text-xs font-medium text-emerald-400">
          ✓ {useCurrentLocation ? t('locationInput.currentLocation') : manualAddress}
        </Text>
      )}
    </View>
  );
}
