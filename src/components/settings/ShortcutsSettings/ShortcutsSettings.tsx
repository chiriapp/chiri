import RotateCcw from 'lucide-react/icons/rotate-ccw';
import Search from 'lucide-react/icons/search';
import X from 'lucide-react/icons/x';
import { useEffect, useRef, useState } from 'react';
import { ShortcutsSettingsRow } from '$components/settings/ShortcutsSettings/ShortcutsSettingsRow';
import { DEFAULT_SHORTCUTS } from '$constants';
import { useSettingsStore } from '$context/settingsContext';
import type { KeyboardShortcut } from '$types/shortcuts';
import { keyboardShortcutsMatch } from '$utils/keyboard';

const SHORTCUT_GROUPS: { label: string; ids: string[] }[] = [
  {
    label: 'Tasks',
    ids: [
      'new-task',
      'select-all-tasks',
      'delete',
      'toggle-complete',
      'toggle-show-completed',
      'toggle-completed-to-bottom',
      'toggle-show-unstarted',
    ],
  },
  {
    label: 'Navigation',
    ids: ['nav-up', 'nav-down', 'nav-prev-list', 'nav-next-list', 'toggle-sidebar', 'search'],
  },
  {
    label: 'General',
    ids: ['sync', 'import-tasks', 'settings', 'keyboard-shortcuts'],
  },
];

export const ShortcutsSettings = () => {
  const { keyboardShortcuts, updateShortcut, resetShortcuts, ensureLatestShortcuts } =
    useSettingsStore();
  const [editingShortcutId, setEditingShortcutId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const hasCustomShortcuts = !keyboardShortcutsMatch(keyboardShortcuts, DEFAULT_SHORTCUTS);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const isSearching = !!trimmedQuery;

  // filter shortcuts within each group if searching, and only keep groups that have matching shortcuts
  const renderedGroups = SHORTCUT_GROUPS.map((group) => {
    const shortcuts = group.ids
      .map((id) => keyboardShortcuts.find((s) => s.id === id))
      .filter((s): s is KeyboardShortcut => s !== undefined)
      .filter((s) => !isSearching || s.description.toLowerCase().includes(trimmedQuery));
    return {
      label: group.label,
      shortcuts,
    };
  }).filter((g) => g.shortcuts.length > 0);

  // ensure shortcuts are up-to-date with defaults when component mounts
  useEffect(() => {
    ensureLatestShortcuts();
  }, [ensureLatestShortcuts]);

  const handleSave = (id: string, updates: Partial<KeyboardShortcut>) => {
    updateShortcut(id, updates);
    setEditingShortcutId(null);
  };

  const handleOpenEdit = (shortcut: KeyboardShortcut) => {
    setEditingShortcutId(shortcut.id);
  };

  const handleCancelEdit = () => {
    setEditingShortcutId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base text-surface-800 dark:text-surface-200">
          Keyboard shortcuts
        </h3>
        {hasCustomShortcuts && (
          <button
            type="button"
            onClick={() => {
              resetShortcuts();
              setEditingShortcutId(null);
            }}
            className="inline-flex items-center gap-1 text-surface-500 text-xs outline-hidden transition-colors hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200"
          >
            <RotateCcw className="h-3 w-3" />
            Reset to defaults
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-surface-500 dark:text-surface-400" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setEditingShortcutId(null);
          }}
          placeholder="Search shortcuts..."
          aria-label="Search keyboard shortcuts"
          className="w-full rounded-lg border border-transparent bg-surface-100 py-1.5 pr-9 pl-9 text-sm text-surface-800 outline-hidden transition-colors focus:border-primary-ink focus:bg-white dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setEditingShortcutId(null);
            }}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 text-surface-500 outline-hidden transition-colors hover:bg-surface-200 hover:text-surface-700 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset dark:text-surface-400 dark:hover:bg-surface-600 dark:hover:text-surface-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        {isSearching && renderedGroups.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Search className="h-7 w-7 text-surface-500 dark:text-surface-400" />
            <p className="text-sm text-surface-500 dark:text-surface-400">
              No shortcuts match{' '}
              <span className="font-medium text-surface-700 dark:text-surface-300">
                &ldquo;{searchQuery}&rdquo;
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setEditingShortcutId(null);
              }}
              className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-surface-300 bg-surface-100 px-2.5 py-1.5 text-surface-700 text-xs leading-none outline-hidden transition-colors hover:border-surface-400 hover:bg-surface-200 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60 dark:border-surface-600 dark:bg-surface-700 dark:text-surface-300 dark:hover:border-surface-500 dark:hover:bg-surface-600"
            >
              Clear search
            </button>
          </div>
        ) : (
          renderedGroups.map((group) => (
            <section key={group.label} className="space-y-2">
              <h4 className="font-semibold text-sm text-surface-700 dark:text-surface-300">
                {group.label}
              </h4>
              <div className="space-y-2">
                {group.shortcuts.map((shortcut) => (
                  <ShortcutsSettingsRow
                    key={shortcut.id}
                    shortcut={shortcut}
                    shortcuts={keyboardShortcuts}
                    isEditing={editingShortcutId === shortcut.id}
                    onEdit={handleOpenEdit}
                    onCancelEdit={handleCancelEdit}
                    onSave={handleSave}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};
