import { useState, useMemo } from 'react';
import { Header } from '@/components/Header';
import { StackList } from '@/components/StackList';
import { mockStacks } from '@/data/mockStacks';
import { toast } from 'sonner';

const Index = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stacks] = useState(mockStacks);

  const updateCount = useMemo(() => {
    return stacks.reduce((count, stack) => {
      return count + stack.services.filter(s => s.hasUpdate && !s.isPinned).length;
    }, 0);
  }, [stacks]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsRefreshing(false);
    toast.success('Update check complete', {
      description: `Found ${updateCount} available updates`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        stackCount={stacks.length}
        updateCount={updateCount}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      
      <main className="container max-w-5xl mx-auto px-4 py-6">
        <StackList stacks={stacks} />
      </main>

      <footer className="border-t border-border mt-auto">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <p className="text-xs text-muted-foreground font-mono text-center">
            Last checked: {new Date().toLocaleString()}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
