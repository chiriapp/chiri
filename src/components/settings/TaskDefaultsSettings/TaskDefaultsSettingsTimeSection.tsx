import RotateCcw from 'lucide-react/icons/rotate-ccw';
import { useState } from 'react';
import { TimePickerModal } from '$components/modals/TimePickerModal';
import { useSettingsStore } from '$context/settingsContext';
import { defaultState } from '$context/settingsDefaults';
import type { DefaultDateOffset } from '$types/settings/categories/defaults';

const START_DATE_OFFSETS_REQUIRING_DUE_DATE: readonly DefaultDateOffset[] = [
  'due-date',
  'due-time',
  '1day-before-due',
  '1week-before-due',
];

const formatTimeLabel = (minutes: number | null, use24h: boolean) => {
  if (minutes === null) return 'Set default time...';
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  if (use24h) return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  if (hour === 0) return `12:${String(minute).padStart(2, '0')} AM`;
  if (hour < 12) return `${hour}:${String(minute).padStart(2, '0')} AM`;
  if (hour === 12) return `12:${String(minute).padStart(2, '0')} PM`;
  return `${hour - 12}:${String(minute).padStart(2, '0')} PM`;
};

const getStartTimeUnavailableReason = (
  defaultStartDate: DefaultDateOffset,
  defaultDueDate: DefaultDateOffset,
) => {
  if (defaultStartDate === 'none') return 'Set a default start date first';
  if (
    START_DATE_OFFSETS_REQUIRING_DUE_DATE.includes(defaultStartDate) &&
    defaultDueDate === 'none'
  ) {
    return 'Set a default due date first';
  }
  return null;
};

export const TaskDefaultsSettingsTimeSection = () => {
  const {
    defaultStartDate,
    defaultStartTime,
    setDefaultStartTime,
    defaultDueDate,
    defaultDueTime,
    setDefaultDueTime,
    timeFormat,
  } = useSettingsStore();
  const use24h = timeFormat === '24';

  const startTimeUnavailableReason = getStartTimeUnavailableReason(
    defaultStartDate,
    defaultDueDate,
  );
  const dueTimeUnavailableReason =
    defaultDueDate === 'none' ? 'Set a default due date first' : null;

  const [editingStartTime, setEditingStartTime] = useState(false);
  const [editingDueTime, setEditingDueTime] = useState(false);

  const handleReset = () => {
    setDefaultStartTime(defaultState.defaultStartTime);
    setDefaultDueTime(defaultState.defaultDueTime);
  };

  const hasChanged =
    defaultStartTime !== defaultState.defaultStartTime ||
    defaultDueTime !== defaultState.defaultDueTime;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">Time</h4>
        {hasChanged && (
          <button
            type="button"
            onClick={handleReset}
            className="text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 inline-flex items-center gap-1 text-xs outline-hidden transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p
              id="default-start-time-label"
              className="text-surface-700 dark:text-surface-300 text-sm"
            >
              Default start time
            </p>
            <p
              id="default-start-time-description"
              className="text-surface-500 dark:text-surface-400 text-xs"
            >
              {startTimeUnavailableReason ?? 'Applied to new tasks with a default start date'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingStartTime(true)}
            disabled={startTimeUnavailableReason !== null}
            aria-labelledby="default-start-time-label"
            aria-describedby="default-start-time-description"
            className="bg-surface-100 text-surface-800 hover:bg-surface-200 focus:border-primary-ink disabled:hover:bg-surface-100 dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 dark:hover:bg-surface-600 dark:disabled:hover:bg-surface-700 shrink-0 rounded-lg border border-transparent px-3 py-1 text-sm outline-hidden transition-colors focus:bg-white disabled:cursor-not-allowed disabled:opacity-70"
          >
            {startTimeUnavailableReason && defaultStartTime === null
              ? startTimeUnavailableReason
              : formatTimeLabel(defaultStartTime, use24h)}
          </button>
        </div>

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p
              id="default-due-time-label"
              className="text-surface-700 dark:text-surface-300 text-sm"
            >
              Default due time
            </p>
            <p
              id="default-due-time-description"
              className="text-surface-500 dark:text-surface-400 text-xs"
            >
              {dueTimeUnavailableReason ?? 'Applied to new tasks with a default due date'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingDueTime(true)}
            disabled={dueTimeUnavailableReason !== null}
            aria-labelledby="default-due-time-label"
            aria-describedby="default-due-time-description"
            className="bg-surface-100 text-surface-800 hover:bg-surface-200 focus:border-primary-ink disabled:hover:bg-surface-100 dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 dark:hover:bg-surface-600 shrink-0 rounded-lg border border-transparent px-3 py-1 text-sm outline-hidden transition-colors focus:bg-white disabled:cursor-not-allowed disabled:opacity-70"
          >
            {dueTimeUnavailableReason && defaultDueTime === null
              ? dueTimeUnavailableReason
              : formatTimeLabel(defaultDueTime, use24h)}
          </button>
        </div>
      </div>

      <TimePickerModal
        isOpen={editingStartTime}
        onClose={() => setEditingStartTime(false)}
        onConfirm={(hour, minute) => {
          setDefaultStartTime(hour * 60 + minute);
          setEditingStartTime(false);
        }}
        initialHour={defaultStartTime !== null ? Math.floor(defaultStartTime / 60) : 9}
        initialMinute={defaultStartTime !== null ? defaultStartTime % 60 : 0}
        title="Default start time"
        description="Time applied to new tasks with a start date"
      />

      <TimePickerModal
        isOpen={editingDueTime}
        onClose={() => setEditingDueTime(false)}
        onConfirm={(hour, minute) => {
          setDefaultDueTime(hour * 60 + minute);
          setEditingDueTime(false);
        }}
        initialHour={defaultDueTime !== null ? Math.floor(defaultDueTime / 60) : 9}
        initialMinute={defaultDueTime !== null ? defaultDueTime % 60 : 0}
        title="Default due time"
        description="Time applied to new tasks with a due date"
      />
    </div>
  );
};
