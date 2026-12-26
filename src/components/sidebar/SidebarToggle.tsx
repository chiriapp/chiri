import PanelLeftClose from 'lucide-react/icons/panel-left-close';
import PanelLeftOpen from 'lucide-react/icons/panel-left-open';
import { Tooltip } from '$components/Tooltip';

interface SidebarToggleProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const SidebarToggle = ({ isCollapsed, onToggleCollapse }: SidebarToggleProps) => {
  const label = isCollapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <div className="flex w-13 shrink-0 items-center justify-center">
      <Tooltip content={label} position="right">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="app-sidebar-toggle text-surface-500 hover:bg-surface-200 hover:text-surface-700 focus-visible:ring-primary-ink dark:text-surface-400 dark:hover:bg-surface-700 dark:hover:text-surface-200 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
          aria-label={label}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </Tooltip>
    </div>
  );
};
