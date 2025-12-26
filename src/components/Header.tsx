import { Container, RefreshCw, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface HeaderProps {
  stackCount: number;
  updateCount: number;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function Header({ stackCount, updateCount, onRefresh, isRefreshing }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="container max-w-5xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Container className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="font-mono font-bold text-xl text-foreground">
                dock<span className="text-primary">stack</span>
              </h1>
              <p className="text-xs text-muted-foreground font-mono">
                {stackCount} stacks • {updateCount} updates available
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 font-mono text-xs"
              onClick={onRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Checking...' : 'Check Updates'}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => toast.info('Settings coming soon')}
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
