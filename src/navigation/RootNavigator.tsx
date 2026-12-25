import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { RootStackParamList } from './types';
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MainTabs from './MainTabs';
import AddEditTaskScreen from '../screens/AddEditTaskScreen';
import AddEditRewardScreen from '../screens/AddEditRewardScreen';
import SettingsScreen from '../screens/SettingsScreen';
import GardenScreen from '../screens/GardenScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import { useThemeSync } from '../hooks/useThemeSync';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { useEffectsSync } from '../hooks/useEffectsSync';
import { FeedbackProvider } from '../context/FeedbackContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

// The add/edit forms open as native bottom sheets (react-native-screens formSheet: iOS sheet,
// Android BottomSheetBehavior). If a sheet ever misbehaves on a particular device, set this to false
// to get the previous full-screen slide-up modal back. Nothing else needs to change.
const USE_BOTTOM_SHEETS = true;

export default function RootNavigator() {
  const { user, initializing } = useAuth();
  const { theme, palette, isDark } = useTheme();
  useThemeSync();
  useEffectsSync();
  const reduce = useReduceMotion();

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const formOptions: NativeStackNavigationOptions = USE_BOTTOM_SHEETS
    ? {
        presentation: 'formSheet',
        sheetAllowedDetents: 'fitToContents',
        sheetGrabberVisible: false, // Sheet draws its own handle so iOS and Android look the same
        sheetCornerRadius: 28,
        contentStyle: { backgroundColor: palette.background },
      }
    : { presentation: 'modal', animation: reduce ? 'fade' : 'slide_from_bottom' };

  // Match the navigation container to the app theme so transitions never flash white.
  const navTheme = {
    ...DefaultTheme,
    dark: isDark,
    colors: {
      ...DefaultTheme.colors,
      background: palette.background,
      card: palette.card,
      text: palette.text,
      border: palette.ink,
      primary: palette.primary,
    },
  };

  return (
    <FeedbackProvider>
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background }, animation: reduce ? 'fade' : 'default' }}
        initialRouteName={user ? 'Main' : 'Splash'}
      >
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="AddEditTask" component={AddEditTaskScreen} options={formOptions} />
            <Stack.Screen name="AddEditReward" component={AddEditRewardScreen} options={formOptions} />
            <Stack.Screen name="Statistics" component={StatisticsScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Garden" component={GardenScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
    </FeedbackProvider>
  );
}
