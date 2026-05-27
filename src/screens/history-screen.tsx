import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import { useHistory } from '@/hooks/use-history';
import { colors } from '@/theme/tokens';
import { useHapticsPattern } from '@/hooks/use-haptics-pattern';

function formatRelative(ts: number, t: ReturnType<typeof useTranslation>['t']): string {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 1) return t('history.justNow');
  if (minutes < 60) return t('history.minutesAgo', { count: minutes });
  if (hours < 24) return t('history.hoursAgo', { count: hours });
  if (days < 7) return t('history.daysAgo', { count: days });
  return new Date(ts).toLocaleDateString();
}

export default function HistoryScreen() {
  const { t } = useTranslation();
  const haptic = useHapticsPattern();
  const { history, uniqueThisMonth, clear, loading } = useHistory();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <StatusBar style="light" />
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <Text
          style={{
            color: colors.mustard,
            fontFamily: 'SpaceMono_700Bold',
            fontSize: 11,
            letterSpacing: 3,
          }}
        >
          {t('history.kicker').toUpperCase()}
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
          {t('history.headline').toUpperCase()}
        </Text>

        <View
          style={{
            marginTop: 16,
            padding: 16,
            borderRadius: 22,
            backgroundColor: colors.surface,
            borderWidth: 2,
            borderColor: colors.mint,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 30, marginRight: 14 }}>🏆</Text>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: colors.mint,
                fontFamily: 'SpaceMono_700Bold',
                fontSize: 11,
                letterSpacing: 2,
              }}
            >
              {t('history.streakKicker').toUpperCase()}
            </Text>
            <Text
              style={{
                color: colors.bone,
                fontFamily: 'Unbounded_900Black',
                fontSize: 22,
                letterSpacing: 0.5,
                marginTop: 2,
              }}
            >
              {t('history.streak', { count: uniqueThisMonth }).toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {history.length === 0 && !loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 64, marginBottom: 16 }}>🎲</Text>
          <Text
            style={{
              color: colors.bone,
              fontFamily: 'Unbounded_700Bold',
              fontSize: 18,
              textAlign: 'center',
              letterSpacing: 0.5,
            }}
          >
            {t('history.emptyTitle').toUpperCase()}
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
            {t('history.emptySubtitle')}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}>
          {history.map((entry, idx) => (
            <View
              key={`${entry.placeId}-${entry.rolledAt}-${idx}`}
              style={{
                flexDirection: 'row',
                marginBottom: 14,
                paddingVertical: 14,
                paddingHorizontal: 16,
                borderRadius: 18,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: entry.opened ? colors.mint : colors.edgeHi,
              }}
            >
              <View style={{ width: 8, height: '100%', backgroundColor: entry.opened ? colors.mint : colors.cherry, borderRadius: 4, marginRight: 14 }} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: colors.textMuted,
                    fontFamily: 'SpaceMono_700Bold',
                    fontSize: 10,
                    letterSpacing: 2,
                  }}
                >
                  {formatRelative(entry.rolledAt, t).toUpperCase()}
                  {entry.opened ? `  ·  ${t('history.opened').toUpperCase()}` : ''}
                </Text>
                <Text
                  style={{
                    color: colors.bone,
                    fontFamily: 'Unbounded_700Bold',
                    fontSize: 15,
                    letterSpacing: 0.3,
                    marginTop: 4,
                  }}
                  numberOfLines={2}
                >
                  {entry.name}
                </Text>
                {entry.cravings.length > 0 ? (
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontFamily: 'DMSans_400Regular',
                      fontSize: 12,
                      marginTop: 4,
                    }}
                    numberOfLines={1}
                  >
                    {entry.cravings.join(' · ')}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}

          {history.length > 0 ? (
            <View style={{ alignItems: 'center', marginTop: 20 }}>
              <Pressable
                onPress={() => {
                  haptic('veto');
                  clear();
                }}
                accessibilityRole="button"
                accessibilityLabel={t('history.clear')}
                style={({ pressed }) => ({
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text
                  style={{
                    color: colors.textSubtle,
                    fontFamily: 'SpaceMono_700Bold',
                    fontSize: 11,
                    letterSpacing: 2,
                  }}
                >
                  {t('history.clear').toUpperCase()}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
