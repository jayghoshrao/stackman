import { ArrowUpCircle, Check, Pin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface UpdateButtonProps {
  hasUpdate: boolean;
  isPinned: boolean;
  onUpdate?: () => void;
}

export function UpdateButton({ hasUpdate, isPinned, onUpdate }: UpdateButtonProps) {
  if (isPinned) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground cursor-default hover:bg-transparent"
            disabled
          >
            <Pin className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className="font-mono text-xs">
          Version pinned
        </TooltipContent>
      </Tooltip>
    );
  }

  if (!hasUpdate) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground cursor-default hover:bg-transparent"
            disabled
          >
            <Check className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className="font-mono text-xs">
          Up to date
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          className="h-8 w-8"
          onClick={onUpdate}
        >
          <ArrowUpCircle className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left" className="font-mono text-xs">
        Update available
      </TooltipContent>
    </Tooltip>
  );
}
