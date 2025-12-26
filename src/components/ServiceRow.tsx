import { DockerService } from '@/types/stack';
import { UpdateButton } from './UpdateButton';
import { cn } from '@/lib/utils';

interface ServiceRowProps {
  service: DockerService;
  onUpdate?: () => void;
}

export function ServiceRow({ service, onUpdate }: ServiceRowProps) {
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
        
        <UpdateButton
          hasUpdate={service.hasUpdate}
          isPinned={service.isPinned}
          onUpdate={onUpdate}
        />
      </div>
    </div>
  );
}
