import type { KeyboardShortcut } from '$types/shortcuts';
import { formatShortcut } from '$utils/keyboard';
import { isMacPlatform } from '$utils/platform';

const SIZE_CLASSES = {
  sm: {
    wrapper: 'gap-1.5',
    keycap:
      'min-w-6 justify-center rounded-md border border-b-2 px-2 py-1 font-medium text-xs shadow-xs',
    plus: 'text-surface-500 text-sm',
  },
  lg: {
    wrapper: 'gap-2',
    keycap:
      'min-w-9 justify-center rounded-lg border border-b-2 px-3 py-2 font-medium text-sm shadow-xs',
    plus: 'mx-1 text-lg text-surface-400',
  },
} as const;

const TONE_CLASSES = {
  default:
    'border-surface-300 bg-surface-100 text-surface-700 dark:border-surface-600 dark:bg-surface-700 dark:text-surface-300',
  highlight:
    'border-primary-ink bg-primary-500/10 text-surface-900 dark:bg-primary-500/15 dark:text-surface-100',
} as const;

interface ShortcutKeycapsProps {
  shortcut: KeyboardShortcut;
  size?: keyof typeof SIZE_CLASSES;
  highlight?: boolean;
}

export const ShortcutKeycaps = ({
  shortcut,
  size = 'sm',
  highlight = false,
}: ShortcutKeycapsProps) => {
  const keys = formatShortcut(shortcut).split(' + ');
  const sizeClasses = SIZE_CLASSES[size];

  return (
    <span className={`inline-flex items-center align-middle ${sizeClasses.wrapper}`}>
      {keys.map((key, keyIndex) => (
        <span key={`${shortcut.id}-${key}`} className={`flex items-center ${sizeClasses.wrapper}`}>
          <kbd
            className={`inline-flex items-center font-mono leading-none ${sizeClasses.keycap} ${
              highlight ? TONE_CLASSES.highlight : TONE_CLASSES.default
            }`}
          >
            {key}
          </kbd>
          {keyIndex < keys.length - 1 && !isMacPlatform() && (
            <span className={sizeClasses.plus}>+</span>
          )}
        </span>
      ))}
    </span>
  );
};
