import Cloud from 'lucide-react/icons/cloud';
import Code from 'lucide-react/icons/code';
import HardDrive from 'lucide-react/icons/hard-drive';

export const WelcomeStep = () => (
  <div className="flex flex-1 flex-col">
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 rounded-lg border bg-white p-4">
        <HardDrive className="text-primary-ink mb-3 h-5 w-5" />
        <div className="text-surface-800 dark:text-surface-200 text-sm">Works offline</div>
      </div>
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 rounded-lg border bg-white p-4">
        <Cloud className="text-primary-ink mb-3 h-5 w-5" />
        <div className="text-surface-800 dark:text-surface-200 text-sm">Syncs over CalDAV</div>
      </div>
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 rounded-lg border bg-white p-4">
        <Code className="text-primary-ink mb-3 h-5 w-5" />
        <div className="text-surface-800 dark:text-surface-200 text-sm">Free &amp; open source</div>
      </div>
    </div>
  </div>
);
