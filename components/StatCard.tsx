import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import Card from '@/components/ui/Card';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}

export default function StatCard({ title, value, icon: Icon, trend, className }: StatCardProps) {
  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-center justify-between">
        <dt className="text-xs uppercase tracking-wide text-muted">{title}</dt>
        <Icon className="h-4 w-4 text-muted" aria-hidden="true" />
      </div>
      <dd className="mt-3">
        <div className="tabular font-display text-2xl font-bold text-text">{value}</div>
      </dd>
      {trend && (
        <dd className={cn('mt-1 text-xs font-medium', trend.isPositive ? 'text-text' : 'text-red')}>
          {trend.value}
        </dd>
      )}
    </Card>
  );
}
