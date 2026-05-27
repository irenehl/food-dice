import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Restaurant } from '@/types';
import { colors } from '@/theme/tokens';

interface WhyLineProps {
  restaurant: Restaurant;
}

function priceGlyph(level?: 1 | 2 | 3 | 4): string {
  if (!level) return '';
  return '$'.repeat(level);
}

/**
 * "Why this place?" expandable line — surfaces the matching cravings, rating,
 * distance, price, and open-now state so the random pick feels less arbitrary.
 */
export default function WhyLine({ restaurant }: WhyLineProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const matchedStr = restaurant.matchedCravings?.join(', ');
  const ratingStr = restaurant.rating ? `${restaurant.rating.toFixed(1)}★` : null;
  const distanceStr = restaurant.distance != null ? `${restaurant.distance} KM` : null;
  const priceStr = priceGlyph(restaurant.priceLevel);
  const openStr =
    restaurant.openNow === true
      ? t('verdict.openNow')
      : restaurant.openNow === false
      ? t('verdict.closedNow')
      : null;

  const parts = [matchedStr, ratingStr, distanceStr, priceStr, openStr].filter(Boolean) as string[];

  return (
    <View>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityLabel={t('verdict.why')}
        style={{ alignSelf: 'flex-start', paddingVertical: 4 }}
      >
        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 12,
            letterSpacing: 2,
          }}
        >
          {open ? `▼ ${t('verdict.why').toUpperCase()}` : `▶ ${t('verdict.why').toUpperCase()}`}
        </Text>
      </Pressable>

      {open ? (
        <View
          style={{
            marginTop: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: 'rgba(244,236,220,0.08)',
            borderLeftWidth: 3,
            borderLeftColor: colors.mustard,
          }}
        >
          <Text
            style={{
              color: colors.bone,
              fontFamily: 'SpaceMono_400Regular',
              fontSize: 12,
              lineHeight: 18,
            }}
          >
            matched: {parts.join('  ·  ')}
          </Text>
          {restaurant.editorialSummary ? (
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'DMSans_400Regular',
                fontSize: 12,
                marginTop: 6,
                lineHeight: 17,
              }}
            >
              {restaurant.editorialSummary}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
