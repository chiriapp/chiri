import RotateCcw from 'lucide-react/icons/rotate-ccw';
import { Select } from '$components/Select';
import { TaskDefaultsSettingsColorPicker } from '$components/settings/TaskDefaultsSettings/TaskDefaultsSettingsColorPicker';
import { useSettingsStore } from '$context/settingsContext';
import { defaultState } from '$context/settingsDefaults';
import { useAccounts } from '$hooks/queries/useAccounts';
import { useColorPresets } from '$hooks/ui/useColorPresets';
import { useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';

export const TaskDefaultsSettingsCalendarSection = () => {
  const {
    defaultCalendarId,
    setDefaultCalendarId,
    preferCalDAVCalendarForNewTasks,
    setPreferCalDAVCalendarForNewTasks,
    defaultCalendarColor,
    setDefaultCalendarColor,
  } = useSettingsStore();
  const colorPresets = useColorPresets();
  const resolvedAccentColor = useResolvedAccentColor();
  const { data: accounts = [] } = useAccounts();
  const accountsWithCalendars = accounts.filter((account) => account.calendars.length > 0);

  const handleReset = () => {
    setDefaultCalendarId(defaultState.defaultCalendarId);
    setPreferCalDAVCalendarForNewTasks(defaultState.preferCalDAVCalendarForNewTasks);
    setDefaultCalendarColor(defaultState.defaultCalendarColor);
  };

  const hasChanged =
    defaultCalendarId !== defaultState.defaultCalendarId ||
    preferCalDAVCalendarForNewTasks !== defaultState.preferCalDAVCalendarForNewTasks ||
    defaultCalendarColor !== defaultState.defaultCalendarColor;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">Calendar</h4>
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
            <p className="text-surface-700 dark:text-surface-300 text-sm">
              Default calendar for new tasks
            </p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Applied when creating a new task
            </p>
          </div>
          <Select
            value={defaultCalendarId || ''}
            onChange={(e) => setDefaultCalendarId(e.target.value || null)}
            disabled={accountsWithCalendars.length === 0}
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 max-w-50 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {accountsWithCalendars.length === 0 ? (
              <option value="">No accounts available</option>
            ) : (
              <>
                <option value="">Use first calendar</option>
                {accountsWithCalendars.map((account) => (
                  <optgroup key={account.id} label={account.name}>
                    {account.calendars.map((cal) => (
                      <option key={cal.id} value={cal.id}>
                        {cal.displayName}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </>
            )}
          </Select>
        </div>

        {!defaultCalendarId && (
          <div className="px-4 pb-4">
            <div className="border-surface-300 dark:border-surface-600 border-l-2 pl-4">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="text-surface-700 dark:text-surface-300 text-sm">Prefer CalDAV</p>
                  <p className="text-surface-500 dark:text-surface-400 text-xs">
                    When an account is added, prefer using the first remote calendar instead of
                    local
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferCalDAVCalendarForNewTasks}
                  onChange={(e) => setPreferCalDAVCalendarForNewTasks(e.target.checked)}
                  className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
                />
              </label>
            </div>
          </div>
        )}

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <TaskDefaultsSettingsColorPicker
          label="Default calendar color"
          value={defaultCalendarColor}
          onChange={setDefaultCalendarColor}
          presets={colorPresets}
          accentColor={resolvedAccentColor}
        />
      </div>
    </div>
  );
};
