import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

interface DistanceInputProps {
  distance: string;
  onChange: (distance: string) => void;
}

export default function DistanceInput({ distance, onChange }: DistanceInputProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t('distanceInput.label')}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder={t('distanceInput.placeholder')}
          value={distance}
          onChangeText={onChange}
          keyboardType="numeric"
        />
        <Text style={styles.unit}>{t('distanceInput.unit')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  unit: {
    fontSize: 16,
    color: '#666',
  },
});

