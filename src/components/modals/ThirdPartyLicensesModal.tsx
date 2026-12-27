import { openUrl } from '@tauri-apps/plugin-opener';
import ArrowLeft from 'lucide-react/icons/arrow-left';
import ChevronRight from 'lucide-react/icons/chevron-right';
import ExternalLink from 'lucide-react/icons/external-link';
import Search from 'lucide-react/icons/search';
import X from 'lucide-react/icons/x';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LoadingSpinner } from '$components/LoadingSpinner';
import { ModalButton } from '$components/ModalButton';
import { ModalWrapper } from '$components/ModalWrapper';

interface ThirdPartyLicense {
  ecosystem: 'cargo' | 'npm';
  direct: boolean;
  name: string;
  version: string;
  license: string;
  url: string;
  licenseTextId?: string;
}

interface ThirdPartyLicensesManifest {
  entries: ThirdPartyLicense[];
  licenseTexts: Record<string, string>;
}

interface ThirdPartyLicensesModalProps {
  onClose: () => void;
}

export const ThirdPartyLicensesModal = ({ onClose }: ThirdPartyLicensesModalProps) => {
  const [manifest, setManifest] = useState<ThirdPartyLicensesManifest | null>(null);
  const [onlyDirect, setOnlyDirect] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLicense, setSelectedLicense] = useState<ThirdPartyLicense | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const listScrollTopRef = useRef(0);

  useEffect(() => {
    let isMounted = true;

    fetch('/licenses.generated.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Failed to load license manifest: ${response.status}`);
        return response.json() as Promise<ThirdPartyLicensesManifest>;
      })
      .then((loadedManifest) => {
        if (isMounted) setManifest(loadedManifest);
      })
      .catch(console.error);

    return () => {
      isMounted = false;
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const licenses = manifest?.entries ?? [];
  const directLicenses = useMemo(() => licenses.filter(({ direct }) => direct), [licenses]);
  const visibleLicenses = onlyDirect ? directLicenses : licenses;
  const filteredLicenses = useMemo(
    () =>
      visibleLicenses.filter(
        ({ ecosystem, name, version, license }) =>
          !normalizedQuery ||
          name.toLowerCase().includes(normalizedQuery) ||
          version.toLowerCase().includes(normalizedQuery) ||
          license.toLowerCase().includes(normalizedQuery) ||
          ecosystem.includes(normalizedQuery),
      ),
    [normalizedQuery, visibleLicenses],
  );

  const selectedLicenseText = selectedLicense?.licenseTextId
    ? manifest?.licenseTexts[selectedLicense.licenseTextId]
    : undefined;

  // the modal content element is shared between both views, and collapses to scrollTop 0
  // when the detail view replaces the list, so save and restore it across navigation
  useLayoutEffect(() => {
    if (selectedLicense || !contentRef.current) return;
    contentRef.current.scrollTop = listScrollTopRef.current;
  }, [selectedLicense]);

  const footerLeft = (
    <ModalButton
      variant="secondary"
      onClick={() => setSelectedLicense(null)}
      className={`h-9 ${selectedLicense ? '' : 'pointer-events-none invisible'}`}
      aria-hidden={!selectedLicense}
      tabIndex={selectedLicense ? undefined : -1}
    >
      <ArrowLeft className="h-4 w-4" />
      Back
    </ModalButton>
  );

  return (
    <ModalWrapper
      onClose={onClose}
      title="Third-party licenses"
      className="h-[80vh] max-h-[80vh] max-w-2xl"
      contentOverflow={selectedLicense ? 'hidden' : 'auto'}
      contentRef={contentRef}
      footerLeft={footerLeft}
      footer={<ModalButton onClick={onClose}>Close</ModalButton>}
    >
      {selectedLicense ? (
        <div className="flex h-full min-h-0 flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-surface-900 dark:text-surface-100 font-mono text-lg font-semibold">
                  {selectedLicense.name}
                </h3>
                <span className="text-surface-500 dark:text-surface-400 text-xs">
                  ({selectedLicense.ecosystem})
                </span>
              </div>
              <p className="text-surface-500 dark:text-surface-400 mt-1 text-sm">
                v{selectedLicense.version} · {selectedLicense.license}
              </p>
            </div>
            <ModalButton
              variant="secondary"
              onClick={() => openUrl(selectedLicense.url)}
              className="shrink-0"
            >
              <ExternalLink className="h-4 w-4" />
              Open library
            </ModalButton>
          </div>

          {selectedLicenseText ? (
            <pre className="bg-surface-100 text-surface-700 dark:bg-surface-900 dark:text-surface-300 min-h-0 flex-1 overflow-auto rounded-lg p-4 font-mono text-xs whitespace-pre-wrap">
              {selectedLicenseText}
            </pre>
          ) : (
            <p className="bg-surface-100 text-surface-600 dark:bg-surface-900 dark:text-surface-400 rounded-lg p-4 text-sm">
              This package declares {selectedLicense.license}, but does not include the full license
              text. Open the upstream project for its license and notices.
            </p>
          )}
        </div>
      ) : !manifest ? (
        <div className="text-surface-500 dark:text-surface-400 flex items-center justify-center gap-2 py-12 text-sm">
          <LoadingSpinner className="h-4 w-4" />
          Loading license manifest…
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="text-surface-500 dark:text-surface-400 absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search dependencies..."
              aria-label="Search dependencies"
              className="bg-surface-100 text-surface-800 focus:border-primary-ink dark:bg-surface-700 dark:text-surface-200 dark:focus:bg-surface-800 w-full rounded-lg border border-transparent py-2 pr-9 pl-9 text-sm transition-colors focus:bg-white focus:outline-hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-surface-500 hover:text-surface-600 dark:text-surface-400 dark:hover:text-surface-300 absolute top-1/2 right-2.5 -translate-y-1/2 rounded-sm p-0.5 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <label className="text-surface-700 dark:text-surface-300 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={onlyDirect}
              onChange={(event) => setOnlyDirect(event.target.checked)}
              className="border-surface-300 focus-visible:ring-primary-ink shrink-0 rounded-sm outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
            />
            Show direct dependencies only
          </label>

          <div className="divide-surface-100 border-surface-300 dark:divide-surface-700 dark:border-surface-700 divide-y overflow-hidden rounded-lg border">
            {filteredLicenses.length > 0 ? (
              filteredLicenses.map((license) => (
                <button
                  type="button"
                  key={`${license.ecosystem}:${license.name}:${license.version}`}
                  onClick={() => {
                    listScrollTopRef.current = contentRef.current?.scrollTop ?? 0;
                    setSelectedLicense(license);
                  }}
                  className="group hover:bg-surface-100 focus-visible:ring-primary-ink dark:hover:bg-surface-700/60 flex w-full items-center gap-2 px-4 py-3 text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1">
                      <p className="text-surface-800 dark:text-surface-200 truncate font-mono text-sm">
                        {license.name}
                      </p>
                      <span className="text-surface-500 dark:text-surface-400 shrink-0 text-xs">
                        ({license.ecosystem})
                      </span>
                    </div>
                    <p className="text-surface-500 dark:text-surface-400 mt-0.5 text-xs">
                      v{license.version} · {license.license}
                    </p>
                  </div>
                  <ChevronRight
                    aria-hidden="true"
                    className="text-surface-500 dark:text-surface-400 h-4 w-4 shrink-0"
                  />
                </button>
              ))
            ) : (
              <p className="text-surface-500 dark:text-surface-400 px-4 py-8 text-center text-sm">
                No dependencies match “{searchQuery}”.
              </p>
            )}
          </div>
        </>
      )}
    </ModalWrapper>
  );
};
