import { type ReactNode, useCallback, useSyncExternalStore } from 'react';
import { SettingsContext, settingsStore } from '$context/settingsContext';
import type { AccentColor, Theme } from '$types/color';
import type { NotificationActionSettings } from '$types/notifications/settings';
import type { PushProviderId } from '$types/push/providers';
import type { DefaultDateOffset, DefaultReminderOffset } from '$types/settings/categories/defaults';
import type { DonationReminderState } from '$types/settings/categories/donation';
import type {
  EditorFieldKey,
  EditorFieldVisibility,
  TaskBadgeKey,
  TaskBadgeVisibility,
} from '$types/settings/categories/editor';
import type { NewTaskReveal, TaskTitleLines } from '$types/settings/categories/layout';
import type { DefaultLaunchView, SidebarSectionKey } from '$types/settings/categories/navigation';
import type { NetworkProxyMode } from '$types/settings/categories/network';
import type { DateFormat, StartOfWeek, TimeFormat } from '$types/settings/categories/region';
import type { SubtaskDeletionBehavior } from '$types/settings/categories/safety';
import type { QuickTimePresets, WorkingDay } from '$types/settings/categories/scheduling';
import type { ProgressIncrement } from '$types/settings/categories/statusProgress';
import type { WindowDecorationStyle } from '$types/settings/categories/system';
import type { SettingsStore } from '$types/settings/state';
import type { KeyboardShortcut } from '$types/shortcuts';
import type { Priority, Status } from '$types/task/model';

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const currentState = useSyncExternalStore(
    settingsStore.subscribe,
    settingsStore.getSnapshot,
    settingsStore.getSnapshot,
  );

  const setTheme = useCallback((theme: Theme) => settingsStore.setTheme(theme), []);
  const setSidebarCollapsed = useCallback(
    (collapsed: boolean) => settingsStore.setSidebarCollapsed(collapsed),
    [],
  );
  const setSidebarWidth = useCallback((width: number) => settingsStore.setSidebarWidth(width), []);
  const setTaskEditorWidth = useCallback(
    (width: number) => settingsStore.setTaskEditorWidth(width),
    [],
  );
  const toggleSidebarCollapsed = useCallback(() => settingsStore.toggleSidebarCollapsed(), []);
  const setAccentColor = useCallback(
    (color: AccentColor) => settingsStore.setAccentColor(color),
    [],
  );
  const setAutoSync = useCallback((enabled: boolean) => settingsStore.setAutoSync(enabled), []);
  const setSyncInterval = useCallback(
    (interval: number) => settingsStore.setSyncInterval(interval),
    [],
  );
  const setSyncOnStartup = useCallback(
    (enabled: boolean) => settingsStore.setSyncOnStartup(enabled),
    [],
  );
  const setSyncOnReconnect = useCallback(
    (enabled: boolean) => settingsStore.setSyncOnReconnect(enabled),
    [],
  );
  const setConfirmBeforeMoveToRecentlyDeleted = useCallback(
    (confirm: boolean) => settingsStore.setConfirmBeforeMoveToRecentlyDeleted(confirm),
    [],
  );
  const setDeleteSubtasksWithParent = useCallback(
    (behavior: SubtaskDeletionBehavior) => settingsStore.setDeleteSubtasksWithParent(behavior),
    [],
  );
  const setAutoEmptyRecentlyDeleted = useCallback(
    (enabled: boolean) => settingsStore.setAutoEmptyRecentlyDeleted(enabled),
    [],
  );
  const setRecentlyDeletedRetentionDays = useCallback(
    (days: number) => settingsStore.setRecentlyDeletedRetentionDays(days),
    [],
  );
  const setStartOfWeek = useCallback((day: StartOfWeek) => settingsStore.setStartOfWeek(day), []);
  const setTimeFormat = useCallback(
    (format: TimeFormat) => settingsStore.setTimeFormat(format),
    [],
  );
  const setDateFormat = useCallback(
    (format: DateFormat) => settingsStore.setDateFormat(format),
    [],
  );
  const setNotifications = useCallback(
    (enabled: boolean) => settingsStore.setNotifications(enabled),
    [],
  );
  const setNotifyReminders = useCallback(
    (enabled: boolean) => settingsStore.setNotifyReminders(enabled),
    [],
  );
  const setNotifyOverdue = useCallback(
    (enabled: boolean) => settingsStore.setNotifyOverdue(enabled),
    [],
  );
  const setShowAppIconBadge = useCallback(
    (enabled: boolean) => settingsStore.setShowAppIconBadge(enabled),
    [],
  );
  const setDefaultCalendarId = useCallback(
    (calendarId: string | null) => settingsStore.setDefaultCalendarId(calendarId),
    [],
  );
  const setDefaultCalendarIdAutomatically = useCallback(
    (calendarId: string | null) => settingsStore.setDefaultCalendarIdAutomatically(calendarId),
    [],
  );
  const setPreferCalDAVCalendarForNewTasks = useCallback(
    (enabled: boolean) => settingsStore.setPreferCalDAVCalendarForNewTasks(enabled),
    [],
  );
  const setKeyboardShortcuts = useCallback(
    (shortcuts: KeyboardShortcut[]) => settingsStore.setKeyboardShortcuts(shortcuts),
    [],
  );
  const updateShortcut = useCallback(
    (id: string, updates: Partial<KeyboardShortcut>) => settingsStore.updateShortcut(id, updates),
    [],
  );
  const resetShortcuts = useCallback(() => settingsStore.resetShortcuts(), []);
  const ensureLatestShortcuts = useCallback(() => settingsStore.ensureLatestShortcuts(), []);
  const setDefaultPriority = useCallback(
    (priority: Priority) => settingsStore.setDefaultPriority(priority),
    [],
  );
  const setDefaultStatus = useCallback(
    (status: Status) => settingsStore.setDefaultStatus(status),
    [],
  );
  const setDefaultPercentComplete = useCallback(
    (pct: number) => settingsStore.setDefaultPercentComplete(pct),
    [],
  );
  const setSyncStatusProgress = useCallback(
    (enabled: boolean) => settingsStore.setSyncStatusProgress(enabled),
    [],
  );
  const setProgressIncrement = useCallback(
    (increment: ProgressIncrement) => settingsStore.setProgressIncrement(increment),
    [],
  );
  const setCompleteInProcessTasks = useCallback(
    (enabled: boolean) => settingsStore.setCompleteInProcessTasks(enabled),
    [],
  );
  const setDefaultTags = useCallback(
    (tagIds: string[]) => settingsStore.setDefaultTags(tagIds),
    [],
  );
  const setDefaultStartDate = useCallback(
    (offset: DefaultDateOffset) => settingsStore.setDefaultStartDate(offset),
    [],
  );
  const setDefaultStartTime = useCallback(
    (time: number | null) => settingsStore.setDefaultStartTime(time),
    [],
  );
  const setDefaultDueDate = useCallback(
    (offset: DefaultDateOffset) => settingsStore.setDefaultDueDate(offset),
    [],
  );
  const setDefaultDueTime = useCallback(
    (time: number | null) => settingsStore.setDefaultDueTime(time),
    [],
  );
  const setDefaultReminders = useCallback(
    (reminders: DefaultReminderOffset[]) => settingsStore.setDefaultReminders(reminders),
    [],
  );
  const setDefaultRrule = useCallback(
    (rrule: string | undefined) => settingsStore.setDefaultRrule(rrule),
    [],
  );
  const setDefaultRepeatFrom = useCallback(
    (repeatFrom: number) => settingsStore.setDefaultRepeatFrom(repeatFrom),
    [],
  );
  const setOnboardingCompleted = useCallback(
    (completed: boolean) => settingsStore.setOnboardingCompleted(completed),
    [],
  );
  const setExpandedAccountIds = useCallback(
    (accountIds: string[]) => settingsStore.setExpandedAccountIds(accountIds),
    [],
  );
  const toggleAccountExpanded = useCallback(
    (accountId: string) => settingsStore.toggleAccountExpanded(accountId),
    [],
  );
  const toggleLocalSectionCollapsed = useCallback(
    () => settingsStore.toggleLocalSectionCollapsed(),
    [],
  );
  const toggleAccountsSectionCollapsed = useCallback(
    () => settingsStore.toggleAccountsSectionCollapsed(),
    [],
  );
  const toggleFiltersSectionCollapsed = useCallback(
    () => settingsStore.toggleFiltersSectionCollapsed(),
    [],
  );
  const toggleTagsSectionCollapsed = useCallback(
    () => settingsStore.toggleTagsSectionCollapsed(),
    [],
  );
  const setShowLocalSection = useCallback(
    (show: boolean) => settingsStore.setShowLocalSection(show),
    [],
  );
  const setShowAccountsSection = useCallback(
    (show: boolean) => settingsStore.setShowAccountsSection(show),
    [],
  );
  const setShowFiltersSection = useCallback(
    (show: boolean) => settingsStore.setShowFiltersSection(show),
    [],
  );
  const setShowTagsSection = useCallback(
    (show: boolean) => settingsStore.setShowTagsSection(show),
    [],
  );
  const setShowSidebarTaskCounts = useCallback(
    (show: boolean) => settingsStore.setShowSidebarTaskCounts(show),
    [],
  );
  const setSidebarSectionOrder = useCallback(
    (order: SidebarSectionKey[]) => settingsStore.setSidebarSectionOrder(order),
    [],
  );
  const setDefaultLaunchView = useCallback(
    (view: DefaultLaunchView) => settingsStore.setDefaultLaunchView(view),
    [],
  );
  const setEnableSystemTray = useCallback(
    (enabled: boolean) => settingsStore.setEnableSystemTray(enabled),
    [],
  );
  const setEnableSystemTrayExplicitlySet = useCallback(
    (explicitlySet: boolean) => settingsStore.setEnableSystemTrayExplicitlySet(explicitlySet),
    [],
  );
  const setSystemTrayAppliedValue = useCallback(
    (value: boolean) => settingsStore.setSystemTrayAppliedValue(value),
    [],
  );
  const setHideDockIconWhenWindowClosed = useCallback(
    (enabled: boolean) => settingsStore.setHideDockIconWhenWindowClosed(enabled),
    [],
  );
  const setShowWindowOnLoginLaunch = useCallback(
    (show: boolean) => settingsStore.setShowWindowOnLoginLaunch(show),
    [],
  );
  const setWindowDecorationStyle = useCallback(
    (style: WindowDecorationStyle) => settingsStore.setWindowDecorationStyle(style),
    [],
  );
  const setCheckForUpdatesAutomatically = useCallback(
    (enabled: boolean) => settingsStore.setCheckForUpdatesAutomatically(enabled),
    [],
  );
  const setConfirmBeforeQuit = useCallback(
    (confirm: boolean) => settingsStore.setConfirmBeforeQuit(confirm),
    [],
  );
  const setConfirmBeforeQuitAppliedValue = useCallback(
    (value: boolean) => settingsStore.setConfirmBeforeQuitAppliedValue(value),
    [],
  );
  const setDefaultAllDayReminderHour = useCallback(
    (hour: number) => settingsStore.setDefaultAllDayReminderHour(hour),
    [],
  );
  const setAllDayReminderNotificationsEnabled = useCallback(
    (enabled: boolean) => settingsStore.setAllDayReminderNotificationsEnabled(enabled),
    [],
  );
  const setColorScheme = useCallback(
    (schemeId: string, flavorId: string | null, fallbackAccent?: string) =>
      settingsStore.setColorScheme(schemeId, flavorId, fallbackAccent),
    [],
  );
  const setUseAccentColorForCheckboxes = useCallback(
    (enabled: boolean) => settingsStore.setUseAccentColorForCheckboxes(enabled),
    [],
  );
  const setShowCursorPointers = useCallback(
    (enabled: boolean) => settingsStore.setShowCursorPointers(enabled),
    [],
  );
  const setTaskTitleLines = useCallback(
    (lines: TaskTitleLines) => settingsStore.setTaskTitleLines(lines),
    [],
  );
  const setShowTaskDescriptions = useCallback(
    (show: boolean) => settingsStore.setShowTaskDescriptions(show),
    [],
  );
  const setNewTaskReveal = useCallback(
    (reveal: NewTaskReveal) => settingsStore.setNewTaskReveal(reveal),
    [],
  );
  const setDefaultTagColor = useCallback(
    (color: string) => settingsStore.setDefaultTagColor(color),
    [],
  );
  const setDefaultCalendarColor = useCallback(
    (color: string) => settingsStore.setDefaultCalendarColor(color),
    [],
  );
  const setQuietHoursEnabled = useCallback(
    (enabled: boolean) => settingsStore.setQuietHoursEnabled(enabled),
    [],
  );
  const setQuietHoursStart = useCallback(
    (hour: number) => settingsStore.setQuietHoursStart(hour),
    [],
  );
  const setQuietHoursEnd = useCallback((hour: number) => settingsStore.setQuietHoursEnd(hour), []);
  const setEditorFieldVisibility = useCallback(
    (visibility: EditorFieldVisibility) => settingsStore.setEditorFieldVisibility(visibility),
    [],
  );
  const setEditorFieldOrder = useCallback(
    (order: EditorFieldKey[]) => settingsStore.setEditorFieldOrder(order),
    [],
  );
  const setTaskBadgeVisibility = useCallback(
    (visibility: TaskBadgeVisibility) => settingsStore.setTaskBadgeVisibility(visibility),
    [],
  );
  const setTaskBadgeOrder = useCallback(
    (order: TaskBadgeKey[]) => settingsStore.setTaskBadgeOrder(order),
    [],
  );
  const setQuickTimePresets = useCallback(
    (presets: QuickTimePresets) => settingsStore.setQuickTimePresets(presets),
    [],
  );
  const setWorkingDays = useCallback(
    (days: WorkingDay[]) => settingsStore.setWorkingDays(days),
    [],
  );
  const setConnectivityCheckEnabled = useCallback(
    (enabled: boolean) => settingsStore.setConnectivityCheckEnabled(enabled),
    [],
  );
  const setConnectivityCheckUrl = useCallback(
    (url: string) => settingsStore.setConnectivityCheckUrl(url),
    [],
  );
  const setConnectivityCheckInterval = useCallback(
    (interval: number) => settingsStore.setConnectivityCheckInterval(interval),
    [],
  );
  const setConnectivityRequestTimeout = useCallback(
    (timeout: number) => settingsStore.setConnectivityRequestTimeout(timeout),
    [],
  );
  const setNetworkProxyMode = useCallback(
    (mode: NetworkProxyMode) => settingsStore.setNetworkProxyMode(mode),
    [],
  );
  const setNetworkProxyHost = useCallback(
    (host: string) => settingsStore.setNetworkProxyHost(host),
    [],
  );
  const setNetworkProxyPort = useCallback(
    (port: string) => settingsStore.setNetworkProxyPort(port),
    [],
  );
  const setEnablePush = useCallback((enabled: boolean) => settingsStore.setEnablePush(enabled), []);
  const setEnforceVapid = useCallback(
    (enabled: boolean) => settingsStore.setEnforceVapid(enabled),
    [],
  );
  const setPushProvider = useCallback(
    (provider: PushProviderId) => settingsStore.setPushProvider(provider),
    [],
  );
  const setNtfyServerUrl = useCallback((url: string) => settingsStore.setNtfyServerUrl(url), []);
  const setMozillaAutopushWebsocketUrl = useCallback(
    (url: string) => settingsStore.setMozillaAutopushWebsocketUrl(url),
    [],
  );
  const setMozillaAutopushEndpointUrl = useCallback(
    (url: string) => settingsStore.setMozillaAutopushEndpointUrl(url),
    [],
  );
  const setHasSeenRecentlyDeletedToast = useCallback(
    (seen: boolean) => settingsStore.setHasSeenRecentlyDeletedToast(seen),
    [],
  );
  const setDonationReminder = useCallback(
    (reminder: DonationReminderState) => settingsStore.setDonationReminder(reminder),
    [],
  );
  const setNotificationActions = useCallback(
    (notificationActions: NotificationActionSettings) =>
      settingsStore.setNotificationActions(notificationActions),
    [],
  );
  const exportSettings = useCallback(() => settingsStore.exportSettings(), []);
  const importSettings = useCallback((json: string) => settingsStore.importSettings(json), []);
  const resetSettings = useCallback(() => settingsStore.resetSettings(), []);

  const value: SettingsStore = {
    ...currentState,
    setTheme,
    setSidebarCollapsed,
    setSidebarWidth,
    setTaskEditorWidth,
    toggleSidebarCollapsed,
    setAccentColor,
    setAutoSync,
    setSyncInterval,
    setSyncOnStartup,
    setSyncOnReconnect,
    setConfirmBeforeMoveToRecentlyDeleted,
    setDeleteSubtasksWithParent,
    setAutoEmptyRecentlyDeleted,
    setRecentlyDeletedRetentionDays,
    setStartOfWeek,
    setTimeFormat,
    setDateFormat,
    setNotifications,
    setNotifyReminders,
    setNotifyOverdue,
    setShowAppIconBadge,
    setDefaultCalendarId,
    setDefaultCalendarIdAutomatically,
    setPreferCalDAVCalendarForNewTasks,
    setKeyboardShortcuts,
    updateShortcut,
    resetShortcuts,
    ensureLatestShortcuts,
    setDefaultPriority,
    setDefaultStatus,
    setDefaultPercentComplete,
    setSyncStatusProgress,
    setProgressIncrement,
    setCompleteInProcessTasks,
    setDefaultTags,
    setDefaultStartDate,
    setDefaultStartTime,
    setDefaultDueDate,
    setDefaultDueTime,
    setDefaultReminders,
    setDefaultRrule,
    setDefaultRepeatFrom,
    setOnboardingCompleted,
    setExpandedAccountIds,
    toggleAccountExpanded,
    toggleLocalSectionCollapsed,
    toggleAccountsSectionCollapsed,
    toggleFiltersSectionCollapsed,
    toggleTagsSectionCollapsed,
    setShowLocalSection,
    setShowAccountsSection,
    setShowFiltersSection,
    setShowTagsSection,
    setShowSidebarTaskCounts,
    setSidebarSectionOrder,
    setDefaultLaunchView,
    setEnableSystemTray,
    setEnableSystemTrayExplicitlySet,
    setSystemTrayAppliedValue,
    setHideDockIconWhenWindowClosed,
    setShowWindowOnLoginLaunch,
    setWindowDecorationStyle,
    setCheckForUpdatesAutomatically,
    setConfirmBeforeQuit,
    setConfirmBeforeQuitAppliedValue,
    setDefaultAllDayReminderHour,
    setAllDayReminderNotificationsEnabled,
    setColorScheme,
    setUseAccentColorForCheckboxes,
    setShowCursorPointers,
    setTaskTitleLines,
    setShowTaskDescriptions,
    setNewTaskReveal,
    setDefaultTagColor,
    setDefaultCalendarColor,
    setQuietHoursEnabled,
    setQuietHoursStart,
    setQuietHoursEnd,
    setEditorFieldVisibility,
    setEditorFieldOrder,
    setTaskBadgeVisibility,
    setTaskBadgeOrder,
    setQuickTimePresets,
    setWorkingDays,
    setConnectivityCheckEnabled,
    setConnectivityCheckUrl,
    setConnectivityCheckInterval,
    setConnectivityRequestTimeout,
    setNetworkProxyMode,
    setNetworkProxyHost,
    setNetworkProxyPort,
    setEnablePush,
    setEnforceVapid,
    setPushProvider,
    setNtfyServerUrl,
    setMozillaAutopushWebsocketUrl,
    setMozillaAutopushEndpointUrl,
    setHasSeenRecentlyDeletedToast,
    setDonationReminder,
    setNotificationActions,
    exportSettings,
    importSettings,
    resetSettings,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};
