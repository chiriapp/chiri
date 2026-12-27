import type { ReactNode } from 'react';

interface AboutSettingsSectionProps {
  title: string;
  children: ReactNode;
}

export const AboutSettingsSection = ({ title, children }: AboutSettingsSectionProps) => (
  <div className="space-y-2">
    <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">{title}</h4>
    <div className="divide-surface-300 border-surface-300 dark:divide-surface-700 dark:border-surface-700 dark:bg-surface-800 divide-y overflow-hidden rounded-lg border bg-white">
      {children}
    </div>
  </div>
);
