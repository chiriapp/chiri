import { describe, expect, it } from 'vitest';
import { getAppearanceColorState } from '$utils/color/scheme';

describe('getAppearanceColorState', () => {
  it('hides dark-only flavors in light mode', () => {
    const { colorSchemeOptions } = getAppearanceColorState({
      theme: 'light',
      accentColor: 'Pink',
      colorScheme: 'default',
      colorSchemeFlavor: null,
    });

    const optionIds = colorSchemeOptions.map((option) => option.id);

    expect(optionIds).not.toContain('nord:dark');
    expect(optionIds).not.toContain('everforest:dark');
    expect(optionIds).toContain('tokyo-night:light');
  });

  it('keeps dark-only flavors available in dark mode', () => {
    const { colorSchemeOptions } = getAppearanceColorState({
      theme: 'dark',
      accentColor: 'Pink',
      colorScheme: 'default',
      colorSchemeFlavor: null,
    });

    const optionIds = colorSchemeOptions.map((option) => option.id);

    expect(optionIds).toContain('nord:dark');
    expect(optionIds).toContain('everforest:dark');
  });

  it('lists every flavor of a multi-flavor scheme', () => {
    const { colorSchemeOptions } = getAppearanceColorState({
      theme: 'dark',
      accentColor: 'Pink',
      colorScheme: 'default',
      colorSchemeFlavor: null,
    });

    const catppuccinOptions = colorSchemeOptions.filter(
      (option) => option.colorScheme === 'catppuccin',
    );

    expect(catppuccinOptions.map((option) => option.flavorId)).toEqual([
      'frappe',
      'macchiato',
      'mocha',
    ]);
  });

  it('persists no flavor for the default scheme rows that follow the theme', () => {
    const { colorSchemeOptions } = getAppearanceColorState({
      theme: 'dark',
      accentColor: 'Pink',
      colorScheme: 'default',
      colorSchemeFlavor: null,
    });

    const flavorIdsByOptionId = Object.fromEntries(
      colorSchemeOptions.map((option) => [option.id, option.flavorId]),
    );

    expect(flavorIdsByOptionId['default:dark']).toBeNull();
    expect(flavorIdsByOptionId['default:amoled']).toBe('amoled');
  });

  it('selects the option matching the persisted scheme and flavor', () => {
    const { selectedOptionId } = getAppearanceColorState({
      theme: 'dark',
      accentColor: 'Mauve',
      colorScheme: 'catppuccin',
      colorSchemeFlavor: 'macchiato',
    });

    expect(selectedOptionId).toBe('catppuccin:macchiato');
  });
});
