import { DockerStack } from '@/types/stack';
import { StackCard } from './StackCard';

interface StackListProps {
  stacks: DockerStack[];
}

export function StackList({ stacks }: StackListProps) {
  const sortedStacks = [...stacks].sort((a, b) => {
    // Stacks with updates first
    if (a.hasUpdates && !b.hasUpdates) return -1;
    if (!a.hasUpdates && b.hasUpdates) return 1;
    // Then by status (running first)
    const statusOrder = { running: 0, partial: 1, stopped: 2 };
    return statusOrder[a.status] - statusOrder[b.status];
  });

  return (
    <div className="space-y-3">
      {sortedStacks.map((stack) => (
        <StackCard key={stack.id} stack={stack} />
      ))}
    </div>
  );
}
