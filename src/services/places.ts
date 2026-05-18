import Constants from 'expo-constants';
import i18next from '@/i18n';
import { http } from '@/api/client';
import { Restaurant, Location as LocationType, NewPlacesPlace, NewPlacesSearchResponse } from '@/types';
import { calculateDistance } from '@/services/location';

const GOOGLE_MAPS_API_KEY = Constants.expoConfig?.extra?.googleMapsApiKey || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

// Convert new Places API format to our Restaurant format
function convertNewPlaceToRestaurant(place: NewPlacesPlace, userLocation: LocationType): Restaurant {
  const distance = calculateDistance(
    userLocation.latitude,
    userLocation.longitude,
    place.location.latitude,
    place.location.longitude
  );

  return {
    place_id: place.id,
    name: place.displayName.text,
    formatted_address: place.formattedAddress,
    geometry: {
      location: {
        lat: place.location.latitude,
        lng: place.location.longitude,
      },
    },
    rating: place.rating,
    distance: Math.round(distance * 10) / 10,
  };
}

export async function searchRestaurants(
  foodTypes: string[],
  location: LocationType,
  radiusKm: number
): Promise<Restaurant[]> {
  try {
    if (foodTypes.length === 0) {
      return [];
    }

    if (!GOOGLE_MAPS_API_KEY) {
      console.error('Google Maps API key is not configured');
      throw new Error('API_KEY_NOT_CONFIGURED');
    }

    // Convert radius from km to meters
    const radiusMeters = radiusKm * 1000;

    // Get current language for API (default to Spanish)
    const language = i18next.language || 'es';

    // Use Places API (New) - searchNearby endpoint
    // Search for each food type and combine results
    const allRestaurants: Restaurant[] = [];
    const seenPlaceIds = new Set<string>();

    for (const foodType of foodTypes) {
      try {
        const response = await http.post<NewPlacesSearchResponse>(
          'https://places.googleapis.com/v1/places:searchText',
          {
            textQuery: `${foodType.trim()} restaurant`,
            maxResultCount: 20,
            locationBias: {
              circle: {
                center: {
                  latitude: location.latitude,
                  longitude: location.longitude,
                },
                radius: radiusMeters,
              },
            },
            languageCode: language,
            includedType: 'restaurant',
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
              'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating',
            },
          }
        );

        if (response.data.places && response.data.places.length > 0) {
          // Add restaurants we haven't seen yet
          response.data.places.forEach((place) => {
            if (!seenPlaceIds.has(place.id)) {
              seenPlaceIds.add(place.id);
              const restaurant = convertNewPlaceToRestaurant(place, location);
              allRestaurants.push(restaurant);
            }
          });
        }
      } catch (error: any) {
        console.error(`Error searching for ${foodType}:`, error);
        if (error.response?.data?.error?.message) {
          const errorMsg = error.response.data.error.message;
          if (errorMsg.includes('legacy') || errorMsg.includes('not enabled')) {
            throw new Error('PLACES_API_NEW_NOT_ENABLED');
          }
          throw new Error(`PLACES_API:${errorMsg}`);
        }
        // Continue with other food types if it's not a critical error
      }
    }

    // Filter by radius (in case API doesn't filter perfectly)
    return allRestaurants.filter((r) => r.distance && r.distance <= radiusKm);
  } catch (error) {
    console.error('Error searching restaurants:', error);
    throw error;
  }
}

export function selectRandomRestaurant(restaurants: Restaurant[]): Restaurant | null {
  if (restaurants.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * restaurants.length);
  return restaurants[randomIndex];
}

/** Prefer a different place when rolling again; fall back to full pool if only one match. */
export function selectRandomRestaurantExcluding(
  restaurants: Restaurant[],
  excludePlaceId?: string
): Restaurant | null {
  if (restaurants.length === 0) {
    return null;
  }
  const filtered = excludePlaceId
    ? restaurants.filter((r) => r.place_id !== excludePlaceId)
    : restaurants;
  const pool = filtered.length > 0 ? filtered : restaurants;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

