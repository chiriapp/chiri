import { describe, expect, it } from 'vitest';
import {
  DONATION_REMINDER_COOLDOWN_MS,
  DONATION_REMINDER_GRACE_MS,
  DONATION_REMINDER_MAX_SHOWS,
  defaultDonationReminder,
  dismissDonationReminder,
  isDonationReminderDue,
  markDonationReminderShown,
  normalizeDonationReminder,
  startDonationReminderClock,
} from '$lib/donation';
import type { DonationReminderState } from '$types/settings/categories/donation';

const START = 1_700_000_000_000;
const startedReminder = { ...defaultDonationReminder, firstUsedAt: START };
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

describe('isDonationReminderDue', () => {
  it('does not fire before the clock has started', () => {
    expect(isDonationReminderDue(defaultDonationReminder, START + DONATION_REMINDER_GRACE_MS)).toBe(
      false,
    );
  });

  it('waits out the grace period after starting', () => {
    expect(isDonationReminderDue(startedReminder, START + DONATION_REMINDER_GRACE_MS - 1)).toBe(
      false,
    );
    expect(isDonationReminderDue(startedReminder, START + DONATION_REMINDER_GRACE_MS)).toBe(true);
  });

  it('waits out the cooldown between reminders', () => {
    const shown = markDonationReminderShown(startedReminder, START + DONATION_REMINDER_GRACE_MS);
    const shownAt = shown.lastShownAt ?? 0;

    expect(isDonationReminderDue(shown, shownAt + DONATION_REMINDER_COOLDOWN_MS - 1)).toBe(false);
    expect(isDonationReminderDue(shown, shownAt + DONATION_REMINDER_COOLDOWN_MS)).toBe(true);
  });

  it('stops for good once dismissed', () => {
    const dismissed = dismissDonationReminder(startedReminder);

    expect(isDonationReminderDue(dismissed, START + 10 * YEAR_MS)).toBe(false);
  });

  it('stops after the lifetime cap', () => {
    let reminder: DonationReminderState = startedReminder;
    let now = START + DONATION_REMINDER_GRACE_MS;

    for (let show = 0; show < DONATION_REMINDER_MAX_SHOWS; show++) {
      expect(isDonationReminderDue(reminder, now)).toBe(true);
      reminder = markDonationReminderShown(reminder, now);
      now += DONATION_REMINDER_COOLDOWN_MS;
    }

    expect(isDonationReminderDue(reminder, now)).toBe(false);
  });

  it('does not fire when the clock has moved backwards', () => {
    expect(isDonationReminderDue(startedReminder, START - DONATION_REMINDER_GRACE_MS)).toBe(false);
  });
});

describe('startDonationReminderClock', () => {
  it('starts once and keeps the original timestamp', () => {
    const started = startDonationReminderClock(defaultDonationReminder, START);

    expect(started.firstUsedAt).toBe(START);
    expect(startDonationReminderClock(started, START + 1000)).toBe(started);
  });
});

describe('normalizeDonationReminder', () => {
  it('falls back to defaults for missing or malformed values', () => {
    expect(normalizeDonationReminder(undefined)).toEqual(defaultDonationReminder);
    expect(normalizeDonationReminder('nonsense')).toEqual(defaultDonationReminder);
    expect(
      normalizeDonationReminder({
        firstUsedAt: -1,
        lastShownAt: Number.NaN,
        showCount: -3,
        dismissed: 'yes',
      }),
    ).toEqual(defaultDonationReminder);
  });

  it('keeps valid stored progress', () => {
    expect(
      normalizeDonationReminder({
        firstUsedAt: START,
        lastShownAt: START + 1000,
        showCount: 1.9,
        dismissed: true,
      }),
    ).toEqual({
      firstUsedAt: START,
      lastShownAt: START + 1000,
      showCount: 1,
      dismissed: true,
    });
  });
});
