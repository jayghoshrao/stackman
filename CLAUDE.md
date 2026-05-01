# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Stackman is a Docker stack management dashboard built with React, TypeScript, Vite, and shadcn-ui. It provides a UI for monitoring Docker Compose stacks, checking for service updates, and managing container versions.

## Development Commands

```bash
# Install dependencies (no local npm — run inside a container if needed)
docker run --rm -v $(pwd):/app -w /app node:22-bookworm-slim npm install

# Start dev servers: Express on :3001, Vite on :8080
npm run dev

# Build for production (frontend + server bundle)
npm run build

# Frontend only
npm run build:dev

# Server bundle only (esbuild → dist/server.cjs)
npm run build:server

# Run production build locally
npm run start   # NODE_ENV=production node dist/server.cjs

# Lint the codebase
npm run lint

# Preview production frontend build (no server)
npm run preview
```

There is no local npm on this machine — use `docker run ... node:22-bookworm-slim npm ...` for any npm operations, or build the Docker image and test inside it.

## Architecture

### Tech Stack

**Frontend** (build-time only, all in `devDependencies`):
- React 18 with TypeScript, built by Vite + SWC
- shadcn-ui (Radix UI primitives) with Tailwind CSS
- React Router v6, React Query, Sonner, Lucide React

**Server** (runtime):
- Express 5 + cors — the only two `dependencies`
- Bundled at build time by esbuild into `dist/server.cjs`
- Runtime container has zero `node_modules`

**Build tooling** (devDependencies): Vite, esbuild, TypeScript, ESLint, tsx (for `npm run dev`)

### Project Structure

```
src/                        # React frontend
├── components/
│   ├── ui/                # shadcn-ui components (auto-generated, avoid edits)
│   ├── Header.tsx
│   ├── StackCard.tsx
│   ├── StackList.tsx
│   ├── ServiceRow.tsx
│   ├── StatusBadge.tsx
│   └── UpdateButton.tsx
├── pages/
│   ├── Index.tsx          # Main dashboard
│   └── NotFound.tsx
├── types/stack.ts         # DockerStack / DockerService interfaces
├── hooks/
├── lib/utils.ts           # cn() classname helper
├── App.tsx
└── main.tsx

server/                     # Express API server
├── index.ts               # Entry point; serves API + static frontend
├── routes/stacks.ts       # Stack CRUD and command endpoints
├── lib/
│   ├── docker.ts          # Stack discovery, compose ps, GitHub URL resolution
│   ├── updates.ts         # Registry digest comparison for update detection
│   └── pins.ts            # Pinned service state (~/.config/stackman/pins.json)
└── tsconfig.json

dist/                       # Build output (git-ignored)
├── assets/                # Frontend JS/CSS
├── index.html
└── server.cjs             # Bundled server — what the container runs
```

### Key Architectural Patterns

**Component Hierarchy**: App.tsx sets up global providers (QueryClient, TooltipProvider, Toaster) and React Router. The Index page renders Header and StackList, which maps over stacks to render StackCard components. Each StackCard contains ServiceRow components.

**Data Model**: The core types are `DockerStack` and `DockerService` (defined in src/types/stack.ts). Stacks contain services, and both track update status, versions, and pinned state.

**Sorting Logic**: StackList.tsx sorts stacks by updates first (hasUpdates), then by status (running > partial > stopped). This ensures stacks needing attention appear first.

**Collapsible UI**: StackCard uses Radix UI's Collapsible component to show/hide service details. Services are only visible when the card is expanded.

**Update Detection**: `server/lib/updates.ts` checks for updates by comparing the local image digest (`docker inspect`) against the remote registry manifest digest via the registry HTTP API. Currently only detects updates for `:latest`-tagged images. Results are cached for 5 minutes. Update buttons exist at both stack level (all unpinned services) and service level. Pinned services are excluded.

**Path Aliases**: `@/` is aliased to `src/` directory (configured in vite.config.ts and tsconfig).

### Adding New Routes

All custom routes must be added in src/App.tsx ABOVE the catch-all `"*"` route:

```tsx
<Route path="/your-route" element={<YourComponent />} />
{/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
<Route path="*" element={<NotFound />} />
```

### Build vs runtime split

All frontend packages (React, Radix UI, Tailwind, etc.) are `devDependencies`. Only `express` and `cors` are in `dependencies`. The server is bundled by esbuild into `dist/server.cjs` — the runtime Docker container copies only `dist/` and runs `node dist/server.cjs` with no npm install step.

`.npmrc` sets `ignore-scripts=true` globally. If a package breaks because it needs a postinstall script, allowlist it there with a comment.

The Dockerfile pins the base image by digest. To update Node.js, get the new digest with:
```bash
docker inspect node:22-bookworm-slim --format '{{index .RepoDigests 0}}'
```
Then update both `FROM` lines in the Dockerfile.

### Working with shadcn-ui Components

The `src/components/ui/` directory contains pre-built components from shadcn-ui. These are generated via the shadcn CLI and should generally not be manually edited. To add new shadcn components, use:

```bash
npx shadcn-ui@latest add <component-name>
```

Refer to components.json for shadcn configuration.

## Task management
use ˋvjaˋ cli tool for task management. The project name is 'stackman'.

List tasks ˋvja ls -o stackman` 
