import Globe from 'lucide-react/icons/globe';
import { LoadingSpinner } from '$components/LoadingSpinner';

interface BrowserAuthStepProps {
  providerName: string;
  phase: 'idle' | 'validating' | 'browser' | 'connecting' | 'done';
}

export const BrowserAuthStep = ({ providerName, phase }: BrowserAuthStepProps) => {
  if (phase === 'validating') {
    return (
      <div className="py-8 text-center">
        <LoadingSpinner className="text-primary-ink mx-auto mb-3 h-10 w-10" />
        <h3 className="text-surface-800 dark:text-surface-200 mb-1 text-base font-medium">
          Validating server...
        </h3>
        <p className="text-surface-500 dark:text-surface-400 text-sm">
          Checking that {providerName} is reachable
        </p>
      </div>
    );
  }

  if (phase === 'browser') {
    return (
      <div className="py-8 text-center">
        <LoadingSpinner className="text-primary-ink mx-auto mb-3 h-10 w-10" />
        <h3 className="text-surface-800 dark:text-surface-200 mb-1 text-base font-medium">
          Waiting for authorization...
        </h3>
        <p className="text-surface-500 dark:text-surface-400 text-sm">
          Complete the login in your browser, then return here.
        </p>
      </div>
    );
  }

  if (phase === 'connecting') {
    return (
      <div className="py-8 text-center">
        <LoadingSpinner className="text-primary-ink mx-auto mb-3 h-10 w-10" />
        <h3 className="text-surface-800 dark:text-surface-200 mb-1 text-base font-medium">
          Setting up your account...
        </h3>
        <p className="text-surface-500 dark:text-surface-400 text-sm">Importing calendars</p>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="py-8 text-center">
        <LoadingSpinner className="text-primary-ink mx-auto mb-3 h-10 w-10" />
        <h3 className="text-surface-800 dark:text-surface-200 mb-1 text-base font-medium">
          Finishing up...
        </h3>
      </div>
    );
  }

  return (
    <div className="border-surface-200 bg-surface-50 dark:border-surface-600 dark:bg-surface-700/50 rounded-xl border p-5 text-center">
      <div className="bg-surface-200 dark:bg-surface-600 mx-auto mb-3 flex size-12 items-center justify-center rounded-full">
        <Globe className="text-surface-600 dark:text-surface-300 size-6" />
      </div>
      <h3 className="text-surface-800 dark:text-surface-200 mb-1 text-sm font-medium">
        Browser authentication with {providerName}
      </h3>
      <p className="text-surface-600 dark:text-surface-400 text-sm">
        Chiri will open your browser for authentication.
      </p>
      <p className="text-surface-500 dark:text-surface-400 mt-1 text-xs">
        Once you approve access, you&apos;ll be returned here automatically.
      </p>
    </div>
  );
};
