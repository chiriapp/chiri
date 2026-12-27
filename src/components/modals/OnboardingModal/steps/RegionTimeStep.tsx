import { invoke } from '@tauri-apps/api/core';
import CalendarDays from 'lucide-react/icons/calendar-days';
import Clock from 'lucide-react/icons/clock';
import Globe from 'lucide-react/icons/globe';
import { useEffect, useRef, useState } from 'react';
import { Select } from '$components/Select';
import { DATE_FORMAT_OPTIONS, WEEK_START_OPTIONS } from '$constants/settings';
import { useSettingsStore } from '$context/settingsContext';
import type { SystemRegionPreferences } from '$types/platform';
import type { DateFormat, StartOfWeek, TimeFormat } from '$types/settings/categories/region';

let nativeDefaultsApplied = false;
let systemPreferencesRequest: Promise<SystemRegionPreferences> | null = null;

const getSystemRegionPreferences = () => {
  systemPreferencesRequest ??= invoke<SystemRegionPreferences>('get_system_region_preferences');
  return systemPreferencesRequest;
};

const SELECT_CLASS_NAME =
  'shrink-0 rounded-lg border border-transparent bg-surface-100 text-sm text-surface-800 outline-hidden transition-colors focus:border-primary-ink focus:bg-white dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800';

const TIME_FORMAT_BUTTON_CLASS =
  'rounded-lg border px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset';

export const RegionTimeStep = () => {
  const { dateFormat, setDateFormat, timeFormat, setTimeFormat, startOfWeek, setStartOfWeek } =
    useSettingsStore();
  const [systemPreferences, setSystemPreferences] = useState<SystemRegionPreferences | null>(null);
  const userEditedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const loadPreferences = async () => {
      try {
        const preferences = await getSystemRegionPreferences();
        if (cancelled) return;

        setSystemPreferences(preferences);

        if (!nativeDefaultsApplied) {
          nativeDefaultsApplied = true;
          if (!userEditedRef.current) {
            if (preferences.dateFormat) setDateFormat(preferences.dateFormat);
            if (preferences.timeFormat) setTimeFormat(preferences.timeFormat);
            if (preferences.startOfWeek) setStartOfWeek(preferences.startOfWeek);
          }
        }
      } catch (error) {
        console.error('Failed to load native region preferences:', error);
      }
    };

    loadPreferences();

    return () => {
      cancelled = true;
    };
  }, [setDateFormat, setStartOfWeek, setTimeFormat]);

  const markEdited = () => {
    userEditedRef.current = true;
  };

  const handleDateFormatChange = (value: DateFormat) => {
    markEdited();
    setDateFormat(value);
  };

  const handleTimeFormatChange = (value: TimeFormat) => {
    markEdited();
    setTimeFormat(value);
  };

  const handleStartOfWeekChange = (value: StartOfWeek) => {
    markEdited();
    setStartOfWeek(value);
  };

  const systemLabel = systemPreferences ? 'Detected from system' : 'Detecting system defaults';

  return (
    <section className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
      <div className="border-surface-300 dark:border-surface-700 flex items-center justify-between gap-3 border-b p-4">
        <div className="flex items-center gap-2">
          <Globe className="text-primary-ink h-4 w-4" />
          <h3 className="text-surface-800 dark:text-surface-200 text-sm font-semibold">
            Region &amp; time
          </h3>
        </div>
        <div className="text-surface-500 dark:text-surface-400 max-w-64 truncate text-xs">
          {systemLabel}
        </div>
      </div>

      <div className="divide-surface-300 dark:divide-surface-700 divide-y">
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="bg-surface-100 text-surface-700 dark:bg-surface-700 dark:text-surface-200 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <CalendarDays className="h-4 w-4" />
            </span>

            <div className="flex flex-col">
              <span className="text-surface-700 dark:text-surface-300 min-w-0 text-sm">
                Date format
              </span>
              <span className="text-surface-500 dark:text-surface-400 min-w-0 text-xs">
                How dates appear throughout the app
              </span>
            </div>
          </div>
          <Select
            value={dateFormat}
            onChange={(event) => handleDateFormatChange(event.target.value as DateFormat)}
            className={`max-w-44 ${SELECT_CLASS_NAME}`}
          >
            {DATE_FORMAT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="bg-surface-100 text-surface-700 dark:bg-surface-700 dark:text-surface-200 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <Clock className="h-4 w-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-surface-700 dark:text-surface-300 min-w-0 text-sm">
                Time format
              </span>
              <span className="text-surface-500 dark:text-surface-400 min-w-0 text-xs">
                12-hour (AM/PM) or 24-hour clock
              </span>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            {(
              [
                ['12', '12-hour'],
                ['24', '24-hour'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => handleTimeFormatChange(value)}
                className={`${TIME_FORMAT_BUTTON_CLASS} ${
                  timeFormat === value
                    ? 'border-surface-300 bg-surface-200 text-surface-900 dark:border-surface-500 dark:bg-surface-700 dark:text-surface-100'
                    : 'bg-surface-100 text-surface-500 hover:bg-surface-100 hover:text-surface-700 dark:bg-surface-700/50 dark:text-surface-400 dark:hover:bg-surface-700 dark:hover:text-surface-300 border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="bg-surface-100 text-surface-700 dark:bg-surface-700 dark:text-surface-200 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <CalendarDays className="h-4 w-4" />
            </span>

            <div className="flex flex-col">
              <span className="text-surface-700 dark:text-surface-300 min-w-0 text-sm">
                Week starts on
              </span>
              <span className="text-surface-500 dark:text-surface-400 min-w-0 text-xs">
                First day of the week in date pickers
              </span>
            </div>
          </div>
          <Select
            value={startOfWeek}
            onChange={(event) => handleStartOfWeekChange(event.target.value as StartOfWeek)}
            className={`max-w-40 ${SELECT_CLASS_NAME}`}
          >
            {WEEK_START_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </section>
  );
};
