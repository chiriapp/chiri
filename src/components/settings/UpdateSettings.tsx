import CheckCircle from 'lucide-react/icons/check-circle';
import CircleX from 'lucide-react/icons/circle-x';
import Download from 'lucide-react/icons/download';
import FileText from 'lucide-react/icons/file-text';
import Info from 'lucide-react/icons/info';
import RefreshCw from 'lucide-react/icons/refresh-cw';
import X from 'lucide-react/icons/x';
import { useState } from 'react';
import { LoadingSpinner } from '$components/LoadingSpinner';
import { ChangelogModal } from '$components/modals/ChangelogModal';
import { useSettingsStore } from '$context/settingsContext';
import { useManagedInstallation } from '$hooks/system/useManagedInstallation';
import { useUpdateChecker } from '$hooks/system/useUpdateChecker';
import { useChangelog } from '$hooks/useChangelog';
import { getAppInfo } from '$utils/meta';
import { getPackageManagerName } from '$utils/platform';

export const UpdateSettings = ({ onInstallUpdate }: { onInstallUpdate: () => void }) => {
  const { version } = getAppInfo();
  const { checkForUpdatesAutomatically, setCheckForUpdatesAutomatically } = useSettingsStore();
  const {
    isManagedInstall,
    installType,
    isLoading: isManagedInstallLoading,
  } = useManagedInstallation();
  const { updateAvailable, isChecking, error, checkForUpdates } = useUpdateChecker();
  const [hasManuallyChecked, setHasManuallyChecked] = useState(false);
  const [isStatusDismissed, setIsStatusDismissed] = useState(false);
  const { openChangelog, closeChangelog, changelogData } = useChangelog();

  const handleManualCheck = async () => {
    setHasManuallyChecked(true);
    setIsStatusDismissed(false);
    await checkForUpdates('settings-manual');
  };

  const showError =
    !isManagedInstall && !isChecking && !isStatusDismissed && error && hasManuallyChecked;
  const showUpToDate =
    !isManagedInstall &&
    hasManuallyChecked &&
    !isChecking &&
    !isStatusDismissed &&
    !updateAvailable &&
    !error;

  const packageManagerName = getPackageManagerName(installType);

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">Updates</h3>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="flex items-center justify-between p-4">
          <p className="text-surface-700 dark:text-surface-300 text-sm">Current version</p>
          <span className="text-surface-800 dark:text-surface-200 text-sm font-medium">
            {version}
          </span>
        </div>

        {!isManagedInstallLoading && !isManagedInstall && (
          <>
            <div className="border-surface-300 dark:border-surface-700 border-t" />

            <label className="flex items-center justify-between p-4">
              <div>
                <p className="text-surface-700 dark:text-surface-300 text-sm">
                  Check for updates automatically
                </p>
                <p className="text-surface-500 dark:text-surface-400 text-xs">
                  Check for new releases on startup
                </p>
              </div>
              <input
                type="checkbox"
                checked={checkForUpdatesAutomatically}
                onChange={(e) => setCheckForUpdatesAutomatically(e.target.checked)}
                className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
              />
            </label>

            <div className="border-surface-300 dark:border-surface-700 border-t" />

            <div className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="text-surface-700 dark:text-surface-300 text-sm">Check for updates</p>
                <p className="text-surface-500 dark:text-surface-400 text-xs">
                  Look for new releases now
                </p>
              </div>
              <button
                type="button"
                onClick={handleManualCheck}
                disabled={isChecking}
                className="bg-surface-100 text-surface-700 hover:bg-surface-200 focus-visible:ring-primary-ink dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600 inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isChecking ? (
                  <>
                    <LoadingSpinner className="h-4 w-4" />
                    Checking...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Check now
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>

      {!isManagedInstallLoading && isManagedInstall && (
        <div className="border-semantic-info/30 bg-semantic-info/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border p-3 text-sm">
          <Info className="text-semantic-info mt-0.5 size-4 shrink-0" />
          <div className="min-w-0">
            <p className="text-semantic-info font-medium">
              Updates managed by {packageManagerName}
            </p>
            <p className="mt-1 text-xs">
              This installation is managed by {packageManagerName}. Update Chiri through your
              system's update mechanism.
            </p>
          </div>
        </div>
      )}

      {showError && (
        <div className="border-semantic-error/30 bg-semantic-error/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border p-3 text-sm">
          <CircleX className="text-semantic-error mt-0.5 size-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-semantic-error font-medium">{error.title}</p>
            <p className="mt-1 text-xs">{error.description}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsStatusDismissed(true)}
            aria-label="Dismiss update message"
            className="text-semantic-error hover:bg-semantic-error/10 focus-visible:ring-primary-ink -m-1 self-start rounded-sm p-1 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {showUpToDate && (
        <div className="border-semantic-success/30 bg-semantic-success/10 text-surface-700 dark:text-surface-300 flex items-center gap-2 rounded-lg border p-3 text-sm">
          <CheckCircle className="text-semantic-success size-4 shrink-0" />
          <p className="min-w-0 flex-1">You're up to date!</p>
          <button
            type="button"
            onClick={() => setIsStatusDismissed(true)}
            aria-label="Dismiss update message"
            className="text-semantic-success hover:bg-semantic-success/10 focus-visible:ring-primary-ink -m-1 self-center rounded-sm p-1 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {!isManagedInstallLoading && !isManagedInstall && updateAvailable && (
        <div className="border-primary-ink/30 bg-primary-500/10 text-surface-700 dark:text-surface-300 rounded-lg border p-3 text-sm">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            <Download className="text-primary-ink size-4 shrink-0" />
            <p className="text-surface-800 dark:text-surface-100 font-medium whitespace-nowrap">
              Chiri v{updateAvailable.version} is available
            </p>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  openChangelog(updateAvailable.version, {
                    body: updateAvailable.body ?? '',
                    date: updateAvailable.date,
                  })
                }
                className="border-surface-300 bg-surface-100 text-surface-700 hover:border-surface-400 hover:bg-surface-200 focus-visible:ring-primary-ink dark:border-surface-600 dark:bg-surface-700 dark:text-surface-300 dark:hover:border-surface-500 dark:hover:bg-surface-600 inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs leading-none outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FileText className="size-3.5" />
                What's new
              </button>

              <button
                type="button"
                onClick={onInstallUpdate}
                className="bg-primary-500 text-primary-contrast hover:bg-primary-600 focus-visible:ring-primary-ink inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
              >
                <Download className="size-3.5" />
                Install
              </button>
            </div>
          </div>
        </div>
      )}

      {changelogData && (
        <ChangelogModal
          version={changelogData.version}
          html={changelogData.html}
          date={changelogData.date}
          onClose={closeChangelog}
        />
      )}
    </div>
  );
};
