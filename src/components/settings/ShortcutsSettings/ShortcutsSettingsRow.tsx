import Check from 'lucide-react/icons/check';
import CircleAlert from 'lucide-react/icons/circle-alert';
import RotateCcw from 'lucide-react/icons/rotate-ccw';
import X from 'lucide-react/icons/x';
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from 'react';
import { ShortcutKeycaps } from '$components/ShortcutKeycaps';
import { Tooltip } from '$components/Tooltip';
import { DEFAULT_SHORTCUTS } from '$constants';
import { useDismissableLayer } from '$hooks/ui/useDismissableLayer';
import type { KeyboardShortcut } from '$types/shortcuts';
import {
  getReservedShortcutMessage,
  getShortcutSignature,
  normalizeShortcutKey,
  shortcutsConflict,
} from '$utils/keyboard';
import { isMacPlatform } from '$utils/platform';

interface ShortcutsSettingsRowProps {
  shortcut: KeyboardShortcut;
  shortcuts: KeyboardShortcut[];
  isEditing: boolean;
  onEdit: (shortcut: KeyboardShortcut) => void;
  onCancelEdit: () => void;
  onSave: (id: string, updates: Partial<KeyboardShortcut>) => void;
}

export const ShortcutsSettingsRow = ({
  shortcut,
  shortcuts,
  isEditing,
  onEdit,
  onCancelEdit,
  onSave,
}: ShortcutsSettingsRowProps) => {
  const [pendingShortcut, setPendingShortcut] = useState<Partial<KeyboardShortcut> | null>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const displayShortcut = pendingShortcut ? { ...shortcut, ...pendingShortcut } : shortcut;
  const conflictingShortcut = isEditing
    ? shortcuts.find(
        (candidate) =>
          candidate.id !== shortcut.id && shortcutsConflict(candidate, displayShortcut),
      )
    : undefined;
  const reservedShortcutMessage = isEditing ? getReservedShortcutMessage(displayShortcut) : null;
  const errorMessage = conflictingShortcut
    ? `Used by ${conflictingShortcut.description}.`
    : reservedShortcutMessage;
  const hasShortcutError = Boolean(errorMessage);
  const pendingChanged =
    pendingShortcut !== null &&
    getShortcutSignature(displayShortcut) !== getShortcutSignature(shortcut);
  const canSave = pendingChanged && !hasShortcutError;
  const defaultShortcut = DEFAULT_SHORTCUTS.find((candidate) => candidate.id === shortcut.id);
  const isCustomized =
    defaultShortcut !== undefined &&
    getShortcutSignature(shortcut) !== getShortcutSignature(defaultShortcut);

  useEffect(() => {
    setPendingShortcut(null);
    if (!isEditing) return;

    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isEditing]);

  useDismissableLayer({
    enabled: isEditing,
    type: 'modal',
    // out-rank the settings modal layer (z-60) so Esc cancels editing first
    priority: 70,
    onEscape: () => onCancelEdit(),
  });

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.key === 'Escape') return;

    if (e.key === 'Enter') {
      if (canSave && pendingShortcut) {
        onSave(shortcut.id, pendingShortcut);
      }
      return;
    }

    if (['Control', 'Meta', 'Alt', 'Shift'].includes(e.key)) return;

    const isMac = isMacPlatform();
    const newShortcut: Partial<KeyboardShortcut> = {
      key: normalizeShortcutKey(e.key),
      meta: isMac ? e.metaKey : e.ctrlKey,
      ctrl: isMac ? e.ctrlKey : false,
      super: isMac ? false : e.metaKey,
      shift: e.shiftKey,
      alt: e.altKey,
    };

    if (getShortcutSignature(newShortcut) === getShortcutSignature(shortcut)) {
      onCancelEdit();
      return;
    }

    setPendingShortcut(newShortcut);
  };

  const handleRevertToDefault = () => {
    if (!defaultShortcut) return;
    onSave(shortcut.id, {
      key: defaultShortcut.key,
      meta: defaultShortcut.meta ?? false,
      ctrl: defaultShortcut.ctrl ?? false,
      super: defaultShortcut.super ?? false,
      shift: defaultShortcut.shift ?? false,
      alt: defaultShortcut.alt ?? false,
    });
  };

  return (
    <div className="flex items-center gap-3">
      {isEditing ? (
        <div
          className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-dashed px-4 outline-hidden transition-colors ${
            hasShortcutError
              ? 'border-semantic-error bg-semantic-error/10'
              : 'border-primary-ink bg-primary-500/5'
          }`}
        >
          <div
            ref={inputRef}
            role="application"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: we need to make this div focusable to capture key events, but it doesn't have typical interactive behavior
            tabIndex={0}
            onKeyDown={handleKeyDown}
            aria-label="Press keys to set shortcut. Press Escape to cancel."
            className="flex min-w-0 flex-1 items-center justify-between gap-3 outline-hidden"
          >
            <span className="min-w-0 flex-1 truncate text-sm text-surface-700 dark:text-surface-300">
              {shortcut.description}
            </span>
            <div className="flex h-5.75 shrink-0 items-center">
              {errorMessage ? (
                <span
                  className="flex min-w-0 items-center gap-1.5 text-semantic-error text-xs"
                  title={errorMessage}
                >
                  <CircleAlert className="size-3.5 shrink-0" />
                  <span className="max-w-44">{errorMessage}</span>
                </span>
              ) : pendingShortcut ? (
                <ShortcutKeycaps shortcut={displayShortcut} highlight />
              ) : (
                <span
                  className="inline-flex shrink-0 items-center gap-1.5 font-medium text-primary-ink text-xs leading-none dark:text-primary-400"
                  aria-live="polite"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
                  Recording…
                </span>
              )}
            </div>
          </div>
          {pendingShortcut && (
            <>
              <Tooltip content="Save shortcut (Enter)" position="top" allowInModal>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (canSave) onSave(shortcut.id, pendingShortcut);
                  }}
                  disabled={!canSave}
                  aria-label={`Save shortcut for ${shortcut.description}`}
                  className="inline-flex h-5.75 w-6 shrink-0 items-center justify-center rounded-md border border-primary-ink bg-primary-500 text-primary-contrast outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset enabled:hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
              <Tooltip content="Cancel (Esc)" position="top" allowInModal>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onCancelEdit();
                  }}
                  aria-label={`Cancel editing shortcut for ${shortcut.description}`}
                  className="inline-flex h-5.75 w-6 shrink-0 items-center justify-center rounded-md border border-surface-300 bg-surface-100 text-surface-600 outline-hidden transition-colors hover:border-surface-400 hover:bg-surface-200 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset dark:border-surface-600 dark:bg-surface-700 dark:text-surface-300 dark:hover:border-surface-500 dark:hover:bg-surface-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            </>
          )}
        </div>
      ) : (
        <div className="flex h-11 min-w-0 flex-1 items-center justify-between gap-3 rounded-lg border border-surface-300 bg-white px-4 dark:border-surface-700 dark:bg-surface-800">
          <span className="min-w-0 flex-1 truncate text-sm text-surface-700 dark:text-surface-300">
            {shortcut.description}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            {isCustomized && (
              <Tooltip content="Revert to default" position="top" allowInModal>
                <button
                  type="button"
                  onClick={handleRevertToDefault}
                  aria-label={`Revert shortcut for ${shortcut.description} to default`}
                  className="inline-flex h-5.75 w-6 shrink-0 items-center justify-center rounded-md text-primary-ink outline-hidden transition-colors hover:bg-primary-500/10 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-primary-400 dark:focus-visible:ring-offset-surface-800 dark:hover:bg-primary-500/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            )}
            <button
              type="button"
              onClick={() => onEdit(shortcut)}
              aria-label={
                shortcut.key
                  ? `Edit shortcut for ${shortcut.description}`
                  : `Set shortcut for ${shortcut.description}`
              }
              className="-m-1 inline-flex h-7.75 shrink-0 items-center rounded-md p-1 outline-hidden transition-colors hover:bg-surface-100 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset dark:hover:bg-surface-700/60"
            >
              {shortcut.key ? (
                <ShortcutKeycaps shortcut={shortcut} />
              ) : (
                <kbd className="inline-flex items-center rounded-sm border border-surface-300 border-dashed px-2 py-0.5 text-surface-500 text-xs leading-none dark:border-surface-600 dark:text-surface-400">
                  Set shortcut
                </kbd>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
