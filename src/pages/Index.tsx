import { useQueryClient } from '@tanstack/react-query';
import { Header } from '@/components/Header';
import { StackList } from '@/components/StackList';
import { useStacks } from '@/hooks/useStacks';
import { toast } from 'sonner';

const Index = () => {
  const { data: stacks = [], isLoading, isError, dataUpdatedAt } = useStacks();
  const queryClient = useQueryClient();

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['stacks'] });
    toast.success('Stacks refreshed');
  };

  const updateCount = stacks.reduce((count, stack) => {
    return count + stack.services.filter(s => s.hasUpdate && !s.isPinned).length;
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header
        stackCount={stacks.length}
        updateCount={updateCount}
        onRefresh={handleRefresh}
        isRefreshing={isLoading}
      />

      <main className="container max-w-5xl mx-auto px-4 py-6">
        {isError && (
          <div className="text-center text-muted-foreground py-12 font-mono text-sm">
            Failed to load stacks. Is the backend running?
          </div>
        )}
        {isLoading && !stacks.length && (
          <div className="text-center text-muted-foreground py-12 font-mono text-sm">
            Loading stacks...
          </div>
        )}
        {!isLoading && !isError && stacks.length === 0 && (
          <div className="text-center text-muted-foreground py-12 font-mono text-sm">
            No stacks found in STACKS_ROOT.
          </div>
        )}
        <StackList stacks={stacks} />
      </main>

      <footer className="border-t border-border mt-auto">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <p className="text-xs text-muted-foreground font-mono text-center">
            Last checked:{' '}
            {dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleString() : '—'}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
