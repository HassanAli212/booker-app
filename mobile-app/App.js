import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';

import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import CatalogScreen from './src/screens/CatalogScreen';
import CartScreen from './src/screens/CartScreen';
import ShopkeeperDetailsScreen from './src/screens/ShopkeeperDetailsScreen';
import OrderHistoryScreen from './src/screens/OrderHistoryScreen';

import { colors } from './src/theme/tokens';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function OrdersStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Catalog" component={CatalogScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: 'Your order', headerTintColor: colors.ink }}
      />
      <Stack.Screen
        name="ShopkeeperDetails"
        component={ShopkeeperDetailsScreen}
        options={{ title: 'Shopkeeper details', headerTintColor: colors.ink }}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.amberDeep,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { borderTopColor: colors.line },
      }}
    >
      <Tab.Screen name="Orders" component={OrdersStack} options={{ title: 'Catalog' }} />
      <Tab.Screen name="History" component={OrderHistoryScreen} options={{ title: 'My orders' }} />
    </Tab.Navigator>
  );
}

function AuthStack({ showSignup, setShowSignup }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {showSignup ? (
        <Stack.Screen name="Signup" options={{ title: 'Booker — Sign up' }}>
          {() => <SignupScreen onSwitchToLogin={() => setShowSignup(false)} />}
        </Stack.Screen>
      ) : (
        <Stack.Screen name="Login" options={{ title: 'Booker — Sign in' }}>
          {() => <LoginScreen onSwitchToSignup={() => setShowSignup(true)} />}
        </Stack.Screen>
      )}
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();
  const [showSignup, setShowSignup] = useState(false);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink }}>
        <ActivityIndicator color={colors.amber} />
      </View>
    );
  }

  if (!user) {
    return (
      <NavigationContainer>
        <AuthStack showSignup={showSignup} setShowSignup={setShowSignup} />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <MainTabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </CartProvider>
    </AuthProvider>
  );
}