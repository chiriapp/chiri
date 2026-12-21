import Cloud from 'lucide-react/icons/cloud';
import HardDrive from 'lucide-react/icons/hard-drive';
import Sparkles from 'lucide-react/icons/sparkles';

export const WelcomeStep = () => (
  <div className="flex flex-1 flex-col">
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-lg border border-surface-300 bg-white p-4 dark:border-surface-700 dark:bg-surface-800">
        <HardDrive className="mb-3 h-5 w-5 text-primary-ink" />
        <div className="text-sm text-surface-800 dark:text-surface-200">Local first</div>
      </div>
      <div className="rounded-lg border border-surface-300 bg-white p-4 dark:border-surface-700 dark:bg-surface-800">
        <Cloud className="mb-3 h-5 w-5 text-primary-ink" />
        <div className="text-sm text-surface-800 dark:text-surface-200">Sync ready</div>
      </div>
      <div className="rounded-lg border border-surface-300 bg-white p-4 dark:border-surface-700 dark:bg-surface-800">
        <Sparkles className="mb-3 h-5 w-5 text-primary-ink" />
        <div className="text-sm text-surface-800 dark:text-surface-200">No fuss</div>
      </div>
    </div>
  </div>
);
