import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import SetupMoodScreen from '@/screens/setup-mood';
import SetupWhereScreen from '@/screens/setup-where';
import VerdictScreen from '@/screens/verdict-screen';
import RollTheater from '@/components/roll-theater';
import { useRestaurantSearch } from '@/hooks/use-restaurant-search';
import { Location, VetoReason } from '@/types';
import { dicedGlyphsForMoods } from '@/constants/moods';
import { colors, ROLL_DURATION_MS } from '@/theme/tokens';

type Phase = 'mood' | 'where' | 'rolling' | 'verdict';

interface HomeScreenProps {
  onOpenHistory?: () => void;
}

/**
 * Orchestrates the four-step flow: mood -> where -> rolling theater -> verdict.
 * Each phase is its own screen; the search hook holds all shared state.
 */
export default function HomeScreen({ onOpenHistory }: HomeScreenProps = {}) {
  const [phase, setPhase] = useState<Phase>('mood');
  const rollDoneRef = useRef(false);

  const {
    moods,
    setMoods,
    customCravings,
    setCustomCravings,
    distanceKm,
    setDistanceKm,
    location,
    setLocation,
    selectedRestaurant,
    searchPool,
    candidateCount,
    vetoCountThisRoll,
    rolledAt,
    isLoading,
    isLoadingLocation,
    banner,
    dismissBanner,
    beginRoll,
    pickWinnerFromPool,
    rollAgain,
    changeFilters,
  } = useRestaurantSearch();

  const handleNextFromMood = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPhase('where');
  }, []);

  const handleBackToMood = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setPhase('mood');
  }, []);

  const handleRoll = useCallback(async () => {
    rollDoneRef.current = false;
    const ok = await beginRoll();
    if (!ok) return;
    setPhase('rolling');
  }, [beginRoll]);

  const handleChangeFilters = useCallback(() => {
    changeFilters();
    setPhase('mood');
    rollDoneRef.current = false;
  }, [changeFilters]);

  const handleRollAgain = useCallback(async () => {
    rollDoneRef.current = false;
    setPhase('rolling');
    await rollAgain();
  }, [rollAgain]);

  const handleVetoed = useCallback(
    async (_reason: VetoReason | null) => {
      rollDoneRef.current = false;
      setPhase('rolling');
      await rollAgain();
    },
    [rollAgain]
  );

  const handleLocationChange = useCallback(
    (loc: Location | null) => {
      setLocation(loc);
    },
    [setLocation]
  );

  // Once a pool is loaded and we're in the rolling phase, kick off the theater
  // animation. When it lands, the theater calls onLanded which transitions us.
  useEffect(() => {
    if (phase !== 'rolling') return;
    if (!searchPool?.length) return;
    rollDoneRef.current = false;
    const id = setTimeout(() => {
      if (rollDoneRef.current) return;
      rollDoneRef.current = true;
      if (!selectedRestaurant) {
        pickWinnerFromPool(searchPool);
      }
    }, ROLL_DURATION_MS - 100);
    return () => clearTimeout(id);
  }, [phase, searchPool, pickWinnerFromPool, selectedRestaurant]);

  if (phase === 'rolling' && searchPool?.length) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />
        <RollTheater
          candidateCount={searchPool.length}
          glyphs={dicedGlyphsForMoods(moods, customCravings)}
          onLanded={() => setPhase('verdict')}
        />
      </SafeAreaView>
    );
  }

  if (phase === 'verdict' && selectedRestaurant) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <VerdictScreen
          restaurant={selectedRestaurant}
          candidateCount={candidateCount}
          vetoCount={vetoCountThisRoll}
          cravings={[
            ...moods,
            ...customCravings,
          ]}
          rolledAt={rolledAt}
          onRollAgain={handleRollAgain}
          onChangeFilters={handleChangeFilters}
          onVetoed={handleVetoed}
        />
      </View>
    );
  }

  if (phase === 'where') {
    return (
      <SetupWhereScreen
        location={location}
        isLoadingLocation={isLoadingLocation}
        distanceKm={distanceKm}
        onLocationChange={handleLocationChange}
        onDistanceChange={setDistanceKm}
        onBack={handleBackToMood}
        onRoll={handleRoll}
        isRollLoading={isLoading}
        banner={banner}
        onDismissBanner={dismissBanner}
      />
    );
  }

  return (
    <SetupMoodScreen
      moods={moods}
      customCravings={customCravings}
      onMoodsChange={setMoods}
      onCustomCravingsChange={setCustomCravings}
      onNext={handleNextFromMood}
      onOpenHistory={onOpenHistory}
    />
  );
}
