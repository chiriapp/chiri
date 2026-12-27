import RotateCcw from 'lucide-react/icons/rotate-ccw';
import { PRIORITIES } from '$constants/priority';
import { useSettingsStore } from '$context/settingsContext';
import { defaultState } from '$context/settingsDefaults';

export const TaskDefaultsSettingsPrioritySection = () => {
  const { defaultPriority, setDefaultPriority } = useSettingsStore();

  const handleReset = () => {
    setDefaultPriority(defaultState.defaultPriority);
  };

  const hasChanged = defaultPriority !== defaultState.defaultPriority;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">Priority</h4>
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
        <div className="p-4">
          <p className="text-surface-500 dark:text-surface-400 mb-2 text-xs font-medium">
            Default priority
          </p>
          <div className="flex gap-2">
            {PRIORITIES.map((priority) => (
              <button
                type="button"
                key={priority.value}
                onClick={() => setDefaultPriority(priority.value)}
                aria-pressed={defaultPriority === priority.value}
                className={`focus-visible:ring-primary-ink flex-1 rounded-lg border px-3 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset ${
                  defaultPriority === priority.value
                    ? `${priority.borderColor} ${priority.bgColor} text-surface-900 dark:text-surface-100`
                    : `border-surface-300 text-surface-600 ${priority.hoverBorderColor} hover:bg-surface-50 hover:text-surface-700 dark:border-surface-600 dark:text-surface-400 dark:hover:bg-surface-700 dark:hover:text-surface-300`
                }`}
              >
                {priority.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
