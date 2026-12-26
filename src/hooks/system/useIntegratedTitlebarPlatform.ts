import { useSettingsStore } from '$context/settingsContext';
import { isMacPlatform, isWindowsPlatform } from '$utils/platform';

export type IntegratedTitlebarPlatform = 'macos' | 'windows';

/**
 * returns the platform whose integrated titlebar layout is active, or null when
 * native window decorations should be used
 */
export const useIntegratedTitlebarPlatform = (): IntegratedTitlebarPlatform | null => {
  const { windowDecorationStyle } = useSettingsStore();

  if (windowDecorationStyle !== 'integrated') return null;
  if (isMacPlatform()) return 'macos';
  if (isWindowsPlatform()) return 'windows';
  return null;
};
