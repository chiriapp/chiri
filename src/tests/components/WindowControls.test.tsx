import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WindowControls } from '$components/WindowControls';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

let mockPlatform = 'windows';
let mockMaximized = false;
let mockFullscreen = false;
let resizeListeners: Array<() => void> = [];
let focusListeners: Array<(event: { payload: boolean }) => void> = [];
let eventListeners = new Map<string, (event: { payload: unknown }) => void>();

const mockWindow = {
  minimize: vi.fn(async () => {}),
  toggleMaximize: vi.fn(async () => {}),
  close: vi.fn(async () => {}),
  isMaximized: vi.fn(async () => mockMaximized),
  isFullscreen: vi.fn(async () => mockFullscreen),
  onResized: vi.fn(async (listener: () => void) => {
    resizeListeners.push(listener);
    return () => {
      resizeListeners = resizeListeners.filter((entry) => entry !== listener);
    };
  }),
  onFocusChanged: vi.fn(async (listener: (event: { payload: boolean }) => void) => {
    focusListeners.push(listener);
    return () => {
      focusListeners = focusListeners.filter((entry) => entry !== listener);
    };
  }),
};

const mockSettings = {
  windowDecorationStyle: 'integrated' as 'integrated' | 'native',
  showCursorPointers: true,
};
const mockInvoke = vi.fn(async (..._args: unknown[]) => {});

vi.mock('@tauri-apps/api/window', () => ({
  getCurrentWindow: () => mockWindow,
}));

vi.mock('@tauri-apps/api/core', () => ({
  invoke: (...args: unknown[]) => mockInvoke(...args),
}));

vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn(async (eventName: string, handler: (event: { payload: unknown }) => void) => {
    eventListeners.set(eventName, handler);
    return () => {
      eventListeners.delete(eventName);
    };
  }),
}));

vi.mock('@tauri-apps/plugin-os', () => ({
  platform: () => mockPlatform,
}));

vi.mock('$context/settingsContext', () => ({
  settingsStore: {
    subscribe: vi.fn(() => () => {}),
    getSnapshot: () => mockSettings,
  },
}));

describe('WindowControls', () => {
  let container: HTMLDivElement;
  let root: Root;

  const renderControls = async () => {
    await act(async () => {
      root.render(<WindowControls />);
    });
  };

  const getButton = (label: string) =>
    container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

  beforeEach(() => {
    mockPlatform = 'windows';
    mockMaximized = false;
    mockFullscreen = false;
    resizeListeners = [];
    focusListeners = [];
    eventListeners = new Map();
    mockSettings.windowDecorationStyle = 'integrated';
    vi.clearAllMocks();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('renders caption buttons on Windows with integrated decorations', async () => {
    await renderControls();

    expect(getButton('Minimize')).not.toBeNull();
    expect(getButton('Maximize')).not.toBeNull();
    expect(getButton('Close')).not.toBeNull();
  });

  it('invokes the matching window action for each caption button', async () => {
    await renderControls();

    await act(async () => {
      getButton('Minimize')?.click();
      getButton('Maximize')?.click();
      getButton('Close')?.click();
    });

    expect(mockWindow.minimize).toHaveBeenCalledOnce();
    expect(mockWindow.toggleMaximize).toHaveBeenCalledOnce();
    expect(mockWindow.close).toHaveBeenCalledOnce();
  });

  it('shows a restore button while maximized and updates after resizing', async () => {
    mockMaximized = true;
    await renderControls();

    expect(getButton('Restore')).not.toBeNull();

    mockMaximized = false;
    await act(async () => {
      for (const listener of resizeListeners) listener();
    });

    expect(getButton('Maximize')).not.toBeNull();
  });

  it('highlights the hovered caption button from native hover events', async () => {
    await renderControls();

    const listener = eventListeners.get('caption-button-hover');
    expect(listener).toBeDefined();

    await act(async () => {
      listener?.({ payload: 'close' });
    });

    expect(getButton('Close')?.classList.contains('bg-[#c42b1c]')).toBe(true);
    expect(getButton('Maximize')?.classList.contains('bg-surface-200')).toBe(false);

    await act(async () => {
      listener?.({ payload: 'maximize' });
    });

    expect(getButton('Close')?.classList.contains('bg-[#c42b1c]')).toBe(false);
    expect(getButton('Maximize')?.classList.contains('bg-surface-200')).toBe(true);

    await act(async () => {
      listener?.({ payload: null });
    });

    expect(getButton('Maximize')?.classList.contains('bg-surface-200')).toBe(false);
  });

  it('highlights caption buttons from pointer interaction', async () => {
    await renderControls();
    const minimize = getButton('Minimize');

    await act(async () => {
      minimize?.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }));
    });
    expect(minimize?.classList.contains('bg-surface-200')).toBe(true);

    await act(async () => {
      minimize?.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    });
    expect(minimize?.classList.contains('bg-surface-300')).toBe(true);

    await act(async () => {
      minimize?.dispatchEvent(new MouseEvent('pointerout', { bubbles: true }));
    });
    expect(minimize?.classList.contains('bg-surface-300')).toBe(false);
    expect(minimize?.classList.contains('bg-surface-200')).toBe(false);
  });

  it('clears hover and pressed styles when the window loses focus', async () => {
    await renderControls();
    const minimize = getButton('Minimize');

    await act(async () => {
      minimize?.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }));
      minimize?.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    });
    expect(minimize?.classList.contains('bg-surface-300')).toBe(true);

    await act(async () => {
      for (const listener of focusListeners) listener({ payload: false });
    });
    expect(minimize?.classList.contains('bg-surface-300')).toBe(false);
    expect(minimize?.classList.contains('bg-surface-200')).toBe(false);
  });

  it('opens the window system menu on right-clicking a titlebar drag region', async () => {
    const region = document.createElement('div');
    region.setAttribute('data-tauri-drag-region', 'deep');
    const title = document.createElement('span');
    const button = document.createElement('button');
    region.append(title, button);
    document.body.append(region);

    await renderControls();

    await act(async () => {
      title.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    });
    expect(mockInvoke).toHaveBeenCalledWith('show_window_system_menu', undefined);

    mockInvoke.mockClear();
    await act(async () => {
      button.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    });
    expect(mockInvoke).not.toHaveBeenCalled();

    region.remove();
  });

  it('opens the window system menu on Alt+Space', async () => {
    await renderControls();

    await act(async () => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          altKey: true,
          code: 'Space',
          bubbles: true,
          cancelable: true,
        }),
      );
    });

    expect(mockInvoke).toHaveBeenCalledWith('show_window_system_menu', { anchor: 'top-left' });
  });

  it('renders nothing on macOS', async () => {
    mockPlatform = 'macos';
    await renderControls();

    expect(container.firstChild).toBeNull();
  });

  it('renders nothing on unsupported platforms', async () => {
    mockPlatform = 'linux';
    await renderControls();

    expect(container.firstChild).toBeNull();
  });

  it('renders nothing when using native window decorations', async () => {
    mockSettings.windowDecorationStyle = 'native';
    await renderControls();

    expect(container.firstChild).toBeNull();
  });

  it('hides itself while the window is fullscreen', async () => {
    mockFullscreen = true;
    await renderControls();

    expect(container.firstChild).toBeNull();
  });
});
