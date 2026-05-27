import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  Alert,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  withSpring,
  withSequence,
  runOnJS,
  cancelAnimation,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import ChunkyButton from '@/components/chunky-button';
import WhyLine from '@/components/why-line';
import VetoReasonsModal from '@/components/veto-reasons-modal';
import ShareCard from '@/components/share-card';
import { Restaurant, VetoReason } from '@/types';
import { colors } from '@/theme/tokens';
import { buildPhotoUrl } from '@/services/photos';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';
import { useSaved } from '@/hooks/use-saved';
import { useHistory } from '@/hooks/use-history';
import { useVetoLearning } from '@/hooks/use-veto-learning';

const { width: SCREEN_W } = Dimensions.get('window');
const SWIPE_VETO_THRESHOLD = SCREEN_W * 0.3;

interface VerdictScreenProps {
  restaurant: Restaurant;
  candidateCount: number;
  vetoCount: number;
  cravings: string[];
  rolledAt: number;
  onRollAgain: () => void;
  onChangeFilters: () => void;
  onVetoed: (reason: VetoReason | null) => void;
}

function priceGlyph(level?: 1 | 2 | 3 | 4): string {
  if (!level) return '—';
  return '$'.repeat(level);
}

function queryPlaceIdForUniversalMaps(placeId: string): string {
  return placeId.startsWith('places/') ? placeId.slice('places/'.length) : placeId;
}

export default function VerdictScreen({
  restaurant,
  candidateCount,
  vetoCount,
  cravings,
  rolledAt,
  onRollAgain,
  onChangeFilters,
  onVetoed,
}: VerdictScreenProps) {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const { save, unsave, favorites } = useSaved();
  const { log: logHistory, markOpened } = useHistory();
  const { veto } = useVetoLearning();

  const [vetoModalOpen, setVetoModalOpen] = useState(false);
  const shareCardRef = useRef<View>(null);

  const isSaved = favorites.some((f) => f.placeId === restaurant.place_id);
  const photoUrl = buildPhotoUrl(restaurant.photoName, { maxHeightPx: 1600 });

  const cardX = useSharedValue(0);
  const cardRot = useSharedValue(0);
  const cardOpacity = useSharedValue(0);
  const nameTranslateY = useSharedValue(40);
  const statsOpacity = useSharedValue(0);
  const stampScale = useSharedValue(0);

  useEffect(() => {
    cardOpacity.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) });
    nameTranslateY.value = withDelay(150, withSpring(0, { damping: 12, stiffness: 140 }));
    statsOpacity.value = withDelay(380, withTiming(1, { duration: 400 }));
    haptic('win');

    logHistory({
      placeId: restaurant.place_id,
      name: restaurant.name,
      cravings,
    }).catch(() => {});

    return () => {
      cancelAnimation(cardX);
      cancelAnimation(cardRot);
    };
  }, [
    restaurant.place_id,
    restaurant.name,
    cardOpacity,
    nameTranslateY,
    statsOpacity,
    cardX,
    cardRot,
    cravings,
    haptic,
    logHistory,
  ]);

  const flashStamp = useCallback(() => {
    stampScale.value = withSequence(
      withTiming(1.2, { duration: 120, easing: Easing.out(Easing.cubic) }),
      withSpring(1, { damping: 6, stiffness: 220 })
    );
  }, [stampScale]);

  const openInMaps = useCallback(async () => {
    const query = `${restaurant.geometry.location.lat},${restaurant.geometry.location.lng}`;
    const placeId = queryPlaceIdForUniversalMaps(restaurant.place_id);
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      query
    )}&query_place_id=${encodeURIComponent(placeId)}`;
    try {
      await Linking.openURL(url);
      await markOpened(restaurant.place_id, rolledAt);
    } catch {
      Alert.alert(t('errors.title'), t('verdict.mapsError'));
    }
  }, [restaurant, rolledAt, markOpened, t]);

  const toggleSave = useCallback(async () => {
    if (isSaved) {
      await unsave(restaurant.place_id);
      haptic('tap');
    } else {
      await save(restaurant);
      haptic('win');
      flashStamp();
    }
  }, [isSaved, restaurant, save, unsave, haptic, flashStamp]);

  const handleVeto = useCallback(() => {
    haptic('veto');
    setVetoModalOpen(true);
  }, [haptic]);

  const pickVetoReason = useCallback(
    async (reason: VetoReason | null) => {
      setVetoModalOpen(false);
      if (reason) {
        await veto(restaurant.place_id, reason);
      }
      onVetoed(reason);
    },
    [restaurant.place_id, veto, onVetoed]
  );

  const handleShare = useCallback(async () => {
    try {
      if (!shareCardRef.current) return;
      haptic('tap');
      const uri = await captureRef(shareCardRef, {
        format: 'png',
        quality: 0.95,
        result: 'tmpfile',
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { dialogTitle: t('verdict.shareTitle') });
      }
    } catch (e) {
      console.error('Share error:', e);
    }
  }, [haptic, t]);

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((e) => {
      cardX.value = e.translationX;
      cardRot.value = (e.translationX / SCREEN_W) * 12;
    })
    .onEnd((e) => {
      if (e.translationX < -SWIPE_VETO_THRESHOLD) {
        cardX.value = withTiming(-SCREEN_W * 1.5, { duration: 280 });
        cardRot.value = withTiming(-24, { duration: 280 });
        runOnJS(handleVeto)();
      } else {
        cardX.value = withSpring(0, { damping: 14, stiffness: 200 });
        cardRot.value = withSpring(0, { damping: 14, stiffness: 200 });
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [
      { translateX: cardX.value },
      { rotate: `${cardRot.value}deg` },
    ],
  }));

  const nameStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: nameTranslateY.value }],
  }));

  const statsStyle = useAnimatedStyle(() => ({ opacity: statsOpacity.value }));

  const stampStyle = useAnimatedStyle(() => ({
    transform: [{ scale: stampScale.value }],
    opacity: stampScale.value,
  }));

  const vetoStampStyle = useAnimatedStyle(() => ({
    opacity: cardX.value < -40 ? Math.min(1, -cardX.value / SWIPE_VETO_THRESHOLD) : 0,
    transform: [{ rotate: '-18deg' }, { scale: cardX.value < -40 ? Math.min(1.2, 0.8 + -cardX.value / SCREEN_W) : 0.8 }],
  }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <GestureDetector gesture={swipeGesture}>
        <Animated.View style={[{ flex: 1 }, cardStyle]}>
          {/* Hero photo */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '70%' }}>
            {photoUrl ? (
              <Image
                source={{ uri: photoUrl }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={250}
              />
            ) : (
              <View style={{ width: '100%', height: '100%', backgroundColor: colors.surface }}>
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 84, opacity: 0.4 }}>🍽️</Text>
                </View>
              </View>
            )}
            <LinearGradient
              colors={['rgba(14,11,10,0)', 'rgba(14,11,10,0.5)', colors.bg]}
              locations={[0, 0.5, 1]}
              style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '70%' }}
            />
            <LinearGradient
              colors={['rgba(14,11,10,0.85)', 'rgba(14,11,10,0)']}
              locations={[0, 0.4]}
              style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 120 }}
            />
          </View>

          {/* Veto swipe stamp */}
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 120,
                right: 24,
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderWidth: 4,
                borderColor: colors.cherry,
                borderRadius: 10,
                backgroundColor: 'rgba(14,11,10,0.6)',
              },
              vetoStampStyle,
            ]}
          >
            <Text
              style={{
                color: colors.cherry,
                fontFamily: 'Unbounded_900Black',
                fontSize: 32,
                letterSpacing: 2,
              }}
            >
              NOPE
            </Text>
          </Animated.View>

          <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 }}>
              <View
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  backgroundColor: colors.cherry,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: colors.bone,
                    fontFamily: 'SpaceMono_700Bold',
                    fontSize: 11,
                    letterSpacing: 3,
                  }}
                >
                  {t('verdict.tonight').toUpperCase()}
                </Text>
              </View>
              <Pressable
                onPress={onChangeFilters}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('verdict.changeFilters')}
                style={({ pressed }) => ({
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderWidth: 1,
                  borderColor: colors.edgeHi,
                  borderRadius: 8,
                  opacity: pressed ? 0.6 : 1,
                  backgroundColor: 'rgba(14,11,10,0.5)',
                })}
              >
                <Text
                  style={{
                    color: colors.bone,
                    fontFamily: 'SpaceMono_700Bold',
                    fontSize: 11,
                    letterSpacing: 2,
                  }}
                >
                  {t('verdict.filters').toUpperCase()}
                </Text>
              </Pressable>
            </View>

            <View style={{ flex: 1 }} />

            <View style={{ paddingHorizontal: 20, paddingBottom: 24 }}>
              <Animated.View style={nameStyle}>
                <Text
                  style={{
                    color: colors.bone,
                    fontFamily: 'Unbounded_900Black',
                    fontSize: 38,
                    lineHeight: 42,
                    letterSpacing: 0.5,
                    marginBottom: 8,
                  }}
                  numberOfLines={3}
                >
                  {restaurant.name.toUpperCase()}
                </Text>
                <Text
                  style={{
                    color: colors.textMuted,
                    fontFamily: 'DMSans_400Regular',
                    fontSize: 14,
                    lineHeight: 20,
                    marginBottom: 14,
                  }}
                  numberOfLines={2}
                >
                  {restaurant.formatted_address}
                </Text>
              </Animated.View>

              <Animated.View style={statsStyle}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    marginBottom: 14,
                  }}
                >
                  {restaurant.rating ? (
                    <Stat label={`${restaurant.rating.toFixed(1)}★`} tone={colors.mustard} />
                  ) : null}
                  {restaurant.distance != null ? (
                    <Stat label={`${restaurant.distance} KM`} tone={colors.bone} />
                  ) : null}
                  <Stat label={priceGlyph(restaurant.priceLevel)} tone={colors.mint} />
                  {restaurant.openNow !== undefined ? (
                    <Stat
                      label={restaurant.openNow ? t('verdict.openNow').toUpperCase() : t('verdict.closedNow').toUpperCase()}
                      tone={restaurant.openNow ? colors.mint : colors.cherry}
                    />
                  ) : null}
                </View>

                <WhyLine restaurant={restaurant} />

                <View style={{ flexDirection: 'row', marginTop: 22, gap: 10 }}>
                  <ChunkyButton
                    label={t('verdict.open')}
                    onPress={openInMaps}
                    tone="cherry"
                    size="lg"
                    fullWidth
                    leadingGlyph="↗"
                    style={{ flex: 1 }}
                  />
                  <ChunkyButton
                    label={isSaved ? t('verdict.saved') : t('verdict.save')}
                    onPress={toggleSave}
                    tone={isSaved ? 'mint' : 'outline'}
                    size="lg"
                    leadingGlyph={isSaved ? '✓' : '☆'}
                  />
                </View>

                <View style={{ flexDirection: 'row', marginTop: 10, gap: 10 }}>
                  <ChunkyButton
                    label={t('verdict.rollAgain')}
                    onPress={onRollAgain}
                    tone="mustard"
                    size="md"
                    fullWidth
                    leadingGlyph="🎲"
                    style={{ flex: 1 }}
                  />
                  <ChunkyButton
                    label={t('verdict.share')}
                    onPress={handleShare}
                    tone="outline"
                    size="md"
                    leadingGlyph="↗"
                  />
                  <ChunkyButton
                    label={t('verdict.veto')}
                    onPress={handleVeto}
                    tone="ghost"
                    size="md"
                    trailingGlyph="→"
                  />
                </View>

                <Text
                  style={{
                    color: colors.textSubtle,
                    fontFamily: 'SpaceMono_400Regular',
                    fontSize: 11,
                    textAlign: 'center',
                    marginTop: 14,
                    letterSpacing: 1,
                  }}
                >
                  {t('verdict.swipeHint').toUpperCase()}  ·  {t('verdict.vetoTally', { count: vetoCount, total: candidateCount })}
                </Text>
              </Animated.View>
            </View>
          </SafeAreaView>

          {/* "SAVED" stamp animation */}
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: 140,
                left: 24,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 10,
                borderWidth: 3,
                borderColor: colors.mint,
                backgroundColor: 'rgba(14,11,10,0.85)',
                transform: [{ rotate: '-12deg' }],
              },
              stampStyle,
            ]}
          >
            <Text
              style={{
                color: colors.mint,
                fontFamily: 'Unbounded_900Black',
                fontSize: 18,
                letterSpacing: 2,
              }}
            >
              {t('verdict.saved').toUpperCase()}
            </Text>
          </Animated.View>
        </Animated.View>
      </GestureDetector>

      {/* Offscreen share card (positioned far off-screen but rendered for capture) */}
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: -10000, left: -10000 }}
      >
        <ShareCard
          ref={shareCardRef}
          restaurant={restaurant}
          tagline={t('verdict.shareTagline')}
          footer={t('verdict.shareFooter')}
        />
      </View>

      <VetoReasonsModal
        visible={vetoModalOpen}
        onDismiss={() => {
          setVetoModalOpen(false);
        }}
        onPick={pickVetoReason}
      />
    </View>
  );
}

function Stat({ label, tone }: { label: string; tone: string }) {
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginRight: 8,
        marginBottom: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: tone,
        backgroundColor: 'rgba(14,11,10,0.6)',
      }}
    >
      <Text
        style={{
          color: tone,
          fontFamily: 'SpaceMono_700Bold',
          fontSize: 13,
          letterSpacing: 1.5,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
