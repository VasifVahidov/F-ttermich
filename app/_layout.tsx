import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppStateProvider } from '@/state/AppState';
import { color } from '@/design/tokens';
import { useNotificationNavigation } from '@/notifications/useNotificationNavigation';
import { LocalAIOnboarding } from '@/components/LocalAIOnboarding';

export default function RootLayout() {
  useNotificationNavigation();
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar style="dark" />
        <LocalAIOnboarding />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: color.paper },
            animation: 'fade',
          }}
        />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
