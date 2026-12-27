import Download from 'lucide-react/icons/download';
import Import from 'lucide-react/icons/import';
import Settings from 'lucide-react/icons/settings';

interface SidebarFooterProps {
  updateAvailable?: boolean;
  onUpdateClick?: () => void;
  onOpenImport?: () => void;
  onOpenSettings?: () => void;
  importShortcut?: string;
  settingsShortcut?: string;
  isAnyModalOpen: boolean;
}

export const SidebarExpandedFooter = ({
  updateAvailable,
  onUpdateClick,
  onOpenImport,
  onOpenSettings,
  importShortcut,
  settingsShortcut,
  isAnyModalOpen,
}: SidebarFooterProps) => {
  return (
    <div className="app-sidebar-footer border-surface-300 bg-surface-100 dark:border-surface-700 dark:bg-surface-900 relative flex flex-col border-t px-2.25 pt-2 pb-2">
      <div
        aria-hidden="true"
        className="from-surface-100 dark:from-surface-900 pointer-events-none absolute inset-x-0 -top-8 h-7.75 bg-linear-to-t to-transparent"
      />
      <div
        className={`grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200 motion-safe:ease-in-out ${updateAvailable ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div
          className="min-h-0 overflow-hidden"
          aria-hidden={!updateAvailable}
          inert={!updateAvailable}
        >
          <div className="pb-1">
            <button
              type="button"
              onClick={() => onUpdateClick?.()}
              className="text-surface-600 hover:bg-surface-200 focus-visible:ring-primary-ink dark:text-surface-400 dark:hover:bg-surface-700 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
            >
              <Download className="text-primary-ink h-4 w-4 shrink-0" />
              <span className="min-w-0 truncate">Update available!</span>
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <button
          type="button"
          onClick={() => onOpenImport?.()}
          className={`text-surface-600 dark:text-surface-400 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm ${!isAnyModalOpen ? 'hover:bg-surface-200 dark:hover:bg-surface-700' : ''} focus-visible:ring-primary-ink outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset`}
        >
          <Import className="h-4 w-4" />
          Import tasks...
          {importShortcut && (
            <span className="text-surface-500 dark:text-surface-400 ml-auto text-xs">
              {importShortcut}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => onOpenSettings?.()}
          className={`text-surface-600 dark:text-surface-400 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm ${!isAnyModalOpen ? 'hover:bg-surface-200 dark:hover:bg-surface-700' : ''} focus-visible:ring-primary-ink outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset`}
        >
          <Settings className="h-4 w-4" />
          Settings
          {settingsShortcut && (
            <span className="text-surface-500 dark:text-surface-400 ml-auto text-xs">
              {settingsShortcut}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
