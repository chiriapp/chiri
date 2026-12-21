import type { DonationReminderState } from '$types/settings/categories/donation';
import { isRecord } from '$utils/misc';

const DAY_MS = 24 * 60 * 60 * 1000;

export const DONATION_URL = 'https://liberapay.com/chloe';

export const DONATION_REMINDER_GRACE_MS = 30 * DAY_MS;
export const DONATION_REMINDER_COOLDOWN_MS = 180 * DAY_MS;
export const DONATION_REMINDER_MAX_SHOWS = 2;

export const defaultDonationReminder: DonationReminderState = {
  firstUsedAt: null,
  lastShownAt: null,
  showCount: 0,
  dismissed: false,
};

export const isDonationReminderDue = (reminder: DonationReminderState, now: number) => {
  if (reminder.dismissed) return false;
  if (reminder.showCount >= DONATION_REMINDER_MAX_SHOWS) return false;
  if (reminder.firstUsedAt === null) return false;
  if (now - reminder.firstUsedAt < DONATION_REMINDER_GRACE_MS) return false;
  if (reminder.lastShownAt !== null && now - reminder.lastShownAt < DONATION_REMINDER_COOLDOWN_MS) {
    return false;
  }
  return true;
};

export const startDonationReminderClock = (
  reminder: DonationReminderState,
  now: number,
): DonationReminderState =>
  reminder.firstUsedAt === null ? { ...reminder, firstUsedAt: now } : reminder;

export const markDonationReminderShown = (
  reminder: DonationReminderState,
  now: number,
): DonationReminderState => ({
  ...reminder,
  lastShownAt: now,
  showCount: reminder.showCount + 1,
});

export const dismissDonationReminder = (
  reminder: DonationReminderState,
): DonationReminderState => ({
  ...reminder,
  dismissed: true,
});

const sanitizeTimestamp = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;

export const normalizeDonationReminder = (value: unknown): DonationReminderState => {
  if (!isRecord(value)) return defaultDonationReminder;

  const showCount =
    typeof value.showCount === 'number' && Number.isFinite(value.showCount) && value.showCount > 0
      ? Math.floor(value.showCount)
      : 0;
  return {
    firstUsedAt: sanitizeTimestamp(value.firstUsedAt),
    lastShownAt: sanitizeTimestamp(value.lastShownAt),
    showCount,
    dismissed: value.dismissed === true,
  };
};
