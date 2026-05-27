import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import MoodDeck from '@/components/mood-deck';
import CustomCravingsSheet from '@/components/custom-cravings-sheet';
import ChunkyButton from '@/components/chunky-button';
import Dice3D from '@/components/dice-3d';
import { colors } from '@/theme/tokens';
import { dicedGlyphsForMoods } from '@/constants/moods';
import { useShake } from '@/hooks/use-shake';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

interface SetupMoodProps {
  moods: string[];
  customCravings: string[];
  onMoodsChange: (moods: string[]) => void;
  onCustomCravingsChange: (cravings: string[]) => void;
  onNext: () => void;
  onOpenHistory?: () => void;
}

export default function SetupMoodScreen({
  moods,
  customCravings,
  onMoodsChange,
  onCustomCravingsChange,
  onNext,
  onOpenHistory,
}: SetupMoodProps) {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const [sheetOpen, setSheetOpen] = useState(false);

  const canContinue = moods.length > 0 || customCravings.length > 0;

  const toggleMood = useCallback(
    (id: string) => {
      if (moods.includes(id)) {
        onMoodsChange(moods.filter((m) => m !== id));
      } else {
        onMoodsChange([...moods, id]);
      }
    },
    [moods, onMoodsChange]
  );

  // Shake to advance once cravings selected.
  useShake(
    () => {
      if (canContinue) {
        haptic('land');
        onNext();
      }
    },
    { enabled: canContinue }
  );

  const glyphs = dicedGlyphsForMoods(moods, customCravings);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28, paddingTop: 12 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              backgroundColor: colors.cherry,
              borderRadius: 6,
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
              {t('appName').toUpperCase()}
            </Text>
          </View>
          {onOpenHistory ? (
            <Pressable
              onPress={onOpenHistory}
              accessibilityRole="button"
              accessibilityLabel={t('nav.history')}
              hitSlop={10}
            >
              <Text
                style={{
                  color: colors.textMuted,
                  fontFamily: 'SpaceMono_700Bold',
                  fontSize: 12,
                  letterSpacing: 2,
                }}
              >
                {t('nav.history').toUpperCase()} →
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={{ alignItems: 'center', marginVertical: 10 }}>
          <Dice3D glyphs={glyphs} size={120} idle />
        </View>

        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 11,
            letterSpacing: 3,
            marginTop: 6,
          }}
        >
          {t('mood.step').toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.bone,
            fontFamily: 'Unbounded_900Black',
            fontSize: 32,
            lineHeight: 36,
            letterSpacing: 0.5,
            marginTop: 4,
          }}
        >
          {t('mood.headline').toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: 'DMSans_400Regular',
            fontSize: 14,
            marginTop: 8,
            marginBottom: 18,
          }}
        >
          {t('mood.subhead')}
        </Text>

        <MoodDeck selected={moods} onToggle={toggleMood} />

        <Pressable
          onPress={() => setSheetOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t('mood.customCta')}
          style={({ pressed }) => ({
            marginTop: 8,
            paddingVertical: 14,
            paddingHorizontal: 14,
            borderRadius: 16,
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderColor: colors.edgeHi,
            borderStyle: 'dashed',
            opacity: pressed ? 0.7 : 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          })}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: colors.bone,
                fontFamily: 'Unbounded_700Bold',
                fontSize: 14,
                letterSpacing: 0.8,
              }}
            >
              {t('mood.customCta').toUpperCase()}
            </Text>
            {customCravings.length > 0 ? (
              <Text
                style={{
                  color: colors.mint,
                  fontFamily: 'SpaceMono_700Bold',
                  fontSize: 11,
                  letterSpacing: 1,
                  marginTop: 4,
                }}
                numberOfLines={1}
              >
                {customCravings.map((c) => c.toUpperCase()).join(' · ')}
              </Text>
            ) : (
              <Text
                style={{
                  color: colors.textMuted,
                  fontFamily: 'DMSans_400Regular',
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                {t('mood.customHelper')}
              </Text>
            )}
          </View>
          <Text style={{ color: colors.bone, fontSize: 22, marginLeft: 10 }}>+</Text>
        </Pressable>

        <Text
          style={{
            color: colors.textSubtle,
            fontFamily: 'SpaceMono_400Regular',
            fontSize: 11,
            textAlign: 'center',
            marginTop: 16,
            letterSpacing: 1,
          }}
        >
          {t('mood.shakeHint').toUpperCase()}
        </Text>
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 6 }}>
        <ChunkyButton
          label={canContinue ? t('mood.next') : t('mood.nextDisabled')}
          onPress={onNext}
          tone="cherry"
          size="xl"
          disabled={!canContinue}
          fullWidth
          trailingGlyph="→"
        />
      </View>

      <CustomCravingsSheet
        visible={sheetOpen}
        initial={customCravings}
        onDismiss={() => setSheetOpen(false)}
        onSave={(c) => {
          onCustomCravingsChange(c);
          setSheetOpen(false);
        }}
      />
    </SafeAreaView>
  );
}
