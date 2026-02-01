import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { TradingProvider } from '@/contexts/trading-context';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const { isAuthenticated } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const isMounted = useRef(false);

  useEffect(() => {
    // Mark as mounted after first render
    isMounted.current = true;
  }, []);

  useEffect(() => {
    // Only navigate after component is mounted and segments are available
    if (!isMounted.current || segments.length === 0) return;

    const inAuthGroup = segments[0] === '(tabs)';
    const inLogin = segments[0] === 'login';

    // Use a small delay to ensure navigation is ready
    const timer = setTimeout(() => {
      try {
        if (!isAuthenticated) {
          if (inAuthGroup || (!inLogin && segments.length > 0)) {
            router.replace('/login');
          }
        } else {
          if (!inAuthGroup && !inLogin) {
            router.replace('/(tabs)');
          }
        }
      } catch (error) {
        // Navigation not ready yet, ignore
        console.log('Navigation not ready:', error);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isAuthenticated, segments, router]);

  return (
    <Stack>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="trade" options={{ presentation: 'modal', title: 'Place Trade' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <TradingProvider>
          <RootLayoutNav />
          <StatusBar style="auto" />
        </TradingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
