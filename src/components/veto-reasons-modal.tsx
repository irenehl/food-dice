import React from 'react';
import { View, Text, Modal, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { VetoReason } from '@/types';
import { colors } from '@/theme/tokens';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

interface VetoReasonsModalProps {
  visible: boolean;
  onDismiss: () => void;
  onPick: (reason: VetoReason | null) => void;
}

const REASONS: { id: VetoReason; glyph: string; i18nKey: string; tone: string }[] = [
  { id: 'too_far', glyph: '🛣️', i18nKey: 'veto.tooFar', tone: colors.mustard },
  { id: 'wrong_vibe', glyph: '🤷', i18nKey: 'veto.wrongVibe', tone: colors.bone },
  { id: 'just_ate_there', glyph: '😋', i18nKey: 'veto.justAteThere', tone: colors.mint },
  { id: 'too_pricey', glyph: '💸', i18nKey: 'veto.tooPricey', tone: colors.cherry },
];

export default function VetoReasonsModal({ visible, onDismiss, onPick }: VetoReasonsModalProps) {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onDismiss}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.7)',
          justifyContent: 'flex-end',
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onDismiss} accessibilityLabel="dismiss" />
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            padding: 24,
            borderTopWidth: 1,
            borderColor: colors.edgeHi,
          }}
        >
          <View
            style={{
              alignSelf: 'center',
              width: 44,
              height: 4,
              borderRadius: 4,
              backgroundColor: colors.edgeHi,
              marginBottom: 18,
            }}
          />
          <Text
            style={{
              color: colors.bone,
              fontFamily: 'Unbounded_900Black',
              fontSize: 22,
              letterSpacing: 1,
              marginBottom: 6,
            }}
          >
            {t('veto.title').toUpperCase()}
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontFamily: 'DMSans_400Regular',
              fontSize: 14,
              marginBottom: 18,
            }}
          >
            {t('veto.subtitle')}
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {REASONS.map((r) => (
              <Pressable
                key={r.id}
                onPress={() => {
                  haptic('tap');
                  onPick(r.id);
                }}
                style={({ pressed }) => ({
                  flexBasis: '47%',
                  flexGrow: 1,
                  padding: 16,
                  borderRadius: 20,
                  backgroundColor: colors.surfaceMuted,
                  borderWidth: 2,
                  borderColor: r.tone,
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ translateY: pressed ? 2 : 0 }],
                })}
                accessibilityRole="button"
                accessibilityLabel={t(r.i18nKey)}
              >
                <Text style={{ fontSize: 28, marginBottom: 6 }}>{r.glyph}</Text>
                <Text
                  style={{
                    color: colors.bone,
                    fontFamily: 'Unbounded_700Bold',
                    fontSize: 13,
                    letterSpacing: 0.6,
                  }}
                >
                  {t(r.i18nKey).toUpperCase()}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={() => {
              haptic('tap');
              onPick(null);
            }}
            style={({ pressed }) => ({
              marginTop: 20,
              alignSelf: 'center',
              paddingVertical: 12,
              paddingHorizontal: 24,
              opacity: pressed ? 0.6 : 1,
            })}
            accessibilityRole="button"
          >
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 12,
                letterSpacing: 2,
              }}
            >
              {t('veto.skipReason').toUpperCase()}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
