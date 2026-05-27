export interface Location {
  latitude: number;
  longitude: number;
}

export interface Restaurant {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  /** km from the user's location, computed client-side. */
  distance?: number;
  /** Places New API photo resource name, e.g. `places/X/photos/Y` — pass to photo media URL builder. */
  photoName?: string;
  /** 1=$, 2=$$, 3=$$$, 4=$$$$ */
  priceLevel?: 1 | 2 | 3 | 4;
  /** Whether the place is open right now (from Places `regularOpeningHours.openNow`). */
  openNow?: boolean;
  /** Human-readable editorial blurb, when Places provides one. */
  editorialSummary?: string;
  /** The mood/craving labels that matched this restaurant in the search. */
  matchedCravings?: string[];
}

export type VetoReason = 'too_far' | 'wrong_vibe' | 'just_ate_there' | 'too_pricey';

export interface VetoRecord {
  placeId: string;
  reason: VetoReason;
  timestamp: number;
}

export interface SavedPlace {
  placeId: string;
  name: string;
  formattedAddress: string;
  rating?: number;
  photoName?: string;
  savedAt: number;
}

export interface HistoryEntry {
  placeId: string;
  name: string;
  rolledAt: number;
  cravings: string[];
  opened: boolean;
}

// New Places API types
export interface NewPlacesPlace {
  id: string;
  displayName: {
    text: string;
  };
  formattedAddress: string;
  location: {
    latitude: number;
    longitude: number;
  };
  rating?: number;
  priceLevel?:
    | 'PRICE_LEVEL_FREE'
    | 'PRICE_LEVEL_INEXPENSIVE'
    | 'PRICE_LEVEL_MODERATE'
    | 'PRICE_LEVEL_EXPENSIVE'
    | 'PRICE_LEVEL_VERY_EXPENSIVE';
  regularOpeningHours?: {
    openNow?: boolean;
  };
  editorialSummary?: {
    text?: string;
  };
  photos?: { name: string }[];
}

export interface NewPlacesSearchResponse {
  places: NewPlacesPlace[];
}
