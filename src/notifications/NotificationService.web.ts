import type { LocalNotificationService } from './types';

export const notificationService: LocalNotificationService = {
  async getPermissionStatus() { return 'unsupported'; },
  async requestPermission() { return 'unsupported'; },
  async replaceExpiryNotifications() { return { permission: 'unsupported', scheduledCount: 0 }; },
  async cancelExpiryNotifications() {},
  async sendTestNotification() { return 'unsupported'; },
  getInitialUrl() { return null; },
  subscribeToUrls() { return () => {}; },
};
