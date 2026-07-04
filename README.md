# Magical Racing Championship

Phase 1: Foundation - Setup Instructions

## Prerequisites

1. **Install Node.js (v18 or higher)**
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **Install pnpm**
   ```bash
   npm install -g pnpm
   ```
   Or using corepack (Node.js 16.9+):
   ```bash
   corepack enable
   corepack prepare pnpm@8 --activate
   ```

## Installation

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Set up environment variables**
   - Copy `apps/client/.env.example` to `apps/client/.env.local`
   - Fill in your Supabase credentials:
     - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key

3. **Set up Supabase**
   - Create a new project at https://supabase.com
   - Run the SQL schema from `architecture/ARCHITECTURE.md`
   - Enable authentication providers (Email, Google, GitHub) in Supabase dashboard

## Development

1. **Run the development server**
   ```bash
   pnpm dev
   ```

2. **Build the project**
   ```bash
   pnpm build
   ```

3. **Run linting**
   ```bash
   pnpm lint
   ```

4. **Type checking**
   ```bash
   pnpm type-check
   ```

## Phase 1 Deliverables

- [x] Monorepo structure with pnpm workspaces
- [x] Next.js app with TypeScript
- [x] Tailwind CSS configuration
- [x] Supabase integration setup
- [x] Authentication system (email/password + OAuth)
- [x] Basic UI components (Button, Input)
- [x] ESLint and Prettier configuration
- [x] CI/CD pipeline with GitHub Actions
- [x] Environment variable templates

## Project Structure

```
magical-racing-championship/
├── apps/
│   ├── client/              # Next.js frontend
│   └── game-server/         # Node.js WebSocket server (Phase 3)
├── packages/
│   ├── shared-types/        # Shared TypeScript types
│   ├── shared-utils/        # Shared utility functions
│   └── assets/              # Game assets
├── infra/                   # Infrastructure configuration
├── scripts/                 # Build and utility scripts
├── docs/                    # Documentation
└── architecture/            # Architecture documentation
```

## Next Steps

After completing Phase 1 setup, proceed to Phase 2: Database & Core Data.
