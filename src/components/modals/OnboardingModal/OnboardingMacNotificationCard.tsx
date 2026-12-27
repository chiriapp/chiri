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
    <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
      <div className="border-surface-300 dark:border-surface-700 flex items-center justify-between gap-3 border-b p-4">
        <div className="flex min-w-0 items-center gap-2">
          <ShieldCheck className="text-primary-ink h-4 w-4 shrink-0" />
          <p className="text-surface-800 dark:text-surface-200 text-sm font-semibold">
            macOS notification permission
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium ${status.toneClass}`}
        >
          <StatusIcon className="size-3.5 shrink-0" />
          {status.label}
        </span>
      </div>

      {hasBody && (
        <div className="space-y-3 p-4">
          {permissionDescription && (
            <p className="text-surface-500 dark:text-surface-400 text-sm leading-5 text-pretty">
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
