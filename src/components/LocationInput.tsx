import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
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
    <View style={styles.container}>
      <Text style={styles.label}>{t('locationInput.label')}</Text>
      
      <TouchableOpacity
        style={[styles.button, useCurrentLocation && styles.buttonActive]}
        onPress={() => {
          setUseCurrentLocation(true);
          setManualAddress('');
        }}
      >
        <Text style={[styles.buttonText, useCurrentLocation && styles.buttonTextActive]}>
          {t('locationInput.currentLocation')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, !useCurrentLocation && styles.buttonActive]}
        onPress={() => setUseCurrentLocation(false)}
      >
        <Text style={[styles.buttonText, !useCurrentLocation && styles.buttonTextActive]}>
          {t('locationInput.manualLocation')}
        </Text>
      </TouchableOpacity>

      {!useCurrentLocation && (
        <View style={styles.manualInputContainer}>
          <TextInput
            style={styles.input}
            placeholder={t('locationInput.placeholder')}
            value={manualAddress}
            onChangeText={setManualAddress}
            onSubmitEditing={handleManualAddress}
          />
          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleManualAddress}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.searchButtonText}>🔍</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#4CAF50" />
          <Text style={styles.loadingText}>{t('locationInput.searching')}</Text>
        </View>
      )}

      {location && (
        <Text style={styles.locationStatus}>
          ✓ {useCurrentLocation ? t('locationInput.currentLocation') : manualAddress}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  button: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  buttonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  buttonText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  buttonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  manualInputContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  searchButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchButtonText: {
    fontSize: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  loadingText: {
    color: '#666',
    fontSize: 14,
  },
  locationStatus: {
    marginTop: 10,
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '500',
  },
});

