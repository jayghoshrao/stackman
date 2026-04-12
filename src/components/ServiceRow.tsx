import { Pin, PinOff } from 'lucide-react';
import { DockerService } from '@/types/stack';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePinService } from '@/hooks/useStacks';
import { toast } from 'sonner';

interface ServiceRowProps {
  service: DockerService;
  stackName: string;
}

export function ServiceRow({ service, stackName }: ServiceRowProps) {
  const { mutateAsync: pinService, isPending } = usePinService();

  const handlePinToggle = async () => {
    try {
      await pinService({ stackName, serviceName: service.name, pinned: !service.isPinned });
    } catch {
      toast.error('Failed to update pin state');
    }
  };

  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-accent/50 transition-colors group">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span className="font-mono text-sm text-foreground truncate">
          {service.name}
        </span>
        <span className="text-xs text-muted-foreground font-mono truncate hidden sm:block">
          {service.image}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'font-mono text-xs px-2 py-0.5 rounded',
              service.isPinned
                ? 'bg-secondary text-secondary-foreground'
                : service.hasUpdate
                ? 'bg-primary/20 text-primary'
                : 'bg-muted text-muted-foreground'
            )}
          >
            {service.currentTag}
          </span>
          {service.hasUpdate && service.latestTag && (
            <>
              <span className="text-muted-foreground text-xs">→</span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-primary/20 text-primary">
                {service.latestTag}
              </span>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className={cn('h-7 w-7', service.isPinned && 'text-primary')}
          onClick={handlePinToggle}
          disabled={isPending}
          title={service.isPinned ? 'Unpin service' : 'Pin service'}
        >
          {service.isPinned ? (
            <Pin className="h-3.5 w-3.5" />
          ) : (
            <PinOff className="h-3.5 w-3.5 opacity-40 group-hover:opacity-100" />
          )}
        </Button>
      </div>
    </div>
  );
}
