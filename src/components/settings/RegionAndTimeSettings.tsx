import { Select } from '$components/Select';
import { DATE_FORMAT_OPTIONS, WEEK_START_OPTIONS } from '$constants/settings';
import { useSettingsStore } from '$context/settingsContext';
import type { DateFormat, StartOfWeek } from '$types/settings/categories/region';

export const RegionAndTimeSettings = () => {
  const { startOfWeek, setStartOfWeek, timeFormat, setTimeFormat, dateFormat, setDateFormat } =
    useSettingsStore();

  const selectClassName =
    'text-sm border border-transparent bg-surface-100 dark:bg-surface-700 text-surface-800 dark:text-surface-200 rounded-lg outline-hidden focus:border-primary-ink focus:bg-white dark:focus:bg-surface-800 transition-colors shrink-0';

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">
        Region & time
      </h3>
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-surface-700 dark:text-surface-300 text-sm">Date format</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              How dates appear throughout the app
            </p>
          </div>
          <Select
            value={dateFormat}
            onChange={(e) => setDateFormat(e.target.value as DateFormat)}
            className={selectClassName}
          >
            {DATE_FORMAT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-surface-700 dark:text-surface-300 text-sm">Time format</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              12-hour (AM/PM) or 24-hour clock
            </p>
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
                onClick={() => setTimeFormat(value)}
                className={`focus-visible:ring-primary-ink flex items-center rounded-lg border px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset ${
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

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-surface-700 dark:text-surface-300 text-sm">Week starts on</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              First day of the week in date pickers
            </p>
          </div>
          <Select
            value={startOfWeek}
            onChange={(e) => setStartOfWeek(e.target.value as StartOfWeek)}
            className={selectClassName}
          >
            {WEEK_START_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
};
