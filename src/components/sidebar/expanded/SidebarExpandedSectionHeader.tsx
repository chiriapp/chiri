import ChevronDown from 'lucide-react/icons/chevron-down';
import type { MouseEvent, ReactNode } from 'react';
import type { LucideIcon } from '$types/lucide';

interface SidebarSectionHeaderProps {
  label: string;
  icon: LucideIcon;
  collapsed: boolean;
  actions: ReactNode;
  onToggle: () => void;
  onContextMenu?: (e: MouseEvent) => void;
}

export const SidebarExpandedSectionHeader = ({
  label,
  icon: Icon,
  collapsed,
  actions,
  onToggle,
  onContextMenu,
}: SidebarSectionHeaderProps) => (
  <div className="relative flex items-center">
    <button
      type="button"
      onClick={onToggle}
      onContextMenu={onContextMenu}
      aria-expanded={!collapsed}
      className="hover:bg-surface-200 focus-visible:ring-primary-ink dark:hover:bg-surface-700 flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pr-19 pl-3 text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
    >
      <Icon className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0" />
      <span className="text-surface-500 dark:text-surface-400 truncate text-sm font-semibold">
        {label}
      </span>
      <ChevronDown
        className={`text-surface-500 dark:text-surface-400 ml-auto h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:duration-200 ${collapsed ? '-rotate-90' : 'rotate-0'}`}
      />
    </button>

    <div className="absolute top-0 right-0 flex h-9 items-center gap-1">{actions}</div>
  </div>
);
