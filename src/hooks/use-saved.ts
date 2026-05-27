import { useCallback, useEffect, useState } from 'react';
import {
  getFavorites,
  isFavorite as isFavoriteQuery,
  removeFavorite,
  saveFavorite,
} from '@/services/storage';
import { Restaurant, SavedPlace } from '@/types';

export function useSaved() {
  const [favorites, setFavorites] = useState<SavedPlace[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getFavorites();
      setFavorites(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save = useCallback(
    async (restaurant: Restaurant) => {
      await saveFavorite({
        placeId: restaurant.place_id,
        name: restaurant.name,
        formattedAddress: restaurant.formatted_address,
        rating: restaurant.rating,
        photoName: restaurant.photoName,
        savedAt: Date.now(),
      });
      await refresh();
    },
    [refresh]
  );

  const unsave = useCallback(
    async (placeId: string) => {
      await removeFavorite(placeId);
      await refresh();
    },
    [refresh]
  );

  const isSaved = useCallback(async (placeId: string) => {
    return isFavoriteQuery(placeId);
  }, []);

  return { favorites, loading, save, unsave, isSaved, refresh };
}
