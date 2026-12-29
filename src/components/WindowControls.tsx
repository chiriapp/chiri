import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import {
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import { settingsStore } from '$context/settingsContext';
import { useWindowFullscreen } from '$hooks/system/useWindowFullscreen';
import { isWindowsPlatform } from '$utils/platform';

const CaptionGlyph = ({ crisp = false, children }: { crisp?: boolean; children: ReactNode }) => (
  <svg
    width="10"
    height="10"
    viewBox="0 0 10 10"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    shapeRendering={crisp ? 'crispEdges' : undefined}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const MinimizeGlyph = () => (
  <CaptionGlyph crisp>
    <path d="M0 5h10" />
  </CaptionGlyph>
);

const MaximizeGlyph = () => (
  <CaptionGlyph crisp>
    <rect x="0.5" y="0.5" width="9" height="9" />
  </CaptionGlyph>
);

const RestoreGlyph = () => (
  <CaptionGlyph crisp>
    <path d="M2.5 2.5V0.5h7v7h-2" />
    <rect x="0.5" y="2.5" width="7" height="7" />
  </CaptionGlyph>
);

const CloseGlyph = () => (
  <CaptionGlyph>
    <path d="M0.5 0.5l9 9M9.5 0.5l-9 9" />
  </CaptionGlyph>
);

const buttonBaseClassName =
  'flex h-[var(--app-header-height)] w-11.5 items-center justify-center outline-hidden focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset';

type CaptionButton = 'minimize' | 'maximize' | 'close';

const CLICKABLE_TAGS = new Set(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL', 'SUMMARY']);
const INTERACTIVE_ROLES = new Set([
  'button',
  'link',
  'menuitem',
  'tab',
  'checkbox',
  'radio',
  'switch',
  'option',
]);

const isInteractiveElement = (element: Element) =>
  CLICKABLE_TAGS.has(element.tagName) ||
  (element.getAttribute('contenteditable') !== null &&
    element.getAttribute('contenteditable') !== 'false') ||
  (element.hasAttribute('tabindex') && element.getAttribute('tabindex') !== '-1') ||
  INTERACTIVE_ROLES.has(element.getAttribute('role') ?? '');

const isTitlebarDragRegionTarget = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;

  const region = target.closest('[data-tauri-drag-region]');
  if (!region || region.getAttribute('data-tauri-drag-region') === 'false') return false;

  for (let element: Element | null = target; element && element !== region; ) {
    if (isInteractiveElement(element)) return false;
    element = element.parentElement;
  }

  return true;
};

const showWindowSystemMenu = (anchor?: 'top-left') => {
  void invoke('show_window_system_menu', anchor ? { anchor } : undefined).catch((error) => {
    console.error('Failed to show window system menu:', error);
  });
};

const getCaptionButtonClassName = (
  variant: 'default' | 'close',
  hovered: boolean,
  pressed: boolean,
) => {
  if (variant === 'close') {
    return `${buttonBaseClassName} ${
      pressed
        ? 'bg-[#c42b1c]/90 text-white'
        : hovered
          ? 'bg-[#c42b1c] text-white'
          : 'text-surface-700 dark:text-surface-200'
    }`;
  }

  return `${buttonBaseClassName} text-surface-700 dark:text-surface-200 ${
    pressed
      ? 'bg-surface-300 dark:bg-surface-600'
      : hovered
        ? 'bg-surface-200 dark:bg-surface-700'
        : ''
  }`;
};

const WindowsWindowControls = () => {
  const [isMaximized, setIsMaximized] = useState(false);
  const [nativeHoveredButton, setNativeHoveredButton] = useState<CaptionButton | null>(null);
  const [pointerHoveredButton, setPointerHoveredButton] = useState<CaptionButton | null>(null);
  const [pressedButton, setPressedButton] = useState<CaptionButton | null>(null);
  const hoveredButton = nativeHoveredButton ?? pointerHoveredButton;
  const isFullscreen = useWindowFullscreen();

  useEffect(() => {
    const window = getCurrentWindow();
    let disposed = false;

    const updateMaximized = async () => {
      const maximized = await window.isMaximized();
      if (!disposed) setIsMaximized(maximized);
    };

    void updateMaximized();
    const unlistenPromise = window.onResized(() => {
      void updateMaximized();
    });

    return () => {
      disposed = true;
      void unlistenPromise.then((unlisten) => unlisten());
    };
  }, []);

  useEffect(() => {
    const unlistenPromise = listen<CaptionButton | null>('caption-button-hover', (event) => {
      setNativeHoveredButton(event.payload);
    });

    return () => {
      void unlistenPromise.then((unlisten) => unlisten());
    };
  }, []);

  useEffect(() => {
    // the webview can keep its hover/active state when a caption button hides
    // or minimizes the window before it receives the matching pointer leave
    const clearInteraction = () => {
      setNativeHoveredButton(null);
      setPointerHoveredButton(null);
      setPressedButton(null);
    };
    const unlistenPromise = getCurrentWindow().onFocusChanged(clearInteraction);
    window.addEventListener('blur', clearInteraction);

    return () => {
      window.removeEventListener('blur', clearInteraction);
      void unlistenPromise.then((unlisten) => unlisten());
    };
  }, []);

  useEffect(() => {
    const handleContextMenu = (event: MouseEvent) => {
      if (!isTitlebarDragRegionTarget(event.target)) return;
      event.preventDefault();
      showWindowSystemMenu();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        !event.altKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.metaKey ||
        event.code !== 'Space'
      ) {
        return;
      }
      event.preventDefault();
      showWindowSystemMenu('top-left');
    };

    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);

  if (isFullscreen) return null;

  const handleMinimize = () => {
    void getCurrentWindow()
      .minimize()
      .catch((error) => {
        console.error('Failed to minimize window:', error);
      });
  };

  const handleToggleMaximize = () => {
    void getCurrentWindow()
      .toggleMaximize()
      .catch((error) => {
        console.error('Failed to toggle maximized window:', error);
      });
  };

  const handleClose = () => {
    void getCurrentWindow()
      .close()
      .catch((error) => {
        console.error('Failed to close window:', error);
      });
  };

  const getInteractionHandlers = (button: CaptionButton) => ({
    onPointerEnter: () => setPointerHoveredButton(button),
    onPointerLeave: () => {
      setPointerHoveredButton((current) => (current === button ? null : current));
      setPressedButton((current) => (current === button ? null : current));
    },
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (event.button === 0) setPressedButton(button);
    },
    onPointerUp: () => setPressedButton((current) => (current === button ? null : current)),
    onPointerCancel: () => setPressedButton((current) => (current === button ? null : current)),
  });

  return (
    <div className="app-window-controls fixed top-0 right-0 z-80 flex h-(--app-header-height)">
      <button
        type="button"
        aria-label="Minimize"
        data-hovered={hoveredButton === 'minimize' ? 'true' : undefined}
        onClick={handleMinimize}
        {...getInteractionHandlers('minimize')}
        className={getCaptionButtonClassName(
          'default',
          hoveredButton === 'minimize',
          pressedButton === 'minimize',
        )}
      >
        <MinimizeGlyph />
      </button>
      <button
        type="button"
        aria-label={isMaximized ? 'Restore' : 'Maximize'}
        data-hovered={hoveredButton === 'maximize' ? 'true' : undefined}
        onClick={handleToggleMaximize}
        {...getInteractionHandlers('maximize')}
        className={getCaptionButtonClassName(
          'default',
          hoveredButton === 'maximize',
          pressedButton === 'maximize',
        )}
      >
        {isMaximized ? <RestoreGlyph /> : <MaximizeGlyph />}
      </button>
      <button
        type="button"
        aria-label="Close"
        data-hovered={hoveredButton === 'close' ? 'true' : undefined}
        onClick={handleClose}
        {...getInteractionHandlers('close')}
        className={getCaptionButtonClassName(
          'close',
          hoveredButton === 'close',
          pressedButton === 'close',
        )}
      >
        <CloseGlyph />
      </button>
    </div>
  );
};

export const WindowControls = () => {
  const settings = useSyncExternalStore(settingsStore.subscribe, settingsStore.getSnapshot);
  const isActive = isWindowsPlatform() && settings.windowDecorationStyle === 'integrated';
  const showCursorPointers = settings.showCursorPointers;

  useEffect(() => {
    if (!isActive) return;
    void invoke('set_caption_button_pointer_cursor', { enabled: showCursorPointers }).catch(
      (error) => {
        console.error('Failed to sync caption button cursor style:', error);
      },
    );
  }, [isActive, showCursorPointers]);

  if (!isActive) {
    return null;
  }

  return <WindowsWindowControls />;
};
