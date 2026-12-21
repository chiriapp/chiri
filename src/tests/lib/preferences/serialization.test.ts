import { describe, expect, it, vi } from 'vitest';
import type { KeyboardShortcut } from '$types/shortcuts';

vi.mock('@tauri-apps/plugin-os', () => ({
  platform: () => 'macos',
}));

const shortcut = (overrides: Partial<KeyboardShortcut>): KeyboardShortcut => ({
  id: 'test-shortcut',
  key: 'n',
  description: 'Test shortcut',
  ...overrides,
});

describe('mergeShortcuts', () => {
  it('restores defaults for stored shortcuts reserved by macOS', async () => {
    const { mergeShortcuts } = await import('$lib/preferences/normalization');
    const defaults = [shortcut({ id: 'new-task', key: 'n', meta: true })];
    const existing = [shortcut({ id: 'new-task', key: 'q', meta: true })];

    expect(mergeShortcuts(existing, defaults)).toEqual(defaults);
  });

  it('keeps non-reserved stored shortcuts', async () => {
    const { mergeShortcuts } = await import('$lib/preferences/normalization');
    const defaults = [shortcut({ id: 'new-task', key: 'n', meta: true })];
    const existing = [shortcut({ id: 'new-task', key: 'j', meta: true })];

    expect(mergeShortcuts(existing, defaults)).toEqual(existing);
  });
});

describe('enableSystemTrayExplicitlySet round-trip', () => {
  it('preserves the explicit tray flag through export and import', async () => {
    const { exportSettings, importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const state = {
      ...defaultState,
      enableSystemTray: false,
      enableSystemTrayExplicitlySet: true,
    };

    const exported = exportSettings(state);
    const imported = importSettings(exported, defaultState);

    expect(imported).not.toBeNull();
    expect(imported?.enableSystemTray).toBe(false);
    expect(imported?.enableSystemTrayExplicitlySet).toBe(true);
  });

  it('defaults the explicit tray flag to false when missing from imported data', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const exported = JSON.stringify({
      version: 1,
      enableSystemTray: true,
    });

    const imported = importSettings(exported, defaultState);

    expect(imported).not.toBeNull();
    expect(imported?.enableSystemTray).toBe(true);
    expect(imported?.enableSystemTrayExplicitlySet).toBe(false);
  });
});

describe('status and progress synchronization', () => {
  it('round-trips the synchronization preference', async () => {
    const { exportSettings, importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      exportSettings({
        ...defaultState,
        defaultStatus: 'completed',
        defaultPercentComplete: 42,
        syncStatusProgress: false,
        progressIncrement: 10,
        completeInProcessTasks: true,
      }),
      defaultState,
    );

    expect(imported?.syncStatusProgress).toBe(false);
    expect(imported?.defaultStatus).toBe('completed');
    expect(imported?.defaultPercentComplete).toBe(42);
    expect(imported?.progressIncrement).toBe(10);
    expect(imported?.completeInProcessTasks).toBe(true);
  });

  it('defaults the preference to enabled when importing older settings', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(JSON.stringify({ version: 1 }), defaultState);

    expect(imported?.syncStatusProgress).toBe(true);
    expect(imported?.progressIncrement).toBe(5);
    expect(imported?.completeInProcessTasks).toBe(true);
  });

  it('falls back to the default for an invalid progress increment', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      JSON.stringify({ version: 1, progressIncrement: 7 }),
      defaultState,
    );

    expect(imported?.progressIncrement).toBe(5);
  });
});

describe('editor field migration', () => {
  it('keeps legacy grouped visibility settings in sync', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      JSON.stringify({
        version: 1,
        editorFieldVisibility: { status: false },
        editorFieldOrder: ['status', 'description'],
      }),
      defaultState,
    );

    expect(imported?.editorFieldVisibility.status).toBe(false);
    expect(imported?.editorFieldVisibility.progress).toBe(false);
    expect(imported?.editorFieldOrder.slice(0, 2)).toEqual(['status', 'progress']);
  });

  it('keeps independently configured progress visibility intact', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      JSON.stringify({
        version: 1,
        editorFieldVisibility: { status: false, progress: true },
        editorFieldOrder: ['progress', 'status'],
      }),
      defaultState,
    );

    expect(imported?.editorFieldVisibility).toMatchObject({ status: false, progress: true });
    expect(imported?.editorFieldOrder.slice(0, 2)).toEqual(['progress', 'status']);
  });
});

describe('snooze duration limits', () => {
  it('clamps imported durations to one year', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      JSON.stringify({
        version: 1,
        notificationActions: {
          complete: true,
          snooze: true,
          snoozeDurations: [{ id: 'too-long', value: Number.MAX_SAFE_INTEGER, unit: 'weeks' }],
          order: ['complete', 'snooze'],
        },
      }),
      defaultState,
    );

    expect(imported?.notificationActions.snoozeDurations[0].value).toBe(52);
  });
});

describe('task list scrolling', () => {
  it('round-trips the new task reveal preference', async () => {
    const { exportSettings, importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      exportSettings({ ...defaultState, newTaskReveal: 'highlight' }),
      defaultState,
    );

    expect(imported?.newTaskReveal).toBe('highlight');
  });

  it('round-trips the description visibility preference', async () => {
    const { exportSettings, importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      exportSettings({ ...defaultState, showTaskDescriptions: false }),
      defaultState,
    );

    expect(imported?.showTaskDescriptions).toBe(false);
  });

  it('scrolls to new tasks when importing older settings', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(JSON.stringify({ version: 1 }), defaultState);

    expect(imported?.newTaskReveal).toBe('scroll');
  });

  it('falls back to scrolling for an unknown new task reveal', async () => {
    const { importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const imported = importSettings(
      JSON.stringify({ version: 1, newTaskReveal: 'pulse' }),
      defaultState,
    );

    expect(imported?.newTaskReveal).toBe('scroll');
  });
});

describe('donationReminder round-trip', () => {
  it('preserves reminder progress through export and import', async () => {
    const { exportSettings, importSettings } = await import('$lib/preferences/serialization');
    const { defaultState } = await import('$context/settingsDefaults');

    const donationReminder = {
      firstUsedAt: 1000,
      lastShownAt: 2000,
      showCount: 1,
      dismissed: false,
    };
    const imported = importSettings(
      exportSettings({ ...defaultState, donationReminder }),
      defaultState,
    );

    expect(imported?.donationReminder).toEqual(donationReminder);
  });
});
