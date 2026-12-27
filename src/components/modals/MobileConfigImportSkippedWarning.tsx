import TriangleAlert from 'lucide-react/icons/triangle-alert';
import type { MobileConfigSkippedCalDAVPayload } from '$types/mobileconfig/import';

interface MobileConfigImportSkippedWarningProps {
  skippedCandidates?: MobileConfigSkippedCalDAVPayload[];
}

export const MobileConfigImportSkippedWarning = ({
  skippedCandidates,
}: MobileConfigImportSkippedWarningProps) => {
  const skippedCount = skippedCandidates?.length ?? 0;
  if (skippedCount === 0) return null;

  return (
    <div className="border-semantic-warning/30 bg-semantic-warning/10 text-surface-700 dark:text-surface-300 flex gap-2 rounded-lg border px-3 py-2 text-xs">
      <TriangleAlert className="text-semantic-warning mt-px size-3.5 shrink-0" />
      <span>
        {skippedCount === 1
          ? '1 CalDAV account in this profile could not be imported.'
          : `${skippedCount} CalDAV accounts in this profile could not be imported.`}
      </span>
    </div>
  );
};
