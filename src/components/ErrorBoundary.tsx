import { openUrl } from '@tauri-apps/plugin-opener';
import { arch, exeExtension, locale, platform, version } from '@tauri-apps/plugin-os';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { settingsStore } from '$context/settingsContext';
import { loggers } from '$lib/logger';
import { createErrorReportIssueUrl, getAppInfo } from '$utils/meta';
import { formatPlatformName } from '$utils/platform';

const log = loggers.errorBoundary;

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  confirmResetPrefs: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      confirmResetPrefs: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    // update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // log the error to the logger
    log.error('Error caught by boundary:', {
      error: error.toString(),
      componentStack: errorInfo.componentStack,
      stack: error.stack,
    });

    this.setState({
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      confirmResetPrefs: false,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleResetPreferences = async () => {
    settingsStore.resetSettings();
    await settingsStore.flush();
    window.location.reload();
  };

  handleReportIssue = async () => {
    const { error, errorInfo } = this.state;
    if (!error) return;

    try {
      const [currentPlatform, currentArch, currentVersion, currentExtension, currentLocale] =
        await Promise.all([platform(), arch(), version(), exeExtension(), locale()]);
      const displayPlatform = formatPlatformName(currentPlatform);

      const errorTitle = `Runtime error on ${displayPlatform} ${currentVersion}`;
      const systemInformation = `- App Version: ${getAppInfo().version}
- OS: ${displayPlatform}
- Version: ${currentVersion}
- Architecture: ${currentArch}
- App Extension: ${currentExtension || 'Unknown'}
- System Locale: ${currentLocale}`;

      const issueUrl = createErrorReportIssueUrl({
        title: errorTitle,
        steps: '<!-- Describe what you were doing when this happened -->',
        errorMessage: error.message,
        stackTrace: error.stack || 'No stack trace available',
        componentStack: errorInfo?.componentStack || 'No component stack available',
        systemInformation,
      });
      await openUrl(issueUrl);
    } catch (err) {
      log.error('Failed to open issue report:', err);
    }
  };

  render(): ReactNode {
    if (this.state.hasError) {
      const { error, errorInfo, confirmResetPrefs } = this.state;

      return (
        <div className="dark:bg-surface-900 flex min-h-screen items-center justify-center bg-white p-8">
          <div className="border-surface-200 dark:border-surface-700 dark:bg-surface-800 w-full max-w-2xl space-y-6 rounded-lg border bg-white p-6 shadow-lg">
            <div className="space-y-2">
              <h1 className="text-surface-900 dark:text-surface-50 text-3xl font-bold">
                Something went wrong :(
              </h1>
              <p className="text-surface-600 dark:text-surface-400">
                The application encountered an unexpected error.
              </p>
            </div>

            {error && (
              <div className="space-y-2">
                <h2 className="text-surface-900 dark:text-surface-50 text-lg font-semibold">
                  Error details:
                </h2>
                <div className="border-surface-200 bg-surface-100 dark:border-surface-700 dark:bg-surface-900 max-h-48 overflow-x-hidden overflow-y-auto rounded-md border p-4 font-mono text-sm">
                  <p className="text-semantic-error wrap-break-word">{error.message}</p>
                  {errorInfo?.componentStack && import.meta.env.DEV && (
                    <pre className="text-surface-600 dark:text-surface-400 mt-2 text-xs wrap-break-word whitespace-pre-wrap">
                      {errorInfo.componentStack}
                    </pre>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="border-surface-200 dark:border-surface-700 dark:bg-surface-900/30 space-y-2.5 rounded-lg border bg-white p-5 shadow-lg">
                <h2 className="text-surface-900 dark:text-surface-50 text-xl font-semibold">
                  Report Issue
                </h2>
                <p className="text-surface-600 dark:text-surface-400 text-sm">
                  Help us fix this issue by submitting a bug report on GitHub.
                </p>
                <button
                  type="button"
                  onClick={this.handleReportIssue}
                  className="bg-primary-500 text-primary-contrast hover:bg-primary-600 focus-visible:ring-primary-ink dark:focus-visible:ring-offset-surface-800 rounded-md px-4 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                >
                  File issue on GitHub
                </button>
              </div>

              <div className="border-surface-200 dark:border-surface-700 dark:bg-surface-900/30 space-y-2.5 rounded-lg border bg-white p-5 shadow-lg">
                <h2 className="text-surface-900 dark:text-surface-50 text-xl font-semibold">
                  Reset Preferences
                </h2>
                <p className="text-surface-600 dark:text-surface-400 text-sm">
                  Reset all preferences to their defaults and reload. Your accounts and task data
                  will not be affected.
                </p>
                {!confirmResetPrefs ? (
                  <button
                    type="button"
                    onClick={() => this.setState({ confirmResetPrefs: true })}
                    className="bg-surface-200 text-surface-800 hover:bg-surface-300 focus-visible:ring-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus-visible:ring-offset-surface-800 dark:hover:bg-surface-600 rounded-md px-4 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    Reset Preferences
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-semantic-error text-sm font-semibold">
                      Are you sure? All preferences will be reset to defaults and the app will
                      reload.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={this.handleResetPreferences}
                        className="bg-semantic-error text-primary-contrast focus-visible:ring-semantic-error dark:focus-visible:ring-offset-surface-800 rounded-md px-4 py-2 text-sm font-medium outline-hidden transition-colors hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2"
                      >
                        Yes, Reset Preferences
                      </button>
                      <button
                        type="button"
                        onClick={() => this.setState({ confirmResetPrefs: false })}
                        className="border-surface-200 text-surface-700 hover:bg-surface-100 focus-visible:ring-primary-ink dark:border-surface-700 dark:bg-surface-800 dark:text-surface-300 dark:focus-visible:ring-offset-surface-800 dark:hover:bg-surface-700 rounded-md border bg-white px-4 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-surface-200 dark:border-surface-700 dark:bg-surface-900/30 space-y-2.5 rounded-lg border bg-white p-5 shadow-lg">
                <h2 className="text-surface-900 dark:text-surface-50 text-xl font-semibold">
                  Recovery Options
                </h2>
                <p className="text-surface-600 dark:text-surface-400 text-sm">
                  You can try to continue using the app, or reload to attempt a fresh start.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={this.handleReset}
                    className="bg-primary-500 text-primary-contrast hover:bg-primary-600 focus-visible:ring-primary-ink dark:focus-visible:ring-offset-surface-800 rounded-md px-4 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    Continue anyway
                  </button>

                  <button
                    type="button"
                    onClick={this.handleReload}
                    className="bg-primary-500 text-primary-contrast hover:bg-primary-600 focus-visible:ring-primary-ink dark:focus-visible:ring-offset-surface-800 rounded-md px-4 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    Reload app
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
