import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { User, Eye, Lock, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

interface LogCardProps {
  log: any; // Type this properly later
}

export default function LogCard({ log }: LogCardProps) {
  const locale = getServerLocale();
  const isProfit = log.pnl > 0;
  
  return (
    <Link href={`/log/${log.id}`} className="block group">
      <Card className="group relative h-full border-border bg-panel transition-colors hover:border-red">
        {log.outcome !== 'pending' && log.outcome && (
          <div className={cn(
            'absolute right-4 top-4 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
            log.outcome === 'loss' ? 'border-red text-red' : 'border-border text-muted'
          )}>
            {log.outcome === 'win'
              ? t(locale, '승', 'Win')
              : log.outcome === 'loss'
                ? t(locale, '패', 'Loss')
                : t(locale, '본전', 'Breakeven')}
          </div>
        )}

        <div className="mb-4 flex items-start justify-between">
          <div className="flex-1 min-w-0 mr-4">
            <h3 className="truncate font-display text-lg font-bold text-text transition-colors group-hover:text-red">
              {log.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge>{log.asset_symbol}</Badge>
              <Badge className="capitalize">{log.strategy_slug?.replace('-', ' ')}</Badge>
              {log.visibility === 'private' && (
                <span className="inline-flex items-center text-xs text-muted">
                  <Lock className="w-3 h-3 mr-1" /> {t(locale, '비공개', 'Private')}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end text-right">
             <span className="mb-1 text-xs text-muted">
               {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
             </span>
             {typeof log.pnl === 'number' && log.pnl !== 0 && (
               <span className={cn(
                 'tabular flex items-center text-sm font-bold',
                 isProfit ? 'text-text' : 'text-red'
               )}>
                 {isProfit ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                 ${Math.abs(log.pnl).toFixed(2)}
               </span>
             )}
          </div>
        </div>
        
        <p className="mb-4 line-clamp-2 text-sm text-muted">
          {log.thesis}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
          <div className="flex items-center">
            {log.profiles?.avatar_url ? (
              <img className="h-6 w-6 rounded-full ring-1 ring-border" src={log.profiles.avatar_url} alt="" />
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-panel2 ring-1 ring-border">
                <User className="h-3 w-3 text-muted" />
              </div>
            )}
            <span className="ml-2 text-xs font-medium text-muted">
              {log.profiles?.username || t(locale, '알 수 없음', 'Unknown')}
            </span>
          </div>
          
          <div className="tabular flex items-center text-xs text-muted">
            <Eye className="w-3 h-3 mr-1" />
            {log.view_count || 0}
          </div>
        </div>
      </Card>
    </Link>
  );
}
