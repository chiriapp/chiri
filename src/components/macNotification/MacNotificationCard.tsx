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

interface MacNotificationCardProps {
  permissionStatus: NotificationPermissionStatus;
  isCheckingPermission: boolean;
  requestPermission: () => Promise<NotificationPermissionResult>;
  alertStyle?: NotificationAlertStyle | null;
}

export const MacNotificationCard = ({
  permissionStatus,
  isCheckingPermission,
  requestPermission,
  alertStyle = null,
}: MacNotificationCardProps) => {
  const status = MAC_NOTIFICATION_STATUS_CONFIG[permissionStatus];
  const StatusIcon = status.icon;
  const permissionDescription = getMacNotificationPermissionDescription(permissionStatus);
  const isTemporaryBanner = permissionStatus === 'granted' && alertStyle === 'banner';
  const showActions = permissionStatus !== 'granted' || isTemporaryBanner;
  const hasBody = Boolean(permissionDescription) || isTemporaryBanner || showActions;

  return (
    <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
      <div className="flex items-center justify-between gap-4 p-4">
        <div className="min-w-0">
          <p className="text-surface-700 dark:text-surface-300 text-sm">
            macOS notification permission
          </p>
          {permissionDescription && (
            <p className="text-surface-500 dark:text-surface-400 mt-0.5 text-xs text-pretty">
              {permissionDescription}
            </p>
          )}
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${status.textClass}`}
        >
          <StatusIcon className="size-3.5 shrink-0" />
          {status.label}
        </span>
      </div>

      {hasBody && (
        <div className="border-surface-300 dark:border-surface-700 space-y-3 border-t px-4 py-3">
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
