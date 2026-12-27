import { Tooltip } from '$components/Tooltip';
import type { LucideIcon } from '$types/lucide';

interface SidebarCollapsedSectionButtonProps {
  label: string;
  icon: LucideIcon;
  collapsed: boolean;
  isAnyDragging: boolean;
  onToggle: () => void;
}

export const SidebarCollapsedSectionButton = ({
  label,
  icon: Icon,
  collapsed,
  isAnyDragging,
  onToggle,
}: SidebarCollapsedSectionButtonProps) => (
  <Tooltip
    content={
      <span className="flex flex-col leading-tight whitespace-nowrap">
        <span>{label}</span>
        <span className="text-[10px] font-normal text-white/65">
          Click to {collapsed ? 'expand' : 'collapse'} section
        </span>
      </span>
    }
    position="right"
    disabled={isAnyDragging}
  >
    <button
      type="button"
      aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${label} section`}
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={`bg-surface-200/50 hover:bg-surface-300/70 focus-visible:ring-primary-ink dark:bg-surface-800/50 dark:hover:bg-surface-700/70 flex size-9 shrink-0 items-center justify-center rounded-xl outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset ${
        collapsed
          ? 'text-surface-500 dark:text-surface-400'
          : 'text-surface-900 dark:text-surface-100'
      }`}
    >
      <Icon className="h-5 w-5" />
    </button>
  </Tooltip>
);
