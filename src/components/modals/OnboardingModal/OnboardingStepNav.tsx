import Check from 'lucide-react/icons/check';
import SkipForward from 'lucide-react/icons/skip-forward';
import AppIcon from '$components/AppIcon';
import { ModalButton } from '$components/ModalButton';

export interface OnboardingStep {
  id: string;
  label: string;
}

interface OnboardingStepNavProps {
  currentStep: number;
  steps: readonly OnboardingStep[];
  reservesTitlebar: boolean;
  onStepSelect: (index: number) => void;
  onSkip: () => void;
}

export const OnboardingStepNav = ({
  currentStep,
  steps,
  reservesTitlebar,
  onStepSelect,
  onSkip,
}: OnboardingStepNavProps) => (
  <aside className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 flex w-60 shrink-0 flex-col border-r bg-white">
    {reservesTitlebar ? (
      <div className="h-(--app-header-height) shrink-0" />
    ) : (
      <div className="flex shrink-0 items-center gap-2.5 px-5 pt-5">
        <div className="bg-primary-500 text-primary-contrast flex h-9 w-9 items-center justify-center rounded-lg shadow-sm">
          <AppIcon className="h-5 w-5" />
        </div>
        <span className="text-surface-800 dark:text-surface-200 text-base font-semibold">
          Chiri
        </span>
      </div>
    )}

    <nav aria-label="Setup steps" className="mt-8 min-h-0 flex-1 overflow-y-auto px-5">
      <ol className="space-y-1">
        {steps.map((step, index) => {
          const isCurrent = index === currentStep;
          const isCompleted = index < currentStep;

          const content = (
            <>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                  isCurrent
                    ? 'bg-primary-500 text-primary-contrast'
                    : isCompleted
                      ? 'bg-primary-500/15 text-primary-ink dark:text-primary-300'
                      : 'border-surface-300 text-surface-500 dark:border-surface-600 dark:text-surface-400 border'
                }`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={`min-w-0 truncate text-sm ${
                  isCurrent
                    ? 'text-surface-900 dark:text-surface-100 font-medium'
                    : isCompleted
                      ? 'text-surface-700 dark:text-surface-300'
                      : 'text-surface-500 dark:text-surface-400'
                }`}
              >
                {step.label}
              </span>
            </>
          );

          return (
            <li key={step.id}>
              {isCompleted ? (
                <button
                  type="button"
                  onClick={() => onStepSelect(index)}
                  className="group hover:bg-surface-100 focus-visible:ring-primary-ink dark:hover:bg-surface-700 flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                >
                  {content}
                </button>
              ) : (
                <div
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-2.5 py-2 ${
                    isCurrent ? 'bg-surface-200 dark:bg-surface-700' : ''
                  }`}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>

    <div className="border-surface-300 dark:border-surface-700 shrink-0 border-t px-5 py-4">
      <ModalButton variant="secondary" onClick={onSkip} className="h-9 w-full justify-start">
        <SkipForward className="h-4 w-4" />
        Skip setup
      </ModalButton>
    </div>
  </aside>
);
