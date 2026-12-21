import ShieldCheck from 'lucide-react/icons/shield-check';
import {
  getMacNotificationPermissionDescription,
  MAC_NOTIFICATION_STATUS_CONFIG,
  MacNotificationPermissionActions,
  MacNotificationTemporaryTip,
} from '$components/macNotification/MacNotificationPermission';
import type {
  NotificationAlertStyle,
  NotificationPermissionResult,
  NotificationPermissionStatus,
} from '$types/notifications/permission';

interface OnboardingMacNotificationCardProps {
  permissionStatus: NotificationPermissionStatus;
  isCheckingPermission: boolean;
  requestPermission: () => Promise<NotificationPermissionResult>;
  alertStyle?: NotificationAlertStyle | null;
}

export const OnboardingMacNotificationCard = ({
  permissionStatus,
  isCheckingPermission,
  requestPermission,
  alertStyle = null,
}: OnboardingMacNotificationCardProps) => {
  const status = MAC_NOTIFICATION_STATUS_CONFIG[permissionStatus];
  const StatusIcon = status.icon;
  const permissionDescription = getMacNotificationPermissionDescription(permissionStatus);
  const isTemporaryBanner = permissionStatus === 'granted' && alertStyle === 'banner';
  const showActions = permissionStatus !== 'granted' || isTemporaryBanner;
  const hasBody = Boolean(permissionDescription) || isTemporaryBanner || showActions;

  return (
    <div className="overflow-hidden rounded-lg border border-surface-300 bg-white dark:border-surface-700 dark:bg-surface-800">
      <div className="flex items-center justify-between gap-3 border-surface-300 border-b p-4 dark:border-surface-700">
        <div className="flex min-w-0 items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary-ink" />
          <p className="font-semibold text-sm text-surface-800 dark:text-surface-200">
            macOS notification permission
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-2 py-0.5 font-medium text-xs ${status.toneClass}`}
        >
          <StatusIcon className="size-3.5 shrink-0" />
          {status.label}
        </span>
      </div>

      {hasBody && (
        <div className="space-y-3 p-4">
          {permissionDescription && (
            <p className="text-pretty text-sm text-surface-500 leading-5 dark:text-surface-400">
              {permissionDescription}
            </p>
          )}
          {isTemporaryBanner && <MacNotificationTemporaryTip />}
          {showActions && (
            <MacNotificationPermissionActions
              permissionStatus={permissionStatus}
              isCheckingPermission={isCheckingPermission}
              requestPermission={requestPermission}
              isTemporaryBanner={isTemporaryBanner}
            />
          )}
        </div>
      )}
    </div>
  );
};
