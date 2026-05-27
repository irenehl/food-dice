import Constants from 'expo-constants';
import { Location } from '@/types';

export type PartyPhase = 'lobby' | 'shake' | 'rolling' | 'reveal';

export interface PartyMember {
  id: string;
  name: string;
  emoji: string;
  shakeCount: number;
  joinedAt: number;
}

export interface PartyState {
  code: string;
  hostId: string;
  phase: PartyPhase;
  moodIds: string[];
  customCravings: string[];
  radiusKm: number;
  centerLat?: number;
  centerLng?: number;
  members: PartyMember[];
  winnerPlaceId?: string;
  winnerName?: string;
  createdAt: number;
}

const CONVEX_URL: string =
  Constants.expoConfig?.extra?.convexUrl ?? process.env.EXPO_PUBLIC_CONVEX_URL ?? '';

const PARTY_AVATARS = ['🦊', '🐼', '🐯', '🐸', '🦁', '🐙', '🦄', '🐢'];

export function partyConfigured(): boolean {
  return Boolean(CONVEX_URL.trim());
}

export function generateMemberAvatar(): string {
  return PARTY_AVATARS[Math.floor(Math.random() * PARTY_AVATARS.length)]!;
}

export function makeMember(name: string, _location?: Location): PartyMember {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: name || 'Anon',
    emoji: generateMemberAvatar(),
    shakeCount: 0,
    joinedAt: Date.now(),
  };
}
