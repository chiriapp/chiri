import { openUrl } from '@tauri-apps/plugin-opener';
import Link from 'lucide-react/icons/link';
import { TaskItemBadge } from '$components/taskItem/badges/TaskItemBadge';

export const TaskItemURLBadge = ({
  url,
  readOnly = false,
}: {
  url: string;
  readOnly?: boolean;
}) => (
  <TaskItemBadge
    tone="primary"
    tooltip={readOnly ? `Link: ${url}` : `Open link: ${url}`}
    onClick={
      readOnly
        ? undefined
        : (e) => {
            e.stopPropagation();
            openUrl(url);
          }
    }
  >
    <Link className="h-3 w-3" />
    URL
  </TaskItemBadge>
);
