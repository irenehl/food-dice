import React, { useCallback } from 'react';
import { View, Text, Dimensions, Pressable } from 'react-native';
import MapView, { Circle, Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import RadiusDial from '@/components/radius-dial';
import LocationInput from '@/components/location-input';
import ChunkyButton from '@/components/chunky-button';
import { colors } from '@/theme/tokens';
import { Location } from '@/types';
import { useShake } from '@/hooks/use-shake';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

interface SetupWhereProps {
  location: Location | null;
  isLoadingLocation: boolean;
  distanceKm: number;
  onLocationChange: (loc: Location | null) => void;
  onDistanceChange: (km: number) => void;
  onBack: () => void;
  onRoll: () => void;
  isRollLoading: boolean;
  banner?: { variant: 'error' | 'info'; message: string } | null;
  onDismissBanner?: () => void;
}

const { width: SCREEN_W } = Dimensions.get('window');

function radiusDeltaForKm(km: number, latitude: number): { latitudeDelta: number; longitudeDelta: number } {
  const padding = 2.4;
  const latDelta = (km / 110.574) * padding;
  const lonDelta = (km / (111.32 * Math.cos((latitude * Math.PI) / 180))) * padding;
  return { latitudeDelta: latDelta, longitudeDelta: lonDelta };
}

export default function SetupWhereScreen({
  location,
  isLoadingLocation,
  distanceKm,
  onLocationChange,
  onDistanceChange,
  onBack,
  onRoll,
  isRollLoading,
  banner,
  onDismissBanner,
}: SetupWhereProps) {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const canRoll = !!location && distanceKm > 0;

  const handleRoll = useCallback(() => {
    if (canRoll) {
      haptic('land');
      onRoll();
    }
  }, [canRoll, haptic, onRoll]);

  useShake(handleRoll, { enabled: canRoll && !isRollLoading });

  const region = location
    ? {
        latitude: location.latitude,
        longitude: location.longitude,
        ...radiusDeltaForKm(distanceKm, location.latitude),
      }
    : undefined;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <StatusBar style="light" />
      <View style={{ paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t('where.back')}
          hitSlop={12}
        >
          <Text
            style={{
              color: colors.bone,
              fontFamily: 'SpaceMono_700Bold',
              fontSize: 12,
              letterSpacing: 2,
            }}
          >
            ← {t('where.back').toUpperCase()}
          </Text>
        </Pressable>
        <View style={{ flex: 1 }} />
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 11,
            letterSpacing: 2,
          }}
        >
          {t('where.step').toUpperCase()}
        </Text>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 6, marginBottom: 14 }}>
        <Text
          style={{
            color: colors.bone,
            fontFamily: 'Unbounded_900Black',
            fontSize: 28,
            lineHeight: 32,
            letterSpacing: 0.5,
          }}
        >
          {t('where.headline').toUpperCase()}
        </Text>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: 'DMSans_400Regular',
            fontSize: 13,
            marginTop: 6,
          }}
        >
          {t('where.subhead')}
        </Text>
      </View>

      <View
        style={{
          marginHorizontal: 20,
          height: 240,
          borderRadius: 24,
          overflow: 'hidden',
          borderWidth: 2,
          borderColor: colors.edgeHi,
          backgroundColor: colors.surface,
        }}
      >
        {location ? (
          <MapView
            provider={PROVIDER_DEFAULT}
            style={{ flex: 1 }}
            region={region}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
            userInterfaceStyle="dark"
            pointerEvents="none"
          >
            <Marker
              coordinate={{ latitude: location.latitude, longitude: location.longitude }}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: colors.cherry,
                  borderWidth: 4,
                  borderColor: colors.bone,
                }}
              />
            </Marker>
            <Circle
              center={{ latitude: location.latitude, longitude: location.longitude }}
              radius={distanceKm * 1000}
              strokeColor={colors.cherry}
              strokeWidth={2}
              fillColor="rgba(255,59,71,0.18)"
            />
          </MapView>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 48 }}>📍</Text>
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 11,
                letterSpacing: 2,
                marginTop: 8,
              }}
            >
              {t('where.mapLoading').toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      <View style={{ marginTop: 14 }}>
        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 11,
            letterSpacing: 3,
            textAlign: 'center',
            marginBottom: 2,
          }}
        >
          {t('where.dialLabel').toUpperCase()}
        </Text>
        <RadiusDial km={distanceKm} onChange={onDistanceChange} width={SCREEN_W} />
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 8, flex: 1 }}>
        <LocationInput
          location={location}
          onLocationChange={onLocationChange}
          isInitialLocationLoading={isLoadingLocation}
        />

        {banner ? (
          <View
            style={{
              marginTop: 14,
              padding: 14,
              borderRadius: 16,
              backgroundColor: banner.variant === 'error' ? 'rgba(255,59,71,0.12)' : colors.surface,
              borderWidth: 1,
              borderColor: banner.variant === 'error' ? colors.cherry : colors.edgeHi,
            }}
            accessibilityRole="alert"
          >
            <Text
              style={{
                color: banner.variant === 'error' ? colors.cherry : colors.bone,
                fontFamily: 'DMSans_500Medium',
                fontSize: 13,
                lineHeight: 18,
              }}
            >
              {banner.message}
            </Text>
            {onDismissBanner ? (
              <Pressable
                onPress={onDismissBanner}
                style={{ alignSelf: 'flex-end', marginTop: 6 }}
                accessibilityRole="button"
              >
                <Text
                  style={{
                    color: colors.textMuted,
                    fontFamily: 'SpaceMono_700Bold',
                    fontSize: 11,
                    letterSpacing: 2,
                  }}
                >
                  {t('home.bannerDismiss').toUpperCase()}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={{ paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10 }}>
        <Text
          style={{
            color: colors.textSubtle,
            fontFamily: 'SpaceMono_400Regular',
            fontSize: 11,
            textAlign: 'center',
            marginBottom: 10,
            letterSpacing: 1,
          }}
        >
          {t('where.shakeHint').toUpperCase()}
        </Text>
        <ChunkyButton
          label={t('where.roll')}
          onPress={handleRoll}
          tone="cherry"
          size="xl"
          disabled={!canRoll}
          loading={isRollLoading}
          fullWidth
          leadingGlyph="🎲"
        />
      </View>
    </SafeAreaView>
  );
}
