import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DISTANCE_PRESETS_KM } from '@/constants/suggestions';

interface DistanceInputProps {
  distance: string;
  onChange: (distance: string) => void;
  error?: string;
}

export default function DistanceInput({ distance, onChange, error }: DistanceInputProps) {
  const { t } = useTranslation();

  const selectPreset = (km: number) => {
    onChange(String(km));
  };

  const numericDistance = parseFloat(distance);
  const isPresetActive = (km: number) =>
    !Number.isNaN(numericDistance) && numericDistance === km && distance === String(km);

  return (
    <View className="mb-5">
      <Text className="font-bodyMedium mb-2 text-base text-app-text">{t('distanceInput.label')}</Text>
      <Text className="font-body mb-2 text-xs text-app-textSubtle">{t('distanceInput.presetHint')}</Text>
      <View className="mb-3 flex-row flex-wrap gap-2">
        {DISTANCE_PRESETS_KM.map((km) => {
          const active = isPresetActive(km);
          return (
            <TouchableOpacity
              key={km}
              onPress={() => selectPreset(km)}
              className={`min-h-[48px] min-w-[72px] items-center justify-center rounded-2xl border px-4 py-3 ${
                active ? 'border-primary-500 bg-primary-500' : 'border-app-border bg-app-cardMuted'
              }`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${km} ${t('distanceInput.unit')}`}
            >
              <Text
                className={`font-bodyMedium text-base ${active ? 'text-white' : 'text-app-text'}`}
              >
                {km} {t('distanceInput.unit')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <TextInput
        className="font-body rounded-2xl border border-app-border bg-app-card px-4 py-3.5 text-base text-app-text placeholder:text-app-textSubtle"
        placeholder={t('distanceInput.placeholder')}
        placeholderTextColor="#948C84"
        value={distance}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        accessibilityLabel={t('distanceInput.placeholder')}
      />
      {error ? (
        <Text className="font-body mt-2 text-sm text-primary-600" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
