import { useState } from 'react';
import { ChevronDown, Folder, Play, Square, RotateCcw, ArrowDownToLine } from 'lucide-react';
import { DockerStack } from '@/types/stack';
import { StatusBadge } from './StatusBadge';
import { ServiceRow } from './ServiceRow';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { useStackCommand } from '@/hooks/useStacks';

function githubOwner(repoUrl: string): string {
  // https://github.com/owner/repo -> owner
  return repoUrl.split('/')[3] ?? '';
}

interface StackCardProps {
  stack: DockerStack;
}

export function StackCard({ stack }: StackCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingCommand, setPendingCommand] = useState<string | null>(null);
  const [iconError, setIconError] = useState(false);
  const { mutateAsync: runCommand } = useStackCommand();

  const handleCommand = async (command: string, label: string) => {
    setPendingCommand(command);
    const toastId = toast.loading(`${label} ${stack.name}…`);
    try {
      await runCommand({ stackName: stack.name, command });
      toast.success(`${stack.name}: ${label.toLowerCase()} done`, { id: toastId });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      toast.error(`${label} failed: ${message}`, { id: toastId });
    } finally {
      setPendingCommand(null);
    }
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div
        className={cn(
          'bg-card border border-border rounded-lg transition-all duration-200',
          isOpen && 'ring-1 ring-primary/20'
        )}
      >
        <CollapsibleTrigger asChild>
          <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-accent/30 transition-colors rounded-lg">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              {stack.repoUrl && !iconError ? (
                <a
                  href={`${stack.repoUrl}/releases`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex-shrink-0"
                >
                  <img
                    src={`https://github.com/${githubOwner(stack.repoUrl)}.png?size=40`}
                    alt={stack.name}
                    className="h-5 w-5 rounded-sm object-cover"
                    onError={() => setIconError(true)}
                  />
                </a>
              ) : (
                <Folder className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              )}
              <div className="min-w-0">
                <h3 className="font-mono font-semibold text-foreground truncate">
                  {stack.name}
                </h3>
                <p className="hidden sm:block text-xs text-muted-foreground font-mono truncate">
                  {stack.path}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
              <StatusBadge status={stack.status} textHidden />

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-xs text-muted-foreground font-mono">
                  {stack.services.length} service{stack.services.length !== 1 ? 's' : ''}
                </span>

                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={(e) => { e.stopPropagation(); handleCommand('up', 'Starting'); }}
                        disabled={pendingCommand !== null}
                      >
                        <Play className={cn('h-3.5 w-3.5', pendingCommand === 'up' && 'animate-pulse')} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="font-mono text-xs">Up</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={(e) => { e.stopPropagation(); handleCommand('down', 'Stopping'); }}
                        disabled={pendingCommand !== null}
                      >
                        <Square className={cn('h-3.5 w-3.5', pendingCommand === 'down' && 'animate-pulse')} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="font-mono text-xs">Down</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={(e) => { e.stopPropagation(); handleCommand('restart', 'Restarting'); }}
                        disabled={pendingCommand !== null}
                      >
                        <RotateCcw className={cn('h-3.5 w-3.5', pendingCommand === 'restart' && 'animate-spin')} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="font-mono text-xs">Restart</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="outline"
                        className={cn('h-8 w-8', stack.hasUpdates && 'border-green-500/50 bg-green-500/20')}
                        onClick={(e) => { e.stopPropagation(); handleCommand('update', 'Updating'); }}
                        disabled={pendingCommand !== null}
                      >
                        <ArrowDownToLine className={cn('h-3.5 w-3.5', pendingCommand === 'update' && 'animate-bounce')} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="font-mono text-xs">Update</TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <ChevronDown
                className={cn(
                  'h-4 w-4 text-muted-foreground transition-transform duration-200',
                  isOpen && 'rotate-180'
                )}
              />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t border-border px-4 py-3 space-y-1">
            {stack.services.map((service) => (
              <ServiceRow
                key={service.name}
                service={service}
                stackName={stack.name}
              />
            ))}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
