import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

const partyPhase = v.union(
  v.literal('lobby'),
  v.literal('shake'),
  v.literal('rolling'),
  v.literal('reveal')
);

export const partyMemberValidator = v.object({
  id: v.string(),
  name: v.string(),
  emoji: v.string(),
  shakeCount: v.number(),
  joinedAt: v.number(),
});

export default defineSchema({
  partyRooms: defineTable({
    code: v.string(),
    hostId: v.string(),
    phase: partyPhase,
    moodIds: v.array(v.string()),
    customCravings: v.array(v.string()),
    radiusKm: v.number(),
    centerLat: v.optional(v.number()),
    centerLng: v.optional(v.number()),
    members: v.array(partyMemberValidator),
    winnerPlaceId: v.optional(v.string()),
    winnerName: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_code', ['code']),
});
