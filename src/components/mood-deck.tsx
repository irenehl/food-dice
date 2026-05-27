import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { MOODS, type Mood } from '@/constants/moods';
import { colors } from '@/theme/tokens';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

interface MoodDeckProps {
  selected: string[];
  onToggle: (moodId: string) => void;
  /** Max moods you can pick. Defaults to 3. */
  max?: number;
}

const ACCENT: Record<Mood['accent'], string> = {
  cherry: colors.cherry,
  mustard: colors.mustard,
  mint: colors.mint,
  bone: colors.bone,
};

export default function MoodDeck({ selected, onToggle, max = 3 }: MoodDeckProps) {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();

  const handleTap = useCallback(
    (id: string) => {
      const already = selected.includes(id);
      if (!already && selected.length >= max) {
        haptic('veto');
        return;
      }
      haptic('tap');
      onToggle(id);
    },
    [selected, max, onToggle, haptic]
  );

  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
        {MOODS.map((mood) => {
          const active = selected.includes(mood.id);
          return (
            <MoodCard
              key={mood.id}
              mood={mood}
              active={active}
              label={t(mood.i18nKey)}
              onPress={() => handleTap(mood.id)}
            />
          );
        })}
      </View>
      <Text
        style={{
          color: colors.textMuted,
          fontFamily: 'SpaceMono_400Regular',
          fontSize: 11,
          textAlign: 'center',
          marginTop: 12,
          letterSpacing: 1,
        }}
      >
        {t('mood.helper', { current: selected.length, max })}
      </Text>
    </View>
  );
}

function MoodCard({
  mood,
  active,
  label,
  onPress,
}: {
  mood: Mood;
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  const accent = ACCENT[mood.accent];
  const press = useSharedValue(0);
  const rotate = useSharedValue(active ? -2 : 0);

  React.useEffect(() => {
    rotate.value = withSpring(active ? -2 : 0, { damping: 12, stiffness: 200 });
  }, [active, rotate]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.value }, { rotate: `${rotate.value}deg` }],
  }));

  return (
    <View style={{ width: '50%', paddingHorizontal: 6, marginBottom: 12 }}>
      <View style={{ position: 'relative' }}>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 5,
            bottom: -5,
            borderRadius: 22,
            backgroundColor: active ? accent : colors.edge,
          }}
        />
        <Animated.View style={cardStyle}>
          <Pressable
            onPress={onPress}
            onPressIn={() => {
              press.value = withTiming(4, { duration: 80 });
            }}
            onPressOut={() => {
              press.value = withSequence(
                withTiming(0, { duration: 100 }),
                withSpring(0, { damping: 10, stiffness: 200 })
              );
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            style={{
              height: 130,
              borderRadius: 22,
              padding: 16,
              justifyContent: 'space-between',
              backgroundColor: active ? colors.bone : colors.surface,
              borderWidth: 2,
              borderColor: active ? accent : colors.edgeHi,
            }}
          >
            <Text style={{ fontSize: 38 }}>{mood.glyph}</Text>
            <Text
              style={{
                color: active ? colors.bg : colors.bone,
                fontFamily: 'Unbounded_700Bold',
                fontSize: 14,
                letterSpacing: 0.5,
              }}
              numberOfLines={2}
            >
              {label.toUpperCase()}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}
