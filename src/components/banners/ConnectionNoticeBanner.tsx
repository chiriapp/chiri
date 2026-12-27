import CheckCircle from 'lucide-react/icons/check-circle';
import CircleX from 'lucide-react/icons/circle-x';
import AlertTriangle from 'lucide-react/icons/triangle-alert';
import X from 'lucide-react/icons/x';
import Zap from 'lucide-react/icons/zap';
import { useSettingsStore } from '$context/settingsContext';
import type { CalDAVSetupError, CalDAVSetupNotice } from '$lib/caldav/setup';
import { pluralize } from '$utils/misc';

interface ConnectionNoticeBannerProps {
  success: boolean;
  error: CalDAVSetupError | null;
  notice: CalDAVSetupNotice | null;
  calendarCount: number;
  pushSupported?: boolean;
  onDismiss?: () => void;
}

export const ConnectionNoticeBanner = ({
  success,
  error,
  notice,
  calendarCount,
  pushSupported,
  onDismiss,
}: ConnectionNoticeBannerProps) => {
  const { enablePush } = useSettingsStore();

  if (success) {
    return (
      <div className="space-y-2">
        <div className="border-semantic-success/30 bg-semantic-success/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border p-3 text-sm">
          <CheckCircle className="text-semantic-success mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1">
            Connected successfully. Found {calendarCount}{' '}
            {pluralize(calendarCount, 'calendar', 'calendars')}.
          </span>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss connection test message"
              className="text-semantic-success hover:bg-semantic-success/10 focus-visible:ring-primary-ink -m-1 self-center rounded-sm p-1 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {enablePush && pushSupported !== undefined && (
          <div className="border-semantic-info/30 bg-semantic-info/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border p-3 text-sm">
            <Zap className="text-semantic-info mt-0.5 size-4 shrink-0" />
            <span>
              {pushSupported
                ? 'WebDAV Push supported, real-time sync available.'
                : 'WebDAV Push not supported, real-time sync unavailable.'}
            </span>
          </div>
        )}

        {notice && (
          <div className="border-semantic-warning/30 bg-semantic-warning/10 text-surface-700 dark:text-surface-300 flex gap-2 rounded-lg border p-3 text-sm">
            <AlertTriangle className="text-semantic-warning mt-0.5 size-4 shrink-0" />
            <div className="min-w-0 space-y-1">
              <p className="text-semantic-warning font-medium">{notice.title}</p>
              <p className="text-xs">{notice.message}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="border-semantic-error/30 bg-semantic-error/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border p-3 text-sm">
        <div className="grid min-w-0 flex-1 grid-cols-[1rem_minmax(0,1fr)] gap-x-2 gap-y-2">
          <CircleX className="text-semantic-error mt-0.5 size-4 shrink-0" />
          <div className="min-w-0">
            <p className="text-semantic-error font-medium wrap-break-word">{error.title}</p>
          </div>
          <p className="col-span-2 min-w-0 wrap-break-word">{error.message}</p>

          {error.hint && (
            <p className="text-surface-600 dark:text-surface-400 col-span-2 min-w-0 text-xs wrap-break-word">
              {error.hint}
            </p>
          )}

          {error.detail && error.detail !== error.message && (
            <details className="text-surface-500 dark:text-surface-400 col-span-2 min-w-0 text-xs">
              <summary className="cursor-pointer font-medium select-none">Technical detail</summary>
              <p className="mt-1 font-mono wrap-break-word whitespace-pre-wrap">{error.detail}</p>
            </details>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss connection test message"
            className="text-semantic-error hover:bg-semantic-error/10 focus-visible:ring-primary-ink -m-1 self-start rounded-sm p-1 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  return null;
};
