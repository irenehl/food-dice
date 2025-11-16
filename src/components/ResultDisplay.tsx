import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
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
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t('result.title')}</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>{t('result.name')}</Text>
        <Text style={styles.value}>{restaurant.name}</Text>

        <Text style={styles.label}>{t('result.address')}</Text>
        <Text style={styles.value}>{restaurant.formatted_address}</Text>

        {restaurant.distance !== undefined && (
          <>
            <Text style={styles.label}>{t('result.distance')}</Text>
            <Text style={styles.value}>{restaurant.distance} km</Text>
          </>
        )}

        {restaurant.rating && (
          <>
            <Text style={styles.label}>{t('result.rating')}</Text>
            <Text style={styles.value}>
              {restaurant.rating.toFixed(1)} ⭐
            </Text>
          </>
        )}
      </View>

      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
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

      <TouchableOpacity style={styles.mapsButton} onPress={openInGoogleMaps}>
        <Text style={styles.mapsButtonText}>{t('result.openInMaps')}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.tryAgainButton} onPress={onTryAgain}>
        <Text style={styles.tryAgainButtonText}>{t('result.tryAgain')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#333',
  },
  mapContainer: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapsButton: {
    backgroundColor: '#4285F4',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  mapsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  tryAgainButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  tryAgainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

