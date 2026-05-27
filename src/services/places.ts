import Constants from 'expo-constants';
import i18next from '@/i18n';
import { http } from '@/api/client';
import { Restaurant, Location as LocationType, NewPlacesPlace, NewPlacesSearchResponse } from '@/types';
import { calculateDistance } from '@/services/location';

const GOOGLE_MAPS_API_KEY =
  Constants.expoConfig?.extra?.googleMapsApiKey || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

const PRICE_LEVEL_MAP: Record<string, 1 | 2 | 3 | 4> = {
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

function convertNewPlaceToRestaurant(
  place: NewPlacesPlace,
  userLocation: LocationType,
  cravingLabel: string
): Restaurant {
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
    photoName: place.photos?.[0]?.name,
    priceLevel: place.priceLevel ? PRICE_LEVEL_MAP[place.priceLevel] : undefined,
    openNow: place.regularOpeningHours?.openNow,
    editorialSummary: place.editorialSummary?.text,
    matchedCravings: [cravingLabel],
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

    const radiusMeters = radiusKm * 1000;
    const language = i18next.language || 'es';

    const placeById = new Map<string, Restaurant>();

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
              'X-Goog-FieldMask':
                'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.priceLevel,places.regularOpeningHours,places.editorialSummary,places.photos',
            },
          }
        );

        if (response.data.places && response.data.places.length > 0) {
          response.data.places.forEach((place) => {
            const existing = placeById.get(place.id);
            if (existing) {
              if (!existing.matchedCravings?.includes(foodType)) {
                existing.matchedCravings = [...(existing.matchedCravings ?? []), foodType];
              }
            } else {
              placeById.set(place.id, convertNewPlaceToRestaurant(place, location, foodType));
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

    return Array.from(placeById.values()).filter((r) => r.distance && r.distance <= radiusKm);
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
  return restaurants[randomIndex]!;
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
  return pool[randomIndex]!;
}

/**
 * Weighted random pick honoring veto weights learned over time. A weight < 1
 * makes a place less likely; weight 0 excludes it.
 */
export function pickWeightedWinner(
  pool: Restaurant[],
  weights: Map<string, number>,
  excludePlaceId?: string
): Restaurant | null {
  if (pool.length === 0) return null;
  const candidates = pool.filter((r) => r.place_id !== excludePlaceId);
  const list = candidates.length > 0 ? candidates : pool;

  const weighted = list.map((r) => ({
    restaurant: r,
    weight: Math.max(0, weights.get(r.place_id) ?? 1),
  }));

  const total = weighted.reduce((sum, w) => sum + w.weight, 0);
  if (total <= 0) {
    return list[Math.floor(Math.random() * list.length)]!;
  }

  let pick = Math.random() * total;
  for (const w of weighted) {
    pick -= w.weight;
    if (pick <= 0) return w.restaurant;
  }
  return weighted[weighted.length - 1]!.restaurant;
}
