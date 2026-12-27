import Info from 'lucide-react/icons/info';
import { SERVER_TYPE_OPTIONS } from '$constants/settings';
import type { ServerType } from '$types/account';

interface ServerTypeDescriptionBannerProps {
  serverType: ServerType;
}

export const ServerTypeDescriptionBanner = ({ serverType }: ServerTypeDescriptionBannerProps) => {
  const option = SERVER_TYPE_OPTIONS.find((o) => o.value === serverType);
  if (!option?.description) return null;

  return (
    <div className="border-semantic-info/30 bg-semantic-info/10 text-surface-700 dark:text-surface-300 flex items-start gap-2 rounded-lg border p-3 text-xs">
      <Info className="text-semantic-info mt-px size-3.5 shrink-0" />
      <div className="min-w-0">
        <span className="block">{option.description}</span>
        {option.homepageUrl && (
          <span className="mt-1 block">
            <a
              href={option.homepageUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-2 hover:opacity-80"
            >
              Learn more about {option.label}
            </a>
            .
          </span>
        )}
      </div>
    </div>
  );
};
