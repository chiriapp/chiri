import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettingsStore } from '$context/settingsContext';
import {
  dismissDonationReminder,
  isDonationReminderDue,
  markDonationReminderShown,
  startDonationReminderClock,
} from '$lib/donation';

export const useDonationReminder = () => {
  const { onboardingCompleted, donationReminder, setDonationReminder } = useSettingsStore();
  const [isVisible, setIsVisible] = useState(false);
  const hasRecordedShowRef = useRef(false);

  useEffect(() => {
    if (!onboardingCompleted) return;
    const started = startDonationReminderClock(donationReminder, Date.now());
    if (started !== donationReminder) setDonationReminder(started);
  }, [onboardingCompleted, donationReminder, setDonationReminder]);

  useEffect(() => {
    if (hasRecordedShowRef.current || !onboardingCompleted) return;
    const now = Date.now();
    if (!isDonationReminderDue(donationReminder, now)) return;
    hasRecordedShowRef.current = true;
    setDonationReminder(markDonationReminderShown(donationReminder, now));
    setIsVisible(true);
  }, [onboardingCompleted, donationReminder, setDonationReminder]);

  const dismiss = useCallback(() => {
    setIsVisible(false);
    setDonationReminder(dismissDonationReminder(donationReminder));
  }, [donationReminder, setDonationReminder]);

  return { isVisible, dismiss };
};
