import { listen } from '@tauri-apps/api/event';
import { differenceInSeconds, isPast } from 'date-fns';
import { useCallback, useEffect, useRef } from 'react';
import { useSettingsStore } from '$context/settingsContext';
import { useTaskHighlight } from '$context/taskHighlightContext';
import { useTaskSelection } from '$context/taskSelectionContext';
import { useTasks, useToggleTaskComplete } from '$hooks/queries/useTasks';
import { loggers } from '$lib/logger';
import {
  checkNotificationPermission,
  requestNotificationPermission,
  sendNotification,
  setNotificationActionConfig,
} from '$lib/notifications';
import { getTaskSnoozeStatus, snoozeTaskFor } from '$lib/notifications/snoozes';
import type { NotificationActionEvent, NotificationType } from '$types/notifications/events';
import type { Task } from '$types/task/model';

const log = loggers.notifications;

interface NotificationOptions {
  title: string;
  body: string;
  taskId: string;
  notificationType: NotificationType;
}

const showNotification = async (options: NotificationOptions) => {
  try {
    // use our native permission check
    const permissionStatus = await checkNotificationPermission();
    let permissionGranted = permissionStatus.status === 'granted';

    if (!permissionGranted) {
      // request permission using native API
      const result = await requestNotificationPermission();
      permissionGranted = result.granted;

      log.info('Notification permission requested:', result);
    }

    if (permissionGranted) {
      await sendNotification({
        title: options.title,
        body: options.body,
        taskId: options.taskId,
        notificationType: options.notificationType,
      });
      log.info('Notification sent:', {
        title: options.title,
        body: options.body,
      });
    } else {
      log.warn('Notification permission not granted:', permissionStatus.status);
    }
  } catch (error) {
    log.error('Failed to show notification:', error);
  }
};

// helper: Check if current time is within quiet hours
const isInQuietHours = (
  quietHoursEnabled: boolean,
  quietHoursStart: number,
  quietHoursEnd: number,
): boolean => {
  if (!quietHoursEnabled) return false;
  const hour = new Date().getHours();
  return quietHoursStart <= quietHoursEnd
    ? hour >= quietHoursStart && hour < quietHoursEnd
    : hour >= quietHoursStart || hour < quietHoursEnd;
};

// helper: Process reminders for a task
const processTaskReminders = (
  task: Task,
  now: Date,
  justUnsnoozed: boolean,
  notifiedReminders: Set<string>,
  reminderLookbackStart: number | null,
): boolean => {
  if (!task.reminders || task.reminders.length === 0) return justUnsnoozed;

  let stillJustUnsnoozed = justUnsnoozed;

  for (const reminder of task.reminders) {
    const reminderKey = `reminder-${task.id}-${reminder.id}`;

    // skip if we already notified about this reminder
    if (notifiedReminders.has(reminderKey)) continue;

    const reminderDate = new Date(reminder.trigger);
    const secondsUntilReminder = differenceInSeconds(reminderDate, now);

    // fire reminder when the time has arrived (0 or past, within 60 second window to avoid missing)
    // OR if it fell due while notification checks were paused
    // OR if the task was just unsnoozed
    const shouldNotify =
      (secondsUntilReminder <= 0 &&
        (secondsUntilReminder >= -60 ||
          (reminderLookbackStart !== null && reminderDate.getTime() >= reminderLookbackStart))) ||
      stillJustUnsnoozed;

    if (shouldNotify) {
      showNotification({
        title: stillJustUnsnoozed ? 'Snoozed Task Reminder' : 'Task Reminder',
        body: task.title,
        taskId: task.id,
        notificationType: 'reminder',
      });
      notifiedReminders.add(reminderKey);
      stillJustUnsnoozed = false; // mark as handled so we don't re-trigger other notifications
    }
  }

  return stillJustUnsnoozed;
};

// helper: Process overdue notification for a task
const processOverdueNotification = (
  task: Task,
  justUnsnoozed: boolean,
  notifiedTasks: Set<string>,
) => {
  if (!task.dueDate) return;

  const dueDate = new Date(task.dueDate);
  const taskKey = `due-${task.id}-${dueDate.getTime()}`;

  // skip if we already notified about this task
  if (notifiedTasks.has(taskKey)) return;

  // notify when task is overdue or just unsnoozed
  if (isPast(dueDate) || justUnsnoozed) {
    showNotification({
      title: justUnsnoozed ? 'Snoozed Task Overdue' : 'Task Overdue',
      body: task.title,
      taskId: task.id,
      notificationType: 'overdue',
    });
    notifiedTasks.add(taskKey);
  }
};

// helper: Handle notification action events
const handleNotificationAction = (
  action: string,
  taskId: string,
  toggleTaskComplete: (taskId: string) => void,
  snoozeTask: (taskId: string, durationMinutes: number) => void,
  highlightTask: (taskId: string) => void,
) => {
  if (action === 'complete') {
    toggleTaskComplete(taskId);
    log.info('Completing task:', taskId);
  } else if (action === 'highlight') {
    highlightTask(taskId);
    log.info('Highlighting task from notification:', taskId);
  } else {
    const match = action.match(/^snooze-(\d+)s$/);
    if (match) {
      const durationSeconds = parseInt(match[1], 10);
      snoozeTask(taskId, durationSeconds / 60);
    } else {
      log.warn('Ignoring unknown notification action:', action);
    }
  }
};

// helper: Clean up notification refs to prevent memory leaks
const cleanupNotificationRefs = (notifiedTasks: Set<string>, notifiedReminders: Set<string>) => {
  if (notifiedTasks.size > 1000) {
    notifiedTasks.clear();
  }
  if (notifiedReminders.size > 1000) {
    notifiedReminders.clear();
  }
};

// helper: Clear snooze notification keys for a task
const clearSnoozeKeys = (
  taskId: string,
  notifiedReminders: Set<string>,
  notifiedTasks: Set<string>,
) => {
  for (const key of notifiedReminders) {
    if (key.startsWith(`reminder-${taskId}`)) {
      notifiedReminders.delete(key);
    }
  }
  for (const key of notifiedTasks) {
    if (key.startsWith(`due-${taskId}`)) {
      notifiedTasks.delete(key);
    }
  }
};

interface UseNotificationsOptions {
  isOnboardingActive: boolean;
}

/**
 * hook that monitors tasks and shows notifications for due tasks and reminders
 */
export const useNotifications = ({ isOnboardingActive }: UseNotificationsOptions) => {
  const { data: tasks = [] } = useTasks();
  const {
    notifications,
    notificationActions,
    notifyReminders,
    notifyOverdue,
    quietHoursEnabled,
    quietHoursStart,
    quietHoursEnd,
  } = useSettingsStore();
  const toggleTaskCompleteMutation = useToggleTaskComplete();
  const { clearSelection } = useTaskSelection();
  const { highlightTask } = useTaskHighlight();
  const notifiedTasksRef = useRef<Set<string>>(new Set());
  const notifiedRemindersRef = useRef<Set<string>>(new Set());
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const onboardingPausedAtRef = useRef<number | null>(null);
  const reminderLookbackStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOnboardingActive) {
      onboardingPausedAtRef.current ??= Date.now();
      return;
    }

    const pausedAt = onboardingPausedAtRef.current;
    onboardingPausedAtRef.current = null;
    if (pausedAt === null) return;

    // keep the regular 60 second catch-up window from just before the pause
    const lookbackStart = pausedAt - 60_000;
    reminderLookbackStartRef.current =
      reminderLookbackStartRef.current === null
        ? lookbackStart
        : Math.min(reminderLookbackStartRef.current, lookbackStart);
  }, [isOnboardingActive]);

  // helper function to handle snoozing a task
  const handleSnoozeTask = useCallback((taskId: string, durationMinutes: number) => {
    snoozeTaskFor(taskId, durationMinutes);

    clearSnoozeKeys(taskId, notifiedRemindersRef.current, notifiedTasksRef.current);
    log.info(`Snoozed notification for task: ${taskId} for ${durationMinutes} minutes`);
  }, []);

  // helper function to highlight a task when its notification body is clicked
  const handleHighlightTask = useCallback(
    (taskId: string) => {
      clearSelection();
      highlightTask(taskId);
    },
    [clearSelection, highlightTask],
  );

  // sync notification action config to the backend whenever it changes
  useEffect(() => {
    setNotificationActionConfig(notificationActions).catch((error) => {
      log.error('Failed to sync notification action config:', error);
    });
  }, [notificationActions]);

  useEffect(() => {
    if (!notifications || isOnboardingActive) {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
      return;
    }

    const checkDueTasks = () => {
      if (isInQuietHours(quietHoursEnabled, quietHoursStart, quietHoursEnd)) return;

      const now = new Date();
      const reminderLookbackStart = reminderLookbackStartRef.current;

      for (const task of tasks) {
        if (task.completed || task.status === 'cancelled') continue;
        if (task.deletedAt) continue;

        const snoozeStatus = getTaskSnoozeStatus(task.id, now.getTime());
        if (snoozeStatus.isSnoozed) continue;

        let justUnsnoozed = snoozeStatus.justUnsnoozed;

        if (notifyReminders) {
          justUnsnoozed = processTaskReminders(
            task,
            now,
            justUnsnoozed,
            notifiedRemindersRef.current,
            reminderLookbackStart,
          );
        }

        if (notifyOverdue) {
          processOverdueNotification(task, justUnsnoozed, notifiedTasksRef.current);
        }
      }

      reminderLookbackStartRef.current = null;
      cleanupNotificationRefs(notifiedTasksRef.current, notifiedRemindersRef.current);
    };

    checkDueTasks();
    checkIntervalRef.current = setInterval(checkDueTasks, 60 * 1000);

    const unlistenPromise = listen<NotificationActionEvent>('notification-action', (event) => {
      const { action, taskId, notificationType } = event.payload;
      log.info('Notification action received:', { action, taskId, notificationType });

      handleNotificationAction(
        action,
        taskId,
        (id) => toggleTaskCompleteMutation.mutate(id),
        handleSnoozeTask,
        handleHighlightTask,
      );
    });

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
      unlistenPromise.then((unlisten) => unlisten());
    };
  }, [
    tasks,
    notifications,
    isOnboardingActive,
    notifyReminders,
    notifyOverdue,
    quietHoursEnabled,
    quietHoursStart,
    quietHoursEnd,
    toggleTaskCompleteMutation,
    handleSnoozeTask,
    handleHighlightTask,
  ]);
};
