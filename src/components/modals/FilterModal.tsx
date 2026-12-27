import { type SubmitEvent, useMemo, useState } from 'react';
import { ColorSwatchPicker } from '$components/ColorSwatchPicker';
import { ComposedInput } from '$components/ComposedInput';
import { IconEmojiPicker } from '$components/IconEmojiPicker';
import { ModalButton } from '$components/ModalButton';
import { ModalWrapper } from '$components/ModalWrapper';
import { FILTER_PRESET_DEFINITIONS } from '$constants/filters';
import { getIconByName } from '$constants/icons';
import { useFilters, useUpdateFilter } from '$hooks/queries/useFilters';
import { useColorPresets } from '$hooks/ui/useColorPresets';
import { useInitialFocusRef } from '$hooks/ui/useInitialFocusRef';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';

interface FilterModalProps {
  filterId: string;
  onClose: () => void;
}

export const FilterModal = ({ filterId, onClose }: FilterModalProps) => {
  const { data: filters = [] } = useFilters();
  const updateFilterMutation = useUpdateFilter();
  const colorPresets = useColorPresets();
  const resolveAccentColor = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();

  const existingFilter = filters.find((filter) => filter.id === filterId);
  const preset = existingFilter?.presetId
    ? FILTER_PRESET_DEFINITIONS.find(({ presetId }) => presetId === existingFilter.presetId)
    : undefined;
  const PresetIcon = getIconByName(preset?.icon ?? 'list-todo');
  const initialColor = resolveAccentColor(existingFilter?.color ?? resolvedAccentColor);

  const [name, setName] = useState(existingFilter?.name ?? '');
  const [color, setColor] = useState(initialColor);
  const [icon, setIcon] = useState(existingFilter?.icon ?? 'list-todo');
  const [emoji, setEmoji] = useState(existingFilter?.emoji ?? '');
  const nameInputRef = useInitialFocusRef<HTMLInputElement>();

  const hasChanges = useMemo(
    () =>
      name !== (existingFilter?.name ?? '') ||
      color !== initialColor ||
      icon !== (existingFilter?.icon ?? 'list-todo') ||
      emoji !== (existingFilter?.emoji ?? ''),
    [name, color, icon, emoji, existingFilter, initialColor],
  );

  if (!existingFilter) return null;

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    updateFilterMutation.mutate({
      id: existingFilter.id,
      updates: { name, color, icon, emoji },
    });
    onClose();
  };

  return (
    <ModalWrapper
      onClose={onClose}
      title="Edit Filter"
      size="md"
      className="max-w-120"
      zIndex="z-60"
      contentPadding={false}
      footer={
        <>
          <ModalButton variant="secondary" onClick={onClose}>
            Cancel
          </ModalButton>
          <ModalButton type="submit" form="filter-form" disabled={!name.trim() || !hasChanges}>
            Save
          </ModalButton>
        </>
      }
    >
      <form id="filter-form" onSubmit={handleSubmit} className="space-y-4 p-4">
        <div>
          <label
            htmlFor="filter-name"
            className="text-surface-700 dark:text-surface-300 mb-1 block text-sm font-medium"
          >
            Filter Name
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
              id="filter-name"
              type="text"
              value={name}
              onChange={setName}
              placeholder="Filter name"
              required
              className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 flex-1 rounded-lg border border-transparent px-3 py-2 text-sm transition-colors focus:bg-white focus:outline-hidden"
            />
          </div>
        </div>

        {preset && (
          <div className="border-surface-200 bg-surface-50 dark:border-surface-700 dark:bg-surface-700/50 rounded-lg border px-3 py-2.5">
            <p className="text-surface-500 dark:text-surface-400 mb-1 text-xs font-medium">
              Predefined filter
            </p>
            <div className="text-surface-700 dark:text-surface-300 flex items-center gap-2 text-sm">
              <PresetIcon className="text-surface-500 dark:text-surface-400 h-4 w-4" />
              <span>{preset.name}</span>
            </div>
          </div>
        )}

        <div>
          <p className="text-surface-700 dark:text-surface-300 mb-2 block text-sm font-medium">
            Color
          </p>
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
