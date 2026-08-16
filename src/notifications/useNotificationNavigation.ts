import { useEffect } from 'react';
import { router } from 'expo-router';
import { notificationService } from './index';

export function useNotificationNavigation(): void {
  useEffect(() => {
    const open = (url: string) => {
      // Only accept internal routes we create ourselves. Notification data is
      // never treated as an arbitrary external URL.
      if (url === '/expiry') router.push('/expiry');
    };

    const initial = notificationService.getInitialUrl();
    if (initial) open(initial);
    return notificationService.subscribeToUrls(open);
  }, []);
}
