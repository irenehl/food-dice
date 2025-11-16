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
  distance?: number;
}

export interface PlacesSearchResponse {
  results: Restaurant[];
  status: string;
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
}

export interface NewPlacesSearchResponse {
  places: NewPlacesPlace[];
}

