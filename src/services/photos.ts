import Constants from 'expo-constants';

const GOOGLE_MAPS_API_KEY =
  Constants.expoConfig?.extra?.googleMapsApiKey || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

/**
 * Builds a Places API (New) Photo Media URL.
 *
 * @param photoName e.g. `places/ChIJ.../photos/AeJa1...` from `place.photos[].name`
 * @param opts.maxHeightPx optional pixel height cap (default 1200)
 * @param opts.maxWidthPx optional pixel width cap (mutually exclusive with height; height wins if both provided)
 */
export function buildPhotoUrl(
  photoName: string | undefined | null,
  opts: { maxHeightPx?: number; maxWidthPx?: number } = {}
): string | null {
  if (!photoName) return null;
  if (!GOOGLE_MAPS_API_KEY) return null;

  const params = new URLSearchParams();
  if (opts.maxHeightPx) {
    params.set('maxHeightPx', String(opts.maxHeightPx));
  } else if (opts.maxWidthPx) {
    params.set('maxWidthPx', String(opts.maxWidthPx));
  } else {
    params.set('maxHeightPx', '1200');
  }
  params.set('key', GOOGLE_MAPS_API_KEY);

  return `https://places.googleapis.com/v1/${photoName}/media?${params.toString()}`;
}
