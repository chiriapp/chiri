import Edit2 from 'lucide-react/icons/edit-2';
import Trash2 from 'lucide-react/icons/trash-2';

interface SidebarTagItemContextMenuProps {
  tagId: string;
  onClose: () => void;
  onEditTag: (tagId: string) => void;
  onDeleteTag: (tagId: string) => Promise<void>;
}

export const SidebarTagItemContextMenu = ({
  tagId,
  onClose,
  onEditTag,
  onDeleteTag,
}: SidebarTagItemContextMenuProps) => (
  <>
    <button
      type="button"
      onClick={() => {
        onEditTag(tagId);
        onClose();
      }}
      className="text-surface-700 hover:bg-surface-100 focus-visible:ring-primary-ink dark:text-surface-300 dark:hover:bg-surface-700 flex w-full items-center gap-2 rounded-t-md px-3 py-2 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-inset"
    >
      <Edit2 className="h-4 w-4" />
      Edit Tag
    </button>

    <div className="border-surface-200 dark:border-surface-700 border-t" />

    <button
      type="button"
      onClick={async () => {
        onClose();
        await onDeleteTag(tagId);
      }}
      className="text-semantic-error hover:bg-semantic-error/15 focus-visible:ring-semantic-error flex w-full items-center gap-2 rounded-b-md px-3 py-2 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-inset"
    >
      <Trash2 className="h-4 w-4" />
      Delete
    </button>
  </>
);
