import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  searchRestaurants,
  selectRandomRestaurant,
  selectRandomRestaurantExcluding,
} from '@/services/places';
import { getCurrentLocation } from '@/services/location';
import { Restaurant, Location } from '@/types';

export type ValidationErrors = {
  foodTypes?: string;
  distance?: string;
  location?: string;
};

export type SearchBanner = {
  variant: 'error' | 'info';
  message: string;
};

export function useRestaurantSearch() {
  const { t } = useTranslation();
  const [foodTypes, setFoodTypes] = useState<string[]>([]);
  const [distance, setDistance] = useState('');
  const [location, setLocation] = useState<Location | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchPool, setSearchPool] = useState<Restaurant[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [banner, setBanner] = useState<SearchBanner | null>(null);

  const loadInitialLocation = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    loadInitialLocation();
  }, [loadInitialLocation]);

  const validateForm = useCallback((): boolean => {
    const errs: ValidationErrors = {};
    if (foodTypes.length === 0) {
      errs.foodTypes = t('errors.noFoodTypes');
    }
    if (!distance || Number.isNaN(parseFloat(distance)) || parseFloat(distance) <= 0) {
      errs.distance = t('errors.noDistance');
    }
    if (!location) {
      errs.location = t('errors.noLocation');
    }
    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  }, [foodTypes.length, distance, location, t]);

  const parseApiErrorMessage = useCallback(
    (error: unknown): string => {
      const err = error as {
        message?: string;
        response?: { data?: { error_message?: string; error?: { message?: string } } };
      };
      let errorMessage = err?.message || String(error);

      if (err?.response?.data?.error_message) {
        errorMessage = err.response.data.error_message;
      } else if (err?.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      }

      if (errorMessage === 'API_KEY_NOT_CONFIGURED') {
        errorMessage = t('errors.apiKeyNotConfigured');
      } else if (errorMessage === 'PLACES_API_NEW_NOT_ENABLED') {
        errorMessage = t('errors.placesApiNewNotEnabled');
      } else if (errorMessage.startsWith('PLACES_API:')) {
        errorMessage = t('errors.placesApiGeneric', {
          message: errorMessage.slice('PLACES_API:'.length),
        });
      }

      if (
        errorMessage.includes('REQUEST_DENIED') ||
        errorMessage.toLowerCase().includes('access denied')
      ) {
        errorMessage = t('errors.apiKeyDenied');
      }

      return errorMessage;
    },
    [t]
  );

  /** Loads candidates for the roll; returns true when pool is ready for the theater animation. */
  const beginRoll = useCallback(async (): Promise<boolean> => {
    setBanner(null);
    if (!validateForm()) {
      return false;
    }

    setIsLoading(true);
    try {
      const restaurants = await searchRestaurants(
        foodTypes,
        location as Location,
        parseFloat(distance)
      );

      if (restaurants.length === 0) {
        setBanner({
          variant: 'info',
          message: t('search.noResultsInline', { distance, foodTypes: foodTypes.join(', ') }),
        });
        setSearchPool(null);
        return false;
      }

      setSearchPool(restaurants);
      setSelectedRestaurant(null);
      return true;
    } catch (error: unknown) {
      console.error('Search error:', error);
      setBanner({
        variant: 'error',
        message: parseApiErrorMessage(error),
      });
      setSearchPool(null);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [validateForm, foodTypes, location, distance, t, parseApiErrorMessage]);

  const pickWinnerFromPool = useCallback((pool: Restaurant[] | null | undefined) => {
    if (!pool?.length) return;
    const picked = selectRandomRestaurant(pool);
    setSelectedRestaurant(picked);
  }, []);

  const rollAgain = useCallback(() => {
    setSelectedRestaurant((current) => {
      if (!searchPool?.length) return current;
      const next = selectRandomRestaurantExcluding(searchPool, current?.place_id);
      return next ?? current ?? null;
    });
  }, [searchPool]);

  const changeFilters = useCallback(() => {
    setSelectedRestaurant(null);
    setSearchPool(null);
    setBanner(null);
  }, []);

  const dismissBanner = useCallback(() => setBanner(null), []);

  const clearFieldError = useCallback((field: keyof ValidationErrors) => {
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  return {
    foodTypes,
    setFoodTypes,
    distance,
    setDistance,
    location,
    setLocation,
    selectedRestaurant,
    searchPool,
    candidateCount: searchPool?.length ?? 0,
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
  };
}
