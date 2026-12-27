import Edit2 from 'lucide-react/icons/edit-2';
import Trash2 from 'lucide-react/icons/trash-2';

interface SidebarFilterItemContextMenuProps {
  filterId: string;
  onClose: () => void;
  onEditFilter: (filterId: string) => void;
  onDeleteFilter: (filterId: string) => Promise<void>;
}

export const SidebarFilterItemContextMenu = ({
  filterId,
  onClose,
  onEditFilter,
  onDeleteFilter,
}: SidebarFilterItemContextMenuProps) => (
  <>
    <button
      type="button"
      onClick={() => {
        onEditFilter(filterId);
        onClose();
      }}
      className="text-surface-700 hover:bg-surface-100 focus-visible:ring-primary-ink dark:text-surface-300 dark:hover:bg-surface-700 flex w-full items-center gap-2 rounded-t-md px-3 py-2 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-inset"
    >
      <Edit2 className="h-4 w-4" />
      Edit Filter
    </button>

    <div className="border-surface-200 dark:border-surface-700 border-t" />

    <button
      type="button"
      onClick={async () => {
        onClose();
        await onDeleteFilter(filterId);
      }}
      className="text-semantic-error hover:bg-semantic-error/15 focus-visible:ring-semantic-error flex w-full items-center gap-2 rounded-b-md px-3 py-2 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-inset"
    >
      <Trash2 className="h-4 w-4" />
      Delete
    </button>
  </>
);
