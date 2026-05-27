import React, { useCallback } from 'react';
import {
  Pressable,
  Text,
  View,
  ActivityIndicator,
  type AccessibilityRole,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, hardShadow } from '@/theme/tokens';

type Tone = 'cherry' | 'mustard' | 'mint' | 'bone' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg' | 'xl';

interface ChunkyButtonProps {
  label: string;
  onPress: () => void;
  tone?: Tone;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  leadingGlyph?: string;
  trailingGlyph?: string;
  style?: StyleProp<ViewStyle>;
}

const TONE_FG: Record<Tone, string> = {
  cherry: colors.bone,
  mustard: colors.bg,
  mint: colors.bg,
  bone: colors.bg,
  outline: colors.bone,
  ghost: colors.bone,
};

const TONE_BG: Record<Tone, string> = {
  cherry: colors.cherry,
  mustard: colors.mustard,
  mint: colors.mint,
  bone: colors.bone,
  outline: 'transparent',
  ghost: 'transparent',
};

const TONE_SHADOW: Record<Tone, string> = {
  cherry: hardShadow.cherry,
  mustard: hardShadow.mustard,
  mint: hardShadow.mint,
  bone: hardShadow.bone,
  outline: hardShadow.bone,
  ghost: 'transparent',
};

const SIZE_STYLE: Record<Size, { paddingX: number; height: number; font: number; offset: number; radius: number }> = {
  sm: { paddingX: 16, height: 44, font: 14, offset: 3, radius: 16 },
  md: { paddingX: 20, height: 52, font: 15, offset: 4, radius: 20 },
  lg: { paddingX: 24, height: 60, font: 17, offset: 5, radius: 24 },
  xl: { paddingX: 28, height: 72, font: 20, offset: 6, radius: 28 },
};

/**
 * Chunky, tactile button with a hard-offset shadow that "presses in" on touch.
 * The shadow is a second View underneath the surface; on press we translate the
 * surface to meet the shadow, simulating a physical button depression.
 */
export default function ChunkyButton({
  label,
  onPress,
  tone = 'cherry',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityRole = 'button',
  leadingGlyph,
  trailingGlyph,
  style,
}: ChunkyButtonProps) {
  const s = SIZE_STYLE[size];
  const bg = TONE_BG[tone];
  const fg = TONE_FG[tone];
  const shadowColor = TONE_SHADOW[tone];
  const isInteractive = !loading && !disabled;
  const isOutline = tone === 'outline';
  const isGhost = tone === 'ghost';

  const handlePress = useCallback(() => {
    if (!isInteractive) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onPress();
  }, [isInteractive, onPress]);

  return (
    <View
      style={[
        {
          position: 'relative',
          height: s.height + s.offset,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
    >
      {!isGhost && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: s.offset,
            height: s.height,
            backgroundColor: shadowColor,
            borderRadius: s.radius,
          }}
        />
      )}
      <Pressable
        onPress={handlePress}
        disabled={!isInteractive}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: !isInteractive }}
        style={({ pressed }) => ({
          height: s.height,
          minWidth: s.height,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          borderRadius: s.radius,
          backgroundColor: bg,
          borderWidth: isOutline ? 2 : 0,
          borderColor: isOutline ? colors.bone : 'transparent',
          paddingHorizontal: s.paddingX,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          transform: [{ translateY: pressed && isInteractive ? s.offset : 0 }],
        })}
      >
        {loading ? (
          <ActivityIndicator color={fg} />
        ) : (
          <>
            {leadingGlyph ? (
              <Text
                numberOfLines={1}
                style={{
                  color: fg,
                  fontSize: s.font + 2,
                  marginRight: 10,
                  includeFontPadding: false,
                }}
              >
                {leadingGlyph}
              </Text>
            ) : null}
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={{
                color: fg,
                fontSize: s.font,
                fontFamily: 'Unbounded_700Bold',
                letterSpacing: 1.2,
                flexShrink: 1,
                minWidth: 0,
                textAlign: 'center',
                includeFontPadding: false,
              }}
            >
              {label.toUpperCase()}
            </Text>
            {trailingGlyph ? (
              <Text
                numberOfLines={1}
                style={{
                  color: fg,
                  fontSize: s.font + 2,
                  marginLeft: 10,
                  includeFontPadding: false,
                }}
              >
                {trailingGlyph}
              </Text>
            ) : null}
          </>
        )}
      </Pressable>
    </View>
  );
}
