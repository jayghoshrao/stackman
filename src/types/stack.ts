export interface DockerService {
  name: string;
  image: string;
  currentTag: string;
  latestTag?: string;
  isPinned: boolean;
  hasUpdate?: boolean;
  state?: string;
  repoUrl?: string;
}

export interface DockerStack {
  id: string;
  name: string;
  path: string;
  status: 'running' | 'stopped' | 'partial';
  services: DockerService[];
  hasUpdates: boolean;
  lastChecked: string | Date;
  repoUrl?: string;
}
