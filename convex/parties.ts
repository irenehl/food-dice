import { mutationGeneric as mutation, queryGeneric as query } from 'convex/server';
import { v } from 'convex/values';
import { partyMemberValidator } from './schema';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

function randomRoomCode(): string {
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)]!;
  }
  return out;
}

function toPublicState(doc: {
  code: string;
  hostId: string;
  phase: 'lobby' | 'shake' | 'rolling' | 'reveal';
  moodIds: string[];
  customCravings: string[];
  radiusKm: number;
  centerLat?: number;
  centerLng?: number;
  members: Array<{
    id: string;
    name: string;
    emoji: string;
    shakeCount: number;
    joinedAt: number;
  }>;
  winnerPlaceId?: string;
  winnerName?: string;
  createdAt: number;
}) {
  return {
    code: doc.code,
    hostId: doc.hostId,
    phase: doc.phase,
    moodIds: doc.moodIds,
    customCravings: doc.customCravings,
    radiusKm: doc.radiusKm,
    centerLat: doc.centerLat,
    centerLng: doc.centerLng,
    members: doc.members,
    winnerPlaceId: doc.winnerPlaceId,
    winnerName: doc.winnerName,
    createdAt: doc.createdAt,
  };
}

export const getRoomByCode = query({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const doc = await ctx.db
      .query('partyRooms')
      .withIndex('by_code', (q) => q.eq('code', code.toUpperCase()))
      .unique();
    if (!doc) return null;
    return toPublicState(doc);
  },
});

export const createRoom = mutation({
  args: { hostMember: partyMemberValidator },
  handler: async (ctx, { hostMember }) => {
    const now = Date.now();
    for (let attempt = 0; attempt < 24; attempt++) {
      const code = randomRoomCode();
      const existing = await ctx.db
        .query('partyRooms')
        .withIndex('by_code', (q) => q.eq('code', code))
        .unique();
      if (existing) continue;
      const id = await ctx.db.insert('partyRooms', {
        code,
        hostId: hostMember.id,
        phase: 'lobby',
        moodIds: [],
        customCravings: [],
        radiusKm: 5,
        members: [hostMember],
        createdAt: now,
        updatedAt: now,
      });
      const doc = await ctx.db.get(id);
      if (!doc) throw new Error('ROOM_CREATE_FAILED');
      return toPublicState(doc);
    }
    throw new Error('ROOM_CODE_COLLISION');
  },
});

export const joinRoom = mutation({
  args: {
    code: v.string(),
    member: partyMemberValidator,
  },
  handler: async (ctx, { code, member }) => {
    const doc = await ctx.db
      .query('partyRooms')
      .withIndex('by_code', (q) => q.eq('code', code.toUpperCase()))
      .unique();
    if (!doc) throw new Error('ROOM_NOT_FOUND');
    if (doc.phase !== 'lobby') throw new Error('ROOM_NOT_JOINABLE');
    if (doc.members.some((m: { id: string }) => m.id === member.id)) {
      return toPublicState(doc);
    }
    const nextMembers = [...doc.members, member];
    await ctx.db.patch(doc._id, {
      members: nextMembers,
      updatedAt: Date.now(),
    });
    const updated = await ctx.db.get(doc._id);
    if (!updated) throw new Error('ROOM_JOIN_FAILED');
    return toPublicState(updated);
  },
});

const optionalPartyPatch = {
  phase: v.optional(
    v.union(v.literal('lobby'), v.literal('shake'), v.literal('rolling'), v.literal('reveal'))
  ),
  moodIds: v.optional(v.array(v.string())),
  customCravings: v.optional(v.array(v.string())),
  radiusKm: v.optional(v.number()),
  centerLat: v.optional(v.number()),
  centerLng: v.optional(v.number()),
  members: v.optional(v.array(partyMemberValidator)),
  winnerPlaceId: v.optional(v.string()),
  winnerName: v.optional(v.string()),
};

export const updateState = mutation({
  args: {
    code: v.string(),
    hostId: v.string(),
    ...optionalPartyPatch,
  },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query('partyRooms')
      .withIndex('by_code', (q) => q.eq('code', args.code.toUpperCase()))
      .unique();
    if (!doc) throw new Error('ROOM_NOT_FOUND');
    if (doc.hostId !== args.hostId) throw new Error('FORBIDDEN');

    const next: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.phase !== undefined) next.phase = args.phase;
    if (args.moodIds !== undefined) next.moodIds = args.moodIds;
    if (args.customCravings !== undefined) next.customCravings = args.customCravings;
    if (args.radiusKm !== undefined) next.radiusKm = args.radiusKm;
    if (args.centerLat !== undefined) next.centerLat = args.centerLat;
    if (args.centerLng !== undefined) next.centerLng = args.centerLng;
    if (args.members !== undefined) next.members = args.members;
    if (args.winnerPlaceId !== undefined) next.winnerPlaceId = args.winnerPlaceId;
    if (args.winnerName !== undefined) next.winnerName = args.winnerName;

    await ctx.db.patch(doc._id, next as Parameters<typeof ctx.db.patch>[1]);
    const updated = await ctx.db.get(doc._id);
    if (!updated) throw new Error('ROOM_UPDATE_FAILED');
    return toPublicState(updated);
  },
});

export const incrementShake = mutation({
  args: {
    code: v.string(),
    memberId: v.string(),
  },
  handler: async (ctx, { code, memberId }) => {
    const doc = await ctx.db
      .query('partyRooms')
      .withIndex('by_code', (q) => q.eq('code', code.toUpperCase()))
      .unique();
    if (!doc) throw new Error('ROOM_NOT_FOUND');
    if (doc.phase !== 'shake') return toPublicState(doc);
    if (!doc.members.some((m: { id: string }) => m.id === memberId)) throw new Error('MEMBER_NOT_FOUND');
    const members = doc.members.map((m: (typeof doc.members)[number]) =>
      m.id === memberId ? { ...m, shakeCount: m.shakeCount + 1 } : m
    );
    await ctx.db.patch(doc._id, { members, updatedAt: Date.now() });
    const updated = await ctx.db.get(doc._id);
    if (!updated) throw new Error('ROOM_UPDATE_FAILED');
    return toPublicState(updated);
  },
});

export const leaveRoom = mutation({
  args: {
    code: v.string(),
    memberId: v.string(),
  },
  handler: async (ctx, { code, memberId }) => {
    const doc = await ctx.db
      .query('partyRooms')
      .withIndex('by_code', (q) => q.eq('code', code.toUpperCase()))
      .unique();
    if (!doc) return null;
    const isHost = doc.hostId === memberId;
    const nextMembers = doc.members.filter((m: { id: string }) => m.id !== memberId);
    if (isHost || nextMembers.length === 0) {
      await ctx.db.delete(doc._id);
      return null;
    }
    await ctx.db.patch(doc._id, {
      members: nextMembers,
      updatedAt: Date.now(),
    });
    const updated = await ctx.db.get(doc._id);
    if (!updated) return null;
    return toPublicState(updated);
  },
});
