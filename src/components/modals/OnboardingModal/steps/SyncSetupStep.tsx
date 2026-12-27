import Cloud from 'lucide-react/icons/cloud';
import HardDrive from 'lucide-react/icons/hard-drive';
import { ActionCard } from '$components/modals/OnboardingModal/ActionCard';

export type TaskHome = 'local' | 'caldav';

interface SyncSetupStepProps {
  taskHome: TaskHome;
  hasConnectedCalDAVHome: boolean;
  calDAVAccountCount: number;
  onTaskHomeChange: (home: TaskHome) => void;
}

export const SyncSetupStep = ({
  taskHome,
  hasConnectedCalDAVHome,
  calDAVAccountCount,
  onTaskHomeChange,
}: SyncSetupStepProps) => (
  <div className="flex flex-1 flex-col gap-5">
    {hasConnectedCalDAVHome ? (
      <div className="space-y-2">
        <p className="text-surface-500 dark:text-surface-400 text-xs">Summary</p>
        <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 rounded-lg border bg-white p-4">
          <div className="flex items-center gap-3">
            <Cloud className="text-primary-ink h-5 w-5" />
            <div>
              <div className="text-surface-800 dark:text-surface-200 text-sm font-semibold">
                CalDAV sync
              </div>
              <div className="text-surface-500 dark:text-surface-400 mt-1 text-xs">
                {calDAVAccountCount} {calDAVAccountCount === 1 ? 'account' : 'accounts'} connected
              </div>
            </div>
          </div>
        </div>
      </div>
    ) : (
      <div className="grid gap-3 md:grid-cols-2">
        <ActionCard
          icon={<Cloud className="h-6 w-6" />}
          title="CalDAV sync"
          description="Sync tasks with CalDAV servers like Nextcloud, Fastmail, Radicale, and more."
          selected={taskHome === 'caldav'}
          onClick={() => onTaskHomeChange('caldav')}
        />
        <ActionCard
          icon={<HardDrive className="h-6 w-6" />}
          title="Local-only"
          description="Keep tasks on this device and add sync later from settings."
          selected={taskHome === 'local'}
          onClick={() => onTaskHomeChange('local')}
        />
      </div>
    )}
  </div>
);
