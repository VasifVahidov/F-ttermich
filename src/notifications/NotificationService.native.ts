import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { PlannedExpiryNotification } from '@/domain/reminders/expiryReminders';
import type {
  LocalNotificationService,
  NotificationPermissionState,
  NotificationSyncResult,
} from './types';

const CHANNEL_ID = 'expiry-reminders';
const DATA_KIND = 'expiry-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

class NativeNotificationService implements LocalNotificationService {
  async getPermissionStatus(): Promise<NotificationPermissionState> {
    const status = await Notifications.getPermissionsAsync();
    return mapPermission(status.status);
  }

  async requestPermission(): Promise<NotificationPermissionState> {
    await ensureAndroidChannel();
    const existing = await this.getPermissionStatus();
    if (existing === 'granted' || existing === 'denied') return existing;
    const result = await Notifications.requestPermissionsAsync();
    return mapPermission(result.status);
  }

  async replaceExpiryNotifications(plans: PlannedExpiryNotification[]): Promise<NotificationSyncResult> {
    const permission = await this.getPermissionStatus();
    await this.cancelExpiryNotifications();
    if (permission !== 'granted' || plans.length === 0) {
      return { permission, scheduledCount: 0 };
    }

    await ensureAndroidChannel();
    let scheduledCount = 0;
    for (const plan of plans) {
      const fireDate = new Date(plan.fireDate);
      if (!Number.isFinite(fireDate.getTime()) || fireDate.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: plan.title,
          body: plan.body,
          sound: false,
          data: {
            kind: DATA_KIND,
            planId: plan.id,
            url: plan.url,
            batchIds: plan.batchIds,
            ingredientIds: plan.ingredientIds,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: fireDate,
          ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
        },
      });
      scheduledCount += 1;
    }
    return { permission, scheduledCount };
  }

  async cancelExpiryNotifications(): Promise<void> {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const ours = scheduled.filter((item) => item.content.data?.kind === DATA_KIND);
    await Promise.all(ours.map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)));
  }

  async sendTestNotification(lang: 'de' | 'en'): Promise<NotificationPermissionState> {
    const permission = await this.requestPermission();
    if (permission !== 'granted') return permission;
    await ensureAndroidChannel();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: lang === 'de' ? 'FütterMich-Erinnerung' : 'FütterMich reminder',
        body: lang === 'de'
          ? 'So sehen lokale Haltbarkeits-Erinnerungen aus.'
          : 'This is what local expiry reminders look like.',
        sound: false,
        data: { kind: 'expiry-reminder-test', url: '/expiry' },
      },
      trigger: null,
    });
    return permission;
  }

  getInitialUrl(): string | null {
    const response = Notifications.getLastNotificationResponse();
    const url = response?.notification.request.content.data?.url;
    return typeof url === 'string' ? url : null;
  }

  subscribeToUrls(listener: (url: string) => void): () => void {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const url = response.notification.request.content.data?.url;
      if (typeof url === 'string') listener(url);
    });
    return () => subscription.remove();
  }
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Haltbarkeits-Erinnerungen',
    description: 'Lokale Erinnerungen für Lebensmittel im Vorrat.',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: null,
    vibrationPattern: [0, 180],
    lightColor: '#242424',
  });
}

function mapPermission(status: string): NotificationPermissionState {
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'undetermined';
}

export const notificationService: LocalNotificationService = new NativeNotificationService();
