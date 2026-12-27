import ArrowRight from 'lucide-react/icons/arrow-right';
import Cloud from 'lucide-react/icons/cloud';
import Globe from 'lucide-react/icons/globe';
import Server from 'lucide-react/icons/server';
import type { ReactNode } from 'react';
import type { ServerType } from '$types/account';

interface ServerTypeCard {
  value: ServerType;
  label: string;
}

interface ServerTypeCategory {
  title: string;
  subtitle: string;
  icon: ReactNode;
  iconBg: string;
  servers: ServerTypeCard[];
}

const CATEGORIES: ServerTypeCategory[] = [
  {
    title: 'Managed',
    subtitle: 'Hosted CalDAV providers',
    icon: <Cloud className="size-5" />,
    iconBg: 'bg-semantic-info/15 text-semantic-info',
    servers: [
      { value: 'disrootCloud', label: 'Disroot Cloud' },
      { value: 'fastmail', label: 'Fastmail' },
      { value: 'fruux', label: 'fruux' },
      { value: 'mailbox', label: 'Mailbox.org' },
      { value: 'migadu', label: 'Migadu' },
      { value: 'purelymail', label: 'Purelymail' },
      { value: 'runbox', label: 'Runbox' },
    ],
  },
  {
    title: 'Self-Hosted',
    subtitle: 'Run your own server',
    icon: <Server className="size-5" />,
    iconBg: 'bg-primary-500/15 text-primary-ink',
    servers: [
      { value: 'baikal', label: 'Baikal' },
      { value: 'nextcloud', label: 'Nextcloud' },
      { value: 'radicale', label: 'Radicale' },
      { value: 'rustical', label: 'RustiCal' },
      { value: 'stalwart', label: 'Stalwart' },
      { value: 'vikunja', label: 'Vikunja' },
      { value: 'xandikos', label: 'Xandikos' },
    ],
  },
  {
    title: 'Generic',
    subtitle: 'If your server is not listed, try using the generic option',
    icon: <Globe className="size-5" />,
    iconBg: 'bg-surface-200 dark:bg-surface-600 text-surface-600 dark:text-surface-300',
    servers: [
      {
        value: 'generic',
        label: 'Generic server',
      },
    ],
  },
];

interface ServerTypePickerStepProps {
  onSelect: (type: ServerType) => void;
}

export const ServerTypePickerStep = ({ onSelect }: ServerTypePickerStepProps) => {
  return (
    <div className="space-y-5 p-4">
      {CATEGORIES.map((category) => (
        <div key={category.title}>
          <div className="mb-2.5 flex items-center gap-2.5">
            <div
              className={`flex size-7 items-center justify-center rounded-lg ${category.iconBg}`}
            >
              {category.icon}
            </div>
            <div>
              <h3 className="text-surface-800 dark:text-surface-200 text-sm leading-tight font-semibold">
                {category.title}
              </h3>
              <p className="text-surface-700 dark:text-surface-400 text-xs leading-tight">
                {category.subtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {category.servers.map((server) => (
              <button
                key={server.value}
                type="button"
                onClick={() => onSelect(server.value)}
                className="group border-surface-200 bg-surface-50 hover:border-surface-300 hover:bg-surface-100 focus-visible:ring-primary-ink dark:border-surface-600 dark:bg-surface-700/50 dark:hover:border-surface-500 dark:hover:bg-surface-700 flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset"
              >
                <div className="min-w-0">
                  <div className="text-surface-800 dark:text-surface-200 truncate text-sm font-medium">
                    {server.label}
                  </div>
                </div>
                <ArrowRight className="text-surface-300 group-hover:text-primary-ink dark:text-surface-500 dark:group-hover:text-primary-400 size-3.5 shrink-0 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
