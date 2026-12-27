import Cloud from 'lucide-react/icons/cloud';
import HardDrive from 'lucide-react/icons/hard-drive';
import Sparkles from 'lucide-react/icons/sparkles';

export const WelcomeStep = () => (
  <div className="flex flex-1 flex-col">
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 rounded-lg border bg-white p-4">
        <HardDrive className="text-primary-ink mb-3 h-5 w-5" />
        <div className="text-surface-800 dark:text-surface-200 text-sm">Local first</div>
      </div>
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 rounded-lg border bg-white p-4">
        <Cloud className="text-primary-ink mb-3 h-5 w-5" />
        <div className="text-surface-800 dark:text-surface-200 text-sm">Sync ready</div>
      </div>
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 rounded-lg border bg-white p-4">
        <Sparkles className="text-primary-ink mb-3 h-5 w-5" />
        <div className="text-surface-800 dark:text-surface-200 text-sm">No fuss</div>
      </div>
    </div>
  </div>
);
