import Info from 'lucide-react/icons/info';
import AlertTriangle from 'lucide-react/icons/triangle-alert';
import type { ReactNode, SubmitEvent } from 'react';
import { ConnectionNoticeBanner } from '$components/banners/ConnectionNoticeBanner';
import { ServerTypeDescriptionBanner } from '$components/banners/ServerTypeDescriptionBanner';
import { ComposedInput } from '$components/ComposedInput';
import { IconEmojiPicker } from '$components/IconEmojiPicker';
import { AdvancedSectionStep } from '$components/modals/AccountModal/steps/AdvancedSectionStep';
import { Tooltip } from '$components/Tooltip';
import { getPredefinedServerUrl } from '$constants/settings';
import { useInitialFocusRef } from '$hooks/ui/useInitialFocusRef';
import type { CalDAVSetupError, CalDAVSetupNotice } from '$lib/caldav/setup';
import type { Account, ServerType } from '$types/account';

interface CredentialsFormStepProps {
  serverType: ServerType;
  name: string;
  onNameChange: (v: string) => void;
  icon: string;
  onIconChange: (v: string) => void;
  emoji: string;
  onEmojiChange: (v: string) => void;
  serverUrl: string;
  onServerUrlChange: (v: string) => void;
  username: string;
  onUsernameChange: (v: string) => void;
  password: string;
  onPasswordChange: (v: string) => void;
  principalUrl: string;
  onPrincipalUrlChange: (v: string) => void;
  calendarHomeUrl: string;
  onCalendarHomeUrlChange: (v: string) => void;
  account: Account | null;
  error: CalDAVSetupError | null;
  setupNotice: CalDAVSetupNotice | null;
  testSuccess: boolean;
  testedCalendarCount: number;
  testedPushSupportedCount: number;
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
}

const SERVER_HINTS: Partial<Record<ServerType, { text: ReactNode; href: string }>> = {
  disrootCloud: {
    text: (
      <>
        If two-factor authentication (2FA) is enabled, you will need to{' '}
        <a
          href="https://cloud.disroot.org/settings/user/security#security:~:text=Devices%20%26%20sessions"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          create an app password
        </a>{' '}
        in your Disroot Cloud account and use it here instead.
      </>
    ),
    href: 'https://cloud.disroot.org/settings/user/security#security:~:text=Devices%20%26%20sessions',
  },
  fastmail: {
    text: (
      <>
        To use Chiri with Fastmail,{' '}
        <a
          href="https://app.fastmail.com/settings/security/apps/new"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          create an app password
        </a>{' '}
        with access to CalDAV.
      </>
    ),
    href: 'https://app.fastmail.com/settings/security/apps/new',
  },
  fruux: {
    text: (
      <>
        It's recommended to use device-specific credentials for fruux.{' '}
        <a
          href="https://fruux.com/sync/credentials/?deviceType=generic"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          Create a new device
        </a>{' '}
        and use the generated username and password.
      </>
    ),
    href: 'https://fruux.com/sync/credentials/?deviceType=generic',
  },
  runbox: {
    text: (
      <>
        If two-factor authentication (2FA) is enabled, you will need to{' '}
        <a
          href="https://runbox.com/mail/account_security"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          create an app password
        </a>{' '}
        and use it here instead.
      </>
    ),
    href: 'https://runbox.com/mail/account_security',
  },
  purelymail: {
    text: (
      <>
        If two-factor authentication (2FA) is enabled, you will need to{' '}
        <a
          href="https://purelymail.com/manage/users"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          create an app password
        </a>{' '}
        and use it here instead.
      </>
    ),
    href: 'https://purelymail.com/manage/users',
  },
  migadu: {
    text: (
      <>
        For better isolation in Migadu,{' '}
        <a
          href="https://migadu.com/guides/identities/"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          create a mailbox identity
        </a>{' '}
        with a custom password, and use it here to separate your CalDAV access from your main
        mailbox identity.
      </>
    ),
    href: 'https://migadu.com/guides/identities/',
  },
  mailbox: {
    text: (
      <>
        If two-factor authentication (2FA) is enabled, you will need to{' '}
        <a
          href="https://kb.mailbox.org/en/private/security-and-privacy/application-passwords-for-external-programs/"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          create an app password
        </a>{' '}
        with access to CalDAV/CardDAV and use it here instead.
      </>
    ),
    href: 'https://kb.mailbox.org/en/private/security-and-privacy/application-passwords-for-external-programs/',
  },
  rustical: {
    text: (
      <>
        To use Chiri with RustiCal, an app token is required. You can generate it your dashboard.{' '}
        <a
          href="https://lennart-k.github.io/rustical/installation/#password-vs-app-tokens:~:text=respective%20principal%20URLs.-,Password%20vs%20app%20tokens,-The%20password%20is"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          Learn more about app tokens in RustiCal
        </a>
        .
      </>
    ),
    href: 'https://lennart-k.github.io/rustical/installation/#password-vs-app-tokens:~:text=respective%20principal%20URLs.-,Password%20vs%20app%20tokens,-The%20password%20is',
  },
  stalwart: {
    text: (
      <>
        If two-factor authentication (2FA) is enabled, you will need to{' '}
        <a
          href="https://stalw.art/docs/auth/authentication/app-password/"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2 hover:opacity-80"
        >
          create an app password
        </a>{' '}
        and use it here instead.
      </>
    ),
    href: 'https://stalw.art/docs/auth/authentication/app-password/',
  },
};

const USERNAME_LABELS: Partial<Record<ServerType, string>> = {
  fastmail: 'Email address',
  mailbox: 'Email address',
  migadu: 'Email address',
  purelymail: 'Email address',
  runbox: 'Username or email address',
  fruux: 'Email address or device username',
  disrootCloud: 'Username or email address',
  nextcloud: 'Username or email address',
  stalwart: 'Username or email address',
};

const USERNAME_PLACEHOLDERS: Partial<Record<ServerType, string>> = {
  fastmail: 'email@example.com',
  mailbox: 'email@example.com',
  migadu: 'email@example.com',
  purelymail: 'email@example.com',
  runbox: 'Username or email@example.com',
  fruux: 'email@example.com or b1234567890',
  disrootCloud: 'Username or email@example.com',
  nextcloud: 'Username or email@example.com',
  stalwart: 'Username or email@example.com',
};

const PASSWORD_LABELS: Partial<Record<ServerType, string>> = {
  fastmail: 'App password',
  mailbox: 'Password or app password',
  disrootCloud: 'Password or app password',
  fruux: 'Password or app password',
  purelymail: 'Password or app password',
  runbox: 'Password or app password',
  nextcloud: 'Password or app password',
  rustical: 'App token',
  stalwart: 'Password or app password',
};

const PASSWORD_PLACEHOLDERS: Partial<Record<ServerType, string>> = {
  fastmail: 'Enter app password',
  mailbox: 'Enter password or app password',
  disrootCloud: 'Enter password or app password',
  fruux: 'Enter password or app password',
  purelymail: 'Enter password or app password',
  runbox: 'Enter password or app password',
  nextcloud: 'Enter password or app password',
  rustical: 'Enter app token',
  stalwart: 'Enter password or app password',
};

export const CredentialsFormStep = ({
  serverType,
  name,
  onNameChange,
  icon,
  onIconChange,
  emoji,
  onEmojiChange,
  serverUrl,
  onServerUrlChange,
  username,
  onUsernameChange,
  password,
  onPasswordChange,
  principalUrl,
  onPrincipalUrlChange,
  calendarHomeUrl,
  onCalendarHomeUrlChange,
  account,
  error,
  setupNotice,
  testSuccess,
  testedCalendarCount,
  testedPushSupportedCount,
  onSubmit,
}: CredentialsFormStepProps) => {
  const nameInputRef = useInitialFocusRef<HTMLInputElement>();
  const hint = SERVER_HINTS[serverType];

  return (
    <form onSubmit={onSubmit} className="space-y-4 p-4">
      <ServerTypeDescriptionBanner serverType={serverType} />

      <div>
        <label
          htmlFor="account-name"
          className="text-surface-700 dark:text-surface-300 mb-1 block text-sm font-medium"
        >
          Account Display Name
        </label>
        <div className="flex items-center gap-2">
          <IconEmojiPicker
            iconValue={icon}
            emojiValue={emoji}
            onIconChange={onIconChange}
            onEmojiChange={onEmojiChange}
          />
          <ComposedInput
            id="account-name"
            type="text"
            ref={nameInputRef}
            value={name}
            onChange={onNameChange}
            placeholder="My CalDAV Account"
            required
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 flex-1 rounded-lg border border-transparent px-3 py-2 text-sm transition-colors focus:bg-white focus:outline-hidden"
          />
        </div>
      </div>

      {!getPredefinedServerUrl(serverType) && (
        <div>
          <label
            htmlFor="server-url"
            className="text-surface-700 dark:text-surface-300 mb-1 flex items-center gap-1.5 text-sm font-medium"
          >
            <span>Server URL</span>
            {serverType === 'generic' && (
              <Tooltip
                content="The app will attempt to auto-discover for base URLs."
                position="top"
                allowInModal
              >
                <button
                  type="button"
                  aria-label="Server URL help"
                  className="text-surface-400 hover:text-surface-600 focus-visible:ring-primary-ink dark:hover:text-surface-300 inline-flex rounded-sm transition-colors outline-none focus-visible:ring-2"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            )}
          </label>
          <ComposedInput
            id="server-url"
            type="url"
            value={serverUrl}
            onChange={onServerUrlChange}
            placeholder="https://caldav.example.com"
            required
            className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-full rounded-lg border border-transparent px-3 py-2 text-sm transition-colors focus:bg-white focus:outline-hidden"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="username"
          className="text-surface-700 dark:text-surface-300 mb-1 block text-sm font-medium"
        >
          {USERNAME_LABELS[serverType] ?? 'Username'}
        </label>
        <ComposedInput
          id="username"
          type="text"
          value={username}
          onChange={onUsernameChange}
          placeholder={USERNAME_PLACEHOLDERS[serverType] ?? 'Enter username'}
          required
          className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-full rounded-lg border border-transparent px-3 py-2 text-sm transition-colors focus:bg-white focus:outline-hidden"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="text-surface-700 dark:text-surface-300 mb-1 block text-sm font-medium"
        >
          {PASSWORD_LABELS[serverType] ?? 'Password'}
        </label>
        <ComposedInput
          id="password"
          type="password"
          value={password}
          onChange={onPasswordChange}
          placeholder={
            account ? '(unchanged)' : (PASSWORD_PLACEHOLDERS[serverType] ?? 'Enter password')
          }
          required={!account}
          className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-full rounded-lg border border-transparent px-3 py-2 text-sm transition-colors focus:bg-white focus:outline-hidden"
        />
        {hint && (
          <div className="border-semantic-warning/30 bg-semantic-warning/10 text-surface-700 dark:text-surface-300 mt-3 flex gap-2 rounded-lg border px-3 py-2 text-xs">
            <AlertTriangle className="text-semantic-warning mt-px size-3.5 shrink-0" />
            <span>{hint.text}</span>
          </div>
        )}
      </div>

      <AdvancedSectionStep
        serverType={serverType}
        principalUrl={principalUrl}
        onPrincipalUrlChange={onPrincipalUrlChange}
        calendarHomeUrl={calendarHomeUrl}
        onCalendarHomeUrlChange={onCalendarHomeUrlChange}
        initialOpen={!!account?.caldav?.calendarHomeUrl || !!account?.caldav?.principalUrl}
      />

      <ConnectionNoticeBanner
        success={testSuccess}
        error={error}
        notice={setupNotice}
        calendarCount={testedCalendarCount}
        pushSupported={testSuccess ? testedPushSupportedCount > 0 : undefined}
      />
    </form>
  );
};
