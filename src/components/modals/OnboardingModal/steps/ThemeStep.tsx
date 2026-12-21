import Palette from 'lucide-react/icons/palette';
import SunMoon from 'lucide-react/icons/sun-moon';
import { ColorSchemeSelect } from '$components/ColorSchemeSelect';
import { ColorSwatchPicker } from '$components/ColorSwatchPicker';
import { ThemeOption } from '$components/modals/OnboardingModal/ThemeOption';
import { useSettingsStore } from '$context/settingsContext';
import { getAppearanceColorState, THEME_OPTIONS } from '$utils/color/scheme';

export const ThemeStep = () => {
  const {
    theme,
    setTheme,
    accentColor,
    setAccentColor,
    colorScheme,
    colorSchemeFlavor,
    setColorScheme,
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
      <section className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <div className="flex items-center gap-2 border-surface-300 border-b p-4 dark:border-surface-700">
          <SunMoon className="h-4 w-4 text-primary-ink" />
          <h3 className="font-semibold text-sm text-surface-800 dark:text-surface-200">Theme</h3>
        </div>
        <div className="p-4">
          <div className="flex gap-2">
            {THEME_OPTIONS.map((option) => (
              <ThemeOption
                key={option.value}
                icon={option.icon}
                label={option.label}
                selected={theme === option.value}
                value={option.value}
                onSelect={setTheme}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
        <div className="flex items-center gap-2 border-surface-300 border-b p-4 dark:border-surface-700">
          <Palette className="h-4 w-4 text-primary-ink" />
          <h3 className="font-semibold text-sm text-surface-800 dark:text-surface-200">Colors</h3>
        </div>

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
      </section>
    </div>
  );
};
