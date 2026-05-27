import React, { useEffect, useRef, useState } from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Dice3D, { type Dice3DHandle } from '@/components/dice-3d';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';
import { colors, ROLL_DURATION_MS } from '@/theme/tokens';

interface RollTheaterProps {
  candidateCount: number;
  /** Glyphs picked from the user's mood/cravings to decorate the die. */
  glyphs: string[];
  /** Called when the tumble lands. The parent navigates to verdict. */
  onLanded: () => void;
}

export default function RollTheater({ candidateCount, glyphs, onLanded }: RollTheaterProps) {
  const { t } = useTranslation();
  const diceRef = useRef<Dice3DHandle>(null);
  const haptic = useHapticsPattern();
  const [tickerCount, setTickerCount] = useState(candidateCount);

  const vignettePulse = useSharedValue(0);

  useEffect(() => {
    vignettePulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 700, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [vignettePulse]);

  useEffect(() => {
    let cancelled = false;
    const tickerEvery = Math.max(40, Math.floor(ROLL_DURATION_MS / Math.max(candidateCount, 12)));
    const tickerStop = ROLL_DURATION_MS - 200;
    const startedAt = Date.now();
    const interval = setInterval(() => {
      if (cancelled) return;
      const elapsed = Date.now() - startedAt;
      if (elapsed >= tickerStop) {
        setTickerCount(1);
        clearInterval(interval);
        return;
      }
      const progress = elapsed / tickerStop;
      const remaining = Math.max(1, Math.floor(candidateCount * (1 - progress)));
      setTickerCount(remaining);
    }, tickerEvery);

    haptic('tick');
    const tickPattern = setInterval(() => {
      if (cancelled) return;
      haptic('tick');
    }, 180);

    diceRef.current?.roll(ROLL_DURATION_MS).then(() => {
      if (cancelled) return;
      haptic('land');
      setTickerCount(1);
      setTimeout(onLanded, 350);
    });

    return () => {
      cancelled = true;
      clearInterval(interval);
      clearInterval(tickPattern);
    };
  }, [candidateCount, haptic, onLanded]);

  const vignetteStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + vignettePulse.value * 0.35,
  }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.cherry,
            opacity: 0.05,
          },
          vignetteStyle,
        ]}
      />
      <View style={{ alignItems: 'center', marginBottom: 28 }}>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 12,
            letterSpacing: 3,
            marginBottom: 6,
          }}
        >
          {t('roll.considering').toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.cherry,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 64,
            letterSpacing: 2,
          }}
        >
          {String(tickerCount).padStart(2, '0')}
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 12,
            letterSpacing: 3,
            marginTop: -4,
          }}
        >
          {t('roll.spots').toUpperCase()}
        </Text>
      </View>

      <Dice3D ref={diceRef} glyphs={glyphs} size={190} idle={false} />

      <Text
        style={{
          color: colors.bone,
          fontFamily: 'Unbounded_900Black',
          fontSize: 24,
          letterSpacing: 1.2,
          marginTop: 36,
        }}
      >
        {t('roll.title').toUpperCase()}
      </Text>
      <Text
        style={{
          color: colors.textMuted,
          fontFamily: 'DMSans_400Regular',
          fontSize: 14,
          marginTop: 6,
        }}
      >
        {t('roll.holdYourBreath')}
      </Text>
    </View>
  );
}
