import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../Context/AuthContext';
import Onboarding from '../Screens/Onboarding';
import AuthNavigator from './AuthNavigator';
import DrawerNavigator from './DrawerNavigator';

const Stack = createNativeStackNavigator();

export default function MainNavigator() {
  const { isAuthenticated, isLoading, hasSeenOnboarding } = useAuth();

  // Show loading screen while checking authentication status
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!hasSeenOnboarding ? (
        // Show onboarding if user hasn't seen it
        <Stack.Screen name="Onboarding" component={Onboarding} />
      ) : !isAuthenticated ? (
        // Show auth screens if not authenticated
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : (
        // Show main app if authenticated
        <Stack.Screen name="HomeDrawer" component={DrawerNavigator} />
      )}
    </Stack.Navigator>
  );
}