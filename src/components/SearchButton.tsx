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
      className={`h-14 flex-row items-center justify-center rounded-2xl bg-emerald-500 shadow-lg shadow-emerald-500/30 ${
        (isLoading || disabled) && 'opacity-60'
      }`}
      onPress={onPress}
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text className="text-base font-semibold uppercase tracking-wide text-white">
          {t('search.button')}
        </Text>
      )}
    </TouchableOpacity>
  );
}
