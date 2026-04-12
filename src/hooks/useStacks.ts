import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DockerStack } from '@/types/stack';

async function fetchStacks(): Promise<DockerStack[]> {
  const res = await fetch('/api/stacks');
  if (!res.ok) throw new Error('Failed to fetch stacks');
  return res.json();
}

async function runStackCommand(
  stackName: string,
  command: string,
): Promise<{ success: boolean; stdout: string; stderr: string }> {
  const res = await fetch(`/api/stacks/${encodeURIComponent(stackName)}/command`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command }),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error || 'Command failed'), { data });
  return data;
}

async function setPinState(
  stackName: string,
  serviceName: string,
  pinned: boolean,
): Promise<void> {
  const res = await fetch(
    `/api/stacks/${encodeURIComponent(stackName)}/services/${encodeURIComponent(serviceName)}/pin`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pinned }),
    },
  );
  if (!res.ok) throw new Error('Failed to update pin state');
}

export function useStacks() {
  return useQuery<DockerStack[]>({
    queryKey: ['stacks'],
    queryFn: fetchStacks,
    refetchOnWindowFocus: false,
  });
}

export function useStackCommand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ stackName, command }: { stackName: string; command: string }) =>
      runStackCommand(stackName, command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stacks'] });
    },
  });
}

export function usePinService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      stackName,
      serviceName,
      pinned,
    }: {
      stackName: string;
      serviceName: string;
      pinned: boolean;
    }) => setPinState(stackName, serviceName, pinned),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stacks'] });
    },
  });
}
