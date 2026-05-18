import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';

interface RollTheaterProps {
  candidateCount: number;
}

export default function RollTheater({ candidateCount }: RollTheaterProps) {
  const { t } = useTranslation();
  const spin = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.timing(spin, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.06,
            duration: 450,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0.94,
            duration: 450,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    spin.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [spin, scale]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View className="flex-1 items-center justify-center bg-app-bg px-6">
      <Animated.View
        style={{
          transform: [{ rotate }, { scale }],
        }}
        className="mb-8 h-28 w-28 items-center justify-center rounded-3xl bg-app-card shadow-lg shadow-app-text/10"
      >
        <Text className="font-display text-5xl" accessibilityLabel={t('roll.theaterDiceA11y')}>
          🎲
        </Text>
      </Animated.View>
      <Text className="font-display text-center text-2xl text-app-text">
        {t('roll.title')}
      </Text>
      <Text className="font-body mt-3 text-center text-base leading-relaxed text-app-textMuted">
        {t('roll.considered', { count: candidateCount })}
      </Text>
    </View>
  );
}
