import Activity from 'lucide-react/icons/activity';
import AlignLeft from 'lucide-react/icons/align-left';
import Bell from 'lucide-react/icons/bell';
import Calendar from 'lucide-react/icons/calendar';
import CalendarClock from 'lucide-react/icons/calendar-clock';
import CornerDownRight from 'lucide-react/icons/corner-down-right';
import Flag from 'lucide-react/icons/flag';
import FolderSync from 'lucide-react/icons/folder-sync';
import History from 'lucide-react/icons/history';
import Link from 'lucide-react/icons/link';
import Network from 'lucide-react/icons/network';
import Repeat from 'lucide-react/icons/repeat';
import RotateCcw from 'lucide-react/icons/rotate-ccw';
import Server from 'lucide-react/icons/server';
import Sparkles from 'lucide-react/icons/sparkles';
import Tag from 'lucide-react/icons/tag';
import Timer from 'lucide-react/icons/timer';
import Type from 'lucide-react/icons/type';
import Upload from 'lucide-react/icons/upload';
import type { ReactNode } from 'react';
import { rruleToText } from '$lib/task/recurrence';
import type { LucideIcon } from '$types/lucide';
import type { TaskHistoryEntry } from '$types/task/history';
import { formatDate, formatTime } from '$utils/date';

const FIELD_LABELS: Record<string, string> = {
  created: 'Created',
  imported: 'Imported',
  title: 'Title',
  description: 'Description',
  status: 'Status',
  percentComplete: 'Progress',
  priority: 'Priority',
  startDate: 'Start date',
  startDateAllDay: 'Start all-day',
  dueDate: 'Due date',
  dueDateAllDay: 'Due all-day',
  tags: 'Tags',
  reminders: 'Reminders',
  parentUid: 'Parent task',
  url: 'URL',
  calendarId: 'Calendar',
  rrule: 'Repeat',
  repeatFrom: 'Repeat from',
  accountId: 'Account',
  subtask: 'Subtask',
};

const FIELD_ICONS: Record<string, LucideIcon> = {
  created: Sparkles,
  imported: Upload,
  title: Type,
  description: AlignLeft,
  status: Activity,
  percentComplete: Timer,
  priority: Flag,
  startDate: Calendar,
  startDateAllDay: Calendar,
  dueDate: CalendarClock,
  dueDateAllDay: CalendarClock,
  tags: Tag,
  reminders: Bell,
  parentUid: CornerDownRight,
  url: Link,
  calendarId: FolderSync,
  rrule: Repeat,
  repeatFrom: RotateCcw,
  accountId: Server,
  subtask: Network,
};

const STATUS_LABELS: Record<string, string> = {
  'needs-action': 'Needs Action',
  'in-process': 'In Process',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const PRIORITY_LABELS: Record<string, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  none: 'None',
};

const formatStatusField = (value: string) => STATUS_LABELS[value] ?? value;
const formatPriorityField = (value: string) => PRIORITY_LABELS[value] ?? value;
const formatAllDayField = (value: string) => (value === 'true' ? 'All day' : 'Timed');

const formatDateField = (value: string) => {
  try {
    return formatDate(new Date(value), true);
  } catch {
    return value;
  }
};

const formatArrayField = (value: string) => {
  try {
    const arr = JSON.parse(value);
    if (Array.isArray(arr)) {
      return arr.length === 0 ? 'None' : `${arr.length} item${arr.length !== 1 ? 's' : ''}`;
    }
  } catch {
    // fall through
  }
  return value;
};

const formatDescriptionField = (value: string) => {
  if (!value) return 'Empty';
  return value.length > 80 ? (
    <>
      {value.slice(0, 80)}
      &hellip;
    </>
  ) : (
    value
  );
};

const formatRruleField = (value: string) => {
  try {
    return rruleToText(value);
  } catch {
    return value;
  }
};

type FieldFormatter = (value: string) => ReactNode;
const FIELD_FORMATTERS: Record<string, FieldFormatter> = {
  status: formatStatusField,
  percentComplete: (v) => `${v}%`,
  priority: formatPriorityField,
  startDateAllDay: formatAllDayField,
  dueDateAllDay: formatAllDayField,
  startDate: formatDateField,
  dueDate: formatDateField,
  tags: formatArrayField,
  reminders: formatArrayField,
  description: formatDescriptionField,
  rrule: formatRruleField,
  repeatFrom: (v) => (v === '1' ? 'Completion date' : 'Due date'),
  subtask: (v) => (v.trim() ? v : ((<span className="italic">Untitled task</span>) as ReactNode)),
};

const formatHistoryValue = (field: string, value: string | null): ReactNode => {
  if (value === null) return 'None';

  const formatter = FIELD_FORMATTERS[field];
  return formatter ? formatter(value) : value;
};

interface HistoryEntryProps {
  entry: TaskHistoryEntry;
  timeFormat: '12' | '24';
  isLast: boolean;
}

export const HistoryEntry = ({ entry, timeFormat, isLast }: HistoryEntryProps) => {
  const label = FIELD_LABELS[entry.field] ?? entry.field;
  const Icon = FIELD_ICONS[entry.field] ?? History;
  const isCreationEvent = entry.field === 'created' || entry.field === 'imported';

  return (
    <div className="flex gap-3">
      <div className="flex shrink-0 flex-col items-center pt-1">
        <div className="bg-surface-300 dark:bg-surface-600 h-2 w-2 rounded-full" />
        {!isLast && <div className="bg-surface-200 dark:bg-surface-700 mt-1 w-px flex-1" />}
      </div>
      <div className={`min-w-0 flex-1 ${!isLast ? 'pb-4' : ''}`}>
        <div className="text-surface-700 dark:text-surface-300 flex items-center gap-1.5 text-sm font-medium">
          <Icon className="text-surface-400 dark:text-surface-500 h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
          <span className="text-surface-300 dark:text-surface-600">&middot;</span>
          <span className="text-surface-400 dark:text-surface-500 text-xs font-normal">
            {formatTime(entry.changedAt, timeFormat)}
          </span>
        </div>
        {!isCreationEvent && (
          <div className="text-surface-500 dark:text-surface-400 mt-0.5 pl-5 text-xs">
            {entry.oldValue !== null && entry.oldValue !== '' && (
              <>
                <span className="line-through">
                  {formatHistoryValue(entry.field, entry.oldValue)}
                </span>{' '}
                <span className="text-surface-300 dark:text-surface-600">&rarr;</span>{' '}
              </>
            )}
            <span>{formatHistoryValue(entry.field, entry.newValue)}</span>
          </div>
        )}
      </div>
    </div>
  );
};
