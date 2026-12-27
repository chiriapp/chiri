import CheckCircle2 from 'lucide-react/icons/check-circle-2';
import RefreshCw from 'lucide-react/icons/refresh-cw';
import TriangleAlert from 'lucide-react/icons/triangle-alert';
import XCircle from 'lucide-react/icons/x-circle';
import { LoadingSpinner } from '$components/LoadingSpinner';
import { Select } from '$components/Select';
import { SYNC_INTERVAL_OPTIONS } from '$constants/settings';
import { SYNC_SOURCE_LABELS } from '$constants/sync';
import { useSettingsStore } from '$context/settingsContext';
import { useSyncStore } from '$context/syncContext';
import { useAccounts } from '$hooks/queries/useAccounts';
import type { DateFormat, TimeFormat } from '$types/settings/categories/region';
import { formatDate, formatTime } from '$utils/date';
import { pluralize } from '$utils/misc';

const formatSyncDate = (date: Date, dateFormat: DateFormat, timeFormat: TimeFormat) =>
  `${formatDate(date, true, dateFormat)} ${formatTime(date, timeFormat)}`;

const SyncEmptyState = ({ hasCalDAVAccounts }: { hasCalDAVAccounts: boolean }) => {
  const Icon = hasCalDAVAccounts ? RefreshCw : TriangleAlert;

  return (
    <div className="flex gap-2">
      <Icon
        className={`mt-px size-4 shrink-0 ${
          hasCalDAVAccounts ? 'text-surface-500' : 'text-semantic-warning'
        }`}
      />
      <div className="min-w-0 space-y-1">
        <p className="text-surface-700 dark:text-surface-200 font-medium">
          {hasCalDAVAccounts ? 'Not synced yet' : 'Sync unavailable'}
        </p>
        <p className="text-surface-500 dark:text-surface-400">
          {hasCalDAVAccounts
            ? 'Sync runs after startup, reconnect, schedule, push, or manual requests.'
            : 'Add a CalDAV account to enable sync.'}
        </p>
      </div>
    </div>
  );
};

export const SyncSettings = () => {
  const {
    autoSync,
    setAutoSync,
    syncInterval,
    setSyncInterval,
    syncOnStartup,
    setSyncOnStartup,
    syncOnReconnect,
    setSyncOnReconnect,
    dateFormat,
    timeFormat,
  } = useSettingsStore();
  const {
    isSyncing,
    syncingCalendarId,
    syncProgress,
    lastSyncTime,
    lastSyncSource,
    lastSyncError,
    requestSync,
  } = useSyncStore();
  const { data: accounts = [] } = useAccounts();
  const caldavAccounts = accounts.filter((account) => account.caldav);
  const hasCalDAVAccounts = caldavAccounts.length > 0;
  const syncingAccount = syncingCalendarId
    ? (caldavAccounts.find((account) =>
        account.calendars.some((calendar) => calendar.id === syncingCalendarId),
      ) ?? null)
    : null;
  const syncingCalendarName = syncingAccount?.calendars.find(
    (calendar) => calendar.id === syncingCalendarId,
  )?.displayName;
  const isSyncInProgress = isSyncing || syncingCalendarId !== null;
  const lastSyncSourceLabel = lastSyncSource ? SYNC_SOURCE_LABELS[lastSyncSource] : null;

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">Sync</h3>

      <section className="space-y-2">
        <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">Status</h4>
        <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
          <div className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-surface-700 dark:text-surface-300 text-sm">Sync status</p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                {hasCalDAVAccounts
                  ? `${caldavAccounts.length} ${pluralize(caldavAccounts.length, 'CalDAV account')} configured`
                  : 'No CalDAV accounts configured'}
              </p>
            </div>
            <button
              type="button"
              onClick={requestSync}
              disabled={!hasCalDAVAccounts || isSyncInProgress}
              className="bg-surface-100 text-surface-700 hover:bg-surface-200 focus-visible:ring-primary-ink dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600 inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSyncInProgress ? (
                <RefreshCw className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}

              {isSyncInProgress ? 'Syncing...' : 'Sync now'}
            </button>
          </div>

          <div className="border-surface-300 dark:border-surface-700 border-t px-4 py-3 text-xs">
            {isSyncInProgress ? (
              <div className="flex gap-2">
                <LoadingSpinner className="text-semantic-info mt-px size-4" />
                <div className="min-w-0 space-y-1">
                  <p className="text-surface-700 dark:text-surface-200 font-medium">
                    {syncingCalendarName ? `Syncing ${syncingCalendarName}` : 'Syncing'}
                  </p>
                  <p className="text-surface-500 dark:text-surface-400">
                    {syncingAccount ? `${syncingAccount.name} · ` : ''}
                    {syncProgress
                      ? `${syncProgress.current}/${syncProgress.total} calendars`
                      : 'Checking CalDAV accounts'}
                  </p>
                </div>
              </div>
            ) : lastSyncError ? (
              <div className="flex gap-2">
                <XCircle className="text-semantic-error mt-px size-4 shrink-0" />
                <div className="min-w-0 space-y-1">
                  <p className="text-surface-700 dark:text-surface-200 font-medium">
                    Last sync failed
                  </p>
                  <p className="text-surface-500 dark:text-surface-400 wrap-break-word">
                    {lastSyncError}
                  </p>
                </div>
              </div>
            ) : lastSyncTime ? (
              <div className="flex gap-2">
                <CheckCircle2 className="text-semantic-success mt-px size-4 shrink-0" />
                <div className="min-w-0 space-y-1">
                  <p className="text-surface-700 dark:text-surface-200 font-medium">
                    Last synced{lastSyncSourceLabel ? ` ${lastSyncSourceLabel}` : ''}
                  </p>
                  <p className="text-surface-500 dark:text-surface-400">
                    {formatSyncDate(lastSyncTime, dateFormat, timeFormat)}
                  </p>
                </div>
              </div>
            ) : (
              <SyncEmptyState hasCalDAVAccounts={hasCalDAVAccounts} />
            )}
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">Schedule</h4>
        <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
          <label className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-surface-700 dark:text-surface-300 text-sm">Scheduled sync</p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Check CalDAV servers on a timer
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(event) => setAutoSync(event.target.checked)}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
            />
          </label>

          <div className="border-surface-300 dark:border-surface-700 border-t" />

          <div className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-surface-700 dark:text-surface-300 text-sm">Check interval</p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                How often Chiri checks for remote changes
              </p>
            </div>
            <Select
              id="sync-interval"
              value={syncInterval.toString()}
              onChange={(event) => setSyncInterval(Number(event.target.value))}
              disabled={!autoSync}
              className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {SYNC_INTERVAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <h4 className="text-surface-700 dark:text-surface-300 text-sm font-semibold">Triggers</h4>
        <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
          <label className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-surface-700 dark:text-surface-300 text-sm">Sync on startup</p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Sync when Chiri opens
              </p>
            </div>
            <input
              type="checkbox"
              checked={syncOnStartup}
              onChange={(event) => setSyncOnStartup(event.target.checked)}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
            />
          </label>

          <div className="border-surface-300 dark:border-surface-700 border-t" />

          <label className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-surface-700 dark:text-surface-300 text-sm">Sync on reconnect</p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Sync after the network comes back
              </p>
            </div>
            <input
              type="checkbox"
              checked={syncOnReconnect}
              onChange={(event) => setSyncOnReconnect(event.target.checked)}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
            />
          </label>
        </div>
      </section>
    </div>
  );
};
