import React, { useState } from 'react';
import { View, Text, Modal, TextInput, Pressable, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CUISINE_CHIPS } from '@/constants/suggestions';
import { colors } from '@/theme/tokens';
import ChunkyButton from '@/components/chunky-button';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

interface CustomCravingsSheetProps {
  visible: boolean;
  initial: string[];
  onDismiss: () => void;
  onSave: (cravings: string[]) => void;
}

export default function CustomCravingsSheet({
  visible,
  initial,
  onDismiss,
  onSave,
}: CustomCravingsSheetProps) {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const [cravings, setCravings] = useState<string[]>(initial);
  const [draft, setDraft] = useState('');

  React.useEffect(() => {
    if (visible) {
      setCravings(initial);
      setDraft('');
    }
  }, [visible, initial]);

  const add = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed || cravings.includes(trimmed)) return;
    haptic('tap');
    setCravings((c) => [...c, trimmed]);
    setDraft('');
  };

  const remove = (label: string) => {
    haptic('tap');
    setCravings((c) => c.filter((x) => x !== label));
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
        <Pressable style={{ flex: 1 }} onPress={onDismiss} accessibilityLabel="dismiss" />
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            padding: 24,
            borderTopWidth: 1,
            borderColor: colors.edgeHi,
            maxHeight: '85%',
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
              marginBottom: 4,
            }}
          >
            {t('mood.customTitle').toUpperCase()}
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontFamily: 'DMSans_400Regular',
              fontSize: 14,
              marginBottom: 16,
            }}
          >
            {t('mood.customSubtitle')}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {cravings.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
                {cravings.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => remove(c)}
                    style={({ pressed }) => ({
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      backgroundColor: colors.cherry,
                      marginRight: 8,
                      marginBottom: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      opacity: pressed ? 0.7 : 1,
                    })}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('mood.remove')} ${c}`}
                  >
                    <Text
                      style={{
                        color: colors.bone,
                        fontFamily: 'Unbounded_700Bold',
                        fontSize: 12,
                        letterSpacing: 0.5,
                      }}
                    >
                      {c.toUpperCase()}
                    </Text>
                    <Text style={{ color: colors.bone, marginLeft: 6, fontSize: 14 }}>×</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={{ flexDirection: 'row', marginBottom: 16 }}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder={t('mood.customPlaceholder')}
                placeholderTextColor={colors.textSubtle}
                returnKeyType="done"
                onSubmitEditing={() => add(draft)}
                style={{
                  flex: 1,
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: colors.edgeHi,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  color: colors.bone,
                  fontFamily: 'DMSans_400Regular',
                  fontSize: 15,
                  marginRight: 10,
                }}
                accessibilityLabel={t('mood.customPlaceholder')}
              />
              <ChunkyButton
                label={t('mood.add')}
                onPress={() => add(draft)}
                tone="cherry"
                size="md"
              />
            </View>

            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 11,
                letterSpacing: 2,
                marginBottom: 10,
              }}
            >
              {t('mood.quickPicks').toUpperCase()}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {CUISINE_CHIPS.map((chip) => {
                const active = cravings.includes(chip);
                return (
                  <Pressable
                    key={chip}
                    onPress={() => (active ? remove(chip) : add(chip))}
                    style={({ pressed }) => ({
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 999,
                      marginRight: 8,
                      marginBottom: 8,
                      backgroundColor: active ? colors.mint : 'transparent',
                      borderWidth: 1,
                      borderColor: active ? colors.mint : colors.edgeHi,
                      opacity: pressed ? 0.7 : 1,
                    })}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text
                      style={{
                        color: active ? colors.bg : colors.bone,
                        fontFamily: 'DMSans_500Medium',
                        fontSize: 13,
                      }}
                    >
                      {chip}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={{ flexDirection: 'row', marginTop: 18, gap: 10 }}>
            <ChunkyButton
              label={t('mood.cancel')}
              onPress={onDismiss}
              tone="outline"
              size="md"
              fullWidth
              style={{ flex: 1 }}
            />
            <ChunkyButton
              label={t('mood.saveCravings')}
              onPress={() => onSave(cravings)}
              tone="cherry"
              size="md"
              fullWidth
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
