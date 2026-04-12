import { useState } from 'react';
import { ChevronDown, Folder, RefreshCw } from 'lucide-react';
import { DockerStack } from '@/types/stack';
import { StatusBadge } from './StatusBadge';
import { ServiceRow } from './ServiceRow';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { toast } from 'sonner';
import { useStackCommand } from '@/hooks/useStacks';

interface StackCardProps {
  stack: DockerStack;
}

export function StackCard({ stack }: StackCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutateAsync: runCommand, isPending } = useStackCommand();

  const handleUpdateAll = async () => {
    const toastId = toast.loading(`Updating ${stack.name}…`);
    try {
      await runCommand({ stackName: stack.name, command: 'update' });
      toast.success(`${stack.name} updated`, { id: toastId });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      toast.error(`Update failed: ${message}`, { id: toastId });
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
              <Folder className="h-5 w-5 text-muted-foreground flex-shrink-0" />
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

                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 gap-2 font-mono text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUpdateAll();
                  }}
                  disabled={isPending}
                >
                  <RefreshCw className={cn('h-3.5 w-3.5', isPending && 'animate-spin')} />
                  <span className="hidden sm:inline font-mono text-xs">
                    {isPending ? 'Updating…' : 'Update'}
                  </span>
                </Button>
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
