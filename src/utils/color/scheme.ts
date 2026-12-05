import Monitor from 'lucide-react/icons/monitor';
import Moon from 'lucide-react/icons/moon';
import Sun from 'lucide-react/icons/sun';
import { createElement, type ReactNode } from 'react';
import {
  COLOR_SCHEMES,
  DEFAULT_COLOR_SCHEME_ID,
  defaultColorScheme,
} from '$constants/color-schemes';
import type { AccentColor, ColorSchemeFlavor, ColorSchemeMode, Theme } from '$types/color';
import { resolveAccentColor } from '$utils/color/accent';
import { resolveEffectiveTheme } from '$utils/color/theme';

const SURFACE_SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

export const getColorScheme = (schemeId: string) =>
  COLOR_SCHEMES.find((scheme) => scheme.id === schemeId) ?? defaultColorScheme;

export const getColorSchemeFlavor = (
  schemeId: string,
  flavorId: string | null,
  mode?: ColorSchemeMode,
) => {
  const scheme = getColorScheme(schemeId);

  return (
    (flavorId ? scheme.flavors.find((flavor) => flavor.id === flavorId) : undefined) ??
    (mode ? scheme.flavors.find((flavor) => flavor.mode === mode) : undefined) ??
    scheme.flavors[0] ??
    defaultColorScheme.flavors[0]
  );
};

export const getColorSchemeAccentColors = (
  schemeId: string,
  flavorId: string | null,
  mode?: ColorSchemeMode,
) => getColorSchemeFlavor(schemeId, flavorId, mode).accentColors;

export const getColorSchemeColorPresets = (
  schemeId: string,
  flavorId: string | null,
  mode?: ColorSchemeMode,
) => getColorSchemeAccentColors(schemeId, flavorId, mode).map((color) => color.value);

export const getDefaultAccentColor = () => defaultColorScheme.flavors[0].defaultAccent;

export const getColorSchemeFlavorDefaultAccentColor = (flavor: ColorSchemeFlavor) =>
  flavor.accentColors.find((color) => color.name === flavor.defaultAccent)?.value ??
  flavor.accentColors[0]?.value ??
  '#f085cc';

export const getFallbackItemColor = () => {
  const flavor = defaultColorScheme.flavors[0];
  return getColorSchemeFlavorDefaultAccentColor(flavor);
};

/**
 * theme options for appearance settings
 */
export const THEME_OPTIONS: Array<{
  value: Theme;
  icon: ReactNode;
  label: string;
}> = [
  { value: 'light', icon: createElement(Sun, { className: 'h-4 w-4' }), label: 'Light' },
  { value: 'dark', icon: createElement(Moon, { className: 'h-4 w-4' }), label: 'Dark' },
  { value: 'system', icon: createElement(Monitor, { className: 'h-4 w-4' }), label: 'System' },
];

interface AppearanceColorStateArgs {
  theme: Theme;
  accentColor: AccentColor;
  colorScheme: string;
  colorSchemeFlavor: ColorSchemeFlavor['id'] | null;
}

export interface ColorSchemeOption {
  /** `<scheme id>:<flavor id>` */
  id: string;
  name: string;
  detail: string;
  colorScheme: string;
  /** the flavor to persist; null for the default scheme's mode-following rows */
  flavorId: ColorSchemeFlavor['id'] | null;
  flavor: ColorSchemeFlavor;
}

export const getAppearanceColorState = ({
  theme,
  accentColor,
  colorScheme,
  colorSchemeFlavor,
}: AppearanceColorStateArgs) => {
  const effectiveMode = resolveEffectiveTheme(theme);
  const activeFlavor = getColorSchemeFlavor(colorScheme, colorSchemeFlavor, effectiveMode);
  const accentColors = activeFlavor.accentColors;

  const colorSchemeOptions: ColorSchemeOption[] = COLOR_SCHEMES.flatMap((scheme) =>
    scheme.flavors
      .filter((flavor) => flavor.mode === effectiveMode)
      .map((flavor) => ({
        id: `${scheme.id}:${flavor.id}`,
        name: scheme.name,
        detail: flavor.name,
        colorScheme: scheme.id,
        // the default scheme follows the theme rather than pinning a mode, so its
        // light/dark rows persist no flavor at all
        flavorId:
          scheme.id === DEFAULT_COLOR_SCHEME_ID && flavor.id === flavor.mode ? null : flavor.id,
        flavor,
      })),
  );

  const selectedOption =
    colorSchemeOptions.find((option) => option.id === `${colorScheme}:${activeFlavor.id}`) ??
    colorSchemeOptions[0];

  return {
    colorSchemeOptions,
    selectedOptionId: selectedOption?.id ?? '',
    resolvedAccentColor: resolveAccentColor(accentColor, accentColors),
    accentOptions: accentColors.map((color) => ({
      id: color.name,
      value: color.value,
      label: color.name,
    })),
  };
};

/**
 * apply a color scheme's surface palette as CSS custom properties
 */
export const applyColorScheme = (
  schemeId: string,
  flavorId: ColorSchemeFlavor['id'] | null,
  mode?: ColorSchemeMode,
) => {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;
  const flavor = getColorSchemeFlavor(schemeId, flavorId, mode);

  for (const shade of SURFACE_SHADES) {
    root.style.setProperty(`--surface-${shade}`, flavor.surfaces[shade]);
  }

  root.style.setProperty('--semantic-info', flavor.semanticColors.info);
  root.style.setProperty('--semantic-due-today', flavor.semanticColors.dueToday);
  root.style.setProperty('--semantic-warning', flavor.semanticColors.warning);
  root.style.setProperty('--semantic-success', flavor.semanticColors.success);
  root.style.setProperty('--semantic-error', flavor.semanticColors.error);

  root.style.setProperty('--status-needs-action', flavor.statusColors.needsAction);
  root.style.setProperty('--status-in-process', flavor.statusColors.inProcess);
  root.style.setProperty('--status-completed', flavor.statusColors.completed);
  root.style.setProperty('--status-cancelled', flavor.statusColors.cancelled);

  root.style.setProperty('--priority-high', flavor.priorityColors.high);
  root.style.setProperty('--priority-medium', flavor.priorityColors.medium);
  root.style.setProperty('--priority-low', flavor.priorityColors.low);
};
