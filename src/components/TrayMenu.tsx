import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect, useRef, useState } from 'react';

interface TrayMenuState {
  lastSyncText: string;
  hasCaldavAccount: boolean;
}

type TrayMenuAction = 'show' | 'sync' | 'settings' | 'quit';

const STATE_EVENT = 'tray-menu-state';

const itemClassName = (hoverArmed: boolean) =>
  `flex h-8 w-full shrink-0 items-center rounded-md px-3 text-left text-sm text-black outline-hidden transition-colors duration-75 focus-visible:bg-black/[0.055] dark:text-white dark:focus-visible:bg-white/[0.075] ${hoverArmed ? 'hover:bg-black/[0.055] dark:hover:bg-white/[0.075]' : ''}`;

const runAction = (action: TrayMenuAction) => {
  invoke('tray_menu_action', { action }).catch((error) => {
    console.error(`Failed to run tray menu action "${action}":`, error);
  });
};

const hideMenu = () => {
  invoke('hide_tray_menu').catch((error) => {
    console.error('Failed to hide tray menu:', error);
  });
};

export const TrayMenu = () => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<TrayMenuState | null>(null);
  const [hoverArmed, setHoverArmed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    invoke<TrayMenuState>('get_tray_menu_state')
      .then((next) => {
        if (!cancelled) setState(next);
      })
      .catch((error) => {
        console.error('Failed to load tray menu state:', error);
      });

    const unlistenState = listen<TrayMenuState>(STATE_EVENT, (event) => {
      setState(event.payload);
    });

    return () => {
      cancelled = true;
      void unlistenState.then((stop) => stop());
    };
  }, []);

  useEffect(() => {
    // the webview keeps focus between shows; start each open with no item highlighted
    const unlisten = getCurrentWindow().onFocusChanged(({ payload: focused }) => {
      if (focused) {
        (document.activeElement as HTMLElement | null)?.blur?.();
      }
      // a hidden window never sees the pointer leave, so the row it was over
      // would otherwise stay lit until the pointer moves again
      setHoverArmed(false);
    });

    return () => {
      void unlisten.then((stop) => stop());
    };
  }, []);

  useEffect(() => {
    // nothing in the menu is focused when it opens, so listen at the window level
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        hideMenu();
        return;
      }

      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLButtonElement>(
          'button[role="menuitem"]:not(:disabled)',
        ) ?? [],
      );
      if (items.length === 0) return;

      const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
      let nextIndex: number;
      switch (event.key) {
        case 'ArrowDown':
          nextIndex = (currentIndex + 1) % items.length;
          break;
        case 'ArrowUp':
          nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = items.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      items[nextIndex]?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Chiri"
      className="fixed inset-0 flex flex-col justify-center overflow-hidden p-1 select-none"
      onPointerMove={() => setHoverArmed(true)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-black/10 ring-inset dark:ring-white/10"
      />
      <button
        type="button"
        role="menuitem"
        aria-disabled="true"
        disabled
        className="flex h-8 shrink-0 items-center px-3 text-sm text-black/45 dark:text-white/55"
      >
        {state?.lastSyncText}
      </button>
      <button
        type="button"
        role="menuitem"
        className={itemClassName(hoverArmed)}
        onClick={() => runAction('sync')}
      >
        {state?.hasCaldavAccount === false ? 'Add Account…' : 'Sync Now'}
      </button>
      <hr className="mx-3 my-1 h-px shrink-0 border-0 bg-black/10 dark:bg-white/10" />
      <button
        type="button"
        role="menuitem"
        className={itemClassName(hoverArmed)}
        onClick={() => runAction('show')}
      >
        Open Chiri
      </button>
      <button
        type="button"
        role="menuitem"
        className={itemClassName(hoverArmed)}
        onClick={() => runAction('settings')}
      >
        Settings
      </button>
      <button
        type="button"
        role="menuitem"
        className={itemClassName(hoverArmed)}
        onClick={() => runAction('quit')}
      >
        Quit
      </button>
    </div>
  );
};
