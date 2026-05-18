import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { getCurrentLocation, geocodeAddress } from '@/services/location';
import { Location } from '@/types';

interface LocationInputProps {
  location: Location | null;
  onLocationChange: (location: Location | null) => void;
  /** When true, parent is still resolving GPS; suppress "unavailable" hint. */
  isInitialLocationLoading?: boolean;
  /** Inline validation from parent (e.g. missing location). */
  error?: string;
}

export default function LocationInput({
  location,
  onLocationChange,
  isInitialLocationLoading = false,
  error,
}: LocationInputProps) {
  const { t } = useTranslation();
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [manualAddress, setManualAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const skipNextCurrentLocationFetch = useRef(true);

  const loadCurrentLocation = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentLocation = await getCurrentLocation();
      onLocationChange(currentLocation);
      if (!currentLocation) {
        console.warn('Failed to get current location');
      }
    } catch (e) {
      console.error('Error loading location:', e);
      onLocationChange(null);
    } finally {
      setIsLoading(false);
    }
  }, [onLocationChange]);

  useEffect(() => {
    if (!useCurrentLocation) {
      skipNextCurrentLocationFetch.current = false;
      return;
    }
    if (skipNextCurrentLocationFetch.current) {
      skipNextCurrentLocationFetch.current = false;
      return;
    }
    loadCurrentLocation();
  }, [useCurrentLocation, loadCurrentLocation]);

  const handleManualAddress = async () => {
    if (!manualAddress.trim()) return;

    setGeocodeError(null);
    setIsLoading(true);
    try {
      const geocodedLocation = await geocodeAddress(manualAddress);
      if (geocodedLocation) {
        onLocationChange(geocodedLocation);
      } else {
        setGeocodeError(t('locationInput.geocodeFailed'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="mb-5">
      <Text className="font-bodyMedium mb-2 text-base text-app-text">
        {t('locationInput.label')}
      </Text>

      <View className="mb-3 flex-row rounded-2xl border border-app-border bg-app-field p-1">
        <TouchableOpacity
          className={`flex-1 rounded-xl px-3 py-3 ${useCurrentLocation ? 'bg-primary-500' : ''}`}
          onPress={() => {
            setUseCurrentLocation(true);
            setManualAddress('');
            setGeocodeError(null);
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: useCurrentLocation }}
        >
          <Text
            className={`text-center font-bodyMedium text-sm ${useCurrentLocation ? 'text-white' : 'text-app-textMuted'}`}
          >
            {t('locationInput.currentLocation')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 rounded-xl px-3 py-3 ${!useCurrentLocation ? 'bg-primary-500' : ''}`}
          onPress={() => setUseCurrentLocation(false)}
          accessibilityRole="tab"
          accessibilityState={{ selected: !useCurrentLocation }}
        >
          <Text
            className={`text-center font-bodyMedium text-sm ${!useCurrentLocation ? 'text-white' : 'text-app-textMuted'}`}
          >
            {t('locationInput.manualLocation')}
          </Text>
        </TouchableOpacity>
      </View>

      {!useCurrentLocation && (
        <View className="mt-1 flex-row gap-2">
          <TextInput
            className="font-body flex-1 rounded-2xl border border-app-border bg-app-card px-4 py-3.5 text-base text-app-text placeholder:text-app-textSubtle"
            placeholder={t('locationInput.placeholder')}
            placeholderTextColor="#948C84"
            value={manualAddress}
            onChangeText={(text) => {
              setManualAddress(text);
              if (geocodeError) setGeocodeError(null);
            }}
            onSubmitEditing={handleManualAddress}
            returnKeyType="search"
          />
          <TouchableOpacity
            className="min-w-[52px] items-center justify-center rounded-2xl bg-primary-500 px-4 py-3 shadow-sm shadow-primary-500/25"
            onPress={handleManualAddress}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel={t('locationInput.manualLocation')}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="font-bodyMedium text-lg text-white">→</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {geocodeError ? (
        <Text className="font-body mt-2 text-sm text-primary-600" accessibilityLiveRegion="polite">
          {geocodeError}
        </Text>
      ) : null}

      {/* GPS refresh: only show this row (not during manual geocode — the submit button already spins). */}
      {useCurrentLocation && isLoading ? (
        <View className="mt-2 flex-row items-center gap-2">
          <ActivityIndicator size="small" color="#c2543d" />
          <Text className="font-body text-sm text-app-textMuted">{t('locationInput.searching')}</Text>
        </View>
      ) : null}

      {useCurrentLocation && !location && !isLoading && !isInitialLocationLoading ? (
        <Text className="font-body mt-2 text-sm text-primary-700">{t('locationInput.locationUnavailable')}</Text>
      ) : null}

      {error ? (
        <Text className="font-body mt-2 text-sm text-primary-600" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      {/* Never show “found” while a request is in flight — avoids spinner + checkmark at once. */}
      {location && !isLoading ? (
        <Text className="font-bodyMedium mt-3 text-sm text-primary-700">
          ✓ {useCurrentLocation ? t('locationInput.currentLocation') : manualAddress}
        </Text>
      ) : null}
    </View>
  );
}
