import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  change?: number;
  icon?: ReactNode;
  iconBg?: string;
  loading?: boolean;
}

export const StatCard = ({ label, value, change, icon, iconBg = 'bg-primary-100', loading }: StatCardProps) => {
  const isPositive = (change ?? 0) > 0;
  const isNeutral = change === 0 || change === undefined;

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 truncate">{label}</p>
          {loading ? (
            <div className="mt-2 h-8 w-24 bg-gray-200 rounded animate-pulse" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
          )}
          {change !== undefined && !loading && (
            <div
              className={clsx(
                'mt-1 flex items-center gap-1 text-xs font-medium',
                isNeutral ? 'text-gray-500' : isPositive ? 'text-green-600' : 'text-red-600',
              )}
            >
              {isNeutral ? (
                <Minus size={12} />
              ) : isPositive ? (
                <TrendingUp size={12} />
              ) : (
                <TrendingDown size={12} />
              )}
              <span>{Math.abs(change).toFixed(1)}% vs last month</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={clsx('p-3 rounded-xl flex-shrink-0', iconBg)}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
