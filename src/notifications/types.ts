import type { PlannedExpiryNotification } from '@/domain/reminders/expiryReminders';

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined' | 'unsupported';

export interface NotificationSyncResult {
  permission: NotificationPermissionState;
  scheduledCount: number;
}

export interface LocalNotificationService {
  getPermissionStatus(): Promise<NotificationPermissionState>;
  requestPermission(): Promise<NotificationPermissionState>;
  replaceExpiryNotifications(plans: PlannedExpiryNotification[]): Promise<NotificationSyncResult>;
  cancelExpiryNotifications(): Promise<void>;
  sendTestNotification(lang: 'de' | 'en'): Promise<NotificationPermissionState>;
  getInitialUrl(): string | null;
  subscribeToUrls(listener: (url: string) => void): () => void;
}
