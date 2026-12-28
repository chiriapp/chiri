import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TrayMenu } from '$components/TrayMenu';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const tauriMocks = vi.hoisted(() => {
  const listeners = new Map<string, (event: { payload: unknown }) => void>();
  const focusHandlers: Array<(event: { payload: boolean }) => void> = [];
  return {
    listeners,
    focusHandlers,
    invoke: vi.fn(
      (_command: string, _args?: Record<string, unknown>): Promise<unknown> => Promise.resolve(),
    ),
    listen: vi.fn((eventName: string, handler: (event: { payload: unknown }) => void) => {
      listeners.set(eventName, handler);
      return Promise.resolve(() => listeners.delete(eventName));
    }),
    onFocusChanged: vi.fn((handler: (event: { payload: boolean }) => void) => {
      focusHandlers.push(handler);
      return Promise.resolve(() => {});
    }),
  };
});

vi.mock('@tauri-apps/api/core', () => ({ invoke: tauriMocks.invoke }));
vi.mock('@tauri-apps/api/event', () => ({ listen: tauriMocks.listen }));
vi.mock('@tauri-apps/api/window', () => ({
  getCurrentWindow: () => ({ onFocusChanged: tauriMocks.onFocusChanged }),
}));

const defaultState = { lastSyncText: 'Last sync: Never', hasCaldavAccount: false };

const invocationsOf = (command: string) =>
  tauriMocks.invoke.mock.calls.filter(([name]) => name === command);

describe('TrayMenu', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    tauriMocks.listeners.clear();
    tauriMocks.focusHandlers.length = 0;
    tauriMocks.invoke.mockReset();
    tauriMocks.invoke.mockImplementation((command: string) => {
      if (command === 'get_tray_menu_state') return Promise.resolve(defaultState);
      return Promise.resolve();
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const renderMenu = async () => {
    await act(async () => {
      root.render(<TrayMenu />);
    });
  };

  it('renders the sync state reported by the backend', async () => {
    await renderMenu();

    expect(container.textContent).toContain('Last sync: Never');
    expect(container.textContent).toContain('Add Account…');
    expect(container.textContent).not.toContain('Sync Now');

    act(() => {
      tauriMocks.listeners.get('tray-menu-state')?.({
        payload: { lastSyncText: 'Last sync: 12:30', hasCaldavAccount: true },
      });
    });

    expect(container.textContent).toContain('Last sync: 12:30');
    expect(container.textContent).toContain('Sync Now');
    expect(container.textContent).not.toContain('Add Account…');
  });

  it('sends the selected action to the backend', async () => {
    await renderMenu();

    const settings = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Settings',
    );
    expect(settings).toBeDefined();

    act(() => settings?.click());

    expect(invocationsOf('tray_menu_action').map(([, args]) => args)).toEqual([
      { action: 'settings' },
    ]);
  });

  it('arms hover styling only once the pointer moves', async () => {
    await renderMenu();

    const menu = container.querySelector<HTMLElement>('[role="menu"]');
    const item = () =>
      Array.from(container.querySelectorAll('button')).find(
        (button) => button.textContent === 'Add Account…',
      );
    const hoverStyled = () => item()?.className.includes('hover:bg-black/[0.055]');

    expect(menu).not.toBeNull();
    expect(hoverStyled()).toBe(false);

    act(() => {
      menu?.dispatchEvent(new Event('pointermove', { bubbles: true }));
    });
    expect(hoverStyled()).toBe(true);

    act(() => {
      for (const handler of tauriMocks.focusHandlers) handler({ payload: true });
    });
    expect(hoverStyled()).toBe(false);
  });

  it('moves the highlight with the arrow keys and closes on escape', async () => {
    await renderMenu();

    const items = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not(:disabled)'),
    );
    expect(items.map((item) => item.textContent)).toEqual([
      'Add Account…',
      'Open Chiri',
      'Settings',
      'Quit',
    ]);

    const pressKey = (key: string) => {
      act(() => {
        (document.activeElement ?? document.body).dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
      });
    };

    pressKey('ArrowDown');
    expect(document.activeElement).toBe(items[0]);

    pressKey('ArrowUp');
    expect(document.activeElement).toBe(items[items.length - 1]);

    pressKey('Escape');
    expect(invocationsOf('hide_tray_menu')).toHaveLength(1);
  });
});
