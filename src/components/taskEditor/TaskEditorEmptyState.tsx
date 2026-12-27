import type { ReactNode } from 'react';

interface TaskEditorEmptyStateProps {
  icon: ReactNode;
  children: ReactNode;
  title?: string;
}

export const TaskEditorEmptyState = ({ icon, children, title }: TaskEditorEmptyStateProps) => {
  return (
    <div
      className="border-surface-400 text-surface-500 dark:border-surface-700 dark:text-surface-500 flex w-full cursor-not-allowed items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-sm"
      title={title}
    >
      {icon}
      {children}
    </div>
  );
};
