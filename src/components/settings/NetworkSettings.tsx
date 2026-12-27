import CheckCircle2 from 'lucide-react/icons/check-circle-2';
import Info from 'lucide-react/icons/info';
import Play from 'lucide-react/icons/play';
import TriangleAlert from 'lucide-react/icons/triangle-alert';
import XCircle from 'lucide-react/icons/x-circle';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { LoadingSpinner } from '$components/LoadingSpinner';
import { Select } from '$components/Select';
import {
  CONNECTIVITY_CHECK_INTERVAL_OPTIONS,
  DEFAULT_HTTP_PROXY_PORT,
  DEFAULT_PROXY_HOST,
  DEFAULT_SOCKS_PROXY_PORT,
} from '$constants/settings';
import { useSettingsStore } from '$context/settingsContext';
import {
  DEFAULT_CONNECTIVITY_CHECK_URL,
  getIsConnectivityCheckRunning,
  getLastConnectivityCheckResult,
  runConnectivityCheck,
  subscribeConnectivityCheckResult,
  subscribeConnectivityCheckStatus,
} from '$lib/network/connectivity';
import type { NetworkProxyMode } from '$types/settings/categories/network';
import type { DateFormat, TimeFormat } from '$types/settings/categories/region';
import { formatDate, formatTime } from '$utils/date';

const formatCheckedAt = (checkedAt: string, dateFormat: DateFormat, timeFormat: TimeFormat) => {
  const date = new Date(checkedAt);
  return `${formatDate(date, true, dateFormat)} ${formatTime(date, timeFormat)}`;
};

const getExternalFallbackLabel = (fallbackType: 'default' | 'custom' | null) => {
  if (fallbackType === 'default') return 'default external fallback used';
  if (fallbackType === 'custom') return 'custom external fallback used';
  return 'external fallback used';
};

const getDefaultProxyPort = (mode: NetworkProxyMode) =>
  mode === 'socks' ? DEFAULT_SOCKS_PROXY_PORT : DEFAULT_HTTP_PROXY_PORT;

const isDefaultProxyPort = (port: string) =>
  port === '' ||
  port === String(DEFAULT_HTTP_PROXY_PORT) ||
  port === String(DEFAULT_SOCKS_PROXY_PORT);

export const NetworkSettings = () => {
  const {
    connectivityCheckEnabled,
    setConnectivityCheckEnabled,
    connectivityCheckUrl,
    setConnectivityCheckUrl,
    connectivityCheckInterval,
    setConnectivityCheckInterval,
    connectivityRequestTimeout,
    setConnectivityRequestTimeout,
    networkProxyMode,
    setNetworkProxyMode,
    networkProxyHost,
    setNetworkProxyHost,
    networkProxyPort,
    setNetworkProxyPort,
    dateFormat,
    timeFormat,
  } = useSettingsStore();
  const lastResult = useSyncExternalStore(
    subscribeConnectivityCheckResult,
    getLastConnectivityCheckResult,
    getLastConnectivityCheckResult,
  );
  const isConnectivityCheckRunning = useSyncExternalStore(
    subscribeConnectivityCheckStatus,
    getIsConnectivityCheckRunning,
    getIsConnectivityCheckRunning,
  );
  const [isTesting, setIsTesting] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const defaultProxyPort = getDefaultProxyPort(networkProxyMode);
  const isCheckingConnectivity = isTesting || isConnectivityCheckRunning;

  const handleProxyModeChange = (mode: NetworkProxyMode) => {
    setNetworkProxyMode(mode);
    if (isDefaultProxyPort(String(networkProxyPort))) {
      setNetworkProxyPort('');
    }
  };

  const handleProxyPortChange = (value: string) => {
    if (value === '') {
      setNetworkProxyPort('');
      return;
    }

    const port = Number(value);
    if (!Number.isInteger(port)) return;
    setNetworkProxyPort(String(Math.min(65_535, Math.max(1, port))));
  };

  const handleTestConnectivity = useCallback(async () => {
    setIsTesting(true);
    setTestError(null);

    try {
      await runConnectivityCheck({
        externalCheckEnabled: connectivityCheckEnabled,
        requestTimeoutMs: connectivityRequestTimeout * 1000,
      });
    } catch (error) {
      setTestError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsTesting(false);
    }
  }, [connectivityCheckEnabled, connectivityRequestTimeout]);

  useEffect(() => {
    if (lastResult || isConnectivityCheckRunning || isTesting) return;
    void handleTestConnectivity();
  }, [handleTestConnectivity, isConnectivityCheckRunning, isTesting, lastResult]);

  return (
    <div className="space-y-4">
      <h3 className="text-surface-800 dark:text-surface-200 text-base font-semibold">Network</h3>

      <div className="border-semantic-info/30 bg-semantic-info/10 text-surface-700 dark:text-surface-300 flex gap-2 rounded-lg border px-3 py-2 text-xs">
        <Info className="text-semantic-info mt-px size-3.5 shrink-0" />
        <p>
          Chiri checks your CalDAV accounts to decide whether it is online. If every account is
          unreachable, the external fallback helps distinguish a server outage from a lost internet
          connection.
        </p>
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <label className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">
              External fallback probe
            </p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Check a fallback URL when CalDAV accounts are unreachable
            </p>
          </div>
          <input
            type="checkbox"
            checked={connectivityCheckEnabled}
            onChange={(e) => setConnectivityCheckEnabled(e.target.checked)}
            className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
          />
        </label>

        {!connectivityCheckEnabled && (
          <div className="border-semantic-warning/30 bg-semantic-warning/10 text-surface-700 dark:text-surface-300 mx-4 mb-4 flex gap-2 rounded-lg border px-3 py-2 text-xs">
            <TriangleAlert className="text-semantic-warning mt-px size-3.5 shrink-0" />
            <span>
              Only CalDAV probes will be used. If every configured server is unreachable, Chiri will
              report offline.
            </span>
          </div>
        )}

        {connectivityCheckEnabled && (
          <>
            <div className="border-surface-300 dark:border-surface-700 border-t" />

            <div className="space-y-2 p-4">
              <div>
                <p className="text-surface-700 dark:text-surface-300 text-sm">
                  Custom fallback URL
                </p>
                <p className="text-surface-500 dark:text-surface-400 text-xs">
                  Leave blank to use the default Firefox endpoint
                </p>
              </div>
              <input
                type="url"
                value={connectivityCheckUrl}
                onChange={(e) => setConnectivityCheckUrl(e.target.value)}
                placeholder={DEFAULT_CONNECTIVITY_CHECK_URL}
                className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-full rounded-lg border border-transparent px-3 py-1.5 text-sm outline-hidden transition-colors focus:bg-white"
              />
            </div>
          </>
        )}
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">Connectivity test</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Probe CalDAV accounts, then the external fallback if needed
            </p>
          </div>
          <button
            type="button"
            onClick={handleTestConnectivity}
            disabled={isCheckingConnectivity}
            className="bg-surface-100 text-surface-700 hover:bg-surface-200 focus-visible:ring-primary-ink dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600 inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCheckingConnectivity ? (
              <LoadingSpinner className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Test now
          </button>
        </div>

        {(isCheckingConnectivity || lastResult || testError) && (
          <div className="border-surface-300 dark:border-surface-700 border-t px-4 py-3 text-xs">
            {isCheckingConnectivity && !lastResult && (
              <div className="flex gap-2">
                <LoadingSpinner className="text-semantic-info mt-px h-4 w-4" />
                <div className="min-w-0 space-y-1">
                  <p className="text-surface-700 dark:text-surface-200 font-medium">
                    Checking connectivity
                  </p>
                  <p className="text-surface-500 dark:text-surface-400">
                    Probing CalDAV accounts, then the external fallback if needed.
                  </p>
                </div>
              </div>
            )}
            {lastResult && (
              <div className="flex gap-2">
                {lastResult.online ? (
                  <CheckCircle2 className="text-semantic-success mt-px h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="text-semantic-error mt-px h-4 w-4 shrink-0" />
                )}
                <div className="min-w-0 space-y-1">
                  <p className="text-surface-700 dark:text-surface-200 font-medium">
                    {lastResult.online ? 'Online' : 'Offline'} · {lastResult.message}
                  </p>
                  <p className="text-surface-500 dark:text-surface-400">
                    {formatCheckedAt(lastResult.checkedAt, dateFormat, timeFormat)} ·{' '}
                    {lastResult.durationMs}ms
                    {lastResult.accountsChecked > 0
                      ? ` · ${lastResult.accountsChecked} CalDAV probe${lastResult.accountsChecked === 1 ? '' : 's'}`
                      : ''}
                    {lastResult.externalCheckUsed
                      ? ` · ${getExternalFallbackLabel(lastResult.externalFallbackType)}`
                      : ''}
                  </p>
                </div>
              </div>
            )}
            {testError && (
              <p className="text-semantic-error dark:text-semantic-error mt-2">{testError}</p>
            )}
          </div>
        )}
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">Check interval</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              How often Chiri refreshes connectivity status
            </p>
          </div>
          <Select
            id="connectivity-check-interval"
            value={connectivityCheckInterval.toString()}
            onChange={(e) => setConnectivityCheckInterval(Number(e.target.value))}
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
          >
            {CONNECTIVITY_CHECK_INTERVAL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="border-surface-300 dark:border-surface-700 border-t" />

        <label className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">Request timeout</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Stop waiting for each probe after this many seconds
            </p>
          </div>
          <input
            type="number"
            min={1}
            max={60}
            step={1}
            value={connectivityRequestTimeout}
            onChange={(e) =>
              setConnectivityRequestTimeout(Math.min(60, Math.max(1, Number(e.target.value) || 1)))
            }
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-20 shrink-0 rounded-lg border border-transparent px-3 py-1.5 text-sm outline-hidden transition-colors focus:bg-white"
          />
        </label>
      </div>

      <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-surface-700 dark:text-surface-300 text-sm">Proxy</p>
            <p className="text-surface-500 dark:text-surface-400 text-xs">
              Route CalDAV requests and connectivity probes through a proxy
            </p>
          </div>
          <Select
            value={networkProxyMode}
            onChange={(event) => handleProxyModeChange(event.target.value as NetworkProxyMode)}
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 shrink-0 rounded-lg border border-transparent text-sm outline-hidden transition-colors focus:bg-white"
          >
            <option value="system">System</option>
            <option value="none">None</option>
            <option value="http">HTTP</option>
            <option value="socks">SOCKS5</option>
          </Select>
        </div>

        {(networkProxyMode === 'http' || networkProxyMode === 'socks') && (
          <>
            <div className="border-surface-300 dark:border-surface-700 border-t" />

            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
              <div className="space-y-2">
                <div>
                  <p className="text-surface-700 dark:text-surface-300 text-sm">Proxy host</p>
                  <p className="text-surface-500 dark:text-surface-400 text-xs">
                    Usually 127.0.0.1 for a local proxy.
                  </p>
                </div>
                <input
                  type="text"
                  value={networkProxyHost}
                  onChange={(event) => setNetworkProxyHost(event.target.value)}
                  placeholder={DEFAULT_PROXY_HOST}
                  className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-full rounded-lg border border-transparent px-3 py-1.5 text-sm outline-hidden transition-colors focus:bg-white"
                />
              </div>

              <div className="space-y-2">
                <div>
                  <p className="text-surface-700 dark:text-surface-300 text-sm">Port</p>
                  <p className="text-surface-500 dark:text-surface-400 text-xs">
                    Commonly {defaultProxyPort}.
                  </p>
                </div>
                <input
                  type="number"
                  min={1}
                  max={65_535}
                  step={1}
                  value={networkProxyPort}
                  onChange={(event) => handleProxyPortChange(event.target.value)}
                  placeholder={String(defaultProxyPort)}
                  className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-28 shrink-0 rounded-lg border border-transparent px-3 py-1.5 text-sm outline-hidden transition-colors focus:bg-white"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
