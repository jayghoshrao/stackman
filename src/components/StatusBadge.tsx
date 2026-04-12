import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'running' | 'stopped' | 'partial';
  textHidden?: boolean;
}

export function StatusBadge({ status, textHidden = false }: StatusBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          'status-dot',
          status === 'running' && 'status-running',
          status === 'stopped' && 'status-stopped',
          status === 'partial' && 'status-pending'
        )}
      />
      <span className={cn(
        'text-xs font-mono text-muted-foreground uppercase tracking-wider',
        textHidden && 'hidden sm:inline'
      )}>
        {status}
      </span>
    </div>
  );
}
