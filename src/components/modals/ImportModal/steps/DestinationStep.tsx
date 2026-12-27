import Calendar from 'lucide-react/icons/calendar';
import ChevronRight from 'lucide-react/icons/chevron-right';
import Cloud from 'lucide-react/icons/cloud';
import { useState } from 'react';
import { MoveToCalendarModal } from '$components/modals/MoveToCalendar/MoveToCalendarModal';
import { getIconByName } from '$constants/icons';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import type { Account } from '$types/account';

interface DestinationStepProps {
  accounts: Account[];
  selectedAccountId: string;
  selectedCalendarId: string;
  onSelect: (accountId: string, calendarId: string) => void;
}

export const DestinationStep = ({
  accounts,
  selectedAccountId,
  selectedCalendarId,
  onSelect,
}: DestinationStepProps) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const selectedCalendar = accounts
    .flatMap((account) => account.calendars.map((calendar) => ({ account, calendar })))
    .find(
      ({ account, calendar }) =>
        account.id === selectedAccountId && calendar.id === selectedCalendarId,
    );
  const hasCalendars = accounts.some((account) => account.calendars.length > 0);

  if (accounts.length === 0) {
    return (
      <div className="border-surface-300 text-surface-500 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-400 rounded-lg border bg-white p-4 text-center text-sm">
        <Cloud className="text-surface-400 dark:text-surface-500 mx-auto mb-2 h-8 w-8" />
        <p className="text-surface-700 dark:text-surface-300 font-medium">No accounts configured</p>
        <p className="mt-1 text-xs">Add a CalDAV account first to import tasks.</p>
      </div>
    );
  }

  if (!hasCalendars) {
    return (
      <div className="border-surface-300 text-surface-500 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-400 rounded-lg border bg-white p-4 text-center text-sm">
        <Calendar className="text-surface-400 dark:text-surface-500 mx-auto mb-2 h-8 w-8" />
        <p className="text-surface-700 dark:text-surface-300 font-medium">No calendars available</p>
        <p className="mt-1 text-xs">Your accounts don't have any task lists yet.</p>
      </div>
    );
  }

  const selectedCalendarColor = selectedCalendar?.calendar.color
    ? resolveAccent(selectedCalendar.calendar.color)
    : resolvedAccentColor;
  const SelectedCalendarIcon = selectedCalendar
    ? getIconByName(selectedCalendar.calendar.icon || 'calendar')
    : Calendar;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-surface-800 dark:text-surface-200 text-sm font-medium">Import to</p>
        <p className="text-surface-500 dark:text-surface-400 text-sm">
          Choose where to add the imported tasks.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setIsPickerOpen(true)}
        className="bg-surface-100 hover:border-surface-300 hover:bg-surface-200 focus-visible:ring-primary-ink dark:bg-surface-700 dark:hover:border-surface-500 dark:hover:bg-surface-600 flex w-full items-center gap-3 rounded-lg border border-transparent p-3 text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
      >
        <div className="bg-surface-200 dark:bg-surface-600 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
          {selectedCalendar?.calendar.emoji ? (
            <span className="text-base leading-none">{selectedCalendar.calendar.emoji}</span>
          ) : (
            <SelectedCalendarIcon
              className="text-surface-600 dark:text-surface-300 h-5 w-5"
              style={selectedCalendar ? { color: selectedCalendarColor } : undefined}
            />
          )}
        </div>
        <span className="min-w-0 flex-1">
          {selectedCalendar ? (
            <>
              <span className="text-surface-800 dark:text-surface-200 block truncate text-sm font-medium">
                {selectedCalendar.calendar.displayName}
              </span>
              <span className="text-surface-500 dark:text-surface-400 block truncate text-sm">
                {selectedCalendar.account.name}
              </span>
            </>
          ) : (
            <span className="text-surface-500 dark:text-surface-400 text-sm">
              Select a calendar...
            </span>
          )}
        </span>
        <ChevronRight className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
      </button>

      {isPickerOpen && (
        <MoveToCalendarModal
          accounts={accounts}
          title="Choose import destination"
          description="Select the calendar for the imported tasks."
          zIndex="z-70"
          onMove={(calendarId) => {
            const account = accounts.find((candidate) =>
              candidate.calendars.some((calendar) => calendar.id === calendarId),
            );
            if (account) onSelect(account.id, calendarId);
            setIsPickerOpen(false);
          }}
          onClose={() => setIsPickerOpen(false)}
        />
      )}
    </div>
  );
};
