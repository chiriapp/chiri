import CalendarDays from 'lucide-react/icons/calendar-days';
import { ModalWrapper } from '$components/ModalWrapper';
import { MobileConfigImportSkippedWarning } from '$components/modals/MobileConfigImportSkippedWarning';
import { MobileConfigSignatureWarning } from '$components/modals/MobileConfigSignatureWarning';
import type {
  MobileConfigCalDAVSettings,
  MobileConfigImportProfile,
} from '$types/mobileconfig/import';

interface MobileConfigImportChooserModalProps {
  profile: MobileConfigImportProfile;
  onSelect: (settings: MobileConfigCalDAVSettings) => void;
  onClose: () => void;
}

const getCandidateTitle = (candidate: MobileConfigCalDAVSettings, index: number) =>
  candidate.accountName?.trim() || candidate.username?.trim() || `CalDAV Account ${index + 1}`;

const getCandidateKey = (candidate: MobileConfigCalDAVSettings) =>
  candidate.payloadUuid ??
  candidate.payloadIdentifier ??
  [
    candidate.accountName,
    candidate.serverUrl,
    candidate.username,
    candidate.principalUrl,
    candidate.password,
  ]
    .map((value) => value ?? '')
    .join('\u001f');

const getCredentialHint = (candidate: MobileConfigCalDAVSettings) =>
  candidate.password ? 'Password included' : 'Password missing';

export const MobileConfigImportChooserModal = ({
  profile,
  onSelect,
  onClose,
}: MobileConfigImportChooserModalProps) => (
  <ModalWrapper
    onClose={onClose}
    title="Choose CalDAV Account"
    description="This configuration profile contains more than one CalDAV account."
    size="md"
  >
    <MobileConfigSignatureWarning signature={profile.signature} signer={profile.signer} />
    <MobileConfigImportSkippedWarning skippedCandidates={profile.skippedCandidates} />

    <div className="space-y-3">
      {profile.candidates.map((candidate, index) => (
        <button
          key={getCandidateKey(candidate)}
          type="button"
          onClick={() => onSelect(candidate)}
          className="group border-surface-200 bg-surface-50 hover:border-surface-300 hover:bg-surface-100 focus-visible:ring-primary-ink dark:border-surface-600 dark:bg-surface-700/50 dark:hover:border-surface-500 dark:hover:bg-surface-700 flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset"
        >
          <div className="bg-surface-200 text-surface-600 dark:bg-surface-600 dark:text-surface-300 mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg">
            <CalendarDays className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-surface-800 dark:text-surface-200 text-sm font-semibold">
              {getCandidateTitle(candidate, index)}
            </div>
            <div className="text-surface-500 dark:text-surface-400 mt-1 space-y-0.5 text-xs">
              <p className="truncate">{candidate.serverUrl}</p>
              {candidate.username && <p className="truncate">{candidate.username}</p>}
              <p>
                <span className="bg-surface-200 text-surface-600 dark:bg-surface-600 dark:text-surface-300 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium">
                  {getCredentialHint(candidate)}
                </span>
              </p>
            </div>
          </div>
        </button>
      ))}
    </div>
  </ModalWrapper>
);
