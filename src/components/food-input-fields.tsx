import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CUISINE_CHIPS } from '@/constants/suggestions';

interface FoodInputFieldsProps {
  foodTypes: string[];
  onChange: (foodTypes: string[]) => void;
  error?: string;
}

export default function FoodInputFields({ foodTypes, onChange, error }: FoodInputFieldsProps) {
  const { t } = useTranslation();
  const [newFoodType, setNewFoodType] = useState('');

  const addFoodType = () => {
    const trimmed = newFoodType.trim();
    if (trimmed && !foodTypes.includes(trimmed)) {
      onChange([...foodTypes, trimmed]);
      setNewFoodType('');
    }
  };

  const addChip = (label: string) => {
    if (!foodTypes.includes(label)) {
      onChange([...foodTypes, label]);
    }
  };

  const surpriseMe = () => {
    const unused = CUISINE_CHIPS.filter((c) => !foodTypes.includes(c));
    const pool = unused.length > 0 ? unused : CUISINE_CHIPS;
    const pick = pool[Math.floor(Math.random() * pool.length)]!;
    onChange([...foodTypes, pick]);
  };

  const removeFoodType = (index: number) => {
    onChange(foodTypes.filter((_, i) => i !== index));
  };

  return (
    <View className="mb-5">
      <Text className="font-bodyMedium mb-2 text-base text-app-text">
        {t('foodInput.title')}
      </Text>
      <Text className="font-body mb-2 text-xs text-app-textSubtle">{t('foodInput.chipsHint')}</Text>
      <View className="mb-3 flex-row flex-wrap gap-2">
        {CUISINE_CHIPS.map((chip) => {
          const active = foodTypes.includes(chip);
          return (
            <TouchableOpacity
              key={chip}
              onPress={() => addChip(chip)}
              disabled={active}
              className={`rounded-full border px-3 py-2 ${
                active
                  ? 'border-primary-300 bg-primary-50'
                  : 'border-app-border bg-app-cardMuted'
              }`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={chip}
            >
              <Text
                className={`font-body text-sm ${active ? 'text-primary-700' : 'text-app-text'}`}
              >
                {chip}
              </Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          onPress={surpriseMe}
          className="rounded-full border border-dashed border-primary-400 bg-primary-50/80 px-3 py-2"
          accessibilityRole="button"
          accessibilityLabel={t('foodInput.surprise')}
        >
          <Text className="font-bodyMedium text-sm text-primary-700">{t('foodInput.surprise')}</Text>
        </TouchableOpacity>
      </View>

      {foodTypes.map((foodType, index) => (
        <View
          key={`${foodType}-${index}`}
          className="mb-2 flex-row items-center justify-between rounded-2xl border border-app-border bg-app-field px-3 py-3"
        >
          <Text className="flex-1 font-body text-base text-app-text">{foodType}</Text>
          <TouchableOpacity
            className="ml-2 rounded-full bg-primary-500 px-3 py-1.5"
            onPress={() => removeFoodType(index)}
            accessibilityRole="button"
            accessibilityLabel={`${t('foodInput.remove')} ${foodType}`}
          >
            <Text className="font-bodyMedium text-xs text-white">{t('foodInput.remove')}</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View className="mt-1 flex-row gap-2">
        <TextInput
          className="font-body flex-1 rounded-2xl border border-app-border bg-app-card px-4 py-3.5 text-base text-app-text placeholder:text-app-textSubtle"
          placeholder={t('foodInput.placeholder')}
          placeholderTextColor="#948C84"
          value={newFoodType}
          onChangeText={setNewFoodType}
          onSubmitEditing={addFoodType}
          returnKeyType="done"
        />
        <TouchableOpacity
          className="justify-center rounded-2xl bg-primary-500 px-5 py-3 shadow-sm shadow-primary-500/25"
          onPress={addFoodType}
          accessibilityRole="button"
          accessibilityLabel={t('foodInput.add')}
        >
          <Text className="font-bodyMedium text-base text-white">{t('foodInput.add')}</Text>
        </TouchableOpacity>
      </View>
      {error ? (
        <Text className="font-body mt-2 text-sm text-primary-600" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
