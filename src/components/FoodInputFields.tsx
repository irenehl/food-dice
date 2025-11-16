import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';

interface FoodInputFieldsProps {
  foodTypes: string[];
  onChange: (foodTypes: string[]) => void;
}

export default function FoodInputFields({ foodTypes, onChange }: FoodInputFieldsProps) {
  const { t } = useTranslation();
  const [newFoodType, setNewFoodType] = useState('');

  const addFoodType = () => {
    if (newFoodType.trim() && !foodTypes.includes(newFoodType.trim())) {
      onChange([...foodTypes, newFoodType.trim()]);
      setNewFoodType('');
    }
  };

  const removeFoodType = (index: number) => {
    onChange(foodTypes.filter((_, i) => i !== index));
  };

  return (
    <View className="mb-5">
      <Text className="mb-2 text-base font-semibold text-slate-100">
        {t('foodInput.title')}
      </Text>
      {foodTypes.map((foodType, index) => (
        <View
          key={index}
          className="mb-2 flex-row items-center justify-between rounded-2xl bg-slate-800/80 px-3 py-2"
        >
          <Text className="flex-1 text-sm text-slate-50">{foodType}</Text>
          <TouchableOpacity
            className="ml-2 rounded-full bg-red-500/90 px-3 py-1"
            onPress={() => removeFoodType(index)}
          >
            <Text className="text-xs font-semibold text-white">
              {t('foodInput.remove')}
            </Text>
          </TouchableOpacity>
        </View>
      ))}
      <View className="mt-1 flex-row gap-2">
        <TextInput
          className="flex-1 rounded-2xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500"
          placeholder={t('foodInput.placeholder')}
          value={newFoodType}
          onChangeText={setNewFoodType}
          onSubmitEditing={addFoodType}
        />
        <TouchableOpacity
          className="justify-center rounded-2xl bg-emerald-500 px-4 py-3 shadow-sm shadow-emerald-500/30"
          onPress={addFoodType}
        >
          <Text className="text-sm font-semibold text-white">
            {t('foodInput.add')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
