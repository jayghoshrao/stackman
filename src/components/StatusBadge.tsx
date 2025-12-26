import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'running' | 'stopped' | 'partial';
}

export function StatusBadge({ status }: StatusBadgeProps) {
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
      <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
        {status}
      </span>
    </div>
  );
}
