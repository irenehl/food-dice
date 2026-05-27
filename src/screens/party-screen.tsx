import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import { useMutation, useQuery } from 'convex/react';
import ChunkyButton from '@/components/chunky-button';
import Dice3D, { type Dice3DHandle } from '@/components/dice-3d';
import { colors } from '@/theme/tokens';
import {
  makeMember,
  partyConfigured,
  type PartyMember,
  type PartyState,
} from '@/services/party';
import { useShake } from '@/hooks/use-shake';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';
import { api } from '@convex/_generated/api';

type Screen = 'intro' | 'host' | 'join' | 'lobby' | 'shake' | 'reveal';

/**
 * Party Mode — Convex-backed shared room state (see `convex/parties.ts`).
 */
export default function PartyScreen() {
  const configured = partyConfigured();
  if (!configured) {
    return <PartyConvexGate />;
  }
  return <PartyScreenConvex />;
}

function PartyConvexGate() {
  const { t } = useTranslation();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <StatusBar style="light" />
      <View style={{ flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 64, marginBottom: 16 }}>👥</Text>
        <Text
          style={{
            color: colors.bone,
            fontFamily: 'Unbounded_900Black',
            fontSize: 26,
            letterSpacing: 0.5,
            textAlign: 'center',
          }}
        >
          {t('party.gateTitle').toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: 'DMSans_400Regular',
            fontSize: 14,
            marginTop: 12,
            textAlign: 'center',
            lineHeight: 20,
          }}
        >
          {t('party.gateBody')}
        </Text>
      </View>
    </SafeAreaView>
  );
}

function PartyScreenConvex() {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const [screen, setScreen] = useState<Screen>('intro');
  const [nameInput, setNameInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [me, setMe] = useState<PartyMember | null>(null);
  const [state, setState] = useState<PartyState | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const diceRef = useRef<Dice3DHandle>(null);

  const remoteState = useQuery(api.parties.getRoomByCode, roomCode ? { code: roomCode } : 'skip');

  const createRoomMut = useMutation(api.parties.createRoom);
  const joinRoomMut = useMutation(api.parties.joinRoom);
  const updateStateMut = useMutation(api.parties.updateState);
  const incrementShakeMut = useMutation(api.parties.incrementShake);
  const leaveRoomMut = useMutation(api.parties.leaveRoom);

  const isHost = !!state && !!me && state.hostId === me.id;

  useEffect(() => {
    if (!roomCode) return;
    if (remoteState === undefined) return;
    if (remoteState === null) {
      setRoomCode(null);
      setMe(null);
      setState(null);
      setScreen('intro');
      setCodeInput('');
      return;
    }
    setState(remoteState);
  }, [roomCode, remoteState]);

  useEffect(() => {
    if (!state) return;
    if (state.phase === 'shake') {
      setScreen((prev) => (prev === 'lobby' ? 'shake' : prev));
    }
    if (state.phase === 'reveal') {
      setScreen('reveal');
    }
  }, [state]);

  const broadcastIfHost = useCallback(
    async (next: PartyState) => {
      setState(next);
      if (!me || next.hostId !== me.id) return;
      await updateStateMut({
        code: next.code,
        hostId: me.id,
        phase: next.phase,
        moodIds: next.moodIds,
        customCravings: next.customCravings,
        radiusKm: next.radiusKm,
        centerLat: next.centerLat,
        centerLng: next.centerLng,
        members: next.members,
        winnerPlaceId: next.winnerPlaceId,
        winnerName: next.winnerName,
      }).catch(() => {});
    },
    [me, updateStateMut]
  );

  useShake(
    () => {
      if (screen !== 'shake' || !me || !roomCode) return;
      haptic('tick');
      incrementShakeMut({ code: roomCode, memberId: me.id }).catch(() => {});
    },
    { enabled: Boolean(screen === 'shake' && roomCode && me), threshold: 1.4, cooldownMs: 250 }
  );

  const handleCreate = useCallback(async () => {
    if (!nameInput.trim()) return;
    haptic('tap');
    const hostMember = makeMember(nameInput.trim());
    setMe(hostMember);
    try {
      const created = await createRoomMut({ hostMember });
      setRoomCode(created.code);
      setState(created);
      setScreen('lobby');
    } catch {
      setMe(null);
    }
  }, [nameInput, haptic, createRoomMut]);

  const handleJoin = useCallback(async () => {
    const code = codeInput.trim().toUpperCase();
    if (!nameInput.trim() || code.length !== 4) return;
    haptic('tap');
    const guest = makeMember(nameInput.trim());
    setMe(guest);
    try {
      await joinRoomMut({ code, member: guest });
      setRoomCode(code);
      setScreen('lobby');
    } catch {
      setMe(null);
    }
  }, [codeInput, nameInput, haptic, joinRoomMut]);

  const handleStartShake = useCallback(() => {
    if (!state || !me) return;
    haptic('land');
    const next: PartyState = {
      ...state,
      phase: 'shake',
      members: state.members.map((m) => ({ ...m, shakeCount: 0 })),
    };
    broadcastIfHost(next);
    setScreen('shake');
  }, [state, me, broadcastIfHost, haptic]);

  const handleReveal = useCallback(async () => {
    if (!state || !me) return;
    haptic('win');
    diceRef.current?.roll(1500);
    const sortedMembers = [...state.members].sort((a, b) => b.shakeCount - a.shakeCount);
    const winnerMember = sortedMembers[0];
    const next: PartyState = {
      ...state,
      phase: 'reveal',
      winnerName: winnerMember?.name,
      winnerPlaceId: winnerMember?.id,
    };
    await broadcastIfHost(next);
    setScreen('reveal');
  }, [state, me, broadcastIfHost, haptic]);

  const handleLeave = useCallback(async () => {
    haptic('tap');
    if (me && roomCode) {
      await leaveRoomMut({ code: roomCode, memberId: me.id }).catch(() => {});
    }
    setRoomCode(null);
    setMe(null);
    setState(null);
    setScreen('intro');
    setCodeInput('');
  }, [me, roomCode, haptic, leaveRoomMut]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <StatusBar style="light" />
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 11,
            letterSpacing: 3,
          }}
        >
          {t('party.kicker').toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.bone,
            fontFamily: 'Unbounded_900Black',
            fontSize: 32,
            letterSpacing: 0.5,
            marginTop: 4,
          }}
        >
          {t('party.headline').toUpperCase()}
        </Text>
      </View>

      {screen === 'intro' ? (
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text
            style={{
              color: colors.textMuted,
              fontFamily: 'DMSans_400Regular',
              fontSize: 14,
              marginBottom: 18,
            }}
          >
            {t('party.intro')}
          </Text>

          <PartyField
            label={t('party.yourName')}
            value={nameInput}
            onChangeText={setNameInput}
            placeholder={t('party.yourNamePlaceholder')}
          />

          <View style={{ marginTop: 24 }}>
            <ChunkyButton
              label={t('party.create')}
              onPress={() => setScreen('host')}
              tone="cherry"
              size="lg"
              fullWidth
              leadingGlyph="🎉"
              disabled={!nameInput.trim()}
            />
            <View style={{ height: 12 }} />
            <ChunkyButton
              label={t('party.join')}
              onPress={() => setScreen('join')}
              tone="mustard"
              size="lg"
              fullWidth
              leadingGlyph="🚪"
              disabled={!nameInput.trim()}
            />
          </View>
        </ScrollView>
      ) : null}

      {screen === 'host' ? (
        <View style={{ flex: 1, padding: 20, justifyContent: 'space-between' }}>
          <View>
            <Text
              style={{
                color: colors.bone,
                fontFamily: 'DMSans_500Medium',
                fontSize: 14,
                marginBottom: 12,
              }}
            >
              {t('party.hostBlurb')}
            </Text>
          </View>
          <View>
            <ChunkyButton
              label={t('party.spinUp')}
              onPress={handleCreate}
              tone="cherry"
              size="xl"
              fullWidth
              leadingGlyph="🎲"
            />
            <View style={{ height: 10 }} />
            <ChunkyButton
              label={t('party.back')}
              onPress={() => setScreen('intro')}
              tone="ghost"
              size="md"
              fullWidth
            />
          </View>
        </View>
      ) : null}

      {screen === 'join' ? (
        <View style={{ flex: 1, padding: 20, justifyContent: 'space-between' }}>
          <View>
            <PartyField
              label={t('party.code')}
              value={codeInput}
              onChangeText={(v) => setCodeInput(v.toUpperCase())}
              placeholder="ABCD"
              maxLength={4}
              autoCapitalize="characters"
              centered
            />
          </View>
          <View>
            <ChunkyButton
              label={t('party.joinRoom')}
              onPress={handleJoin}
              tone="mustard"
              size="xl"
              fullWidth
              leadingGlyph="🚪"
              disabled={codeInput.length !== 4}
            />
            <View style={{ height: 10 }} />
            <ChunkyButton
              label={t('party.back')}
              onPress={() => setScreen('intro')}
              tone="ghost"
              size="md"
              fullWidth
            />
          </View>
        </View>
      ) : null}

      {screen === 'lobby' && state ? (
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <View
            style={{
              alignItems: 'center',
              backgroundColor: colors.surface,
              borderRadius: 26,
              borderWidth: 2,
              borderColor: colors.cherry,
              paddingVertical: 22,
              marginBottom: 18,
            }}
          >
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 11,
                letterSpacing: 3,
              }}
            >
              {t('party.roomCode').toUpperCase()}
            </Text>
            <Text
              style={{
                color: colors.cherry,
                fontFamily: 'Unbounded_900Black',
                fontSize: 64,
                letterSpacing: 8,
                marginTop: 4,
              }}
            >
              {state.code}
            </Text>
          </View>

          <Text
            style={{
              color: colors.mustard,
              fontFamily: 'SpaceMono_700Bold',
              fontSize: 11,
              letterSpacing: 3,
              marginBottom: 8,
            }}
          >
            {t('party.members', { count: state.members.length }).toUpperCase()}
          </Text>
          {state.members.map((m) => (
            <View
              key={m.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 12,
                borderRadius: 14,
                backgroundColor: colors.surface,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: m.id === state.hostId ? colors.cherry : colors.edgeHi,
              }}
            >
              <Text style={{ fontSize: 24, marginRight: 12 }}>{m.emoji}</Text>
              <Text
                style={{
                  flex: 1,
                  color: colors.bone,
                  fontFamily: 'Unbounded_700Bold',
                  fontSize: 14,
                  letterSpacing: 0.3,
                }}
              >
                {m.name.toUpperCase()}
              </Text>
              {m.id === state.hostId ? (
                <Text
                  style={{
                    color: colors.cherry,
                    fontFamily: 'SpaceMono_700Bold',
                    fontSize: 10,
                    letterSpacing: 2,
                  }}
                >
                  HOST
                </Text>
              ) : null}
            </View>
          ))}

          <View style={{ height: 18 }} />
          {isHost ? (
            <ChunkyButton
              label={t('party.startShake')}
              onPress={handleStartShake}
              tone="cherry"
              size="lg"
              fullWidth
              leadingGlyph="📣"
            />
          ) : (
            <View
              style={{
                padding: 16,
                borderRadius: 14,
                backgroundColor: colors.surface,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: colors.textMuted,
                  fontFamily: 'DMSans_400Regular',
                  fontSize: 13,
                  textAlign: 'center',
                }}
              >
                {t('party.waitingForHost')}
              </Text>
            </View>
          )}
          <View style={{ height: 10 }} />
          <ChunkyButton
            label={t('party.leave')}
            onPress={handleLeave}
            tone="ghost"
            size="md"
            fullWidth
          />
        </ScrollView>
      ) : null}

      {screen === 'shake' && state && me ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: 20 }}>
          <View style={{ alignItems: 'center' }}>
            <Text
              style={{
                color: colors.bone,
                fontFamily: 'Unbounded_900Black',
                fontSize: 28,
                letterSpacing: 1,
                textAlign: 'center',
              }}
            >
              {t('party.shakeHeadline').toUpperCase()}
            </Text>
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'DMSans_400Regular',
                fontSize: 14,
                marginTop: 8,
                textAlign: 'center',
              }}
            >
              {t('party.shakeSubhead')}
            </Text>
          </View>

          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 90 }}>🤝</Text>
            <Text
              style={{
                color: colors.cherry,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 48,
                letterSpacing: 2,
                marginTop: 6,
              }}
            >
              {state.members.find((m) => m.id === me.id)?.shakeCount ?? 0}
            </Text>
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 11,
                letterSpacing: 2,
              }}
            >
              {t('party.yourShakes').toUpperCase()}
            </Text>
          </View>

          {isHost ? (
            <ChunkyButton
              label={t('party.reveal')}
              onPress={handleReveal}
              tone="cherry"
              size="xl"
              fullWidth
              leadingGlyph="🎲"
            />
          ) : (
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'DMSans_400Regular',
                fontSize: 13,
                textAlign: 'center',
              }}
            >
              {t('party.shakeWaiting')}
            </Text>
          )}
        </View>
      ) : null}

      {screen === 'reveal' && state ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Dice3D ref={diceRef} glyphs={['🎉', '🏆', '🍕', '🍣', '🌮', '🎲']} size={140} idle={false} />
          <Text
            style={{
              color: colors.mint,
              fontFamily: 'SpaceMono_700Bold',
              fontSize: 11,
              letterSpacing: 3,
              marginTop: 20,
            }}
          >
            {t('party.winnerKicker').toUpperCase()}
          </Text>
          <Text
            style={{
              color: colors.bone,
              fontFamily: 'Unbounded_900Black',
              fontSize: 36,
              letterSpacing: 0.5,
              textAlign: 'center',
              marginTop: 4,
            }}
          >
            {state.winnerName?.toUpperCase() ?? '—'}
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontFamily: 'DMSans_400Regular',
              fontSize: 14,
              marginTop: 8,
              textAlign: 'center',
            }}
          >
            {t('party.winnerSubhead')}
          </Text>
          <View style={{ height: 32 }} />
          <ChunkyButton
            label={t('party.newRoom')}
            onPress={handleLeave}
            tone="cherry"
            size="lg"
            fullWidth
            leadingGlyph="🎲"
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function PartyField({
  label,
  value,
  onChangeText,
  placeholder,
  maxLength,
  autoCapitalize,
  centered = false,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  autoCapitalize?: 'none' | 'characters' | 'words' | 'sentences';
  centered?: boolean;
}) {
  return (
    <View>
      <Text
        style={{
          color: colors.mustard,
          fontFamily: 'SpaceMono_700Bold',
          fontSize: 11,
          letterSpacing: 3,
          marginBottom: 8,
        }}
      >
        {label.toUpperCase()}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize ?? 'sentences'}
        style={{
          backgroundColor: colors.surface,
          borderWidth: 2,
          borderColor: colors.edgeHi,
          borderRadius: 18,
          paddingHorizontal: 18,
          paddingVertical: 16,
          color: colors.bone,
          fontFamily: centered ? 'Unbounded_900Black' : 'DMSans_400Regular',
          fontSize: centered ? 36 : 18,
          letterSpacing: centered ? 12 : 0.3,
          textAlign: centered ? 'center' : 'left',
        }}
      />
    </View>
  );
}
