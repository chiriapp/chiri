import AppIcon from '$components/AppIcon';
import { ModalButton } from '$components/ModalButton';
import { ModalWrapper } from '$components/ModalWrapper';

interface AppImageIntegrationModalProps {
  isIntegrating: boolean;
  error: string | null;
  onIntegrate: () => void;
  onSkip: () => void;
}

export const AppImageIntegrationModal = ({
  isIntegrating,
  error,
  onIntegrate,
  onSkip,
}: AppImageIntegrationModalProps) => {
  return (
    <ModalWrapper
      onClose={onSkip}
      zIndex="z-70"
      className="max-w-md"
      backdropClassName="bg-black/35 backdrop-blur-md"
      footer={
        <div className="flex w-full justify-end gap-2">
          <ModalButton variant="secondary" onClick={onSkip} disabled={isIntegrating}>
            Not now
          </ModalButton>
          <ModalButton onClick={onIntegrate} disabled={isIntegrating}>
            Integrate with desktop
          </ModalButton>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="bg-primary-500 text-primary-contrast flex h-12 w-12 items-center justify-center rounded-lg">
          <AppIcon className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-surface-950 dark:text-surface-50 text-xl font-semibold">
            Add Chiri to your app menu?
          </h2>
          <p className="text-surface-600 dark:text-surface-400 mt-2 text-sm leading-6">
            This opens Chiri from your app menu and moves the AppImage to your{' '}
            <code className="bg-surface-100 dark:bg-surface-700 rounded px-1 py-0.5 font-mono text-xs">
              ~/Applications
            </code>{' '}
            folder.
          </p>
          {error && (
            <p className="bg-error-100 text-error-700 dark:bg-error-900/30 dark:text-error-300 mt-3 rounded-lg p-2.5 text-sm">
              {error}
            </p>
          )}
        </div>
      </div>
    </ModalWrapper>
  );
};
