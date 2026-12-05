import { Select } from '$components/Select';
import { useSettingsStore } from '$context/settingsContext';
import type { NewTaskReveal, TaskTitleLines } from '$types/settings/categories/layout';

const TITLE_LINE_OPTIONS: { value: TaskTitleLines; label: string }[] = [
  { value: 'one', label: 'Single line' },
  { value: 'multiple', label: 'Multiple lines' },
];

const NEW_TASK_REVEAL_OPTIONS: { value: NewTaskReveal; label: string }[] = [
  { value: 'off', label: "Don't scroll" },
  { value: 'scroll', label: 'Scroll to it' },
  { value: 'highlight', label: 'Scroll and highlight' },
];

const INLINE_SWITCHER_CLASS =
  'flex items-center rounded-lg border px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset';
const INLINE_SWITCHER_ACTIVE =
  'border-surface-300 bg-surface-200 text-surface-900 dark:border-surface-500 dark:bg-surface-700 dark:text-surface-100';
const INLINE_SWITCHER_INACTIVE =
  'border-transparent bg-surface-100 text-surface-500 hover:bg-surface-100 hover:text-surface-700 dark:bg-surface-700/50 dark:text-surface-400 dark:hover:bg-surface-700 dark:hover:text-surface-300';

export const TaskListLayoutSettings = () => {
  const {
    taskTitleLines,
    setTaskTitleLines,
    showTaskDescriptions,
    setShowTaskDescriptions,
    newTaskReveal,
    setNewTaskReveal,
  } = useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-base text-surface-800 dark:text-surface-200">
        List & layout
      </h3>

      <div className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-sm text-surface-700 dark:text-surface-300">Task title wrapping</p>
            <p className="text-surface-500 text-xs dark:text-surface-400">
              How task titles appear in the task list
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {TITLE_LINE_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.value}
                onClick={() => setTaskTitleLines(option.value)}
                className={`${INLINE_SWITCHER_CLASS} ${taskTitleLines === option.value ? INLINE_SWITCHER_ACTIVE : INLINE_SWITCHER_INACTIVE}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <label className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-sm text-surface-700 dark:text-surface-300">Task descriptions</p>
            <p className="text-surface-500 text-xs dark:text-surface-400">
              Show the description under each task title
            </p>
          </div>
          <input
            type="checkbox"
            checked={showTaskDescriptions}
            onChange={(event) => setShowTaskDescriptions(event.target.checked)}
            className="shrink-0 rounded-sm border-surface-300 outline-hidden focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2"
          />
        </label>
      </div>
      <div className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-sm text-surface-700 dark:text-surface-300">New task scrolling</p>
            <p className="text-surface-500 text-xs dark:text-surface-400">
              Where the list goes after you add a task
            </p>
          </div>
          <Select
            value={newTaskReveal}
            onChange={(event) => setNewTaskReveal(event.target.value as NewTaskReveal)}
            className="shrink-0 rounded-lg border border-transparent bg-surface-100 text-sm text-surface-800 outline-hidden transition-colors focus:border-primary-ink focus:bg-white dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800"
          >
            {NEW_TASK_REVEAL_OPTIONS.map((option) => (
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
