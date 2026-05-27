import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  searchRestaurants,
  pickWeightedWinner,
} from '@/services/places';
import { getCurrentLocation } from '@/services/location';
import { getVetoWeights } from '@/services/storage';
import {
  cuisinesForSelection,
  requiresOpenNow,
  priceCapForMoods,
} from '@/constants/moods';
import { Restaurant, Location } from '@/types';

export type ValidationErrors = {
  cravings?: string;
  distance?: string;
  location?: string;
};

export type SearchBanner = {
  variant: 'error' | 'info';
  message: string;
};

export function useRestaurantSearch() {
  const { t } = useTranslation();
  const [moods, setMoods] = useState<string[]>([]);
  const [customCravings, setCustomCravings] = useState<string[]>([]);
  const [distanceKm, setDistanceKm] = useState<number>(5);
  const [location, setLocation] = useState<Location | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchPool, setSearchPool] = useState<Restaurant[] | null>(null);
  const [vetoCountThisRoll, setVetoCountThisRoll] = useState(0);
  const [rolledAt, setRolledAt] = useState<number>(Date.now());
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [banner, setBanner] = useState<SearchBanner | null>(null);
  const seenVetoesRef = useRef<Set<string>>(new Set());

  const loadInitialLocation = useCallback(async () => {
    setIsLoadingLocation(true);
    try {
      const currentLocation = await getCurrentLocation();
      setLocation(currentLocation);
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
    if (moods.length === 0 && customCravings.length === 0) {
      errs.cravings = t('errors.noCravings');
    }
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      errs.distance = t('errors.noDistance');
    }
    if (!location) {
      errs.location = t('errors.noLocation');
    }
    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  }, [moods.length, customCravings.length, distanceKm, location, t]);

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

  /** Loads candidates for the roll. Returns true when pool is ready. */
  const beginRoll = useCallback(async (): Promise<boolean> => {
    setBanner(null);
    if (!validateForm()) return false;

    setIsLoading(true);
    try {
      const cuisines = cuisinesForSelection(moods, customCravings);
      let restaurants = await searchRestaurants(cuisines, location as Location, distanceKm);

      const openNowRequired = requiresOpenNow(moods);
      if (openNowRequired) {
        const filtered = restaurants.filter((r) => r.openNow !== false);
        if (filtered.length > 0) restaurants = filtered;
      }

      const priceCap = priceCapForMoods(moods);
      if (priceCap) {
        const filtered = restaurants.filter((r) => !r.priceLevel || r.priceLevel <= priceCap);
        if (filtered.length > 0) restaurants = filtered;
      }

      if (restaurants.length === 0) {
        setBanner({
          variant: 'info',
          message: t('search.noResultsInline', {
            distance: distanceKm,
            foodTypes: cuisines.join(', '),
          }),
        });
        setSearchPool(null);
        return false;
      }

      seenVetoesRef.current = new Set();
      setVetoCountThisRoll(0);
      setSearchPool(restaurants);
      setSelectedRestaurant(null);
      setRolledAt(Date.now());
      return true;
    } catch (error: unknown) {
      console.error('Search error:', error);
      setBanner({ variant: 'error', message: parseApiErrorMessage(error) });
      setSearchPool(null);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [validateForm, moods, customCravings, location, distanceKm, t, parseApiErrorMessage]);

  const pickWinnerFromPool = useCallback(async (pool: Restaurant[] | null | undefined) => {
    if (!pool?.length) return;
    const weights = await getVetoWeights();
    const picked = pickWeightedWinner(pool, weights);
    if (picked) {
      setSelectedRestaurant(picked);
      setRolledAt(Date.now());
    }
  }, []);

  const rollAgain = useCallback(async () => {
    if (!searchPool?.length) return;
    const current = selectedRestaurant?.place_id;
    if (current) {
      seenVetoesRef.current.add(current);
      setVetoCountThisRoll((c) => c + 1);
    }
    const weights = await getVetoWeights();
    const picked = pickWeightedWinner(searchPool, weights, current);
    if (picked) {
      setSelectedRestaurant(picked);
      setRolledAt(Date.now());
    }
  }, [searchPool, selectedRestaurant]);

  const changeFilters = useCallback(() => {
    setSelectedRestaurant(null);
    setSearchPool(null);
    setBanner(null);
    setVetoCountThisRoll(0);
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
    moods,
    setMoods,
    customCravings,
    setCustomCravings,
    distanceKm,
    setDistanceKm,
    location,
    setLocation,
    selectedRestaurant,
    searchPool,
    candidateCount: searchPool?.length ?? 0,
    vetoCountThisRoll,
    rolledAt,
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
