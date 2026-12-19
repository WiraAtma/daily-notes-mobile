import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types';
import { Platform } from 'react-native';

const REMINDER_KEY = '@daily_notes/reminder';
const DEFAULT_TIME = '20:00';

export type ReminderSettings = {
  enabled: boolean;
  time: string;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function getReminderSettings(): Promise<ReminderSettings> {
  const stored = await AsyncStorage.getItem(REMINDER_KEY);
  if (!stored) return { enabled: true, time: DEFAULT_TIME };

  try {
    const parsed = JSON.parse(stored) as Partial<ReminderSettings>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      time: isValidTime(parsed.time) ? parsed.time : DEFAULT_TIME,
    };
  } catch {
    return { enabled: true, time: DEFAULT_TIME };
  }
}

export async function saveReminderSettings(
  settings: ReminderSettings,
): Promise<void> {
  await AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(settings));
}

export async function requestReminderPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('daily-reminders', {
        name: 'Pengingat Harian',
        importance: AndroidImportance.HIGH,
        description: 'Pengingat untuk menulis catatan harian.',
      });
    } catch {
      // Permission and scheduling checks below can still work in environments
      // where Android notification channels are unavailable.
    }
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;

  const requested = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
    },
  });
  return requested.granted;
}

export async function scheduleDailyReminder(time: string): Promise<void> {
  await cancelDailyReminder();

  if (Platform.OS === 'web') {
    throw new Error('Pengingat lokal belum tersedia di versi web.');
  }

  const [hour, minute] = parseTime(time);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Saatnya menulis catatan',
      body: 'Luangkan waktu sebentar untuk mencatat hari ini.',
      data: { route: '/(tabs)/home' },
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: 'daily-reminders',
    },
  });
}

export async function cancelDailyReminder(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export function isValidTime(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function parseTime(value: string): [number, number] {
  const [hour, minute] = value.split(':').map(Number);
  return [hour, minute];
}
