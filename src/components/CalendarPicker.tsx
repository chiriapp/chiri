import HardDrive from 'lucide-react/icons/hard-drive';
import Search from 'lucide-react/icons/search';
import { useMemo, useState } from 'react';
import { CalendarOption } from '$components/CalendarOption';
import { getIconByName } from '$constants/icons';
import { useInitialFocusRef } from '$hooks/ui/useInitialFocusRef';
import type { Account } from '$types/account';

interface CalendarPickerProps {
  accounts: Account[];
  selectedCalendarId?: string;
  excludedCalendarIds?: string[];
  onSelect: (accountId: string, calendarId: string) => void;
  emptyMessage: string;
}

export const CalendarPicker = ({
  accounts,
  selectedCalendarId,
  excludedCalendarIds = [],
  onSelect,
  emptyMessage,
}: CalendarPickerProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useInitialFocusRef<HTMLInputElement>();

  const accountGroups = useMemo(() => {
    const excludedIds = new Set(excludedCalendarIds);
    return accounts
      .map((account) => ({
        account,
        calendars: account.calendars.filter((calendar) => !excludedIds.has(calendar.id)),
      }))
      .filter((group) => group.calendars.length > 0);
  }, [accounts, excludedCalendarIds]);

  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return accountGroups;

    const query = searchQuery.toLowerCase();
    return accountGroups
      .map((group) => {
        const accountMatches = group.account.name.toLowerCase().includes(query);
        const calendars = accountMatches
          ? group.calendars
          : group.calendars.filter((calendar) =>
              calendar.displayName.toLowerCase().includes(query),
            );
        return { ...group, calendars };
      })
      .filter((group) => group.calendars.length > 0);
  }, [accountGroups, searchQuery]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 p-4 pb-3">
        <div className="relative">
          <Search className="text-surface-500 dark:text-surface-400 absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            ref={searchInputRef}
            placeholder="Search calendars..."
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-full rounded-lg border border-transparent py-2 pr-3 pl-9 text-sm transition-colors focus:bg-white focus:outline-hidden"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-1 pb-4">
        {filteredGroups.length === 0 ? (
          <div className="text-surface-500 dark:text-surface-400 p-4 text-center text-sm">
            {searchQuery.trim() ? 'No calendars match your search.' : emptyMessage}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredGroups.map((group) => {
              const isLocal = group.account.caldav === null;
              const AccountIcon = isLocal ? HardDrive : getIconByName(group.account.icon || 'user');

              return (
                <div key={group.account.id}>
                  <div className="text-surface-500 dark:text-surface-400 flex items-center gap-2 px-3 py-1.5 text-xs font-medium">
                    {group.account.emoji ? (
                      <span className="text-xs leading-none">{group.account.emoji}</span>
                    ) : (
                      <AccountIcon className="size-4 shrink-0" />
                    )}
                    <span className="truncate">{group.account.name}</span>
                  </div>
                  <div className="space-y-1">
                    {group.calendars.map((calendar) => (
                      <CalendarOption
                        key={calendar.id}
                        cal={calendar}
                        isSelected={calendar.id === selectedCalendarId}
                        onSelect={() => onSelect(group.account.id, calendar.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
