import { useQuery } from '@tanstack/react-query';
import CircleAlert from 'lucide-react/icons/circle-alert';
import RefreshCw from 'lucide-react/icons/refresh-cw';
import X from 'lucide-react/icons/x';
import { useMemo, useState } from 'react';
import { LoadingSpinner } from '$components/LoadingSpinner';
import { Tooltip } from '$components/Tooltip';
import { WebDAVPushStatusIcon } from '$components/WebDAVPushStatusIcon';
import { getIconByName } from '$constants/icons';
import { useSettingsStore } from '$context/settingsContext';
import { usePushProviderAvailability } from '$hooks/push/usePushProviderAvailability';
import { useAccounts } from '$hooks/queries/useAccounts';
import { useAccentColorResolver, useResolvedAccentColor } from '$hooks/ui/useResolvedAccentColor';
import {
  getAllPushSubscriptions,
  getWebDAVPushAccountDiagnostics,
  resubscribeAllPushCalendars,
} from '$lib/push';
import { getPushProviderConfigKey } from '$lib/push/providers';
import { getWebDAVPushStatus, webdavPushToneClass } from '$lib/push/status';
import { queryKeys } from '$lib/query-client';
import type { Account } from '$types/account';
import type { WebDAVPushAccountDiagnostics } from '$types/push/diagnostics';
import type { PushProviderConfig } from '$types/push/providers';
import type { PushSubscription } from '$types/push/webdav';

interface PushSettingsOperationalControlsProps {
  providerAvailable: boolean;
  providerConfig: PushProviderConfig;
  isResolvingProvider: boolean;
}

const formatRelativeDate = (date: Date) => {
  const diffMs = date.getTime() - Date.now();
  const diffHours = Math.round(Math.abs(diffMs) / (60 * 60 * 1000));
  const unit = diffHours >= 24 ? `${Math.round(diffHours / 24)}d` : `${diffHours}h`;
  return diffMs >= 0 ? `in ${unit}` : `${unit} ago`;
};

const renderSubscriptionContent = (
  isLoading: boolean,
  subscriptions: PushSubscription[] | undefined,
  pushAccounts: Account[],
  resolveAccent: (color: string) => string,
  resolvedAccentColor: string,
  providerAvailable: boolean | undefined,
  providerChecking: boolean,
  diagnosticsByAccount: Record<string, WebDAVPushAccountDiagnostics>,
) => {
  if (isLoading) {
    return (
      <div className="text-surface-500 dark:text-surface-400 flex items-center gap-2 p-4 text-sm">
        <LoadingSpinner className="size-4" />
        Loading subscriptions
      </div>
    );
  }

  if (!subscriptions?.length) {
    return (
      <p className="text-surface-500 dark:text-surface-400 p-4 text-sm">
        No active push subscriptions.
      </p>
    );
  }

  const accountMap: Record<string, Account> = Object.fromEntries(
    pushAccounts.map((account) => [account.id, account]),
  );
  const calendarMap: Record<string, Account['calendars'][number]> = Object.fromEntries(
    pushAccounts.flatMap((account) => account.calendars.map((calendar) => [calendar.id, calendar])),
  );

  const groupedByAccount: Record<string, PushSubscription[]> = {};
  for (const subscription of subscriptions) {
    const group = groupedByAccount[subscription.accountId] ?? [];
    group.push(subscription);
    groupedByAccount[subscription.accountId] = group;
  }
  for (const group of Object.values(groupedByAccount)) {
    group.sort((a, b) => {
      const calendarA = calendarMap[a.calendarId];
      const calendarB = calendarMap[b.calendarId];
      const orderA = calendarA?.sortOrder ?? 0;
      const orderB = calendarB?.sortOrder ?? 0;
      if (orderA !== orderB) return orderA - orderB;
      return (calendarA?.displayName ?? a.calendarId).localeCompare(
        calendarB?.displayName ?? b.calendarId,
      );
    });
  }

  const groups: { name: string; subscriptions: PushSubscription[] }[] = [];
  for (const account of pushAccounts) {
    const accountSubscriptions = groupedByAccount[account.id];
    if (accountSubscriptions && accountSubscriptions.length > 0) {
      groups.push({ name: account.name, subscriptions: accountSubscriptions });
    }
  }

  const unknownSubscriptions = subscriptions.filter(
    (subscription) => !accountMap[subscription.accountId],
  );
  if (unknownSubscriptions.length > 0) {
    groups.push({ name: 'Unknown account', subscriptions: unknownSubscriptions });
  }

  return (
    <div className="border-surface-300 dark:border-surface-700 border-t">
      {groups.map((group) => {
        const accountId = group.subscriptions[0].accountId;
        const account = accountMap[accountId];
        const AccountIcon = getIconByName(account?.icon ?? 'user');
        const headerContent = account?.emoji ? (
          <span className="shrink-0 text-center text-xs leading-none">{account.emoji}</span>
        ) : (
          <AccountIcon className="text-surface-500 dark:text-surface-400 size-4 shrink-0" />
        );
        const status = account
          ? getWebDAVPushStatus(
              account,
              providerAvailable,
              providerChecking,
              diagnosticsByAccount[accountId],
            )
          : null;
        const toneClass = status ? webdavPushToneClass[status.tone] : undefined;
        return (
          <div
            key={accountMap[accountId] ? accountId : 'unknown'}
            className="border-surface-300 dark:border-surface-700 border-b"
          >
            <div className="bg-surface-50 text-surface-600 dark:bg-surface-900/40 dark:text-surface-400 flex items-center justify-between gap-2 px-4 py-2 text-xs font-medium">
              <div className="flex min-w-0 items-center gap-2">
                {headerContent}
                <span className="truncate">{group.name}</span>
              </div>
              {status && (
                <Tooltip content={status.label} position="bottom" allowInModal>
                  <span className={`inline-flex items-center ${toneClass}`}>
                    <WebDAVPushStatusIcon icon={status.icon} />
                  </span>
                </Tooltip>
              )}
            </div>
            <div className="divide-surface-300 dark:divide-surface-700 divide-y">
              {group.subscriptions.map((subscription) => (
                <div key={subscription.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {(() => {
                      const calendar = calendarMap[subscription.calendarId];
                      const CalendarIcon = getIconByName(calendar?.icon ?? 'calendar');
                      const calendarColor = calendar?.color
                        ? resolveAccent(calendar.color)
                        : resolvedAccentColor;
                      return calendar?.emoji ? (
                        <span
                          className="shrink-0 text-xs leading-none"
                          style={{ color: calendarColor }}
                        >
                          {calendar.emoji}
                        </span>
                      ) : (
                        <CalendarIcon
                          className="size-4 shrink-0"
                          style={{ color: calendarColor }}
                        />
                      );
                    })()}
                    <div className="min-w-0">
                      <p className="text-surface-700 dark:text-surface-300 truncate text-sm">
                        {calendarMap[subscription.calendarId]?.displayName ??
                          subscription.calendarId}
                      </p>
                      <p className="text-surface-500 dark:text-surface-400 text-xs">
                        Expires {formatRelativeDate(subscription.expiresAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const PushSettingsOperationalControls = ({
  providerAvailable,
  providerConfig,
  isResolvingProvider,
}: PushSettingsOperationalControlsProps) => {
  const {
    enforceVapid,
    enablePush,
    pushProvider,
    ntfyServerUrl,
    mozillaAutopushWebsocketUrl,
    mozillaAutopushEndpointUrl,
  } = useSettingsStore();
  const { data: accounts = [] } = useAccounts();
  const {
    availability: providerAvailability,
    isResolvingKUnifiedPush,
    pushProviderConfig,
  } = usePushProviderAvailability({
    enabled: enablePush,
    pushProvider,
    ntfyServerUrl,
    mozillaAutopushWebsocketUrl,
    mozillaAutopushEndpointUrl,
  });
  const providerChecking =
    isResolvingKUnifiedPush ||
    (providerAvailability.isFetching && providerAvailability.data === undefined);
  const resolveAccent = useAccentColorResolver();
  const resolvedAccentColor = useResolvedAccentColor();
  const [resubscribeError, setResubscribeError] = useState<string | null>(null);
  const [isResubscribing, setIsResubscribing] = useState(false);
  const providerKey = getPushProviderConfigKey(providerConfig);
  const pushAccounts = useMemo(() => accounts.filter((account) => account.caldav), [accounts]);
  const pushAccountIds = useMemo(
    () => new Set(pushAccounts.map((account) => account.id)),
    [pushAccounts],
  );
  const pushAccountKey = pushAccounts
    .map((account) => `${account.id}:${account.calendars.map((calendar) => calendar.id).join(',')}`)
    .join('|');
  const supportedPushCalendars = useMemo(
    () =>
      pushAccounts.flatMap((account) =>
        account.calendars
          .filter((calendar) => calendar.pushSupported)
          .map((calendar) => ({ account, calendar })),
      ),
    [pushAccounts],
  );
  const activeSubscriptions = useQuery({
    queryKey: queryKeys.pushSubscriptions.byConfig(providerKey, pushAccountKey),
    queryFn: async () => {
      const subscriptions = await getAllPushSubscriptions();
      return subscriptions.filter(
        (subscription) =>
          pushAccountIds.has(subscription.accountId) && subscription.expiresAt > new Date(),
      );
    },
    refetchInterval: 10_000,
  });
  const pushDiagnostics = useQuery({
    queryKey: queryKeys.pushDiagnostics.byConfig(providerKey, pushAccountKey),
    queryFn: async () =>
      Promise.all(
        pushAccounts.map((account) => getWebDAVPushAccountDiagnostics(account, pushProviderConfig)),
      ),
    enabled: enablePush && !isResolvingKUnifiedPush,
    refetchInterval: 10_000,
    staleTime: 5_000,
  });
  const diagnosticsByAccount = useMemo(() => {
    const map: Record<string, WebDAVPushAccountDiagnostics> = {};
    for (const diagnostics of pushDiagnostics.data ?? []) {
      map[diagnostics.accountId] = diagnostics;
    }
    return map;
  }, [pushDiagnostics.data]);
  const handleResubscribeAll = async () => {
    setIsResubscribing(true);
    setResubscribeError(null);

    try {
      await resubscribeAllPushCalendars(pushAccounts, providerConfig, enforceVapid);
      await activeSubscriptions.refetch();
    } catch (error) {
      setResubscribeError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsResubscribing(false);
    }
  };

  const handleDismissResubscribeError = () => {
    setResubscribeError(null);
  };

  return (
    <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 overflow-hidden rounded-lg border bg-white">
      <div className="flex items-center justify-between gap-4 p-4">
        <div>
          <p className="text-surface-700 dark:text-surface-300 text-sm">Active subscriptions</p>
          <p className="text-surface-500 dark:text-surface-400 text-xs">
            Current local WebDAV Push registrations
          </p>
        </div>
        <button
          type="button"
          onClick={handleResubscribeAll}
          disabled={
            isResubscribing ||
            !providerAvailable ||
            supportedPushCalendars.length === 0 ||
            isResolvingProvider
          }
          className="bg-surface-100 text-surface-700 hover:bg-surface-200 focus-visible:ring-primary-ink dark:bg-surface-700 dark:text-surface-300 dark:hover:bg-surface-600 inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isResubscribing ? (
            <LoadingSpinner className="size-4" />
          ) : (
            <RefreshCw className="size-4" />
          )}
          Resubscribe all
        </button>
      </div>
      {resubscribeError && (
        <div className="border-surface-300 dark:border-surface-700 border-t px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <CircleAlert className="text-semantic-error mt-px size-4 shrink-0" />
            <p className="text-semantic-error flex-1">{resubscribeError}</p>
            <button
              type="button"
              onClick={handleDismissResubscribeError}
              aria-label="Dismiss resubscribe error"
              className="text-surface-600 hover:bg-surface-200 focus-visible:ring-primary-ink dark:text-surface-400 dark:hover:bg-surface-600 -mr-1 rounded-sm p-1 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
      <div className="border-surface-300 dark:border-surface-700 border-t" />
      {renderSubscriptionContent(
        activeSubscriptions.isLoading,
        activeSubscriptions.data,
        pushAccounts,
        resolveAccent,
        resolvedAccentColor,
        providerAvailability.data,
        providerChecking,
        diagnosticsByAccount,
      )}
    </div>
  );
};
