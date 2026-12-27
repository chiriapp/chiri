import CalendarClock from 'lucide-react/icons/calendar-clock';
import CornerDownRight from 'lucide-react/icons/corner-down-right';
import RefreshCw from 'lucide-react/icons/refresh-cw';
import { useSettingsStore } from '$context/settingsContext';
import { getNextOccurrences, rruleToText } from '$lib/task/recurrence';
import type { DateFormat } from '$types/settings/categories/region';
import { formatDate } from '$utils/date';

interface RepeatRuleSummaryProps {
  rrule?: string;
  repeatFrom: number;
  dueDate?: Date;
  dateFormat: DateFormat;
}

export const RepeatRuleSummary = ({
  rrule,
  repeatFrom,
  dueDate,
  dateFormat,
}: RepeatRuleSummaryProps) => {
  const { workingDays } = useSettingsStore();
  const previewStart = dueDate ?? new Date();
  const occurrences =
    rrule && repeatFrom !== 1 ? getNextOccurrences(rrule, previewStart, previewStart, 3) : [];

  const summaryText = rrule ? rruleToText(rrule, repeatFrom, dateFormat, workingDays) : '';
  const [ruleText, fromText] = summaryText.split(' · from ') as [string, string | undefined];

  return (
    <>
      {rrule && (
        <div className="space-y-2">
          <p className="text-surface-500 dark:text-surface-400 text-xs">Summary</p>
          <div className="border-surface-300 bg-surface-100 dark:border-surface-700 dark:bg-surface-800/50 rounded-lg border px-3 py-2.5">
            <div className="grid grid-cols-[auto_1fr] items-start gap-x-2 gap-y-1.5">
              <RefreshCw className="text-surface-500 dark:text-surface-400 mt-0.5 h-3.5 w-3.5" />
              <span className="text-surface-800 dark:text-surface-100 text-sm font-medium">
                {ruleText}
              </span>
              {fromText && (
                <>
                  <CornerDownRight className="text-surface-500 dark:text-surface-400 h-3.5 w-3.5" />
                  <span className="text-surface-500 dark:text-surface-400 text-xs">
                    from {fromText}
                  </span>
                </>
              )}
              {repeatFrom === 1 ? (
                <>
                  <CalendarClock className="text-surface-500 dark:text-surface-400 h-3.5 w-3.5" />
                  <span className="text-surface-500 dark:text-surface-400 text-xs">
                    Future dates depend on when the task is completed.
                  </span>
                </>
              ) : occurrences.length > 0 ? (
                <>
                  <CalendarClock className="text-surface-500 dark:text-surface-400 h-3.5 w-3.5" />
                  <span className="text-surface-500 dark:text-surface-400 text-xs">
                    Next:{' '}
                    {occurrences.map((date) => formatDate(date, true, dateFormat)).join(' · ')}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
