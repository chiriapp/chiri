import { invoke } from '@tauri-apps/api/core';
import { openUrl } from '@tauri-apps/plugin-opener';
import { relaunch } from '@tauri-apps/plugin-process';
import AlertTriangle from 'lucide-react/icons/alert-triangle';
import { useEffect, useState } from 'react';
import { TrayHostWarningBanner } from '$components/banners/TrayHostWarningBanner';
import { LoadingSpinner } from '$components/LoadingSpinner';
import { Select } from '$components/Select';
import { useSettingsStore } from '$context/settingsContext';
import { useAutostart } from '$hooks/system/useAutostart';
import { useTrayHostAvailability } from '$hooks/system/useTrayHostAvailability';
import { flushLocalState } from '$lib/shutdown';
import {
  installAppImageDesktopIntegration,
  isAppImageDesktopFileInstalled,
  isAppImageInstall,
  isLinuxPlatform,
  isMacPlatform,
  isWindowsPlatform,
  removeAppImageDesktopIntegration,
} from '$utils/platform';

const formatRestartReasons = (reasons: string[]) => {
  if (reasons.length <= 1) return reasons[0] ?? 'changes';
  if (reasons.length === 2) return `${reasons[0]} and ${reasons[1]}`;

  return `${reasons.slice(0, -1).join(', ')}, and ${reasons[reasons.length - 1]}`;
};

export const SystemSettings = () => {
  const autostart = useAutostart();
  const isLinux = isLinuxPlatform();
  const isMac = isMacPlatform();
  const isWindows = isWindowsPlatform();
  const [isAppImage, setIsAppImage] = useState<boolean | null>(null);
  const [isDesktopFileInstalled, setIsDesktopFileInstalled] = useState<boolean | null>(null);
  const [isTogglingIntegration, setIsTogglingIntegration] = useState(false);
  const {
    enableSystemTray,
    setEnableSystemTray,
    enableSystemTrayExplicitlySet,
    setEnableSystemTrayExplicitlySet,
    showWindowOnLoginLaunch,
    setShowWindowOnLoginLaunch,
    hideDockIconWhenWindowClosed,
    setHideDockIconWhenWindowClosed,
    confirmBeforeQuit,
    setConfirmBeforeQuit,
    windowDecorationStyle,
    setWindowDecorationStyle,
    confirmBeforeQuitAppliedValue,
    setConfirmBeforeQuitAppliedValue,
  } = useSettingsStore();

  const confirmBeforeQuitChanged = isMac && confirmBeforeQuit !== confirmBeforeQuitAppliedValue;
  const restartReasons = [...(confirmBeforeQuitChanged ? ['quit warning'] : [])];
  const restartRequired = restartReasons.length > 0;
  const restartRequiredMessage = `Restart to apply ${formatRestartReasons(restartReasons)} changes`;
  const launchAtLoginLoading = autostart.enabled === null;
  const launchAtLoginBusy = launchAtLoginLoading || autostart.pending;
  const launchAtLoginDescription = launchAtLoginLoading
    ? 'Checking launch-at-login status...'
    : autostart.pending
      ? 'Updating launch-at-login...'
      : 'Start Chiri automatically when you sign in';
  const launchAtLoginSpinnerClass =
    autostart.pending && autostart.enabled === true
      ? 'text-primary-ink dark:text-primary-400'
      : 'text-surface-500 dark:text-surface-400';
  const { isAvailable: isTrayHostAvailable } = useTrayHostAvailability();
  const startHiddenOptionsDisabled = !enableSystemTray || isTrayHostAvailable === false;
  const startQuietlyAtLoginDisabled = autostart.enabled !== true || startHiddenOptionsDisabled;

  useEffect(() => {
    if (!isLinux) {
      setIsAppImage(false);
      return;
    }
    isAppImageInstall().then(setIsAppImage);
  }, [isLinux]);

  useEffect(() => {
    if (isAppImage !== true) {
      setIsDesktopFileInstalled(null);
      return;
    }
    isAppImageDesktopFileInstalled().then(setIsDesktopFileInstalled);
  }, [isAppImage]);

  const handleToggleDesktopIntegration = async () => {
    setIsTogglingIntegration(true);
    try {
      if (isDesktopFileInstalled) {
        const success = await removeAppImageDesktopIntegration();
        if (success) setIsDesktopFileInstalled(false);
      } else {
        const success = await installAppImageDesktopIntegration();
        if (success) setIsDesktopFileInstalled(true);
      }
    } finally {
      setIsTogglingIntegration(false);
    }
  };

  const handleSystemTrayChange = (checked: boolean) => {
    setEnableSystemTray(checked);
    if (!enableSystemTrayExplicitlySet) {
      setEnableSystemTrayExplicitlySet(true);
    }
  };

  const handleHideDockIconWhenWindowClosedChange = async (checked: boolean) => {
    setHideDockIconWhenWindowClosed(checked);
    try {
      await invoke('set_hide_dock_icon_when_window_closed', { enabled: checked });
    } catch (error) {
      console.error('Failed to apply Dock icon preference:', error);
    }
  };

  const handleRestart = async () => {
    try {
      setConfirmBeforeQuitAppliedValue(confirmBeforeQuit);
      await flushLocalState();
      await relaunch();
    } catch (error) {
      console.error('Failed to relaunch app:', error);
    }
  };

  const handleOpenLoginItemsSettings = async () => {
    try {
      await openUrl('x-apple.systempreferences:com.apple.LoginItems-Settings.extension');
    } catch (error) {
      console.error('Failed to open Login Items & Extensions settings:', error);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">
        Startup & window
      </h3>
      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <label
          className={`flex items-center justify-between p-4 ${launchAtLoginBusy ? 'cursor-wait' : ''}`}
        >
          <div>
            <p className="text-surface-700 dark:text-surface-300 text-sm">Launch at login</p>
            <p className="text-surface-500 dark:text-surface-400 flex items-center gap-1.5 text-xs">
              {launchAtLoginBusy && (
                <LoadingSpinner className={`size-3 ${launchAtLoginSpinnerClass}`} />
              )}
              {launchAtLoginDescription}
            </p>
          </div>
          <input
            type="checkbox"
            checked={autostart.enabled ?? false}
            disabled={launchAtLoginBusy}
            onChange={(e) => autostart.setEnabled(e.target.checked)}
            className={`border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${launchAtLoginBusy ? 'checkbox-busy' : ''}`}
          />
        </label>

        <div className="px-4 pb-4">
          <div className="border-surface-300 dark:border-surface-600 space-y-3 border-l-2 pl-4">
            <label
              className={`flex items-center justify-between ${startQuietlyAtLoginDisabled ? 'cursor-not-allowed opacity-70' : ''}`}
            >
              <div>
                <p className="text-surface-700 dark:text-surface-300 text-sm">
                  Start quietly in tray at login
                </p>
                <p className="text-surface-500 dark:text-surface-400 text-xs">
                  Hide the main window when Chiri starts automatically. Requires system tray.
                </p>
              </div>
              <input
                type="checkbox"
                checked={!showWindowOnLoginLaunch}
                disabled={startQuietlyAtLoginDisabled}
                onChange={(e) => setShowWindowOnLoginLaunch(!e.target.checked)}
                className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </label>
          </div>
        </div>

        {isMac && (
          <>
            <div className="border-surface-300 dark:border-surface-700 border-t" />

            <div className="px-4 py-3">
              <button
                type="button"
                onClick={handleOpenLoginItemsSettings}
                className="bg-surface-100 text-surface-700 hover:bg-surface-200 focus-visible:ring-primary-ink dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600 inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
              >
                Open macOS Settings
              </button>
            </div>
          </>
        )}

        {autostart.error && (
          <div className="px-4 pb-4">
            <div className="border-semantic-error/30 bg-semantic-error/10 flex gap-2 rounded-lg border p-3">
              <AlertTriangle className="text-semantic-error mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-semantic-error text-xs">{autostart.error}</p>
            </div>
          </div>
        )}
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <label className="flex items-center justify-between p-4">
          <div>
            <p className="text-surface-700 dark:text-surface-300 text-sm">Enable system tray</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Lets Chiri run in the background with a tray icon
            </p>
          </div>
          <input
            type="checkbox"
            checked={enableSystemTray}
            onChange={(e) => handleSystemTrayChange(e.target.checked)}
            className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
          />
        </label>

        {isMac && (
          <div className="px-4 pb-4">
            <div className="border-surface-300 dark:border-surface-600 space-y-3 border-l-2 pl-4">
              <label
                className={`flex items-center justify-between ${!enableSystemTray ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <div>
                  <p className="text-surface-700 dark:text-surface-300 text-sm">Hide Dock icon</p>
                  <p className="text-surface-500 dark:text-surface-400 text-xs">
                    Hide the Dock icon when all windows are closed
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={hideDockIconWhenWindowClosed}
                  disabled={!enableSystemTray}
                  onChange={(e) => handleHideDockIconWhenWindowClosedChange(e.target.checked)}
                  className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50"
                />
              </label>
            </div>
          </div>
        )}

        {isLinux && enableSystemTray && isTrayHostAvailable === false && (
          <div className="px-4 pb-4">
            <TrayHostWarningBanner />
          </div>
        )}
      </div>

      {(isMac || isWindows) && (
        <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
          <label
            htmlFor="window-decoration-style"
            className="flex items-center justify-between gap-4 p-4"
          >
            <div>
              <p className="text-surface-700 dark:text-surface-300 text-sm">Window decorations</p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Choose between integrated or standard decorations
              </p>
            </div>
            <Select
              id="window-decoration-style"
              value={windowDecorationStyle}
              onChange={(event) =>
                setWindowDecorationStyle(event.target.value as 'integrated' | 'native')
              }
              className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
            >
              <option value="integrated">Integrated</option>
              <option value="native">Standard</option>
            </Select>
          </label>
        </div>
      )}

      {isMac && (
        <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
          <label className="flex items-center justify-between p-4">
            <div>
              <p className="text-surface-700 dark:text-surface-300 text-sm">
                Show warning before quitting with ⌘Q
              </p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Hold or double press ⌘Q to quit. Requires restart.
              </p>
            </div>
            <input
              type="checkbox"
              checked={confirmBeforeQuit}
              onChange={(e) => setConfirmBeforeQuit(e.target.checked)}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
            />
          </label>
        </div>
      )}

      {restartRequired && (
        <div className="border-surface-300 dark:border-surface-700 overflow-hidden rounded-lg border">
          <div className="bg-surface-100 dark:bg-surface-700/50 flex items-center justify-between gap-4 px-4 py-3">
            <p className="text-surface-700 dark:text-surface-300 text-sm">
              {restartRequiredMessage}
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="bg-primary-500 text-primary-contrast hover:bg-primary-600 focus-visible:ring-primary-ink inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-50"
            >
              Restart now
            </button>
          </div>
        </div>
      )}
      {isAppImage === true && (
        <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
          <label
            className={`flex items-center justify-between gap-4 p-4 ${isDesktopFileInstalled === null || isTogglingIntegration ? 'cursor-wait' : ''}`}
          >
            <div className="min-w-0">
              <p className="text-surface-700 dark:text-surface-300 text-sm">Desktop integration</p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Show Chiri in the app menu
              </p>
            </div>
            <input
              type="checkbox"
              checked={isDesktopFileInstalled === true}
              disabled={isDesktopFileInstalled === null || isTogglingIntegration}
              onChange={() => void handleToggleDesktopIntegration()}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </label>
        </div>
      )}
    </div>
  );
};
