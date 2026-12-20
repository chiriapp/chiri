import ChevronDown from 'lucide-react/icons/chevron-down';
import { type MouseEvent, type ReactNode, type SelectHTMLAttributes, useRef } from 'react';

interface AppSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
}

/**
 * styled select with custom chevron. avoids ugly native OS styling on Linux/Windows
 */
export const Select = ({ className = '', children, onMouseDown, ...props }: AppSelectProps) => {
  const isFullWidth = className.includes('w-full');
  const lastMouseDownAt = useRef(0);

  // without this, dropdowns on windows/linux are just unreadable
  const sanitizedClassName = className
    .split(/\s+/)
    .filter(
      (token) => token && !token.startsWith('focus:bg-') && !token.startsWith('dark:focus:bg-'),
    )
    .join(' ');

  const handleMouseDown = (e: MouseEvent<HTMLSelectElement>) => {
    const now = Date.now();
    if (now - lastMouseDownAt.current < 400) {
      e.preventDefault();
      return;
    }
    lastMouseDownAt.current = now;
    onMouseDown?.(e);
  };

  return (
    <div className={`relative ${isFullWidth ? 'block w-full' : 'inline-flex items-center'}`}>
      <select
        className={`appearance-none rounded-lg px-3 py-1.5 pr-7 outline-hidden focus-visible:ring-2 focus-visible:ring-primary-ink ${sanitizedClassName}`}
        onMouseDown={handleMouseDown}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-surface-500 dark:text-surface-400"
      />
    </div>
  );
};
