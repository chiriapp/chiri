import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNotifications } from '$hooks/system/useNotifications';
import type { NotificationActionEvent } from '$types/notifications/events';
import type { Task } from '$types/task/model';

const tauriMocks = vi.hoisted(() => {
  const handlers = new Map<string, (event: { payload: NotificationActionEvent }) => void>();
  return {
    handlers,
    invoke: vi.fn(() => Promise.resolve()),
    listen: vi.fn(
      (eventName: string, handler: (event: { payload: NotificationActionEvent }) => void) => {
        handlers.set(eventName, handler);
        return Promise.resolve(() => handlers.delete(eventName));
      },
    ),
  };
});

vi.mock('@tauri-apps/api/event', () => ({
  listen: tauriMocks.listen,
}));

vi.mock('@tauri-apps/api/core', () => ({
  invoke: tauriMocks.invoke,
}));

const notificationMocks = vi.hoisted(() => {
  const setNotificationActionConfig = vi.fn(() => Promise.resolve());
  return {
    setNotificationActionConfig,
    checkNotificationPermission: vi.fn(() => Promise.resolve({ status: 'granted' })),
    requestNotificationPermission: vi.fn(() =>
      Promise.resolve({ granted: true, status: 'granted' }),
    ),
    sendNotification: vi.fn(() => Promise.resolve()),
    sendSimpleNotification: vi.fn(() => Promise.resolve()),
  };
});

vi.mock('$lib/notifications', () => notificationMocks);

const snoozeMocks = vi.hoisted(() => ({
  snoozeTaskFor: vi.fn(),
  getTaskSnoozeStatus: vi.fn(() => ({ isSnoozed: false, justUnsnoozed: false })),
  getSnoozedUntil: vi.fn(() => undefined),
  subscribeToSnoozes: vi.fn(() => () => {}),
  useTaskSnooze: vi.fn(() => ({ until: undefined, clear: vi.fn() })),
}));

vi.mock('$lib/notifications/snoozes', () => snoozeMocks);

const settingsMock = vi.hoisted(() => ({
  notifications: true,
  notificationActions: {
    complete: true,
    snooze: true,
    snoozeDurations: [
      { id: '30m', value: 30, unit: 'minutes' },
      { id: '1h', value: 1, unit: 'hours' },
    ],
    order: ['complete', 'snooze'],
  },
  notifyReminders: true,
  notifyOverdue: true,
  quietHoursEnabled: false,
  quietHoursStart: 22,
  quietHoursEnd: 8,
}));

vi.mock('$context/settingsContext', () => ({
  useSettingsStore: () => settingsMock,
}));

const taskMocks = vi.hoisted(() => ({
  toggleTaskComplete: vi.fn(),
  tasks: [] as Task[],
}));

vi.mock('$hooks/queries/useTasks', () => ({
  useTasks: () => ({ data: taskMocks.tasks }),
  useToggleTaskComplete: () => ({ mutate: taskMocks.toggleTaskComplete }),
}));

const taskHighlightMocks = vi.hoisted(() => ({
  highlightTask: vi.fn(),
}));

vi.mock('$context/taskHighlightContext', () => ({
  useTaskHighlight: () => ({ highlightTask: taskHighlightMocks.highlightTask }),
}));

const taskSelectionMocks = vi.hoisted(() => ({
  clearSelection: vi.fn(),
}));

vi.mock('$context/taskSelectionContext', () => ({
  useTaskSelection: () => ({ clearSelection: taskSelectionMocks.clearSelection }),
}));

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const Harness = ({ isOnboardingActive = false }: { isOnboardingActive?: boolean }) => {
  useNotifications({ isOnboardingActive });
  return null;
};

describe('useNotifications notification-action listener', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    tauriMocks.invoke.mockClear();
    tauriMocks.listen.mockClear();
    tauriMocks.handlers.clear();
    notificationMocks.setNotificationActionConfig.mockClear();
    notificationMocks.sendNotification.mockClear();
    taskMocks.toggleTaskComplete.mockClear();
    taskMocks.tasks = [];
    snoozeMocks.snoozeTaskFor.mockClear();
    taskHighlightMocks.highlightTask.mockClear();
    taskSelectionMocks.clearSelection.mockClear();
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  const renderHarness = async (isOnboardingActive = false) => {
    await act(async () => {
      root.render(createElement(Harness, { isOnboardingActive }));
    });
  };

  const emitAction = (event: NotificationActionEvent) => {
    const handler = tauriMocks.handlers.get('notification-action');
    expect(handler).toBeDefined();
    handler?.({ payload: event });
  };

  const makeTask = (overrides: Partial<Task> = {}): Task => {
    const now = new Date();
    return {
      id: 'task-1',
      uid: 'uid-1',
      title: 'Cancelled task',
      description: '',
      status: 'cancelled',
      completed: false,
      priority: 'none',
      createdAt: now,
      modifiedAt: now,
      dueDate: new Date(now.getTime() - 1_000),
      reminders: [{ id: 'reminder-1', trigger: new Date(now.getTime() - 1_000) }],
      sortOrder: 0,
      accountId: 'account-1',
      calendarId: 'calendar-1',
      synced: true,
      ...overrides,
    };
  };

  it('syncs notification action config on mount', async () => {
    await renderHarness();
    expect(notificationMocks.setNotificationActionConfig).toHaveBeenCalledOnce();
    expect(notificationMocks.setNotificationActionConfig).toHaveBeenCalledWith({
      complete: true,
      snooze: true,
      snoozeDurations: [
        { id: '30m', value: 30, unit: 'minutes' },
        { id: '1h', value: 1, unit: 'hours' },
      ],
      order: ['complete', 'snooze'],
    });
  });

  it('does not notify cancelled tasks', async () => {
    taskMocks.tasks = [makeTask()];

    await renderHarness();

    expect(notificationMocks.sendNotification).not.toHaveBeenCalled();
  });

  it('completes the task when the action is complete', async () => {
    await renderHarness();

    emitAction({ action: 'complete', taskId: 'task-1', notificationType: 'overdue' });

    expect(taskMocks.toggleTaskComplete).toHaveBeenCalledOnce();
    expect(taskMocks.toggleTaskComplete).toHaveBeenCalledWith('task-1');
  });

  it('snoozes the task for the parsed duration when action matches snooze-{n}s', async () => {
    await renderHarness();

    emitAction({ action: 'snooze-1800s', taskId: 'task-3', notificationType: 'overdue' });

    expect(snoozeMocks.snoozeTaskFor).toHaveBeenCalledOnce();
    expect(snoozeMocks.snoozeTaskFor).toHaveBeenCalledWith('task-3', 30);
  });

  it('ignores unknown notification actions', async () => {
    await renderHarness();

    emitAction({ action: 'dismiss', taskId: 'task-4', notificationType: 'overdue' });

    expect(taskMocks.toggleTaskComplete).not.toHaveBeenCalled();
    expect(snoozeMocks.snoozeTaskFor).not.toHaveBeenCalled();
  });

  it('highlights the task and clears multi-selection when the action is highlight', async () => {
    await renderHarness();

    emitAction({ action: 'highlight', taskId: 'task-2', notificationType: 'overdue' });

    expect(taskSelectionMocks.clearSelection).toHaveBeenCalledOnce();
    expect(taskHighlightMocks.highlightTask).toHaveBeenCalledOnce();
    expect(taskHighlightMocks.highlightTask).toHaveBeenCalledWith('task-2');
  });

  it('defers overdue notifications while onboarding is active', async () => {
    taskMocks.tasks = [
      makeTask({
        title: 'Test task',
        status: 'needs-action',
        dueDate: new Date(Date.now() - 60_000),
        reminders: [],
      }),
    ];

    await renderHarness(true);
    expect(notificationMocks.sendNotification).not.toHaveBeenCalled();

    await renderHarness(false);
    await vi.waitFor(() =>
      expect(notificationMocks.sendNotification).toHaveBeenCalledWith({
        title: 'Task Overdue',
        body: 'Test task',
        taskId: 'task-1',
        notificationType: 'overdue',
      }),
    );
  });

  it('defers reminders that fall due while onboarding is active', async () => {
    await renderHarness(true);

    taskMocks.tasks = [
      makeTask({
        title: 'Test task',
        status: 'needs-action',
        dueDate: undefined,
        reminders: [{ id: 'reminder-1', trigger: new Date() }],
      }),
    ];
    await renderHarness(true);
    expect(notificationMocks.sendNotification).not.toHaveBeenCalled();

    await renderHarness(false);
    await vi.waitFor(() =>
      expect(notificationMocks.sendNotification).toHaveBeenCalledWith({
        title: 'Task Reminder',
        body: 'Test task',
        taskId: 'task-1',
        notificationType: 'reminder',
      }),
    );
  });
});
