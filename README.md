# Stackman

A self-hosted Docker Compose stack management dashboard. Monitors running stacks, checks for image updates, and lets you start/stop/restart services from a web UI.

## Features

- Lists all Docker Compose stacks under a configurable root directory
- Shows per-service status (running / stopped / partial)
- Detects available image updates by comparing local digests against registry manifests
- Pin services to prevent accidental updates
- Start, stop, restart, pull, and update stacks from the UI
- Links to GitHub release pages for images that publish OCI source labels

## Development

Requires Docker (used to run Node/npm — there is no local npm requirement).

```bash
# Install dependencies and start dev servers (Vite on :8080, Express on :3001)
docker run --rm -v $(pwd):/app -w /app node:22-bookworm-slim npm install
npm run dev   # if Node is available locally, or run inside a container
```

The Vite dev server proxies API requests to the Express server. Both must be running for the full app to work in development.

## Building

```bash
# Production build (frontend + bundled server)
npm run build

# Frontend only
npm run build:dev

# Server bundle only
npm run build:server
```

`npm run build` produces:
- `dist/` — compiled frontend assets (served as static files)
- `dist/server.cjs` — self-contained Express server bundle (no node_modules needed at runtime)

## Running in production

```bash
NODE_ENV=production node dist/server.cjs
```

Or via Docker:

```bash
docker build -t stackman .
docker run -d \
  -p 3001:3001 \
  -e STACKS_ROOT=/stacks \
  -e SCRIPTS_DIR=/stacks/__scripts__ \
  -v /path/to/docker:/stacks \
  -v /var/run/docker.sock:/var/run/docker.sock \
  stackman
```

### Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | HTTP port the server listens on |
| `STACKS_ROOT` | `~/docker` | Root directory containing stack subdirectories |
| `SCRIPTS_DIR` | `$STACKS_ROOT/__scripts__` | Directory containing the `stack` shell script |
| `NODE_ENV` | — | Set to `production` to enable static frontend serving |

### Docker GID

The container needs access to the Docker socket. Pass the host's docker group GID at build time so permissions align:

```bash
docker build --build-arg DOCKER_GID=$(getent group docker | cut -d: -f3) -t stackman .
```

## Stack discovery

Stackman scans `STACKS_ROOT` for subdirectories containing a `docker-compose.yml`. Directories prefixed with `__` (e.g. `__scripts__`, `__staging__`) are excluded.

Each stack directory may optionally contain a `stackman.json` to override metadata:

```json
{
  "repoUrl": "https://github.com/owner/repo"
}
```

## Architecture

```
src/          # React frontend (Vite + shadcn-ui)
server/       # Express API server (TypeScript)
  index.ts    # Entry point — serves API + static frontend in production
  routes/     # API route handlers
  lib/        # docker.ts, updates.ts, pins.ts
dist/         # Build output (git-ignored)
  *.js/css    # Frontend assets
  server.cjs  # Bundled server (esbuild output, no node_modules)
```

The server is bundled at build time with esbuild into a single CJS file. The runtime container has no `node_modules`, no npm, and no TypeScript tooling — only Node.js and the `dist/` directory.
