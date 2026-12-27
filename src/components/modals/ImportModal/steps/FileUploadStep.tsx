import { open } from '@tauri-apps/plugin-dialog';
import { readTextFile } from '@tauri-apps/plugin-fs';
import CircleAlert from 'lucide-react/icons/circle-alert';
import FileText from 'lucide-react/icons/file-text';
import TriangleAlert from 'lucide-react/icons/triangle-alert';
import Upload from 'lucide-react/icons/upload';
import X from 'lucide-react/icons/x';
import { type DragEvent, type KeyboardEvent, type MouseEvent, useState } from 'react';
import { LoadingSpinner } from '$components/LoadingSpinner';

interface FileUploadStepProps {
  fileName: string;
  isDraggingOver: boolean;
  onFileSelect: (file: File) => Promise<void>;
  onReset: () => void;
  onDrop: (e: DragEvent) => void;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onFileError?: (message: string) => void;
  error: string;
  parseErrors: string[];
}

export const FileUploadStep = ({
  fileName,
  isDraggingOver,
  onFileSelect,
  onReset,
  onDrop,
  onDragEnter,
  onDragLeave,
  onFileError,
  error,
  parseErrors,
}: FileUploadStepProps) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleClick = async () => {
    setIsProcessing(true);
    try {
      const selectedPath = await open({
        title: 'Import Tasks',
        multiple: false,
        filters: [{ name: 'Task files', extensions: ['ics', 'ical', 'json'] }],
      });

      if (!selectedPath || Array.isArray(selectedPath)) return;

      const content = await readTextFile(selectedPath);
      const fileName = selectedPath.split(/[\\/]/).pop() || selectedPath;
      await onFileSelect(new File([content], fileName));
    } catch {
      onFileError?.('Failed to read file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      void handleClick();
    }
  };

  const handleRemoveFile = (e: MouseEvent) => {
    e.stopPropagation();
    onReset();
  };

  const getFileIcon = () => {
    if (!fileName) return null;
    // could extend with different icons per file type based on extension
    return <FileText className="h-5 w-5" />;
  };

  const handleDragLeave = (e: DragEvent) => {
    // only trigger leave if we're actually leaving the drop zone
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
      onDragLeave();
    }
  };

  return (
    <div className="flex min-h-full flex-col gap-3">
      {/* biome-ignore lint/a11y/useSemanticElements: drop zone requires div for drag-drop functionality */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDrop={onDrop}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          // show copy cursor when dragging over drop zone
          if (e.dataTransfer) {
            e.dataTransfer.dropEffect = 'copy';
          }
        }}
        onDragEnter={onDragEnter}
        onDragLeave={handleDragLeave}
        className={`focus-visible:ring-primary-ink dark:focus-visible:ring-offset-surface-800 relative flex flex-1 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 ${
          isDraggingOver
            ? 'border-primary-ink bg-primary-500/10'
            : fileName
              ? 'border-primary-ink bg-primary-500/5'
              : 'border-surface-300 bg-surface-50/60 hover:border-primary-ink hover:bg-surface-50 dark:border-surface-600 dark:bg-surface-700/30 dark:hover:border-primary-400 dark:hover:bg-surface-700/50'
        }`}
      >
        {isProcessing ? (
          <div className="pointer-events-none flex flex-col items-center gap-2">
            <LoadingSpinner className="text-primary-ink h-8 w-8" />
            <p className="text-surface-600 dark:text-surface-400 text-sm">Reading file...</p>
          </div>
        ) : fileName ? (
          <div className="pointer-events-none flex items-center justify-center gap-3">
            <div className="border-surface-300 dark:border-surface-700 dark:bg-surface-800 flex items-center gap-2 rounded-lg border bg-white px-3 py-2 shadow-xs">
              <span className="text-primary-ink">{getFileIcon()}</span>
              <span className="text-surface-700 dark:text-surface-300 max-w-50 truncate text-sm font-medium">
                {fileName}
              </span>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="text-surface-500 hover:bg-surface-100 hover:text-surface-700 focus-visible:ring-primary-ink dark:text-surface-400 dark:hover:bg-surface-700 dark:hover:text-surface-200 pointer-events-auto rounded-sm p-1 outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-inset"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className={`pointer-events-none mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg transition-colors ${
                isDraggingOver
                  ? 'bg-primary-500/15 text-primary-ink'
                  : 'bg-surface-100 text-surface-500 dark:bg-surface-700 dark:text-surface-400'
              }`}
            >
              <Upload className="h-6 w-6" />
            </div>
            <div className="pointer-events-none space-y-1">
              <p className="text-surface-700 dark:text-surface-300 text-sm font-medium">
                {isDraggingOver ? 'Drop file here' : 'Drop a file here, or click to browse'}
              </p>
              <p className="text-surface-500 dark:text-surface-400 text-xs">
                Supports .ics, .ical, .json, and Tasks.org backup files
              </p>
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="border-semantic-error/30 bg-semantic-error/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border p-3 text-sm">
          <CircleAlert className="text-semantic-error mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {parseErrors.length > 0 && (
        <div className="border-semantic-warning/30 bg-semantic-warning/10 text-surface-700 dark:text-surface-300 rounded-lg border p-3 text-sm">
          <div className="flex items-start gap-2">
            <TriangleAlert className="text-semantic-warning mt-0.5 size-4 shrink-0" />
            <div className="space-y-1">
              <p className="font-medium">Some items couldn't be parsed:</p>
              <ul className="space-y-0.5 text-xs opacity-80">
                {parseErrors.slice(0, 3).map((err) => (
                  <li key={err}>• {err}</li>
                ))}
                {parseErrors.length > 3 && <li>• ...and {parseErrors.length - 3} more</li>}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
