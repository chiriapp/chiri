import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFileDrop } from '$hooks/system/useFileDrop';

const tauriMocks = vi.hoisted(() => {
  const handlers = new Map<string, (event: { payload: { paths: string[] } }) => void>();
  return {
    handlers,
    invoke: vi.fn(() => Promise.resolve()),
    importMobileConfig: vi.fn(async (): Promise<unknown> => ({ ok: true, candidates: [] })),
    listen: vi.fn(
      (eventName: string, handler: (event: { payload: { paths: string[] } }) => void) => {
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

vi.mock('@tauri-apps/plugin-os', () => ({
  platform: vi.fn(() => 'macos'),
}));

vi.mock('$lib/mobileconfig/import', () => ({
  importMobileConfig: tauriMocks.importMobileConfig,
}));

vi.mock('$lib/logger', () => ({
  loggers: {
    fileDrop: {
      warn: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      debug: vi.fn(),
    },
  },
}));

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

interface HarnessCallbacks {
  onFileDrop?: (file: { name: string; content: string }) => void;
  onConfigProfileDrop?: (profile: { ok: true; candidates: unknown[] }) => void;
  onConfigProfileError?: (message: string) => void;
  onUnsupportedFile?: (fileName: string) => void;
}

const Harness = ({ callbacks }: { callbacks: HarnessCallbacks }) => {
  const { handleFileDrop, handleDragOver, handleDragEnter, handleDragLeave } = useFileDrop({
    onFileDrop: callbacks.onFileDrop,
    onConfigProfileDrop: callbacks.onConfigProfileDrop,
    onConfigProfileError: callbacks.onConfigProfileError,
    onUnsupportedFile: callbacks.onUnsupportedFile,
  });

  return createElement('div', {
    onDrop: handleFileDrop,
    onDragOver: handleDragOver,
    onDragEnter: handleDragEnter,
    onDragLeave: handleDragLeave,
    'data-testid': 'drop-zone',
  });
};

describe('useFileDrop', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    tauriMocks.invoke.mockClear();
    tauriMocks.importMobileConfig.mockClear();
    tauriMocks.importMobileConfig.mockResolvedValue({ ok: true, candidates: [] });
    tauriMocks.listen.mockClear();
    tauriMocks.handlers.clear();
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  const renderHarness = async (callbacks: HarnessCallbacks = {}) => {
    await act(async () => {
      root.render(createElement(Harness, { callbacks }));
    });
  };

  const dropFile = async (file: File) => {
    const dropZone = container.querySelector('[data-testid="drop-zone"]');
    expect(dropZone).not.toBeNull();

    const files = [file];
    const dataTransfer = {
      files: {
        length: files.length,
        item: (index: number) => files[index] ?? null,
        [Symbol.iterator]: function* () {
          yield* files;
        },
        ...Object.fromEntries(files.map((f, i) => [i, f])),
      },
      types: ['Files'],
      dropEffect: 'none',
      effectAllowed: 'all',
      items: {
        length: files.length,
        add: () => {},
        remove: () => {},
        clear: () => {},
        [Symbol.iterator]: function* () {
          yield* files.map((f) => ({ kind: 'file', type: f.type, getAsFile: () => f }));
        },
      },
      getData: () => '',
      setData: () => {},
      clearData: () => {},
      setDragImage: () => {},
    };

    const dropEvent = new MouseEvent('drop', {
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(dropEvent, 'dataTransfer', {
      value: dataTransfer,
    });

    await act(async () => {
      dropZone!.dispatchEvent(dropEvent);
    });
  };

  it('calls onUnsupportedFile when an unsupported file is dropped', async () => {
    const onUnsupportedFile = vi.fn();
    await renderHarness({ onUnsupportedFile });

    const file = new File(['content'], 'photo.png', { type: 'image/png' });
    await dropFile(file);

    expect(onUnsupportedFile).toHaveBeenCalledOnce();
    expect(onUnsupportedFile).toHaveBeenCalledWith('photo.png');
  });

  it('calls onFileDrop when a .json file is dropped', async () => {
    const onFileDrop = vi.fn();
    await renderHarness({ onFileDrop });

    const file = new File(['{"tasks":[]}'], 'tasks.json', { type: 'application/json' });
    await dropFile(file);

    expect(onFileDrop).toHaveBeenCalledOnce();
    expect(onFileDrop).toHaveBeenCalledWith({ name: 'tasks.json', content: '{"tasks":[]}' });
  });

  it('calls onFileDrop when an .ics file is dropped', async () => {
    const onFileDrop = vi.fn();
    await renderHarness({ onFileDrop });

    const file = new File(['BEGIN:VCALENDAR'], 'calendar.ics', { type: 'text/calendar' });
    await dropFile(file);

    expect(onFileDrop).toHaveBeenCalledOnce();
    expect(onFileDrop).toHaveBeenCalledWith({ name: 'calendar.ics', content: 'BEGIN:VCALENDAR' });
  });

  it('explains that encrypted configuration profiles need an unencrypted alternative', async () => {
    const onConfigProfileError = vi.fn();
    tauriMocks.importMobileConfig.mockResolvedValueOnce({
      ok: false,
      reason: 'encrypted-profile-unsupported',
    });
    await renderHarness({ onConfigProfileError });

    const file = new File(['encrypted'], 'account.mobileconfig', {
      type: 'application/x-apple-aspen-config',
    });
    await dropFile(file);

    expect(onConfigProfileError).toHaveBeenCalledWith(
      'Encrypted configuration profiles are not supported yet. Ask the provider for an unsigned or signed profile instead.',
    );
  });
});
