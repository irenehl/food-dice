import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, ScrollView, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { RADIUS_DETENTS_KM } from '@/constants/suggestions';
import { colors } from '@/theme/tokens';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

interface RadiusDialProps {
  km: number;
  onChange: (km: number) => void;
  width: number;
  /** Detent values in km. Defaults to RADIUS_DETENTS_KM. */
  detents?: readonly number[];
}

/**
 * Snappy horizontal dial of radius detents. Each detent is centered under the
 * fixed reticle at the dial center; haptic ticks fire as detents pass under.
 * Pure JS scroll, no Reanimated gesture handler — keeps the implementation
 * simple and avoids any layout-thrash on snap.
 */
export default function RadiusDial({
  km,
  onChange,
  width,
  detents = RADIUS_DETENTS_KM,
}: RadiusDialProps) {
  const haptic = useHapticsPattern();
  const scrollRef = useRef<ScrollView>(null);
  const lastIndexRef = useRef<number>(-1);
  const settledRef = useRef<boolean>(false);

  const itemWidth = 96;
  const padding = (width - itemWidth) / 2;

  const detentsArr = useMemo(() => detents.slice(), [detents]);

  useEffect(() => {
    if (!scrollRef.current) return;
    const idx = detentsArr.findIndex((d) => d === km);
    if (idx >= 0) {
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ x: idx * itemWidth, animated: false });
      });
    }
  }, [km, detentsArr, itemWidth]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / itemWidth);
    if (idx !== lastIndexRef.current && idx >= 0 && idx < detentsArr.length) {
      lastIndexRef.current = idx;
      if (settledRef.current) {
        haptic('detent');
      }
    }
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.max(0, Math.min(detentsArr.length - 1, Math.round(x / itemWidth)));
    const next = detentsArr[idx]!;
    settledRef.current = true;
    if (next !== km) {
      onChange(next);
    }
  };

  return (
    <View style={{ width, alignItems: 'center' }}>
      {/* Center reticle */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: width / 2 - 50,
          width: 100,
          borderLeftWidth: 2,
          borderRightWidth: 2,
          borderColor: colors.cherry,
          opacity: 0.35,
        }}
      />
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth}
        decelerationRate="fast"
        snapToAlignment="start"
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={32}
        onScrollBeginDrag={() => {
          settledRef.current = false;
          haptic('tap');
          settledRef.current = true;
        }}
        contentContainerStyle={{ paddingHorizontal: padding }}
      >
        {detentsArr.map((d) => {
          const active = d === km;
          return (
            <View
              key={d}
              style={{
                width: itemWidth,
                paddingVertical: 16,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  color: active ? colors.bone : colors.textMuted,
                  fontFamily: 'SpaceMono_700Bold',
                  fontSize: active ? 40 : 26,
                  letterSpacing: 1,
                }}
              >
                {d}
              </Text>
              <Text
                style={{
                  color: active ? colors.cherry : colors.textSubtle,
                  fontFamily: 'SpaceMono_700Bold',
                  fontSize: 11,
                  marginTop: -2,
                  letterSpacing: 2,
                }}
              >
                KM
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
