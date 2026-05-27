import React, { forwardRef } from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { Restaurant } from '@/types';
import { colors } from '@/theme/tokens';
import { buildPhotoUrl } from '@/services/photos';

interface ShareCardProps {
  restaurant: Restaurant;
  /** Localized tagline shown above the restaurant name. */
  tagline: string;
  /** Localized footer (e.g. "rolled with Food Dice"). */
  footer: string;
}

/**
 * Offscreen-renderable share card. Use `react-native-view-shot` to capture into
 * a PNG, then hand to `expo-sharing`. Sized to a 1:1 ratio (1024x1024 native)
 * so it looks good in Stories and group chats.
 */
const ShareCard = forwardRef<View, ShareCardProps>(function ShareCard(
  { restaurant, tagline, footer },
  ref
) {
  const photoUrl = buildPhotoUrl(restaurant.photoName, { maxHeightPx: 1200 });

  return (
    <View
      ref={ref}
      collapsable={false}
      style={{
        width: 360,
        height: 360,
        backgroundColor: colors.bg,
        borderRadius: 32,
        overflow: 'hidden',
        borderWidth: 4,
        borderColor: colors.cherry,
      }}
    >
      {photoUrl ? (
        <Image
          source={{ uri: photoUrl }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          contentFit="cover"
        />
      ) : (
        <View style={{ position: 'absolute', inset: 0, backgroundColor: colors.surface }} />
      )}
      <View
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(14,11,10,0.55)',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 18,
          left: 18,
          paddingHorizontal: 12,
          paddingVertical: 6,
          backgroundColor: colors.cherry,
          borderRadius: 8,
        }}
      >
        <Text
          style={{
            color: colors.bone,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 12,
            letterSpacing: 3,
          }}
        >
          FOOD DICE
        </Text>
      </View>
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: 18 }}>
        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 11,
            letterSpacing: 3,
            marginBottom: 6,
          }}
        >
          {tagline.toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.bone,
            fontFamily: 'Unbounded_900Black',
            fontSize: 28,
            lineHeight: 32,
            letterSpacing: 0.5,
          }}
          numberOfLines={3}
        >
          {restaurant.name}
        </Text>
        <View style={{ flexDirection: 'row', marginTop: 10, alignItems: 'center' }}>
          {restaurant.distance != null ? (
            <Text
              style={{
                color: colors.bone,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 14,
                letterSpacing: 1,
              }}
            >
              {restaurant.distance} KM
            </Text>
          ) : null}
          {restaurant.rating ? (
            <Text
              style={{
                color: colors.bone,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 14,
                letterSpacing: 1,
                marginLeft: 14,
              }}
            >
              {restaurant.rating.toFixed(1)}★
            </Text>
          ) : null}
        </View>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: 'DMSans_400Regular',
            fontSize: 11,
            marginTop: 10,
          }}
        >
          {footer}
        </Text>
      </View>
    </View>
  );
});

export default ShareCard;
