import { openUrl } from '@tauri-apps/plugin-opener';
import CheckCircle2 from 'lucide-react/icons/check-circle-2';
import CircleX from 'lucide-react/icons/circle-x';
import Clock from 'lucide-react/icons/clock';
import Info from 'lucide-react/icons/info';
import TriangleAlert from 'lucide-react/icons/triangle-alert';
import type {
  NotificationPermissionResult,
  NotificationPermissionStatus,
} from '$types/notifications/permission';

export const MAC_NOTIFICATION_STATUS_CONFIG = {
  granted: {
    label: 'Granted',
    icon: CheckCircle2,
    toneClass: 'border-semantic-success/40 bg-semantic-success/10 text-semantic-success',
    textClass: 'text-semantic-success',
  },
  denied: {
    label: 'Denied',
    icon: CircleX,
    toneClass: 'border-semantic-error/40 bg-semantic-error/10 text-semantic-error',
    textClass: 'text-semantic-error',
  },
  provisional: {
    label: 'Provisional',
    icon: Clock,
    toneClass: 'border-semantic-info/40 bg-semantic-info/10 text-semantic-info',
    textClass: 'text-semantic-info',
  },
  default: {
    label: 'Not requested',
    icon: TriangleAlert,
    toneClass: 'border-semantic-warning/40 bg-semantic-warning/10 text-semantic-warning',
    textClass: 'text-semantic-warning',
  },
} as const;

export const MAC_NOTIFICATION_PRIMARY_BUTTON_CLASS =
  'inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary-500 px-3 py-1.5 font-medium text-primary-contrast text-sm outline-hidden transition-colors hover:bg-primary-600 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-50';

export const MAC_NOTIFICATION_SECONDARY_BUTTON_CLASS =
  'inline-flex shrink-0 items-center gap-2 rounded-lg bg-surface-100 px-3 py-1.5 text-sm text-surface-700 outline-hidden transition-colors hover:bg-surface-200 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60 dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600';

export const MAC_NOTIFICATION_SETTINGS_LINK_CLASS =
  'inline-flex items-center gap-1 rounded-sm font-medium text-primary-ink text-xs outline-hidden transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset dark:text-primary-400';

export const getMacNotificationPermissionDescription = (
  permissionStatus: NotificationPermissionStatus,
) => {
  switch (permissionStatus) {
    case 'default':
      return "Chiri hasn't asked for notification permission yet.";
    case 'denied':
      return 'Notifications are blocked until you allow Chiri in System Settings.';
    case 'provisional':
      return 'Notifications are delivered quietly, without banners or sounds.';
    default:
      return null;
  }
};

export const requestMacNotificationPermission = async (
  requestPermission: () => Promise<NotificationPermissionResult>,
) => {
  try {
    const result = await requestPermission();

    // a granted=false result whose status string contains "error" means macOS
    // silently blocked the dialog due to a cached decision
    if (!result.granted && result.status.toLowerCase().includes('error')) {
      alert(
        'The notification permission request was blocked by macOS. This usually means a previous decision was cached.\n\n' +
          'To fix this, open System Settings -> Notifications, find Chiri, and toggle notifications on/off to reset the permission state.',
      );
    }
  } catch (error) {
    console.error('Failed to request permission:', error);
    alert(
      'Failed to request notification permission. Please try opening System Settings manually.',
    );
  }
};

export const openMacNotificationSettings = async () => {
  try {
    await openUrl(
      'x-apple.systempreferences:com.apple.preference.notifications?id=garden.chiri.Chiri',
    );
  } catch (error) {
    console.error('Failed to open system settings:', error);
  }
};

export const MacNotificationTemporaryTip = () => (
  <div className="flex items-start gap-2 rounded-lg border border-semantic-info/30 bg-semantic-info/10 px-3 py-2 text-surface-700 text-xs dark:text-surface-300">
    <Info className="mt-px size-3.5 shrink-0 text-semantic-info" aria-hidden="true" />
    <p>
      Tip: Chiri's macOS alert style is set to Temporary. For task reminders, consider choosing{' '}
      <span className="font-medium">Persistent</span> so they stay visible until dismissed.
    </p>
  </div>
);

interface MacNotificationPermissionActionsProps {
  permissionStatus: NotificationPermissionStatus;
  isCheckingPermission: boolean;
  requestPermission: () => Promise<NotificationPermissionResult>;
  isTemporaryBanner: boolean;
}

export const MacNotificationPermissionActions = ({
  permissionStatus,
  isCheckingPermission,
  requestPermission,
  isTemporaryBanner,
}: MacNotificationPermissionActionsProps) => {
  const showButtons = permissionStatus === 'default' || permissionStatus === 'denied';
  const showOpenSettingsLink =
    permissionStatus === 'provisional' || (isTemporaryBanner && permissionStatus === 'granted');

  return (
    <div className="flex flex-wrap items-center gap-2">
      {showButtons && (
        <>
          {permissionStatus === 'default' && (
            <button
              type="button"
              onClick={() => requestMacNotificationPermission(requestPermission)}
              disabled={isCheckingPermission}
              className={MAC_NOTIFICATION_PRIMARY_BUTTON_CLASS}
            >
              {isCheckingPermission ? 'Waiting for permission...' : 'Request permission'}
            </button>
          )}
          <button
            type="button"
            onClick={openMacNotificationSettings}
            className={
              permissionStatus === 'denied'
                ? MAC_NOTIFICATION_PRIMARY_BUTTON_CLASS
                : MAC_NOTIFICATION_SECONDARY_BUTTON_CLASS
            }
          >
            Open System Settings
          </button>
        </>
      )}
      {showOpenSettingsLink && (
        <button
          type="button"
          onClick={openMacNotificationSettings}
          className={MAC_NOTIFICATION_SETTINGS_LINK_CLASS}
        >
          Open System Settings
        </button>
      )}
    </div>
  );
};
