import RotateCcw from 'lucide-react/icons/rotate-ccw';
import Share2 from 'lucide-react/icons/share-2';
import Trash2 from 'lucide-react/icons/trash-2';
import X from 'lucide-react/icons/x';
import { Tooltip } from '$components/Tooltip';

interface TaskEditorHeaderProps {
  onExport: () => void;
  onDelete: () => void;
  onClose: () => void;
  isDeleted?: boolean;
  isSubtask?: boolean;
  onRestore?: () => void;
  onDeletePermanently?: () => void;
}

export const TaskEditorHeader = ({
  onExport,
  onDelete,
  onClose,
  isDeleted = false,
  isSubtask = false,
  onRestore,
  onDeletePermanently,
}: TaskEditorHeaderProps) => {
  return (
    <div className="border-surface-200 dark:border-surface-700 flex items-center justify-between border-b p-4">
      <h2 className="text-surface-800 dark:text-surface-200 text-lg font-semibold">
        {isDeleted ? 'Recently deleted' : isSubtask ? 'Edit subtask' : 'Edit task'}
      </h2>
      <div className="flex items-center gap-2">
        <Tooltip content="Export" position="bottom">
          <button
            type="button"
            onClick={onExport}
            className="text-surface-500 hover:bg-surface-100 hover:text-surface-700 focus-visible:ring-primary-ink dark:hover:bg-surface-800 dark:hover:text-surface-300 rounded-lg p-2 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
            aria-label="Export task"
          >
            <Share2 className="h-5 w-5" />
          </button>
        </Tooltip>

        {isDeleted ? (
          <>
            <Tooltip content="Restore" position="bottom">
              <button
                type="button"
                onClick={onRestore}
                className="text-surface-500 hover:bg-surface-100 hover:text-surface-700 focus-visible:ring-primary-ink dark:hover:bg-surface-800 dark:hover:text-surface-300 rounded-lg p-2 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                aria-label="Restore task"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
            </Tooltip>

            <Tooltip content="Delete permanently" position="bottom">
              <button
                type="button"
                onClick={onDeletePermanently}
                className="text-surface-500 hover:bg-semantic-error/10 hover:text-semantic-error focus-visible:ring-primary-ink rounded-lg p-2 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                aria-label="Delete task permanently"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </Tooltip>
          </>
        ) : (
          <Tooltip content="Delete" position="bottom">
            <button
              type="button"
              onClick={onDelete}
              className="text-surface-500 hover:bg-semantic-error/10 hover:text-semantic-error focus-visible:ring-primary-ink rounded-lg p-2 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
              aria-label="Delete task"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </Tooltip>
        )}

        <Tooltip content="Close" position="bottom">
          <button
            type="button"
            onClick={onClose}
            className="text-surface-500 hover:bg-surface-100 hover:text-surface-700 focus-visible:ring-primary-ink dark:hover:bg-surface-800 dark:hover:text-surface-300 rounded-lg p-2 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
            aria-label="Close editor"
          >
            <X className="h-5 w-5" />
          </button>
        </Tooltip>
      </div>
    </div>
  );
};
