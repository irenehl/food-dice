import { calculateDistance } from '../src/services/location';
import { selectRandomRestaurant, selectRandomRestaurantExcluding } from '../src/services/places';
import type { Restaurant } from '../src/types';

describe('calculateDistance', () => {
  it('returns zero for identical coordinates', () => {
    expect(calculateDistance(10, 20, 10, 20)).toBe(0);
  });

  it('returns a small distance for nearby points', () => {
    const d = calculateDistance(40.7128, -74.006, 40.713, -74.006);
    expect(d).toBeGreaterThan(0);
    expect(d).toBeLessThan(1);
  });
});

describe('selectRandomRestaurant', () => {
  function makeRestaurant(id: string): Restaurant {
    return {
      place_id: id,
      name: `Place ${id}`,
      formatted_address: '123 St',
      geometry: { location: { lat: 0, lng: 0 } },
    };
  }

  it('returns null for an empty list', () => {
    expect(selectRandomRestaurant([])).toBeNull();
  });

  it('returns one of the given restaurants', () => {
    const list = [makeRestaurant('a'), makeRestaurant('b')];
    const picked = selectRandomRestaurant(list);
    expect(picked).not.toBeNull();
    expect(list.map((r) => r.place_id)).toContain(picked!.place_id);
  });
});

describe('selectRandomRestaurantExcluding', () => {
  function makeRestaurant(id: string): Restaurant {
    return {
      place_id: id,
      name: `Place ${id}`,
      formatted_address: '123 St',
      geometry: { location: { lat: 0, lng: 0 } },
    };
  }

  it('returns null for an empty list', () => {
    expect(selectRandomRestaurantExcluding([], 'a')).toBeNull();
  });

  it('excludes the given place when other options exist', () => {
    const list = [makeRestaurant('a'), makeRestaurant('b')];
    const picked = selectRandomRestaurantExcluding(list, 'a');
    expect(picked?.place_id).toBe('b');
  });

  it('falls back to full list when exclude is the only option', () => {
    const list = [makeRestaurant('only')];
    const picked = selectRandomRestaurantExcluding(list, 'only');
    expect(picked?.place_id).toBe('only');
  });
});
