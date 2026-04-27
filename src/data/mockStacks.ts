import { DockerStack } from '@/types/stack';

export const mockStacks: DockerStack[] = [
  {
    id: '1',
    name: 'media-server',
    path: '/opt/stacks/media-server',
    status: 'running',
    lastChecked: new Date(),
    hasUpdates: true,
    repoUrl: 'https://github.com/linuxserver/docker-plex',
    services: [
      { name: 'plex', image: 'linuxserver/plex', currentTag: 'latest', latestTag: 'latest', isPinned: false, hasUpdate: true },
      { name: 'sonarr', image: 'linuxserver/sonarr', currentTag: 'latest', latestTag: 'latest', isPinned: false, hasUpdate: true },
      { name: 'radarr', image: 'linuxserver/radarr', currentTag: '4.3.2', isPinned: true, hasUpdate: false },
    ],
  },
  {
    id: '2',
    name: 'monitoring',
    path: '/opt/stacks/monitoring',
    status: 'running',
    lastChecked: new Date(),
    hasUpdates: false,
    repoUrl: 'https://github.com/prometheus/prometheus',
    services: [
      { name: 'prometheus', image: 'prom/prometheus', currentTag: 'v2.45.0', isPinned: true, hasUpdate: false },
      { name: 'grafana', image: 'grafana/grafana', currentTag: '10.0.0', isPinned: true, hasUpdate: false },
      { name: 'node-exporter', image: 'prom/node-exporter', currentTag: 'v1.6.0', isPinned: true, hasUpdate: false },
    ],
  },
  {
    id: '3',
    name: 'reverse-proxy',
    path: '/opt/stacks/proxy',
    status: 'running',
    lastChecked: new Date(),
    hasUpdates: true,
    repoUrl: 'https://github.com/traefik/traefik',
    services: [
      { name: 'traefik', image: 'traefik', currentTag: 'latest', latestTag: 'v3.0', isPinned: false, hasUpdate: true },
    ],
  },
  {
    id: '4',
    name: 'home-automation',
    path: '/opt/stacks/home',
    status: 'partial',
    lastChecked: new Date(),
    hasUpdates: false,
    repoUrl: 'https://github.com/home-assistant/core',
    services: [
      { name: 'homeassistant', image: 'homeassistant/home-assistant', currentTag: '2024.1.0', isPinned: true, hasUpdate: false },
      { name: 'mosquitto', image: 'eclipse-mosquitto', currentTag: '2.0.18', isPinned: true, hasUpdate: false },
      { name: 'zigbee2mqtt', image: 'koenkk/zigbee2mqtt', currentTag: 'latest', isPinned: false, hasUpdate: false },
    ],
  },
  {
    id: '5',
    name: 'databases',
    path: '/opt/stacks/db',
    status: 'stopped',
    lastChecked: new Date(),
    hasUpdates: false,
    services: [
      { name: 'postgres', image: 'postgres', currentTag: '15-alpine', isPinned: true, hasUpdate: false },
      { name: 'redis', image: 'redis', currentTag: '7-alpine', isPinned: true, hasUpdate: false },
    ],
  },
  {
    id: '6',
    name: 'arr-stack',
    path: '/opt/stacks/arr',
    status: 'running',
    lastChecked: new Date(),
    hasUpdates: true,
    repoUrl: 'https://github.com/linuxserver/docker-prowlarr',
    services: [
      { name: 'prowlarr', image: 'linuxserver/prowlarr', currentTag: 'latest', latestTag: 'latest', isPinned: false, hasUpdate: true },
      { name: 'bazarr', image: 'linuxserver/bazarr', currentTag: 'latest', latestTag: 'latest', isPinned: false, hasUpdate: false },
      { name: 'lidarr', image: 'linuxserver/lidarr', currentTag: '1.0.2', isPinned: true, hasUpdate: false },
    ],
  },
];
