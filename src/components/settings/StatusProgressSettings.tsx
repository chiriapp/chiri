import HelpCircle from 'lucide-react/icons/help-circle';
import { Select } from '$components/Select';
import { Tooltip } from '$components/Tooltip';
import { useSettingsStore } from '$context/settingsContext';
import { isProgressIncrement } from '$types/settings/categories/statusProgress';

export const StatusProgressSettings = () => {
  const {
    syncStatusProgress,
    setSyncStatusProgress,
    progressIncrement,
    setProgressIncrement,
    completeInProcessTasks,
    setCompleteInProcessTasks,
  } = useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">
        Status & progress
      </h3>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <label
          htmlFor="sync-status-progress"
          className="flex cursor-pointer items-start justify-between gap-4 p-4"
        >
          <div className="min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-surface-700 dark:text-surface-300 text-sm">
                  Keep status, progress, and completion in sync
                </span>
                <Tooltip
                  content="0% means Needs Action, 1-99% means In Process, and 100% means Completed."
                  position="top"
                  allowInModal
                >
                  <button
                    type="button"
                    aria-label="Status and progress synchronization rules"
                    onClick={(event) => event.preventDefault()}
                    className="text-surface-500 hover:text-surface-600 focus-visible:bg-primary-500/15 focus-visible:text-primary-ink dark:text-surface-500 dark:focus-visible:bg-primary-400/15 dark:focus-visible:text-primary-400 dark:hover:text-surface-300 flex size-5 shrink-0 items-center justify-center rounded-md p-0 leading-none outline-hidden transition-colors"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </Tooltip>
              </div>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Changing a task&apos;s status or progress updates the related fields automatically
              </p>
            </div>
          </div>
          <input
            id="sync-status-progress"
            type="checkbox"
            checked={syncStatusProgress}
            onChange={(event) => setSyncStatusProgress(event.target.checked)}
            className="border-surface-300 focus-visible:ring-primary-ink mt-0.5 shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
          />
        </label>
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <label htmlFor="progress-increment" className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">Progress increment</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              How much the progress slider changes at each step
            </p>
          </div>
          <Select
            id="progress-increment"
            value={String(progressIncrement)}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (isProgressIncrement(value)) {
                setProgressIncrement(value);
              }
            }}
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
          >
            <option value="1">1%</option>
            <option value="5">5%</option>
            <option value="10">10%</option>
            <option value="25">25%</option>
          </Select>
        </label>
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <label
          htmlFor="complete-in-process-tasks"
          className="flex items-center justify-between gap-4 p-4"
        >
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">
              When checking off an "In Process" task
            </p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Choose what the checkbox does
            </p>
          </div>
          <Select
            id="complete-in-process-tasks"
            value={completeInProcessTasks ? 'complete' : 'needs-action'}
            onChange={(event) => setCompleteInProcessTasks(event.target.value === 'complete')}
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
          >
            <option value="complete">Complete the task</option>
            <option value="needs-action">Back to "Needs Action"</option>
          </Select>
        </label>
      </div>
    </div>
  );
};
