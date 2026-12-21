import Check from 'lucide-react/icons/check';
import AppIcon from '$components/AppIcon';

export interface OnboardingStep {
  id: string;
  label: string;
}

interface OnboardingStepNavProps {
  currentStep: number;
  steps: readonly OnboardingStep[];
  reservesTitlebar: boolean;
  onStepSelect: (index: number) => void;
}

export const OnboardingStepNav = ({
  currentStep,
  steps,
  reservesTitlebar,
  onStepSelect,
}: OnboardingStepNavProps) => (
  <aside className="flex w-60 shrink-0 flex-col border-surface-300 border-r bg-white dark:border-surface-700 dark:bg-surface-800">
    {reservesTitlebar ? (
      <div className="h-13 shrink-0" />
    ) : (
      <div className="flex shrink-0 items-center gap-2.5 px-5 pt-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500 text-primary-contrast shadow-sm">
          <AppIcon className="h-5 w-5" />
        </div>
        <span className="font-semibold text-base text-surface-800 dark:text-surface-200">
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
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-medium text-xs ${
                  isCurrent
                    ? 'bg-primary-500 text-primary-contrast'
                    : isCompleted
                      ? 'bg-primary-500/15 text-primary-ink dark:text-primary-300'
                      : 'border border-surface-300 text-surface-500 dark:border-surface-600 dark:text-surface-400'
                }`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={`min-w-0 truncate text-sm ${
                  isCurrent
                    ? 'font-medium text-surface-900 dark:text-surface-100'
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
                  className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-hidden transition-colors hover:bg-surface-100 focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:ring-inset dark:hover:bg-surface-700"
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

    <p className="mt-4 px-6 pb-5 text-surface-500 text-xs leading-5 dark:text-surface-400">
      You can change these later in Settings.
    </p>
  </aside>
);
