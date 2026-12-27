import Plus from 'lucide-react/icons/plus';
import RotateCcw from 'lucide-react/icons/rotate-ccw';
import X from 'lucide-react/icons/x';
import { useState } from 'react';
import { BatchTaskTagsModal } from '$components/modals/BatchTaskTagsModal';
import { TaskDefaultsSettingsColorPicker } from '$components/settings/TaskDefaultsSettings/TaskDefaultsSettingsColorPicker';
import { TaskItemBadge } from '$components/taskItem/badges/TaskItemBadge';
import { getIconByName } from '$constants/icons';
import { useSettingsStore } from '$context/settingsContext';
import { defaultState } from '$context/settingsDefaults';
import { useTags } from '$hooks/queries/useTags';
import { useColorPresets } from '$hooks/ui/useColorPresets';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';

export const TaskDefaultsSettingsTagsSection = () => {
  const { defaultTags, setDefaultTags, defaultTagColor, setDefaultTagColor } = useSettingsStore();
  const colorPresets = useColorPresets();
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const { data: tags = [] } = useTags();
  const [showTagsModal, setShowTagsModal] = useState(false);

  const handleRemoveTag = (tagId: string) => {
    setDefaultTags(defaultTags.filter((id) => id !== tagId));
  };

  const selectedTags = defaultTags.map((tagId) => tags.find((t) => t.id === tagId)).filter(Boolean);

  const handleReset = () => {
    setDefaultTags(defaultState.defaultTags);
    setDefaultTagColor(defaultState.defaultTagColor);
  };

  const hasChanged =
    defaultTags.length !== defaultState.defaultTags.length ||
    !defaultTags.every((tag) => defaultState.defaultTags.includes(tag)) ||
    defaultTagColor !== defaultState.defaultTagColor;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">Tags</h4>
        {hasChanged && (
          <button
            type="button"
            onClick={handleReset}
            className="text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 inline-flex items-center gap-1 text-xs outline-hidden transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="p-4">
          <p className="text-surface-500 dark:text-surface-400 mb-2 text-xs font-medium">
            Default tags for new tasks
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {selectedTags.map((tag) => {
              if (!tag) return null;
              const TagIcon = getIconByName(tag.icon || 'tag');
              const tagColor = tag.color ? resolveAccent(tag.color) : resolvedAccentColor;
              return (
                <TaskItemBadge
                  key={tag.id}
                  color={tagColor}
                  className="h-6.5 gap-1.5 pr-1 leading-none"
                >
                  {tag.emoji ? (
                    <span className="text-xs leading-none">{tag.emoji}</span>
                  ) : (
                    <TagIcon className="h-3 w-3" />
                  )}
                  {tag.name}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag.id)}
                    className="focus-visible:ring-primary-ink rounded-full p-0.5 outline-hidden transition-colors hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-inset dark:hover:bg-white/10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </TaskItemBadge>
              );
            })}
            <button
              type="button"
              onClick={() => setShowTagsModal(true)}
              className="border-surface-300 bg-surface-100 text-surface-700 hover:border-surface-400 hover:bg-surface-200 focus-visible:ring-primary-ink dark:border-surface-600 dark:bg-surface-700 dark:text-surface-300 dark:hover:border-surface-500 dark:hover:bg-surface-600 inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs leading-none outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="size-3.5" />
              Add tag
            </button>
          </div>
        </div>

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <TaskDefaultsSettingsColorPicker
          label="Default tag color"
          value={defaultTagColor}
          onChange={setDefaultTagColor}
          presets={colorPresets}
          accentColor={resolvedAccentColor}
        />
      </div>

      {showTagsModal && (
        <BatchTaskTagsModal
          isOpen={showTagsModal}
          onClose={() => setShowTagsModal(false)}
          tags={tags}
          selectedTagIds={defaultTags}
          onSelectedTagIdsChange={setDefaultTags}
          title="Default Tags"
          description="Applied to new tasks"
        />
      )}
    </div>
  );
};
