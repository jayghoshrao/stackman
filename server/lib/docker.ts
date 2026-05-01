import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';
import { checkForUpdate } from './updates.js';

const execAsync = promisify(exec);

const STACKS_ROOT = process.env.STACKS_ROOT || path.join(process.env.HOME!, 'docker');

export interface ServiceInfo {
  name: string;
  image: string;
  currentTag: string;
  state: string;
  repoUrl?: string;
}

export interface StackInfo {
  id: string;
  name: string;
  path: string;
  status: 'running' | 'stopped' | 'partial';
  services: ServiceInfo[];
  hasUpdates: boolean;
  lastChecked: string;
  repoUrl?: string;
}

function findStackDirs(): string[] {
  const dirs: string[] = [];
  try {
    const entries = fs.readdirSync(STACKS_ROOT, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('__')) continue;
      const stackDir = path.join(STACKS_ROOT, entry.name);
      const composeFile = path.join(stackDir, 'docker-compose.yml');
      if (fs.existsSync(composeFile)) {
        dirs.push(stackDir);
      }
    }
  } catch (err) {
    console.error('Error reading STACKS_ROOT:', err);
  }
  return dirs.sort();
}

function parseComposePs(output: string): Array<{ Service: string; Image: string; State: string; Status: string }> {
  const trimmed = output.trim();
  if (!trimmed) return [];
  try {
    // Try parsing as JSON array
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed;
    return [parsed];
  } catch {
    // Try NDJSON (one JSON object per line)
    const lines = trimmed.split('\n').filter(l => l.trim());
    const results = [];
    for (const line of lines) {
      try {
        results.push(JSON.parse(line));
      } catch {
        // skip malformed lines
      }
    }
    return results;
  }
}

function deriveStatus(services: Array<{ State: string }>): 'running' | 'stopped' | 'partial' {
  if (services.length === 0) return 'stopped';
  const runningCount = services.filter(s => s.State?.toLowerCase() === 'running').length;
  if (runningCount === 0) return 'stopped';
  if (runningCount === services.length) return 'running';
  return 'partial';
}

function parseImageTag(image: string): { image: string; tag: string } {
  const lastColon = image.lastIndexOf(':');
  if (lastColon === -1) return { image, tag: 'latest' };
  const tag = image.slice(lastColon + 1);
  const img = image.slice(0, lastColon);
  return { image: img, tag };
}

async function resolveGithubRepo(image: string, tag: string): Promise<string | null> {
  // Stage 1: docker inspect for org.opencontainers.image.source label (authoritative)
  try {
    const imageRef = `${image}:${tag}`;
    const { stdout } = await execAsync(
      `docker inspect --format '{{index .Config.Labels "org.opencontainers.image.source"}}' "${imageRef}"`,
      { timeout: 5000 }
    );
    const url = stdout.trim();
    if (url && url.startsWith('https://github.com/')) {
      return url.replace(/\.git$/, '');
    }
  } catch {
    // image not inspectable or label absent; fall through
  }

  // Stage 2: parse known registry patterns as fallback
  const ghcrMatch = image.match(/^ghcr\.io\/([^/]+)\/([^/:]+)/);
  if (ghcrMatch) {
    return `https://github.com/${ghcrMatch[1]}/${ghcrMatch[2]}`;
  }

  const lscrMatch = image.match(/^lscr\.io\/linuxserver\/([^/:]+)/);
  if (lscrMatch) {
    return `https://github.com/linuxserver/docker-${lscrMatch[1]}`;
  }

  return null;
}

export async function getStackInfo(stackDir: string): Promise<StackInfo> {
  const name = path.basename(stackDir);
  let services: ServiceInfo[] = [];
  let status: 'running' | 'stopped' | 'partial' = 'stopped';

  try {
    const { stdout, stderr } = await execAsync('docker compose ps --all --format json', {
      cwd: stackDir,
      timeout: 15000,
    });
    if (stderr) console.error(`[${name}] docker compose ps stderr:`, stderr);
    const raw = parseComposePs(stdout);
    const parsed = raw.map(s => {
      const { image, tag } = parseImageTag(s.Image || '');
      return { raw: s, image, tag };
    });
    const [repoUrls, updateFlags] = await Promise.all([
      Promise.all(parsed.map(({ image, tag }) => resolveGithubRepo(image, tag))),
      Promise.all(parsed.map(({ image, tag }) => checkForUpdate(image, tag))),
    ]);
    services = parsed.map(({ raw: s, image, tag }, i) => ({
      name: s.Service || s.Name || 'unknown',
      image,
      currentTag: tag,
      state: s.State || 'unknown',
      hasUpdate: updateFlags[i],
      ...(repoUrls[i] ? { repoUrl: repoUrls[i]! } : {}),
    }));
    status = deriveStatus(raw);
  } catch (err) {
    console.error(`[${name}] Failed to run docker compose ps:`, err);
  }

  // Manual override: stackman.json in the stack directory takes precedence
  let stackRepoUrl = services.find(s => s.repoUrl)?.repoUrl;
  try {
    const overridePath = path.join(stackDir, 'stackman.json');
    const raw = fs.readFileSync(overridePath, 'utf8');
    const override = JSON.parse(raw);
    if (typeof override.repoUrl === 'string') {
      stackRepoUrl = override.repoUrl;
    }
  } catch {
    // no override file; ignore
  }

  return {
    id: name,
    name,
    path: stackDir,
    status,
    services,
    hasUpdates: false,
    lastChecked: new Date().toISOString(),
    ...(stackRepoUrl ? { repoUrl: stackRepoUrl } : {}),
    hasUpdates: services.some(s => s.hasUpdate === true),
  };
}

export async function getAllStacks(): Promise<StackInfo[]> {
  const stackDirs = findStackDirs();
  const results = await Promise.all(stackDirs.map(d => getStackInfo(d)));
  return results;
}
