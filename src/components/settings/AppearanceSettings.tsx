import { ColorSchemeSelect } from '$components/ColorSchemeSelect';
import { ColorSwatchPicker } from '$components/ColorSwatchPicker';
import { useSettingsStore } from '$context/settingsContext';
import { getAppearanceColorState, THEME_OPTIONS } from '$utils/color/scheme';

const SWITCHER_CLASS =
  'flex flex-1 items-center justify-center gap-2 px-4 py-2 rounded-lg border text-sm transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset';
const SWITCHER_ACTIVE =
  'border-surface-300 dark:border-surface-500 bg-surface-200 dark:bg-surface-700 text-surface-900 dark:text-surface-100';
const SWITCHER_INACTIVE =
  'border-surface-300 dark:border-surface-700 hover:border-surface-300 hover:bg-surface-50 dark:hover:bg-surface-700 text-surface-600 dark:text-surface-400';

export const AppearanceSettings = () => {
  const {
    theme,
    setTheme,
    accentColor,
    setAccentColor,
    colorScheme,
    colorSchemeFlavor,
    setColorScheme,
    useAccentColorForCheckboxes,
    setUseAccentColorForCheckboxes,
    showCursorPointers,
    setShowCursorPointers,
  } = useSettingsStore();

  const { colorSchemeOptions, selectedOptionId, resolvedAccentColor, accentOptions } =
    getAppearanceColorState({ theme, accentColor, colorScheme, colorSchemeFlavor });

  const handleColorSchemeChange = (optionId: string) => {
    const option = colorSchemeOptions.find((candidate) => candidate.id === optionId);
    if (!option) return;

    setColorScheme(option.colorScheme, option.flavorId, option.flavor.defaultAccent);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-base text-surface-800 dark:text-surface-200">Appearance</h3>

      <div className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <div className="p-4">
          <p className="mb-2 font-medium text-surface-500 text-xs dark:text-surface-400">Theme</p>
          <div className="flex gap-2">
            {THEME_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`${SWITCHER_CLASS} ${theme === option.value ? SWITCHER_ACTIVE : SWITCHER_INACTIVE}`}
              >
                {option.icon}
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <div className="p-4">
          <p className="mb-2 font-medium text-surface-500 text-xs dark:text-surface-400">
            Color scheme
          </p>
          <ColorSchemeSelect
            label="Color scheme"
            value={selectedOptionId}
            options={colorSchemeOptions}
            onChange={handleColorSchemeChange}
          />
        </div>

        <div className="border-surface-300 border-t dark:border-surface-700" />

        <div className="p-4">
          <p className="mb-2 font-medium text-surface-500 text-xs dark:text-surface-400">
            Accent color
          </p>

          <ColorSwatchPicker
            options={accentOptions}
            value={accentColor}
            colorInputValue={resolvedAccentColor}
            onSelect={setAccentColor}
            onCustomChange={setAccentColor}
            selectedVariant="border"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <label className="flex cursor-pointer items-center justify-between gap-4 p-4">
          <div>
            <p className="text-sm text-surface-700 dark:text-surface-300">
              Use accent color for completed task checkboxes
            </p>
            <p className="text-surface-500 text-xs dark:text-surface-400">
              Completed tasks use your selected accent
            </p>
          </div>
          <input
            type="checkbox"
            checked={useAccentColorForCheckboxes}
            onChange={(e) => setUseAccentColorForCheckboxes(e.target.checked)}
            className="shrink-0 rounded-sm border-surface-300 outline-hidden focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2"
          />
        </label>

        <div className="border-surface-300 border-t dark:border-surface-700" />

        <label className="flex cursor-pointer items-center justify-between gap-4 p-4">
          <div>
            <p className="text-sm text-surface-700 dark:text-surface-300">
              Show pointer cursor on interactive controls
            </p>
            <p className="text-surface-500 text-xs dark:text-surface-400">
              Buttons, links, menus, and toggles use the hand cursor
            </p>
          </div>
          <input
            type="checkbox"
            checked={showCursorPointers}
            onChange={(e) => setShowCursorPointers(e.target.checked)}
            className="shrink-0 rounded-sm border-surface-300 outline-hidden focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-offset-2"
          />
        </label>
      </div>
    </div>
  );
};
