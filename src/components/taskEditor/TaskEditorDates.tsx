import Calendar from 'lucide-react/icons/calendar';
import CalendarClock from 'lucide-react/icons/calendar-clock';
import CalendarFold from 'lucide-react/icons/calendar-fold';
import CalendarPlus from 'lucide-react/icons/calendar-plus';
import CalendarX from 'lucide-react/icons/calendar-x';
import type { TimeFormat } from '$types/settings/categories/region';
import type { Task } from '$types/task/model';
import { formatDate, formatTime } from '$utils/date';

interface TaskEditorDatesProps {
  task: Task;
  timeFormat: TimeFormat;
  onOpenStartDate: () => void;
  onOpenDueDate: () => void;
  readOnly?: boolean;
}

export const TaskEditorDates = ({
  task,
  timeFormat,
  onOpenStartDate,
  onOpenDueDate,
  readOnly = false,
}: TaskEditorDatesProps) => {
  return (
    <div className="space-y-4">
      <div>
        <div
          id="start-date-label"
          className="text-surface-600 dark:text-surface-400 mb-2 flex items-center gap-2 text-sm font-medium"
        >
          <CalendarClock className="h-4 w-4" />
          Start Date
        </div>
        <button
          type="button"
          onClick={onOpenStartDate}
          disabled={readOnly}
          aria-labelledby="start-date-label"
          className={`focus:border-primary-ink dark:focus:bg-surface-800 flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors focus:bg-white focus:outline-hidden ${
            readOnly && !task.startDate
              ? 'border-surface-400 text-surface-500 dark:border-surface-700 dark:text-surface-500 cursor-not-allowed border-dashed'
              : 'bg-surface-100 dark:bg-surface-800 border-transparent focus:bg-white'
          } ${!readOnly ? 'hover:border-surface-300 dark:hover:border-surface-500' : ''}`}
        >
          {task.startDate ? (
            <Calendar className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
          ) : readOnly ? (
            <CalendarX className="h-4 w-4 shrink-0" />
          ) : (
            <CalendarPlus className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
          )}
          <span
            className={
              task.startDate
                ? 'text-surface-700 dark:text-surface-300'
                : 'text-surface-500 dark:text-surface-500'
            }
          >
            {task.startDate
              ? task.startDateAllDay
                ? `${formatDate(new Date(task.startDate), true)} (All day)`
                : `${formatDate(new Date(task.startDate), true)} ${formatTime(new Date(task.startDate), timeFormat)}`
              : readOnly
                ? 'No start date'
                : 'Set start date...'}
          </span>
        </button>
      </div>
      <div>
        <div
          id="due-date-label"
          className="text-surface-600 dark:text-surface-400 mb-2 flex items-center gap-2 text-sm font-medium"
        >
          <CalendarFold className="h-4 w-4" />
          Due Date
        </div>
        <button
          type="button"
          onClick={onOpenDueDate}
          disabled={readOnly}
          aria-labelledby="due-date-label"
          className={`focus:border-primary-ink dark:focus:bg-surface-800 flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors focus:bg-white focus:outline-hidden ${
            readOnly && !task.dueDate
              ? 'border-surface-400 text-surface-500 dark:border-surface-700 dark:text-surface-500 cursor-not-allowed border-dashed'
              : 'bg-surface-100 dark:bg-surface-800 border-transparent focus:bg-white'
          } ${!readOnly ? 'hover:border-surface-300 dark:hover:border-surface-500' : ''}`}
        >
          {task.dueDate ? (
            <Calendar className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
          ) : readOnly ? (
            <CalendarX className="h-4 w-4 shrink-0" />
          ) : (
            <CalendarPlus className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
          )}
          <span
            className={
              task.dueDate
                ? 'text-surface-700 dark:text-surface-300'
                : 'text-surface-500 dark:text-surface-500'
            }
          >
            {task.dueDate
              ? task.dueDateAllDay
                ? `${formatDate(new Date(task.dueDate), true)} (All day)`
                : `${formatDate(new Date(task.dueDate), true)} ${formatTime(new Date(task.dueDate), timeFormat)}`
              : readOnly
                ? 'No due date'
                : 'Set due date...'}
          </span>
        </button>
      </div>
    </div>
  );
};
