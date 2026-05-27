import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, ActivityIndicator, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { getCurrentLocation, geocodeAddress } from '@/services/location';
import { Location } from '@/types';
import { colors } from '@/theme/tokens';
import ChunkyButton from '@/components/chunky-button';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

interface LocationInputProps {
  location: Location | null;
  onLocationChange: (location: Location | null) => void;
  isInitialLocationLoading?: boolean;
  error?: string;
}

/**
 * Segmented switcher for "My location" vs "Type address". Compact dark variant
 * for the new arcade aesthetic.
 */
export default function LocationInput({
  location,
  onLocationChange,
  isInitialLocationLoading = false,
  error,
}: LocationInputProps) {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const [mode, setMode] = useState<'current' | 'manual'>('current');
  const [manualAddress, setManualAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const skipNextCurrentFetch = useRef(true);

  const loadCurrent = useCallback(async () => {
    setIsLoading(true);
    try {
      const cur = await getCurrentLocation();
      onLocationChange(cur);
    } catch (e) {
      console.error('Error loading location:', e);
      onLocationChange(null);
    } finally {
      setIsLoading(false);
    }
  }, [onLocationChange]);

  useEffect(() => {
    if (mode !== 'current') {
      skipNextCurrentFetch.current = false;
      return;
    }
    if (skipNextCurrentFetch.current) {
      skipNextCurrentFetch.current = false;
      return;
    }
    loadCurrent();
  }, [mode, loadCurrent]);

  const submitManual = async () => {
    if (!manualAddress.trim()) return;
    setGeocodeError(null);
    setIsLoading(true);
    try {
      const geo = await geocodeAddress(manualAddress);
      if (geo) {
        haptic('win');
        onLocationChange(geo);
      } else {
        setGeocodeError(t('locationInput.geocodeFailed'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: colors.surfaceMuted,
          borderRadius: 18,
          padding: 4,
          borderWidth: 1,
          borderColor: colors.edgeHi,
          gap: 4,
        }}
      >
        {(['current', 'manual'] as const).map((m) => {
          const active = mode === m;
          return (
            <Pressable
              key={m}
              onPress={() => {
                haptic('tap');
                setMode(m);
                if (m === 'current') {
                  setManualAddress('');
                  setGeocodeError(null);
                }
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              hitSlop={6}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 8,
                borderRadius: 14,
                backgroundColor: active ? colors.cherry : 'transparent',
                opacity: pressed ? 0.85 : 1,
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                style={{
                  color: active ? colors.bone : colors.textSubtle,
                  fontFamily: 'Unbounded_700Bold',
                  fontSize: 12,
                  letterSpacing: 1,
                  includeFontPadding: false,
                }}
              >
                {(m === 'current'
                  ? t('locationInput.currentLocation')
                  : t('locationInput.manualLocation')
                ).toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === 'manual' ? (
        <View style={{ flexDirection: 'row', marginTop: 12, alignItems: 'center' }}>
          <TextInput
            value={manualAddress}
            onChangeText={(txt) => {
              setManualAddress(txt);
              if (geocodeError) setGeocodeError(null);
            }}
            onSubmitEditing={submitManual}
            placeholder={t('locationInput.placeholder')}
            placeholderTextColor={colors.textSubtle}
            returnKeyType="search"
            style={{
              flex: 1,
              backgroundColor: colors.surfaceMuted,
              borderWidth: 1,
              borderColor: colors.edgeHi,
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 12,
              marginRight: 10,
              color: colors.bone,
              fontFamily: 'DMSans_400Regular',
              fontSize: 14,
            }}
            accessibilityLabel={t('locationInput.placeholder')}
          />
          <ChunkyButton
            label="GO"
            onPress={submitManual}
            tone="mustard"
            size="md"
            loading={isLoading}
          />
        </View>
      ) : null}

      {mode === 'current' && isLoading ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          <ActivityIndicator color={colors.cherry} size="small" />
          <Text
            style={{
              color: colors.textMuted,
              fontFamily: 'DMSans_400Regular',
              fontSize: 13,
              marginLeft: 10,
            }}
          >
            {t('locationInput.searching')}
          </Text>
        </View>
      ) : null}

      {geocodeError ? (
        <Text
          style={{
            color: colors.cherry,
            fontFamily: 'DMSans_500Medium',
            fontSize: 13,
            marginTop: 10,
          }}
          accessibilityLiveRegion="polite"
        >
          {geocodeError}
        </Text>
      ) : null}

      {mode === 'current' && !location && !isLoading && !isInitialLocationLoading ? (
        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'DMSans_500Medium',
            fontSize: 13,
            marginTop: 10,
          }}
        >
          {t('locationInput.locationUnavailable')}
        </Text>
      ) : null}

      {error ? (
        <Text
          style={{
            color: colors.cherry,
            fontFamily: 'DMSans_500Medium',
            fontSize: 13,
            marginTop: 10,
          }}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}

      {location && !isLoading ? (
        <Text
          style={{
            color: colors.mint,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 12,
            letterSpacing: 1.5,
            marginTop: 10,
          }}
        >
          ✓ {mode === 'current' ? t('locationInput.currentLocation') : manualAddress || 'Location set'}
        </Text>
      ) : null}
    </View>
  );
}
