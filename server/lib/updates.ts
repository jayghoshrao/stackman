import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const MANIFEST_ACCEPT = [
  'application/vnd.oci.image.index.v1+json',
  'application/vnd.docker.distribution.manifest.list.v2+json',
  'application/vnd.docker.distribution.manifest.v2+json',
].join(',');

interface DigestCacheEntry {
  remoteDigest: string | null;
  checkedAt: number;
}

const digestCache = new Map<string, DigestCacheEntry>();

interface RegistryConfig {
  authUrl: string;
  registryHost: string;
  imagePath: string;
}

function parseImageRef(image: string): RegistryConfig | null {
  // ghcr.io/owner/repo
  const ghcrMatch = image.match(/^ghcr\.io\/(.+)/);
  if (ghcrMatch) {
    return {
      authUrl: `https://ghcr.io/token?service=ghcr.io&scope=repository:${ghcrMatch[1]}:pull`,
      registryHost: 'ghcr.io',
      imagePath: ghcrMatch[1],
    };
  }

  // lscr.io/owner/repo — uses ghcr.io for auth
  const lscrMatch = image.match(/^lscr\.io\/(.+)/);
  if (lscrMatch) {
    return {
      authUrl: `https://ghcr.io/token?service=ghcr.io&scope=repository:${lscrMatch[1]}:pull`,
      registryHost: 'lscr.io',
      imagePath: lscrMatch[1],
    };
  }

  // Any other hostname-prefixed registry (contains dot or port in first segment) — skip
  const firstSegment = image.split('/')[0];
  if (firstSegment.includes('.') || firstSegment.includes(':')) {
    return null;
  }

  // Docker Hub: "repo" (official/library) or "owner/repo"
  const imagePath = image.includes('/') ? image : `library/${image}`;
  return {
    authUrl: `https://auth.docker.io/token?service=registry.docker.io&scope=repository:${imagePath}:pull`,
    registryHost: 'registry-1.docker.io',
    imagePath,
  };
}

async function getAnonymousToken(authUrl: string): Promise<string | null> {
  try {
    const res = await fetch(authUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json() as { token?: string; access_token?: string };
    return data.token ?? data.access_token ?? null;
  } catch {
    return null;
  }
}

async function getRemoteDigest(image: string, tag: string): Promise<string | null> {
  const cacheKey = `${image}:${tag}`;
  const cached = digestCache.get(cacheKey);
  if (cached && Date.now() - cached.checkedAt < CACHE_TTL_MS) {
    return cached.remoteDigest;
  }

  let remoteDigest: string | null = null;
  const config = parseImageRef(image);

  if (config) {
    try {
      const token = await getAnonymousToken(config.authUrl);
      const headers: Record<string, string> = { Accept: MANIFEST_ACCEPT };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const url = `https://${config.registryHost}/v2/${config.imagePath}/manifests/${tag}`;
      const res = await fetch(url, { method: 'HEAD', headers, signal: AbortSignal.timeout(10000) });
      remoteDigest = res.headers.get('docker-content-digest');
    } catch {
      // network error or unsupported registry — leave as null
    }
  }

  digestCache.set(cacheKey, { remoteDigest, checkedAt: Date.now() });
  return remoteDigest;
}

async function getLocalDigest(image: string, tag: string): Promise<string | null> {
  try {
    const { stdout } = await execAsync(
      `docker inspect "${image}:${tag}" --format '{{index .RepoDigests 0}}'`,
      { timeout: 5000 }
    );
    const match = stdout.trim().match(/@(sha256:[a-f0-9]+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export async function checkForUpdate(image: string, tag: string): Promise<boolean> {
  if (tag !== 'latest') return false;

  const [localDigest, remoteDigest] = await Promise.all([
    getLocalDigest(image, tag),
    getRemoteDigest(image, tag),
  ]);

  if (!localDigest || !remoteDigest) return false;
  return localDigest !== remoteDigest;
}
