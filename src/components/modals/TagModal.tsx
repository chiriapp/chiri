import Info from 'lucide-react/icons/info';
import { type SubmitEvent, useMemo, useState } from 'react';
import { ColorSwatchPicker } from '$components/ColorSwatchPicker';
import { ComposedInput } from '$components/ComposedInput';
import { IconEmojiPicker } from '$components/IconEmojiPicker';
import { ModalButton } from '$components/ModalButton';
import { ModalWrapper } from '$components/ModalWrapper';
import { useSettingsStore } from '$context/settingsContext';
import { useCreateTag, useTags, useUpdateTag } from '$hooks/queries/useTags';
import { useColorPresets } from '$hooks/ui/useColorPresets';
import { useInitialFocusRef } from '$hooks/ui/useInitialFocusRef';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import type { Tag } from '$types/tag';

interface TagModalProps {
  tagId: string | null;
  initialName?: string;
  onClose: () => void;
  onSave?: (tag: Tag) => void;
}

export const TagModal = ({ tagId, initialName, onClose, onSave }: TagModalProps) => {
  const { data: tags = [] } = useTags();
  const createTagMutation = useCreateTag();
  const updateTagMutation = useUpdateTag();
  const { defaultTagColor } = useSettingsStore();
  const colorPresets = useColorPresets();
  const resolveAccentColor = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();

  const existingTag = tagId ? tags.find((t) => t.id === tagId) : null;

  const resolvedDefaultTagColor =
    defaultTagColor === 'accent' ? resolvedAccentColor : resolveAccentColor(defaultTagColor);
  const initialColor = resolveAccentColor(existingTag?.color ?? resolvedDefaultTagColor);
  const [name, setName] = useState(existingTag?.name || initialName || '');
  const [color, setColor] = useState(initialColor);
  const [icon, setIcon] = useState(existingTag?.icon || 'tag');
  const [emoji, setEmoji] = useState(existingTag?.emoji || '');
  const nameInputRef = useInitialFocusRef<HTMLInputElement>();
  const hasCustomDefaultColor = !existingTag && defaultTagColor !== 'accent';
  const isUsingDefaultColor = hasCustomDefaultColor && color === initialColor;

  const hasChanges = useMemo(() => {
    if (!existingTag) return true;
    return (
      name !== (existingTag.name || '') ||
      color !== initialColor ||
      icon !== (existingTag.icon || 'tag') ||
      emoji !== (existingTag.emoji || '')
    );
  }, [name, color, icon, emoji, existingTag, initialColor]);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const handleSave = (tag: Tag | undefined) => {
      if (tag) {
        onSave?.(tag);
      }
      onClose();
    };

    if (existingTag) {
      updateTagMutation.mutate(
        { id: existingTag.id, updates: { name, color, icon, emoji } },
        { onSuccess: handleSave },
      );
    } else {
      createTagMutation.mutate({ name, color, icon, emoji }, { onSuccess: handleSave });
    }
  };

  return (
    <ModalWrapper
      onClose={onClose}
      title={existingTag ? 'Edit Tag' : 'New Tag'}
      size="md"
      className="max-w-120"
      zIndex="z-60"
      contentPadding={false}
      footer={
        <>
          <ModalButton variant="secondary" onClick={onClose}>
            Cancel
          </ModalButton>
          <ModalButton type="submit" form="tag-form" disabled={!name.trim() || !hasChanges}>
            {existingTag ? 'Save' : 'Create'}
          </ModalButton>
        </>
      }
    >
      <form id="tag-form" onSubmit={handleSubmit} className="space-y-4 p-4">
        <div>
          <label
            htmlFor="tag-name"
            className="text-surface-700 dark:text-surface-300 mb-1 block text-sm font-medium"
          >
            Tag Name
          </label>
          <div className="flex items-center gap-2">
            <IconEmojiPicker
              iconValue={icon}
              emojiValue={emoji}
              onIconChange={setIcon}
              onEmojiChange={setEmoji}
              color={color}
            />
            <ComposedInput
              ref={nameInputRef}
              id="tag-name"
              type="text"
              value={name}
              onChange={setName}
              placeholder="Tag name"
              required
              className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 flex-1 rounded-lg border border-transparent px-3 py-2 text-sm transition-colors focus:bg-white focus:outline-hidden"
            />
          </div>
        </div>

        <div>
          <p className="text-surface-700 dark:text-surface-300 mb-2 block text-sm font-medium">
            Color
          </p>
          {hasCustomDefaultColor && (
            <div className="border-semantic-info/30 bg-semantic-info/10 text-surface-700 dark:text-surface-300 mb-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm">
              <Info className="text-semantic-info mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p>
                  {isUsingDefaultColor
                    ? 'The new tag will use a default color as defined in Settings → Tasks → Defaults.'
                    : 'A default tag color is defined in Settings → Tasks → Defaults.'}
                  {!isUsingDefaultColor && (
                    <>
                      {' '}
                      <button
                        type="button"
                        onClick={() => setColor(resolvedDefaultTagColor)}
                        className="text-semantic-info font-medium outline-hidden hover:underline focus-visible:underline"
                      >
                        Use default
                      </button>
                    </>
                  )}
                </p>
              </div>
            </div>
          )}
          <ColorSwatchPicker
            options={colorPresets.map((preset) => ({
              id: preset,
              value: preset,
              label: preset,
            }))}
            value={color}
            colorInputValue={color}
            onSelect={setColor}
            onCustomChange={setColor}
            selectedVariant="border"
          />
        </div>
      </form>
    </ModalWrapper>
  );
};
