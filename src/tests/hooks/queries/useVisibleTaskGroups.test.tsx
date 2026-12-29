import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useVisibleTaskGroups, type VisibleTaskGroup } from '$hooks/queries/useVisibleTasks';
import { dataStore, defaultDataStore, defaultUIState } from '$lib/store';
import { setRecentlyDeletedView } from '$lib/store/ui';
import type { Task } from '$types/task/model';
import { makeTask } from '../../fixtures';

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    subscribe: vi.fn(() => vi.fn()),
    setRecentlyDeletedView: vi.fn(() => Promise.resolve()),
  },
}));

vi.mock('$lib/database', () => ({
  db: mockDb,
}));

vi.mock('$context/settingsContext', () => ({
  settingsStore: {
    getState: vi.fn(() => ({})),
  },
}));

vi.mock('$lib/toast-manager', () => ({
  toastManager: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('$lib/ical/vtodo', () => ({
  toAppleEpoch: vi.fn((ms: number) => ms),
}));

vi.mock('$lib/task/recurrence', () => ({
  getNextOccurrence: vi.fn(),
  parseRRule: vi.fn(() => ({})),
}));

const seedStore = (tasks: Task[]) => {
  dataStore.save({
    ...defaultDataStore,
    tasks,
    ui: { ...defaultUIState, activeView: 'tasks' },
  });
};

let visibleGroups: VisibleTaskGroup[] = [];

const Probe = () => {
  visibleGroups = useVisibleTaskGroups();
  return null;
};

describe('useVisibleTaskGroups', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    vi.clearAllMocks();
    visibleGroups = [];
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('shows Recently Deleted tasks in the same render as the view switch', () => {
    seedStore([
      makeTask({
        id: 'deleted-task',
        uid: 'deleted-task-uid',
        deletedAt: new Date('2025-02-01T00:00:00.000Z'),
      }),
    ]);

    act(() => {
      root.render(createElement(Probe));
    });
    expect(visibleGroups.flatMap((group) => group.tasks)).toHaveLength(0);

    act(() => {
      setRecentlyDeletedView();
    });

    expect(visibleGroups.flatMap((group) => group.tasks).map((task) => task.id)).toEqual([
      'deleted-task',
    ]);
  });
});
