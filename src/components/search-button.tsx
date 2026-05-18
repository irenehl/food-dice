import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';

interface SearchButtonProps {
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export default function SearchButton({ onPress, isLoading = false, disabled = false }: SearchButtonProps) {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      className={`min-h-[56px] flex-row items-center justify-center rounded-2xl bg-primary-500 px-4 shadow-lg shadow-primary-500/25 ${
        isLoading || disabled ? 'opacity-55' : ''
      }`}
      onPress={onPress}
      disabled={isLoading || disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isLoading || disabled }}
    >
      {isLoading ? (
        <>
          <ActivityIndicator color="#fff" />
          <Text className="font-bodyMedium ml-3 text-base text-white">{t('search.searching')}</Text>
        </>
      ) : (
        <Text className="font-displaySemi text-lg tracking-wide text-white">
          {t('home.readyToRoll')}
        </Text>
      )}
    </TouchableOpacity>
  );
}
