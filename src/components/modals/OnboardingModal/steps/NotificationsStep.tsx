import Bell from 'lucide-react/icons/bell';
import BellOff from 'lucide-react/icons/bell-off';
import Clock from 'lucide-react/icons/clock';
import Hash from 'lucide-react/icons/hash';
import { OnboardingMacNotificationCard } from '$components/modals/OnboardingModal/OnboardingMacNotificationCard';
import { ToggleRow } from '$components/modals/OnboardingModal/ToggleRow';

import type {
  NotificationPermissionResult,
  NotificationPermissionStatus,
} from '$types/notifications/permission';

interface NotificationsStepProps {
  isMac: boolean;
  permissionStatus: NotificationPermissionStatus | null;
  isCheckingPermission: boolean;
  requestPermission: () => Promise<NotificationPermissionResult>;
  macPermissionPending: boolean;
  notifications: boolean;
  onNotificationsChange: (enabled: boolean) => void;
  notifyReminders: boolean;
  onNotifyRemindersChange: (enabled: boolean) => void;
  notifyOverdue: boolean;
  onNotifyOverdueChange: (enabled: boolean) => void;
  showAppIconBadge: boolean;
  onShowAppIconBadgeChange: (enabled: boolean) => void;
}

export const NotificationsStep = ({
  isMac,
  permissionStatus,
  isCheckingPermission,
  requestPermission,
  macPermissionPending,
  notifications,
  onNotificationsChange,
  notifyReminders,
  onNotifyRemindersChange,
  notifyOverdue,
  onNotifyOverdueChange,
  showAppIconBadge,
  onShowAppIconBadgeChange,
}: NotificationsStepProps) => (
  <div className="flex flex-1 flex-col gap-5">
    {isMac && permissionStatus !== null && (
      <OnboardingMacNotificationCard
        permissionStatus={permissionStatus}
        isCheckingPermission={isCheckingPermission}
        requestPermission={requestPermission}
      />
    )}

    <section className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
      <div className="flex items-center gap-2 border-surface-300 border-b p-4 dark:border-surface-700">
        <Bell className="h-4 w-4 text-primary-ink" />
        <h3 className="font-semibold text-sm text-surface-800 dark:text-surface-200">Alerts</h3>
      </div>
      <ToggleRow
        icon={<Bell className="h-4 w-4" />}
        label="Desktop notifications"
        description="Allow Chiri to send system notifications."
        checked={notifications}
        disabled={macPermissionPending}
        onChange={onNotificationsChange}
      />
      {notifications && (
        <div className="px-4 pb-4">
          <div className="space-y-3 border-surface-300 border-l-2 pl-4 dark:border-surface-600">
            <ToggleRow
              nested
              icon={<BellOff className="h-4 w-4" />}
              label="Reminder alerts"
              description="Use reminder times saved on tasks."
              checked={notifyReminders}
              disabled={macPermissionPending}
              onChange={onNotifyRemindersChange}
            />
            <ToggleRow
              nested
              icon={<Clock className="h-4 w-4" />}
              label="Overdue tasks"
              description="Notify when a task's due date has passed."
              checked={notifyOverdue}
              disabled={macPermissionPending}
              onChange={onNotifyOverdueChange}
            />
          </div>
        </div>
      )}
    </section>

    <section className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
      <div className="flex items-center gap-2 border-surface-300 border-b p-4 dark:border-surface-700">
        <Hash className="h-4 w-4 text-primary-ink" />
        <h3 className="font-semibold text-sm text-surface-800 dark:text-surface-200">Badge</h3>
      </div>
      <ToggleRow
        icon={<Hash className="h-4 w-4" />}
        label="App icon badge count"
        description="Show the number of overdue tasks on the app icon."
        checked={showAppIconBadge}
        onChange={onShowAppIconBadgeChange}
      />
    </section>
  </div>
);
