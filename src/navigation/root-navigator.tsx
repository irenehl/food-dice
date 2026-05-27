import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import HomeScreen from '@/screens/home-screen';
import SavedScreen from '@/screens/saved-screen';
import HistoryScreen from '@/screens/history-screen';
import PartyScreen from '@/screens/party-screen';
import { BookmarkIcon, HistoryIcon, PartyIcon } from '@/components/icons/tab-icons';
import { colors } from '@/theme/tokens';

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    border: colors.edgeHi,
    primary: colors.cherry,
    text: colors.bone,
    notification: colors.cherry,
  },
};

type TabIconRenderer = (focused: boolean) => React.ReactNode;

function TabCell({
  label,
  focused,
  activeColor,
  renderIcon,
}: {
  label: string;
  focused: boolean;
  activeColor: string;
  renderIcon: TabIconRenderer;
}) {
  return (
    <View
      style={{
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 4,
        paddingHorizontal: 2,
      }}
    >
      <View
        style={{
          height: 26,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: focused ? 1 : 0.6,
        }}
      >
        {renderIcon(focused)}
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={{
          color: focused ? activeColor : colors.textSubtle,
          fontFamily: 'SpaceMono_700Bold',
          fontSize: 9,
          letterSpacing: 1,
          marginTop: 4,
          textAlign: 'center',
          includeFontPadding: false,
        }}
      >
        {label.toUpperCase()}
      </Text>
      <View
        style={{
          marginTop: 3,
          height: 3,
          width: focused ? 16 : 0,
          borderRadius: 2,
          backgroundColor: activeColor,
        }}
      />
    </View>
  );
}

function DiceGlyph({ focused }: { focused: boolean }) {
  return (
    <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.85 }}>🎲</Text>
  );
}

export default function RootNavigator() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 6);
  const tabContentHeight = 60;

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.edgeHi,
            height: tabContentHeight + bottomInset,
            paddingBottom: bottomInset,
            paddingTop: 4,
          },
          tabBarItemStyle: {
            paddingVertical: 0,
          },
          tabBarActiveTintColor: colors.cherry,
          tabBarInactiveTintColor: colors.textSubtle,
        }}
      >
        <Tab.Screen
          name="Roll"
          options={{
            tabBarIcon: ({ focused }) => (
              <TabCell
                label={t('nav.roll')}
                focused={focused}
                activeColor={colors.cherry}
                renderIcon={(f) => <DiceGlyph focused={f} />}
              />
            ),
          }}
        >
          {() => <HomeScreen />}
        </Tab.Screen>
        <Tab.Screen
          name="Saved"
          component={SavedScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabCell
                label={t('nav.saved')}
                focused={focused}
                activeColor={colors.mustard}
                renderIcon={(f) => <BookmarkIcon focused={f} />}
              />
            ),
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabCell
                label={t('nav.history')}
                focused={focused}
                activeColor={colors.bone}
                renderIcon={(f) => <HistoryIcon focused={f} />}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Party"
          component={PartyScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabCell
                label={t('nav.party')}
                focused={focused}
                activeColor={colors.cherry}
                renderIcon={(f) => <PartyIcon focused={f} />}
              />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
