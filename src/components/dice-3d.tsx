import React, { useEffect, useMemo, useImperativeHandle, forwardRef, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  withSpring,
  cancelAnimation,
} from 'react-native-reanimated';
import { colors } from '@/theme/tokens';

export interface Dice3DHandle {
  /** Kick off a tumble animation. Resolves when the die has landed. */
  roll: (durationMs?: number) => Promise<void>;
}

interface Dice3DProps {
  /** Cuisine glyphs (emoji or short string) cycled through faces during the tumble. */
  glyphs: string[];
  /** Glyph shown on landing. Defaults to the first glyph. */
  finalGlyph?: string;
  size?: number;
  /** When true the die idles with a subtle wobble. Suppressed during a roll. */
  idle?: boolean;
}

const FALLBACK = ['🍕', '🍣', '🌮', '🍔', '🍜', '🥗'];

function pickFaces(glyphs: string[]): string[] {
  const safe = glyphs.filter(Boolean);
  return safe.length > 0 ? safe : FALLBACK;
}

/**
 * Arcade-style tumbling die. Renders a single chunky face that rotates in three
 * axes while quickly cycling through cuisine glyphs to fake the cube tumble.
 * Lands with a settle bounce so the moment punches.
 */
const Dice3D = forwardRef<Dice3DHandle, Dice3DProps>(function Dice3D(
  { glyphs, finalGlyph, size = 180, idle = true },
  ref
) {
  const faces = useMemo(() => pickFaces(glyphs), [glyphs]);
  const [activeFaceIdx, setActiveFaceIdx] = useState(0);
  const cycleInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const rotX = useSharedValue(-12);
  const rotY = useSharedValue(18);
  const rotZ = useSharedValue(-4);
  const scale = useSharedValue(1);
  const idleTilt = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (!idle) return;
    idleTilt.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(-1, { duration: 1500, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    translateY.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(4, { duration: 1200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    return () => {
      cancelAnimation(idleTilt);
      cancelAnimation(translateY);
      idleTilt.value = 0;
      translateY.value = 0;
    };
  }, [idle, idleTilt, translateY]);

  useEffect(() => {
    return () => {
      if (cycleInterval.current) {
        clearInterval(cycleInterval.current);
        cycleInterval.current = null;
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    roll: (durationMs = 1800) =>
      new Promise<void>((resolve) => {
        cancelAnimation(idleTilt);
        cancelAnimation(translateY);
        idleTilt.value = 0;
        translateY.value = 0;

        // Cycle through glyphs at decreasing frequency as the die "settles".
        if (cycleInterval.current) clearInterval(cycleInterval.current);
        let tick = 0;
        const startInterval = 70;
        const endInterval = 220;
        let currentInterval = startInterval;

        const tickFn = () => {
          tick += 1;
          setActiveFaceIdx((i) => (i + 1) % faces.length);
          currentInterval = Math.min(
            endInterval,
            startInterval + (tick * (endInterval - startInterval)) / 18
          );
          if (cycleInterval.current) clearInterval(cycleInterval.current);
          cycleInterval.current = setInterval(tickFn, currentInterval);
        };
        cycleInterval.current = setInterval(tickFn, currentInterval);

        const tumbleX = 360 * 3 + Math.floor(Math.random() * 4) * 90;
        const tumbleY = 360 * 4 + Math.floor(Math.random() * 4) * 90;
        const tumbleZ = 180 * 2 + (Math.random() < 0.5 ? -1 : 1) * 90;

        rotX.value = -12;
        rotY.value = 18;
        rotZ.value = -4;
        rotX.value = withTiming(tumbleX, {
          duration: durationMs,
          easing: Easing.out(Easing.cubic),
        });
        rotY.value = withTiming(tumbleY, {
          duration: durationMs,
          easing: Easing.out(Easing.cubic),
        });
        rotZ.value = withSequence(
          withTiming(tumbleZ, {
            duration: durationMs * 0.85,
            easing: Easing.out(Easing.quad),
          }),
          withSpring(0, { damping: 8, stiffness: 220 })
        );
        scale.value = withSequence(
          withTiming(1.22, { duration: durationMs * 0.35, easing: Easing.out(Easing.quad) }),
          withTiming(0.9, { duration: durationMs * 0.35, easing: Easing.in(Easing.quad) }),
          withSpring(1, { damping: 7, stiffness: 200 })
        );
        translateY.value = withSequence(
          withTiming(-22, { duration: durationMs * 0.45, easing: Easing.out(Easing.quad) }),
          withTiming(8, { duration: durationMs * 0.35, easing: Easing.in(Easing.quad) }),
          withSpring(0, { damping: 8, stiffness: 220 })
        );

        const settleAt = setTimeout(() => {
          if (cycleInterval.current) {
            clearInterval(cycleInterval.current);
            cycleInterval.current = null;
          }
          if (finalGlyph) {
            const idx = faces.findIndex((g) => g === finalGlyph);
            setActiveFaceIdx(idx >= 0 ? idx : 0);
          }
          resolve();
        }, durationMs + 150);

        return () => clearTimeout(settleAt);
      }),
  }));

  const cubeStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { translateY: translateY.value },
      { rotateX: `${rotX.value + idleTilt.value * 3}deg` },
      { rotateY: `${rotY.value + idleTilt.value * 5}deg` },
      { rotateZ: `${rotZ.value}deg` },
      { scale: scale.value },
    ],
  }));

  return (
    <View
      style={{
        width: size + 60,
        height: size + 60,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: 12,
          width: size * 0.8,
          height: 14,
          borderRadius: 999,
          backgroundColor: '#000',
          opacity: 0.45,
          transform: [{ scaleX: 1 }],
        }}
      />
      <Animated.View style={[styles.face, { width: size, height: size }, cubeStyle]}>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: 'rgba(244,236,220,0.35)',
            top: 4,
            left: 4,
            right: 4,
            height: size * 0.18,
          }}
        />
        <Text style={{ fontSize: size * 0.55, lineHeight: size * 0.65 }}>
          {faces[activeFaceIdx % faces.length]}
        </Text>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            right: 10,
            bottom: 10,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 8,
            backgroundColor: colors.cherry,
          }}
        >
          <Text
            style={{
              color: colors.bone,
              fontFamily: 'SpaceMono_700Bold',
              fontSize: 11,
              letterSpacing: 1,
            }}
          >
            ROLL
          </Text>
        </View>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  face: {
    borderRadius: 26,
    backgroundColor: colors.bone,
    borderWidth: 4,
    borderColor: colors.cherry,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.55,
    shadowRadius: 16,
    elevation: 14,
  },
});

export default Dice3D;
