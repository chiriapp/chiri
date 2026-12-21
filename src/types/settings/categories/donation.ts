export interface DonationReminderState {
  /** start of the reminder clock; null until the user has finished onboarding */
  firstUsedAt: number | null;
  lastShownAt: number | null;
  showCount: number;
  dismissed: boolean;
}
