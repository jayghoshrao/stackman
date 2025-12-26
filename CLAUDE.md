# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Stackman is a Docker stack management dashboard built with React, TypeScript, Vite, and shadcn-ui. It provides a UI for monitoring Docker Compose stacks, checking for service updates, and managing container versions.

## Development Commands

```bash
# Install dependencies
npm i

# Start development server (runs on http://[::]:8080)
npm run dev

# Build for production
npm run build

# Build in development mode
npm run build:dev

# Lint the codebase
npm run lint

# Preview production build
npm run preview
```

## Architecture

### Tech Stack
- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite with SWC plugin for fast compilation
- **UI Components**: shadcn-ui (Radix UI primitives) with Tailwind CSS
- **Routing**: React Router v6
- **State Management**: React Query (@tanstack/react-query)
- **Notifications**: Sonner for toast notifications
- **Icons**: Lucide React

### Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # shadcn-ui components (auto-generated, avoid manual edits)
│   ├── Header.tsx      # Main header with refresh button
│   ├── StackCard.tsx   # Collapsible card for each stack
│   ├── StackList.tsx   # List container that sorts stacks
│   ├── ServiceRow.tsx  # Individual service display
│   ├── StatusBadge.tsx # Stack status indicator
│   └── UpdateButton.tsx # Update action button
├── pages/              # Route pages
│   ├── Index.tsx       # Main dashboard page
│   └── NotFound.tsx    # 404 page
├── types/              # TypeScript type definitions
│   └── stack.ts        # DockerStack and DockerService interfaces
├── data/               # Mock/static data
│   └── mockStacks.ts   # Sample Docker stacks for development
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
│   └── utils.ts        # cn() helper for classNames
├── App.tsx             # Root component with providers and routing
└── main.tsx            # Application entry point
```

### Key Architectural Patterns

**Component Hierarchy**: App.tsx sets up global providers (QueryClient, TooltipProvider, Toaster) and React Router. The Index page renders Header and StackList, which maps over stacks to render StackCard components. Each StackCard contains ServiceRow components.

**Data Model**: The core types are `DockerStack` and `DockerService` (defined in src/types/stack.ts). Stacks contain services, and both track update status, versions, and pinned state.

**Sorting Logic**: StackList.tsx sorts stacks by updates first (hasUpdates), then by status (running > partial > stopped). This ensures stacks needing attention appear first.

**Collapsible UI**: StackCard uses Radix UI's Collapsible component to show/hide service details. Services are only visible when the card is expanded.

**Update Flow**: Currently uses mock updates with setTimeout. Update buttons exist at both stack level (update all unpinned services) and service level. Pinned services cannot be updated.

**Path Aliases**: `@/` is aliased to `src/` directory (configured in vite.config.ts and tsconfig).

### Adding New Routes

All custom routes must be added in src/App.tsx ABOVE the catch-all `"*"` route:

```tsx
<Route path="/your-route" element={<YourComponent />} />
{/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
<Route path="*" element={<NotFound />} />
```

### Working with shadcn-ui Components

The `src/components/ui/` directory contains pre-built components from shadcn-ui. These are generated via the shadcn CLI and should generally not be manually edited. To add new shadcn components, use:

```bash
npx shadcn-ui@latest add <component-name>
```

Refer to components.json for shadcn configuration.

### Development Mode Features

In development mode (`npm run dev`), the Lovable component tagger plugin is enabled for enhanced debugging.
