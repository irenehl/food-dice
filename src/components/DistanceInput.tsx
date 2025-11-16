import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';

interface DistanceInputProps {
  distance: string;
  onChange: (distance: string) => void;
}

export default function DistanceInput({ distance, onChange }: DistanceInputProps) {
  const { t } = useTranslation();

  return (
    <View className="mb-5">
      <Text className="mb-2 text-base font-semibold text-slate-100">
        {t('distanceInput.label')}
      </Text>
      <View className="flex-row items-center gap-3">
        <TextInput
          className="flex-1 rounded-2xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500"
          placeholder={t('distanceInput.placeholder')}
          value={distance}
          onChangeText={onChange}
          keyboardType="numeric"
        />
        <Text className="text-sm font-medium text-slate-300">
          {t('distanceInput.unit')}
        </Text>
      </View>
    </View>
  );
}
