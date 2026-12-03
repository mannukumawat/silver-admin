import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title?: string;
  message?: string;
  action?: ReactNode;
}

export const EmptyState = ({
  icon = <Inbox size={40} className="text-gray-300" />,
  title,
  message = 'No data available',
  action,
}: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
      {icon}
      {title && <h3 className="text-base font-semibold text-gray-700">{title}</h3>}
      <p className="text-sm text-gray-400 max-w-xs">{message}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};
