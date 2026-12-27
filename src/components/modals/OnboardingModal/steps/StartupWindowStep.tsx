import AlertTriangle from 'lucide-react/icons/alert-triangle';
import LogIn from 'lucide-react/icons/log-in';
import PanelTop from 'lucide-react/icons/panel-top';
import Rocket from 'lucide-react/icons/rocket';
import { TrayHostWarningBanner } from '$components/banners/TrayHostWarningBanner';
import { LoadingSpinner } from '$components/LoadingSpinner';
import { ToggleRow } from '$components/modals/OnboardingModal/ToggleRow';

interface StartupWindowStepProps {
  autostartEnabled: boolean | null;
  autostartPending: boolean;
  autostartError: string | null;
  onAutostartChange: (enabled: boolean) => void;
  startHiddenOptionsDisabled: boolean;
  showWindowOnLoginLaunch: boolean;
  onShowWindowOnLoginLaunchChange: (enabled: boolean) => void;
  enableSystemTray: boolean;
  onEnableSystemTrayChange: (enabled: boolean) => void;
}

export const StartupWindowStep = ({
  autostartEnabled,
  autostartPending,
  autostartError,
  onAutostartChange,
  startHiddenOptionsDisabled,
  showWindowOnLoginLaunch,
  onShowWindowOnLoginLaunchChange,
  enableSystemTray,
  onEnableSystemTrayChange,
}: StartupWindowStepProps) => (
  <div className="flex flex-col gap-5">
    <section className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
      <ToggleRow
        icon={<PanelTop className="h-4 w-4" />}
        label="Enable system tray"
        description="Let Chiri stay open in the background when you close the window."
        checked={enableSystemTray}
        onChange={onEnableSystemTrayChange}
      />
      <div className="border-surface-300 dark:border-surface-700 border-t" />
      <ToggleRow
        icon={
          autostartEnabled === null || autostartPending ? (
            <LoadingSpinner className="h-4 w-4" />
          ) : (
            <Rocket className="h-4 w-4" />
          )
        }
        label="Launch at login"
        description="Start Chiri automatically when you sign in."
        checked={autostartEnabled ?? false}
        disabled={autostartEnabled === null || autostartPending}
        onChange={onAutostartChange}
      />
      {autostartEnabled === true && (
        <div className="px-4 pb-4">
          <div className="border-surface-300 dark:border-surface-600 border-l-2 pl-4">
            <ToggleRow
              nested
              icon={<LogIn className="h-4 w-4" />}
              label="Start quietly in tray at login"
              description="Hide the main window when Chiri starts automatically. Requires system tray."
              checked={!showWindowOnLoginLaunch}
              disabled={startHiddenOptionsDisabled}
              onChange={onShowWindowOnLoginLaunchChange}
            />
          </div>
        </div>
      )}
    </section>

    {autostartError && (
      <div className="border-semantic-error/30 bg-semantic-error/10 flex gap-2 rounded-lg border px-3 py-2 text-xs">
        <AlertTriangle className="text-semantic-error mt-px size-3.5 shrink-0" />
        <p className="text-semantic-error">{autostartError}</p>
      </div>
    )}

    <TrayHostWarningBanner />
  </div>
);
