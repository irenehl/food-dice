import React from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useSaved } from '@/hooks/use-saved';
import { buildPhotoUrl } from '@/services/photos';
import { colors } from '@/theme/tokens';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

export default function SavedScreen() {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const { favorites, unsave, loading } = useSaved();

  const openMaps = (placeId: string, name: string) => {
    const bare = placeId.startsWith('places/') ? placeId.slice('places/'.length) : placeId;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=${encodeURIComponent(bare)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert(t('errors.title'), t('verdict.mapsError'));
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <StatusBar style="light" />
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 }}>
        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 11,
            letterSpacing: 3,
          }}
        >
          {t('saved.kicker').toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.bone,
            fontFamily: 'Unbounded_900Black',
            fontSize: 32,
            letterSpacing: 0.5,
            marginTop: 4,
          }}
        >
          {t('saved.headline').toUpperCase()}
        </Text>
      </View>

      {favorites.length === 0 && !loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 64, marginBottom: 16 }}>📒</Text>
          <Text
            style={{
              color: colors.bone,
              fontFamily: 'Unbounded_700Bold',
              fontSize: 18,
              textAlign: 'center',
              letterSpacing: 0.5,
            }}
          >
            {t('saved.emptyTitle').toUpperCase()}
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontFamily: 'DMSans_400Regular',
              fontSize: 14,
              marginTop: 8,
              textAlign: 'center',
              lineHeight: 20,
            }}
          >
            {t('saved.emptySubtitle')}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
          {favorites.map((f) => {
            const photoUrl = buildPhotoUrl(f.photoName, { maxHeightPx: 600 });
            return (
              <View
                key={f.placeId}
                style={{
                  marginBottom: 14,
                  borderRadius: 22,
                  overflow: 'hidden',
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.edgeHi,
                }}
              >
                <View style={{ flexDirection: 'row' }}>
                  <View style={{ width: 110, height: 110, backgroundColor: colors.surfaceMuted }}>
                    {photoUrl ? (
                      <Image
                        source={{ uri: photoUrl }}
                        style={{ width: '100%', height: '100%' }}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 32 }}>🍽️</Text>
                      </View>
                    )}
                  </View>
                  <View style={{ flex: 1, padding: 14, justifyContent: 'space-between' }}>
                    <View>
                      <Text
                        style={{
                          color: colors.bone,
                          fontFamily: 'Unbounded_700Bold',
                          fontSize: 15,
                          letterSpacing: 0.3,
                        }}
                        numberOfLines={2}
                      >
                        {f.name}
                      </Text>
                      <Text
                        style={{
                          color: colors.textMuted,
                          fontFamily: 'DMSans_400Regular',
                          fontSize: 12,
                          marginTop: 4,
                        }}
                        numberOfLines={1}
                      >
                        {f.formattedAddress}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      {f.rating ? (
                        <Text
                          style={{
                            color: colors.mustard,
                            fontFamily: 'SpaceMono_700Bold',
                            fontSize: 12,
                            letterSpacing: 1,
                          }}
                        >
                          {f.rating.toFixed(1)}★
                        </Text>
                      ) : <View />}
                      <View style={{ flexDirection: 'row' }}>
                        <Pressable
                          onPress={() => {
                            haptic('tap');
                            openMaps(f.placeId, f.name);
                          }}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel={t('verdict.open')}
                          style={({ pressed }) => ({
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: 8,
                            backgroundColor: colors.cherry,
                            marginRight: 6,
                            opacity: pressed ? 0.7 : 1,
                          })}
                        >
                          <Text
                            style={{
                              color: colors.bone,
                              fontFamily: 'SpaceMono_700Bold',
                              fontSize: 11,
                              letterSpacing: 1.5,
                            }}
                          >
                            {t('verdict.open').toUpperCase()}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            haptic('tap');
                            unsave(f.placeId);
                          }}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel={t('saved.remove')}
                          style={({ pressed }) => ({
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: colors.edgeHi,
                            opacity: pressed ? 0.7 : 1,
                          })}
                        >
                          <Text
                            style={{
                              color: colors.textMuted,
                              fontFamily: 'SpaceMono_700Bold',
                              fontSize: 11,
                              letterSpacing: 1.5,
                            }}
                          >
                            ✕
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
