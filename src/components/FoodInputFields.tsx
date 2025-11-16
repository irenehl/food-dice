import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet } from 'react-native';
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
    <View style={styles.container}>
      <Text style={styles.title}>{t('foodInput.title')}</Text>
      {foodTypes.map((foodType, index) => (
        <View key={index} style={styles.foodTypeRow}>
          <Text style={styles.foodTypeText}>{foodType}</Text>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeFoodType(index)}
          >
            <Text style={styles.removeButtonText}>{t('foodInput.remove')}</Text>
          </TouchableOpacity>
        </View>
      ))}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={t('foodInput.placeholder')}
          value={newFoodType}
          onChangeText={setNewFoodType}
          onSubmitEditing={addFoodType}
        />
        <TouchableOpacity style={styles.addButton} onPress={addFoodType}>
          <Text style={styles.addButtonText}>{t('foodInput.add')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  foodTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  foodTypeText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  removeButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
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
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

