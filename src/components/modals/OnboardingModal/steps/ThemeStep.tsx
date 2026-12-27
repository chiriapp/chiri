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
      <section className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="border-surface-300 dark:border-surface-700 flex items-center gap-2 border-b p-4">
          <SunMoon className="text-primary-ink h-4 w-4" />
          <h3 className="text-surface-800 dark:text-surface-200 text-sm font-semibold">Theme</h3>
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

      <section className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="border-surface-300 dark:border-surface-700 flex items-center gap-2 border-b p-4">
          <Palette className="text-primary-ink h-4 w-4" />
          <h3 className="text-surface-800 dark:text-surface-200 text-sm font-semibold">Colors</h3>
        </div>

        <div className="p-4">
          <p className="text-surface-500 dark:text-surface-400 mb-2 text-xs font-medium">
            Color scheme
          </p>
          <ColorSchemeSelect
            label="Color scheme"
            value={selectedOptionId}
            options={colorSchemeOptions}
            onChange={handleColorSchemeChange}
          />
        </div>

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <div className="p-4">
          <p className="text-surface-500 dark:text-surface-400 mb-2 text-xs font-medium">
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
