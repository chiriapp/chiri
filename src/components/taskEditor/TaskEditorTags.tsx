import Pencil from 'lucide-react/icons/pencil';
import Plus from 'lucide-react/icons/plus';
import TagIcon from 'lucide-react/icons/tag';
import TagX from 'lucide-react/icons/tag-x';
import X from 'lucide-react/icons/x';
import { TaskEditorEmptyState } from '$components/taskEditor/TaskEditorEmptyState';
import { TaskItemBadge } from '$components/taskItem/badges/TaskItemBadge';
import { getIconByName } from '$constants/icons';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import type { Tag } from '$types/tag';
import type { Task } from '$types/task/model';

interface TagsProps {
  task: Task;
  tags: Tag[];
  onRemoveTag: (tagId: string) => void;
  onOpenTagsModal: () => void;
  readOnly?: boolean;
}

export const TaskEditorTags = ({
  task,
  tags,
  onRemoveTag,
  onOpenTagsModal,
  readOnly = false,
}: TagsProps) => {
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const taskTags = (task.tags || [])
    .map((tagId) => tags.find((t) => t.id === tagId))
    .filter(Boolean);

  return (
    <div>
      <div
        id="tag-label"
        className="text-surface-600 dark:text-surface-400 mb-2 flex items-center gap-2 text-sm font-medium"
      >
        <TagIcon className="h-4 w-4" />
        Tags
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: fieldset would change semantic structure; div with role="group" is appropriate here */}
      <div
        className="flex min-h-6.5 flex-wrap items-start gap-2"
        role="group"
        aria-labelledby="tag-label"
      >
        {taskTags.map((tag) => {
          if (!tag) return null;
          const Icon = getIconByName(tag.icon ?? 'tag');
          const tagColor = tag.color ? resolveAccent(tag.color) : resolvedAccentColor;
          return (
            <TaskItemBadge
              key={tag.id}
              color={tagColor}
              className={`h-6.5 gap-1.5 pr-1 leading-none ${readOnly ? 'cursor-not-allowed' : ''}`}
            >
              {tag.emoji ? (
                <span className="text-xs leading-none">{tag.emoji}</span>
              ) : (
                <Icon className="h-3 w-3" />
              )}
              {tag.name}
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => onRemoveTag(tag.id)}
                  className="focus-visible:ring-primary-ink rounded-sm p-0.5 outline-hidden transition-colors hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-inset dark:hover:bg-white/10"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </TaskItemBadge>
          );
        })}

        {readOnly && taskTags.length === 0 && (
          <TaskEditorEmptyState icon={<TagX className="h-4 w-4 shrink-0" />}>
            No tags
          </TaskEditorEmptyState>
        )}

        {!readOnly && (
          <button
            type="button"
            onClick={onOpenTagsModal}
            className="border-surface-200 bg-surface-50 text-surface-700 hover:border-surface-400 focus-visible:ring-primary-ink dark:border-surface-600 dark:bg-surface-800 dark:text-surface-300 dark:hover:border-surface-500 box-border inline-flex h-6.5 items-center gap-1 rounded-sm border px-2 text-xs leading-none outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
          >
            {taskTags.length > 0 ? <Pencil className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            {taskTags.length > 0 ? 'Edit tags' : 'Add tag'}
          </button>
        )}
      </div>
    </div>
  );
};
