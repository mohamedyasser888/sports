# Magical Racing Championship - Complete Architecture Document

## Project Overview

**Magical Racing Championship** is a production-quality AAA browser-based multiplayer racing game featuring real-time physics, magical abilities, competitive tournaments, and a robust player progression system.

### Core Vision
- Fast-paced magical racing with physics-based gameplay
- Real-time multiplayer with server-authoritative game logic
- Competitive tournament system with leaderboards
- Rich progression system with unlocks and customization
- Cross-browser compatibility with high-performance rendering

---

## Technology Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **UI Library**: React 18+
- **Language**: TypeScript 5+
- **3D Rendering**: React Three Fiber + Three.js
- **Physics Engine**: Rapier Physics (WebAssembly)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion, GSAP
- **State Management**: Zustand + React Query
- **Forms**: React Hook Form + Zod validation

### Backend Services
- **Web Server**: Next.js API Routes
- **Game Server**: Node.js + WebSocket (ws library)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Real-time Database**: Supabase Realtime (for non-critical data)

### DevOps & Infrastructure
- **Deployment**: Vercel (frontend), Railway/DigitalOcean (game server)
- **CI/CD**: GitHub Actions
- **Containerization**: Docker
- **Monitoring**: Sentry (error tracking), Vercel Analytics
- **CDN**: Cloudflare (for static assets)

### Development Tools
- **Package Manager**: pnpm
- **Linting**: ESLint + Prettier
- **Testing**: Vitest + Playwright + Testing Library
- **Type Checking**: TypeScript strict mode
- **Git Hooks**: Husky + lint-staged

---

## Project Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client (Browser)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Next.js    │  │  R3F + Three │  │   Game Loop  │        │
│  │   App Router │  │   Renderer   │  │   Physics    │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ WebSocket (Game State)
                              │ HTTP API (Auth/Data)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Game Server (Node.js)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   WebSocket  │  │   Physics    │  │   Game State │        │
│  │   Server     │  │   Engine     │  │   Manager    │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │     AI       │  │   Collision  │  │   Lag Comp   │        │
│  │   System     │  │   Detection  │  │   Engine     │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ PostgreSQL Client
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Supabase (PostgreSQL)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Users      │  │  Tournaments │  │   Matches    │        │
│  │   Profiles   │  │   Rooms      │  │ Leaderboards │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

### Architectural Principles

1. **Separation of Concerns**: Clear boundaries between game logic, rendering, and networking
2. **Server Authority**: Game state is authoritative on the server, clients are thin
3. **Predictive Client**: Client-side prediction for smooth gameplay
4. **Event-Driven**: Event-based architecture for loose coupling
5. **Scalability**: Horizontal scaling for game servers
6. **Type Safety**: End-to-end TypeScript with shared types

---

## Folder Structure

```
magical-racing-championship/
├── apps/
│   ├── client/                    # Next.js frontend application
│   │   ├── app/
│   │   │   ├── (auth)/            # Auth group layout
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   └── layout.tsx
│   │   │   ├── (game)/            # Game group layout
│   │   │   │   ├── race/
│   │   │   │   ├── lobby/
│   │   │   │   └── layout.tsx
│   │   │   ├── (dashboard)/       # Dashboard group layout
│   │   │   │   ├── profile/
│   │   │   │   ├── tournaments/
│   │   │   │   └── layout.tsx
│   │   │   ├── (admin)/           # Admin group layout
│   │   │   │   ├── users/
│   │   │   │   ├── tournaments/
│   │   │   │   └── layout.tsx
│   │   │   ├── api/               # API routes
│   │   │   │   ├── auth/
│   │   │   │   ├── tournaments/
│   │   │   │   └── matches/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/                # Reusable UI components
│   │   │   ├── game/              # Game-specific components
│   │   │   ├── auth/              # Auth components
│   │   │   └── admin/             # Admin components
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useGame.ts
│   │   │   └── useWebSocket.ts
│   │   ├── lib/
│   │   │   ├── supabase/
│   │   │   ├── game-client/
│   │   │   └── utils/
│   │   ├── stores/
│   │   │   ├── authStore.ts
│   │   │   ├── gameStore.ts
│   │   │   └── uiStore.ts
│   │   ├── styles/
│   │   ├── public/
│   │   └── package.json
│   │
│   └── game-server/               # Node.js WebSocket game server
│       ├── src/
│       │   ├── server/
│       │   │   ├── WebSocketServer.ts
│       │   │   ├── GameServer.ts
│       │   │   └── RoomManager.ts
│       │   ├── game/
│       │   │   ├── physics/
│       │   │   ├── state/
│       │   │   ├── ai/
│       │   │   └── collision/
│       │   ├── networking/
│       │   │   ├── protocols/
│       │   │   ├── lag-compensation/
│       │   │   └── interpolation/
│       │   ├── db/
│       │   │   └── supabase-client.ts
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   ├── shared-types/              # Shared TypeScript types
│   │   ├── src/
│   │   │   ├── game/
│   │   │   ├── networking/
│   │   │   └── database/
│   │   └── package.json
│   │
│   ├── shared-utils/              # Shared utility functions
│   │   ├── src/
│   │   └── package.json
│   │
│   └── assets/                    # Game assets
│       ├── 3d-models/
│       ├── textures/
│       ├── sounds/
│       └── animations/
│
├── infra/
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
│
├── scripts/
│   ├── build-assets.ts
│   ├── migrate-db.ts
│   └── seed-db.ts
│
├── docs/
│   ├── api/
│   ├── architecture/
│   └── deployment/
│
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
└── tsconfig.base.json
```

---

## Database Schema (Supabase)

### Tables

#### users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_banned BOOLEAN DEFAULT FALSE,
  ban_reason TEXT,
  ban_expires_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

#### profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  coins INTEGER DEFAULT 0,
  total_races INTEGER DEFAULT 0,
  total_wins INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_profiles_level ON profiles(level DESC);
CREATE INDEX idx_profiles_xp ON profiles(xp DESC);
```

#### vehicles
```sql
CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  model_url TEXT NOT NULL,
  thumbnail_url TEXT,
  stats JSONB NOT NULL DEFAULT '{
    "speed": 50,
    "acceleration": 50,
    "handling": 50,
    "boost": 50
  }'::jsonb,
  unlock_level INTEGER DEFAULT 1,
  price_coins INTEGER DEFAULT 0,
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_vehicles_unlock_level ON vehicles(unlock_level);
```

#### user_vehicles
```sql
CREATE TABLE user_vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  is_equipped BOOLEAN DEFAULT FALSE,
  customizations JSONB DEFAULT '{}'::jsonb,
  acquired_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, vehicle_id)
);

CREATE INDEX idx_user_vehicles_user_id ON user_vehicles(user_id);
```

#### magical_abilities
```sql
CREATE TABLE magical_abilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon_url TEXT,
  type VARCHAR(50) NOT NULL, -- 'offensive', 'defensive', 'utility'
  cooldown_ms INTEGER NOT NULL,
  duration_ms INTEGER,
  effect JSONB NOT NULL DEFAULT '{}'::jsonb,
  unlock_level INTEGER DEFAULT 1,
  price_coins INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_magical_abilities_type ON magical_abilities(type);
CREATE INDEX idx_magical_abilities_unlock_level ON magical_abilities(unlock_level);
```

#### user_abilities
```sql
CREATE TABLE user_abilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ability_id UUID NOT NULL REFERENCES magical_abilities(id) ON DELETE CASCADE,
  is_equipped BOOLEAN DEFAULT FALSE,
  acquired_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, ability_id)
);

CREATE INDEX idx_user_abilities_user_id ON user_abilities(user_id);
```

#### tracks
```sql
CREATE TABLE tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  model_url TEXT NOT NULL,
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'extreme')),
  lap_count INTEGER DEFAULT 3,
  best_lap_time_ms INTEGER,
  unlock_level INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tracks_difficulty ON tracks(difficulty);
CREATE INDEX idx_tracks_unlock_level ON tracks(unlock_level);
```

#### tournaments
```sql
CREATE TABLE tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  banner_url TEXT,
  track_id UUID NOT NULL REFERENCES tracks(id),
  max_participants INTEGER NOT NULL,
  entry_fee_coins INTEGER DEFAULT 0,
  prize_pool_coins INTEGER DEFAULT 0,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  rules JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tournaments_status ON tournaments(status);
CREATE INDEX idx_tournaments_start_time ON tournaments(start_time);
```

#### tournament_participants
```sql
CREATE TABLE tournament_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tournament_id, user_id)
);

CREATE INDEX idx_tournament_participants_tournament_id ON tournament_participants(tournament_id);
```

#### matches
```sql
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES tournaments(id) ON DELETE SET NULL,
  track_id UUID NOT NULL REFERENCES tracks(id),
  room_id VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_progress', 'completed', 'aborted')),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_matches_tournament_id ON matches(tournament_id);
CREATE INDEX idx_matches_room_id ON matches(room_id);
```

#### match_participants
```sql
CREATE TABLE match_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id),
  final_position INTEGER,
  finish_time_ms INTEGER,
  did_finish BOOLEAN DEFAULT FALSE,
  disconnection_time TIMESTAMP WITH TIME ZONE,
  UNIQUE(match_id, user_id)
);

CREATE INDEX idx_match_participants_match_id ON match_participants(match_id);
CREATE INDEX idx_match_participants_user_id ON match_participants(user_id);
```

#### leaderboards
```sql
CREATE TABLE leaderboards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID REFERENCES tracks(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('best_lap_time', 'most_wins', 'total_races', 'highest_level')),
  period VARCHAR(20) NOT NULL CHECK (period IN ('all_time', 'monthly', 'weekly', 'daily')),
  entries JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(track_id, type, period)
);

CREATE INDEX idx_leaderboards_type ON leaderboards(type);
CREATE INDEX idx_leaderboards_period ON leaderboards(period);
```

#### rooms
```sql
CREATE TABLE rooms (
  id VARCHAR(100) PRIMARY KEY,
  host_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_id UUID NOT NULL REFERENCES tracks(id),
  max_players INTEGER NOT NULL DEFAULT 8,
  current_players INTEGER DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'countdown', 'racing', 'finished')),
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_rooms_host_id ON rooms(host_id);
```

#### room_participants
```sql
CREATE TABLE room_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id VARCHAR(100) NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id UUID NOT NULL REFERENCES vehicles(id),
  is_ready BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(room_id, user_id)
);

CREATE INDEX idx_room_participants_room_id ON room_participants(room_id);
```

#### friends
```sql
CREATE TABLE friends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, friend_id),
  CHECK (user_id != friend_id)
);

CREATE INDEX idx_friends_user_id ON friends(user_id);
CREATE INDEX idx_friends_friend_id ON friends(friend_id);
CREATE INDEX idx_friends_status ON friends(status);
```

#### transactions
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('earned', 'spent', 'refund')),
  amount INTEGER NOT NULL,
  description TEXT,
  related_item_type VARCHAR(50),
  related_item_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
```

#### admin_logs
```sql
CREATE TABLE admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(100) NOT NULL,
  target_type VARCHAR(50),
  target_id UUID,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_admin_logs_admin_id ON admin_logs(admin_id);
CREATE INDEX idx_admin_logs_created_at ON admin_logs(created_at DESC);
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_abilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Users can only read their own data
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Public read access for game content
CREATE POLICY "Public read access to vehicles" ON vehicles
  FOR SELECT USING (true);

CREATE POLICY "Public read access to tracks" ON tracks
  FOR SELECT USING (true);

CREATE POLICY "Public read access to abilities" ON magical_abilities
  FOR SELECT USING (true);

-- Users can only see their owned items
CREATE POLICY "Users can view own vehicles" ON user_vehicles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own abilities" ON user_abilities
  FOR SELECT USING (auth.uid() = user_id);

-- Tournament visibility
CREATE POLICY "Public read access to tournaments" ON tournaments
  FOR SELECT USING (true);

-- Leaderboards are public
CREATE POLICY "Public read access to leaderboards" ON leaderboards
  FOR SELECT USING (true);
```

---

## Multiplayer Architecture

### Game Server Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    WebSocket Server (Node.js)                │
├─────────────────────────────────────────────────────────────┤
│  Connection Manager                                         │
│  - Handle WebSocket connections                              │
│  - Authentication verification                              │
│  - Rate limiting                                            │
│  - Connection health monitoring                              │
├─────────────────────────────────────────────────────────────┤
│  Room Manager                                                │
│  - Create/destroy rooms                                     │
│  - Player join/leave logic                                  │
│  - Room state management                                    │
│  - Matchmaking logic                                        │
├─────────────────────────────────────────────────────────────┤
│  Game State Manager                                          │
│  - Authoritative game state                               │
│  - State snapshots                                          │
│  - Delta compression                                        │
│  - State synchronization                                    │
├─────────────────────────────────────────────────────────────┤
│  Physics Engine                                              │
│  - Rapier Physics integration                               │
│  - Server-side physics simulation                           │
│  - Collision detection                                      │
│  - Physics state broadcasting                               │
├─────────────────────────────────────────────────────────────┤
│  AI System                                                   │
│  - Bot behavior logic                                       │
│  - Pathfinding                                              │
│  - Difficulty scaling                                       │
│  - AI state synchronization                                 │
├─────────────────────────────────────────────────────────────┤
│  Lag Compensation System                                     │
│  - Client input prediction                                  │
│  - Server reconciliation                                    │
│  - Entity interpolation                                      │
│  - Rollback & replay                                        │
├─────────────────────────────────────────────────────────────┤
│  Network Protocol                                            │
│  - Message serialization (binary)                           │
│  - Message prioritization                                   │
│  - Reliable vs unreliable delivery                          │
│  - Bandwidth optimization                                  │
└─────────────────────────────────────────────────────────────┘
```

### Network Protocol

#### Message Types

```typescript
// Client → Server messages
enum ClientMessageType {
  // Connection
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',
  PING = 'ping',
  
  // Room
  JOIN_ROOM = 'join_room',
  LEAVE_ROOM = 'leave_room',
  READY_UP = 'ready_up',
  
  // Game
  PLAYER_INPUT = 'player_input',
  USE_ABILITY = 'use_ability',
  REQUEST_RESPAWN = 'request_respawn',
  
  // Sync
  REQUEST_STATE = 'request_state',
  ACKNOWLEDGE_SNAPSHOT = 'acknowledge_snapshot'
}

// Server → Client messages
enum ServerMessageType {
  // Connection
  CONNECTED = 'connected',
  DISCONNECTED = 'disconnected',
  PONG = 'pong',
  ERROR = 'error',
  
  // Room
  ROOM_JOINED = 'room_joined',
  ROOM_LEFT = 'room_left',
  PLAYER_JOINED = 'player_joined',
  PLAYER_LEFT = 'player_left',
  PLAYER_READY = 'player_ready',
  ROOM_UPDATED = 'room_updated',
  COUNTDOWN_STARTED = 'countdown_started',
  COUNTDOWN_TICK = 'countdown_tick',
  
  // Game
  GAME_STARTED = 'game_started',
  GAME_ENDED = 'game_ended',
  STATE_SNAPSHOT = 'state_snapshot',
  STATE_DELTA = 'state_delta',
  PLAYER_STATE = 'player_state',
  COLLISION_EVENT = 'collision_event',
  ABILITY_USED = 'ability_used',
  OBACLE_SPAWNED = 'obstacle_spawned',
  OBACLE_DESTROYED = 'obstacle_destroyed',
  
  // Sync
  INITIAL_STATE = 'initial_state',
  LATEST_SNAPSHOT = 'latest_snapshot'
}
```

#### Message Structure

```typescript
interface NetworkMessage {
  type: ClientMessageType | ServerMessageType;
  timestamp: number;
  sequence: number;
  data: unknown;
}

interface PlayerInputMessage extends NetworkMessage {
  type: ClientMessageType.PLAYER_INPUT;
  data: {
    inputId: number;
    throttle: number; // -1 to 1
    steering: number; // -1 to 1
    brake: boolean;
    boost: boolean;
    ability: number | null;
  };
}

interface StateSnapshotMessage extends NetworkMessage {
  type: ServerMessageType.STATE_SNAPSHOT;
  data: {
    snapshotId: number;
    tick: number;
    players: PlayerState[];
    obstacles: ObstacleState[];
    projectiles: ProjectileState[];
  };
}
```

### Lag Compensation Strategy

1. **Client-Side Prediction**
   - Clients predict their own movement locally
   - Send input to server with timestamp
   - Smooth visual feedback

2. **Server Reconciliation**
   - Server processes inputs in order
   - Runs authoritative physics
   - Sends corrections when prediction fails

3. **Entity Interpolation**
   - Clients interpolate other players' positions
   - 100ms delay for smooth rendering
   - Extrapolation for packet loss

4. **Snapshot System**
   - Server sends full state snapshots at 20Hz
   - Delta compression between snapshots
   - Client acknowledges receipt

### Server-Side Physics

```typescript
// Physics configuration
const PHYSICS_CONFIG = {
  tickRate: 60, // 60 physics ticks per second
  fixedTimeStep: 1 / 60,
  maxSubSteps: 8,
  gravity: { x: 0, y: -9.81, z: 0 },
  solverIterations: 8
};

// Physics state synchronization
interface PhysicsState {
  tick: number;
  bodies: {
    id: string;
    position: Vector3;
    rotation: Quaternion;
    velocity: Vector3;
    angularVelocity: Vector3;
  }[];
}
```

### Room Management

```typescript
interface Room {
  id: string;
  hostId: string;
  trackId: string;
  maxPlayers: number;
  players: Map<string, Player>;
  status: 'lobby' | 'countdown' | 'racing' | 'finished';
  settings: RoomSettings;
  gameState: GameState | null;
  createdAt: number;
}

interface Player {
  id: string;
  userId: string;
  username: string;
  vehicleId: string;
  isReady: boolean;
  connection: WebSocket;
  lastInputTime: number;
  inputBuffer: PlayerInput[];
}
```

### Scaling Strategy

1. **Horizontal Scaling**
   - Multiple game server instances
   - Load balancer distributes connections
   - Redis for cross-server room discovery

2. **Room Sharding**
   - Each room handled by single server
   - Room migration for load balancing
   - Graceful handoff during migration

3. **Auto-Scaling**
   - Scale based on active rooms
   - Pre-warm instances during peak hours
   - Scale down during low traffic

---

## Asset Pipeline

### Asset Organization

```
assets/
├── 3d-models/
│   ├── vehicles/
│   │   ├── basic-kart/
│   │   │   ├── model.glb
│   │   │   ├── textures/
│   │   │   └── animations/
│   │   └── ...
│   ├── tracks/
│   │   ├── forest-circuit/
│   │   │   ├── track.glb
│   │   │   ├── textures/
│   │   │   └── collision.glb
│   │   └── ...
│   ├── characters/
│   └── props/
├── textures/
│   ├── vehicles/
│   ├── tracks/
│   ├── ui/
│   └── effects/
├── sounds/
│   ├── music/
│   ├── sfx/
│   │   ├── engine/
│   │   ├── collision/
│   │   └── abilities/
│   └── voice/
├── animations/
│   ├── vehicles/
│   └── characters/
└── ui/
    ├── icons/
    ├── logos/
    └── backgrounds/
```

### Asset Processing Pipeline

1. **3D Models**
   - Source: Blender/FBX files
   - Processing: glTF-Transform for optimization
   - Compression: Draco geometry compression
   - LOD generation: Multiple detail levels
   - Output: GLB files with embedded textures

2. **Textures**
   - Source: PNG/PSD files
   - Processing: Texture compression (ASTC, BC7)
   - Mipmap generation
   - Atlas creation for UI
   - Output: Compressed texture formats

3. **Audio**
   - Source: WAV files
   - Processing: Compression (AAC, OGG)
   - Normalization
   - Loop point marking
   - Output: Optimized audio files

4. **Build Process**
   ```typescript
   // Asset build script
   - Process all 3D models (glTF-Transform)
   - Compress textures
   - Optimize audio
   - Generate asset manifest
   - Upload to CDN/Supabase Storage
   - Update database with asset URLs
   ```

### Asset Loading Strategy

1. **Critical Path Loading**
   - Load essential assets first (UI, base vehicle)
   - Progressive loading of track assets
   - Background loading of cosmetic assets

2. **Asset Bundling**
   - Bundle assets by scene/track
   - Preload next track during current race
   - Cache management with expiration

3. **CDN Integration**
   - All assets served from CDN
   - Geographic distribution
   - Cache headers optimization

### Asset Manifest

```typescript
interface AssetManifest {
  version: string;
  assets: {
    vehicles: VehicleAsset[];
    tracks: TrackAsset[];
    abilities: AbilityAsset[];
    ui: UIAsset[];
  };
  bundles: AssetBundle[];
}

interface VehicleAsset {
  id: string;
  name: string;
  modelUrl: string;
  textures: {
    base: string;
    normal?: string;
    roughness?: string;
  };
  thumbnailUrl: string;
  fileSize: number;
  hash: string;
}
```

---

## Rendering Pipeline

### React Three Fiber Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Game Scene (Canvas)                     │
├─────────────────────────────────────────────────────────────┤
│  Scene Graph                                                 │
│  ├── Lighting System                                         │
│  │   ├── Ambient Light                                       │
│  │   ├── Directional Light (Sun)                            │
│  │   ├── Point Lights (dynamic)                              │
│  │   └── Hemisphere Light                                   │
│  ├── Environment                                             │
│  │   ├── Skybox/Environment Map                             │
│  │   ├── Fog                                                │
│  │   └── Post-processing                                    │
│  ├── Track                                                   │
│  │   ├── Track Mesh                                         │
│  │   ├── Collision Mesh                                     │
│  │   ├── Checkpoints                                        │
│  │   └── Obstacles                                          │
│  ├── Vehicles                                                │
│  │   ├── Player Vehicle (local)                             │
│  │   ├── Opponent Vehicles (remote)                         │
│  │   └── AI Vehicles                                        │
│  ├── Effects                                                 │
│  │   ├── Particle Systems                                   │
│  │   ├── Ability Effects                                    │
│  │   └── Environmental Effects                              │
│  └── UI Overlay (HTML/CSS)                                   │
└─────────────────────────────────────────────────────────────┘
```

### Rendering Components

```typescript
// Core rendering components
- <GameCanvas />          // Main R3F canvas
- <Scene />               // Scene container
- <Lighting />            // Lighting setup
- <Track />               // Track rendering
- <Vehicle />             // Vehicle rendering
- <Effects />             // Post-processing
- <Particles />           // Particle systems
- <HUD />                 // Heads-up display
```

### Performance Optimization

1. **Level of Detail (LOD)**
   - 3 LOD levels for vehicles
   - Distance-based switching
   - Hysteresis to prevent flickering

2. **Instanced Rendering**
   - Instanced meshes for repeated objects
   - Obstacles, props, particles
   - GPU instancing for performance

3. **Frustum Culling**
   - Automatic Three.js culling
   - Custom culling for large scenes
   - Portal culling for indoor sections

4. **Texture Optimization**
   - Texture compression
   - Mipmap usage
   - Texture atlasing for UI

5. **Shader Optimization**
   - Custom shaders for effects
   - GPU-based particle systems
   - Compute shaders for physics visualization

### Post-Processing Pipeline

```typescript
// Post-processing effects
- Bloom (ability effects, boost)
- Chromatic Aberration (speed effect)
- Motion Blur (high speed)
- Tone Mapping
- Anti-aliasing (FXAA/SMAA)
- Color Grading
- Vignette
```

### Camera System

```typescript
// Camera modes
- Follow Camera (default)
- Cinematic Camera (cutscenes)
- Replay Camera (race replay)
- Spectator Camera (watching others)

// Camera features
- Smooth interpolation
- Dynamic FOV based on speed
- Camera shake on collision
- Look-ahead for turns
```

---

## Authentication Flow

### Supabase Authentication Integration

```
┌──────────────┐
│   User       │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Login Page   │
└──────┬───────┘
       │
       ├──────────────┐
       │              │
       ▼              ▼
┌──────────────┐ ┌──────────────┐
│ Email/Pass   │ │ OAuth (Google│
│              │ │ Discord)     │
└──────┬───────┘ └──────┬───────┘
       │                │
       └────────┬───────┘
                │
                ▼
      ┌─────────────────┐
      │  Supabase Auth  │
      └────────┬────────┘
               │
               ├──────────────┐
               │              │
               ▼              ▼
        ┌──────────┐   ┌──────────┐
        │ Success  │   │  Error   │
        └────┬─────┘   └────┬─────┘
             │              │
             ▼              ▼
    ┌──────────────┐  ┌──────────────┐
    │ Create/Load  │  │ Show Error   │
    │ Profile      │  │ Message      │
    └──────┬───────┘  └──────────────┘
           │
           ▼
    ┌──────────────┐
    │ Dashboard    │
    └──────────────┘
```

### Auth States

```typescript
enum AuthState {
  LOADING = 'loading',
  UNAUTHENTICATED = 'unauthenticated',
  AUTHENTICATED = 'authenticated',
  BANNED = 'banned'
}

interface AuthContext {
  state: AuthState;
  user: User | null;
  profile: Profile | null;
  signIn: (credentials: SignInCredentials) => Promise<void>;
  signUp: (credentials: SignUpCredentials) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithOAuth: (provider: 'google' | 'discord') => Promise<void>;
}
```

### Session Management

1. **Token Storage**
   - Supabase handles token storage
   - Automatic token refresh
   - Secure cookie for HTTP-only

2. **Session Validation**
   - Validate on app load
   - Validate before protected routes
   - Middleware for API routes

3. **Protected Routes**
   - Next.js middleware for route protection
   - Redirect unauthenticated users
   - Role-based access for admin

---

## User Flow

### New User Onboarding

```
1. Landing Page
   ↓
2. Sign Up (Email/Password or OAuth)
   ↓
3. Email Verification (if email signup)
   ↓
4. Create Profile (username, display name)
   ↓
5. Tutorial Race (teaches basics)
   ↓
6. Receive Starter Vehicle & Ability
   ↓
7. Dashboard (overview of features)
```

### Returning User Flow

```
1. Login
   ↓
2. Dashboard
   ├─→ Quick Race
   ├─→ Join Lobby
   ├─→ Tournament
   ├─→ Garage (customize vehicle)
   ├─→ Profile (stats, achievements)
   └─→ Social (friends, chat)
```

### Race Flow

```
1. Select Mode
   ├─→ Quick Race
   ├─→ Ranked Match
   └─→ Custom Room
   ↓
2. Select Track
   ↓
3. Select Vehicle
   ↓
4. Select Abilities
   ↓
5. Lobby/Matchmaking
   ├─→ Wait for players
   ├─→ Ready up
   └─→ Countdown
   ↓
6. Race
   ├─→ Racing gameplay
   ├─→ Use abilities
   ├─→ Track position
   └─→ Lap tracking
   ↓
7. Race Results
   ├─→ Position
   ├─→ Time
   ├─→ XP earned
   ├─→ Coins earned
   └─→ Replay option
   ↓
8. Return to Dashboard
```

### Tournament Flow

```
1. Browse Tournaments
   ↓
2. View Tournament Details
   ├─→ Rules
   ├─→ Prize pool
   ├─→ Participants
   └─→ Schedule
   ↓
3. Register (if not full)
   ↓
4. Wait for Start Time
   ↓
5. Join Tournament Room
   ↓
6. Race Heats (if multi-stage)
   ↓
7. Final Results
   ↓
8. Prize Distribution
```

---

## Admin Flow

### Admin Dashboard

```
1. Admin Login (with 2FA)
   ↓
2. Admin Dashboard
   ├─→ User Management
   ├─→ Tournament Management
   ├─→ Content Management
   ├─→ Analytics
   ├─→ Server Monitoring
   └─→ System Settings
```

### User Management

```
1. View Users (search, filter)
   ↓
2. User Details
   ├─→ Profile info
   ├─→ Statistics
   ├─→ Transaction history
   ├─→ Ban/Unban
   └─→ Reset password
```

### Tournament Management

```
1. Create Tournament
   ├─→ Set details
   ├─→ Select track
   ├─→ Set prize pool
   ├─→ Set schedule
   └─→ Configure rules
   ↓
2. Monitor Tournament
   ├─→ View participants
   ├─→ Monitor matches
   ├─→ Update status
   └─→ Handle disputes
   ↓
3. Complete Tournament
   ├─→ Finalize results
   ├─→ Distribute prizes
   └─→ Update leaderboards
```

### Content Management

```
1. Vehicle Management
   ├─→ Add/Edit vehicles
   ├─→ Upload models
   ├─→ Set stats
   └─→ Configure pricing
   ↓
2. Track Management
   ├─→ Add/Edit tracks
   ├─→ Upload models
   ├─→ Set difficulty
   └─→ Configure parameters
   ↓
3. Ability Management
   ├─→ Add/Edit abilities
   ├─→ Configure effects
   └─→ Set cooldowns
```

### Server Monitoring

```
1. Real-time Metrics
   ├─→ Active rooms
   ├─→ Active players
   ├─→ Server load
   └─→ Network latency
   ↓
2. Logs
   ├─→ Error logs
   ├─→ Performance logs
   └── Audit logs
   ↓
3. Alerts
   ├─→ Server down
   ├─→ High latency
   └─→ Error rate spike
```

---

## Deployment Architecture

### Infrastructure Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CDN (Cloudflare)                      │
│                    Static Assets, DDoS Protection            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Load Balancer (AWS ALB)                   │
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
┌─────────────────────────┐     ┌─────────────────────────┐
│   Vercel (Frontend)     │     │   Railway (Game Server) │
│   - Next.js App         │     │   - Node.js WebSocket   │
│   - API Routes          │     │   - Auto-scaling        │
│   - Edge Functions      │     │   - Multiple instances  │
└───────────┬─────────────┘     └───────────┬─────────────┘
            │                               │
            └───────────────┬───────────────┘
                            ▼
              ┌─────────────────────────┐
              │     Supabase            │
              │   - PostgreSQL          │
              │   - Auth                │
              │   - Storage             │
              │   - Realtime            │
              └─────────────────────────┘
```

### Frontend Deployment (Vercel)

```yaml
Environment Variables:
  NEXT_PUBLIC_SUPABASE_URL
  NEXT_PUBLIC_SUPABASE_ANON_KEY
  NEXT_PUBLIC_GAME_SERVER_URL
  NEXT_PUBLIC_CDN_URL

Features:
  - Automatic deployments from Git
  - Preview deployments for PRs
  - Edge Functions for API routes
  - Image optimization
  - Analytics
```

### Game Server Deployment (Railway)

```yaml
Environment Variables:
  SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY
  REDIS_URL
  PORT=3001

Features:
  - Docker container deployment
  - Auto-scaling
  - Health checks
  - Log aggregation
  - Metrics
```

### Database (Supabase)

```yaml
Features:
  - Managed PostgreSQL
  - Automatic backups
  - Point-in-time recovery
  - Row Level Security
  - Realtime subscriptions
  - Storage buckets
  - Edge functions
```

### CI/CD Pipeline (GitHub Actions)

```yaml
Stages:
  1. Lint & Type Check
  2. Unit Tests
  3. E2E Tests (Playwright)
  4. Build
  5. Deploy to Preview
  6. Deploy to Production (on merge to main)
```

### Monitoring & Observability

```yaml
Services:
  - Sentry (Error tracking)
  - Vercel Analytics (Frontend performance)
  - Railway Metrics (Server performance)
  - Supabase Dashboard (Database metrics)
  - Custom dashboards (Grafana)

Alerts:
  - Error rate spikes
  - Server downtime
  - High latency
  - Database connection issues
```

### Backup Strategy

```yaml
Database:
  - Daily automated backups (Supabase)
  - 30-day retention
  - Point-in-time recovery

Assets:
  - CDN caching
  - Supabase Storage replication
  - Git LFS for source assets

Code:
  - Git version control
  - GitHub backup
```

---

## Implementation Phases

### Phase 1: Foundation (Weeks 1-4)

**Goal**: Set up project infrastructure and basic authentication

**Deliverables**:
- Monorepo structure with pnpm workspaces
- Next.js app with TypeScript
- Supabase project setup
- Authentication system (email/password + OAuth)
- Basic UI components library
- CI/CD pipeline
- Deployment infrastructure

**Acceptance Criteria**:
- [ ] Monorepo builds successfully
- [ ] User can sign up and log in
- [ ] Authentication persists across sessions
- [ ] Protected routes work correctly
- [ ] CI/CD pipeline passes
- [ ] App deploys to Vercel successfully

---

### Phase 2: Database & Core Data (Weeks 5-7)

**Goal**: Implement database schema and core data models

**Deliverables**:
- Complete database schema implementation
- Database migrations
- Seed data (vehicles, tracks, abilities)
- Type-safe database client
- Admin panel for basic content management
- Data validation layer

**Acceptance Criteria**:
- [ ] All tables created with proper constraints
- [ ] RLS policies implemented
- [ ] Seed data populated
- [ ] Admin can view/edit basic content
- [ ] Type-safe queries work
- [ ] Data validation prevents invalid inputs

---

### Phase 3: Game Server Foundation (Weeks 8-11)

**Goal**: Build WebSocket game server infrastructure

**Deliverables**:
- WebSocket server setup
- Connection management
- Authentication integration
- Room management system
- Basic message protocol
- Server deployment
- Health monitoring

**Acceptance Criteria**:
- [ ] WebSocket server runs successfully
- [ ] Clients can connect and authenticate
- [ ] Rooms can be created and joined
- [ ] Messages are properly serialized
- [ ] Server handles disconnections gracefully
- [ ] Server deployed and accessible

---

### Phase 4: Physics Engine Integration (Weeks 12-15)

**Goal**: Integrate Rapier Physics and build physics simulation

**Deliverables**:
- Rapier Physics integration in game server
- Physics state management
- Vehicle physics model
- Track collision system
- Physics synchronization protocol
- Basic client-side physics prediction

**Acceptance Criteria**:
- [ ] Physics simulation runs at 60Hz
- [ ] Vehicles move realistically
- [ ] Collisions are detected
- [ ] Physics state synchronizes to clients
- [ ] Client prediction works
- [ ] Performance is acceptable (<16ms per tick)

---

### Phase 5: 3D Rendering Foundation (Weeks 16-20)

**Goal**: Build 3D rendering system with React Three Fiber

**Deliverables**:
- R3F canvas setup
- Basic scene graph
- Lighting system
- Camera system
- Vehicle rendering component
- Track rendering component
- Asset loading system
- Basic UI overlay

**Acceptance Criteria**:
- [ ] 3D scene renders correctly
- [ ] Lighting looks good
- [ ] Camera follows vehicle
- [ ] Assets load successfully
- [ ] Performance is acceptable (60fps)
- [ ] UI overlays correctly

---

### Phase 6: Networked Gameplay (Weeks 21-26)

**Goal**: Implement real-time multiplayer gameplay

**Deliverables**:
- Client-server input system
- State synchronization
- Lag compensation
- Entity interpolation
- Player movement synchronization
- Basic race logic
- Position tracking

**Acceptance Criteria**:
- [ ] Players can move in sync
- [ ] Input latency is minimal
- [ ] Lag compensation works
- [ ] Interpolation is smooth
- [ ] Race positions update correctly
- [ ] Network performance is good

---

### Phase 7: Game Logic & Rules (Weeks 27-32)

**Goal**: Implement core game rules and mechanics

**Deliverables**:
- Lap counting system
- Checkpoint system
- Finish line detection
- Race timing
- Position calculation
- Win/lose conditions
- Race state machine

**Acceptance Criteria**:
- [ ] Laps are counted correctly
- [ ] Checkpoints work
- [ ] Finish line detects correctly
- [ ] Race timing is accurate
- [ ] Positions calculate correctly
- [ ] Win/lose conditions work

---

### Phase 8: Magical Abilities System (Weeks 33-38)

**Goal**: Implement magical abilities and effects

**Deliverables**:
- Ability system architecture
- Ability activation
- Ability effects (offensive, defensive, utility)
- Cooldown management
- Visual effects for abilities
- Ability synchronization
- Sound effects

**Acceptance Criteria**:
- [ ] Abilities activate correctly
- [ ] Cooldowns work
- [ ] Effects apply correctly
- [ ] Visual effects look good
- [ ] Abilities sync across clients
- [ ] Sound effects play

---

### Phase 9: AI System (Weeks 39-44)

**Goal**: Implement AI opponents

**Deliverables**:
- AI behavior system
- Pathfinding algorithm
- Difficulty scaling
- AI state synchronization
- AI ability usage
- AI performance optimization

**Acceptance Criteria**:
- [ ] AI navigates tracks correctly
- [ ] AI uses abilities
- [ ] Difficulty scales appropriately
- [ ] AI syncs to clients
- [ ] AI performance is good
- [ ] AI is challenging but fair

---

### Phase 10: UI/UX Polish (Weeks 45-50)

**Goal**: Polish user interface and experience

**Deliverables**:
- Complete UI design system
- Main menu
- Lobby interface
- HUD (speed, position, lap, minimap)
- Race results screen
- Profile screen
- Vehicle customization UI
- Animations and transitions
- Responsive design

**Acceptance Criteria**:
- [ ] UI is visually appealing
- [ ] Navigation is intuitive
- [ ] HUD provides necessary info
- [ ] Animations are smooth
- [ ] Design is consistent
- [ ] Works on different screen sizes

---

### Phase 11: Progression System (Weeks 51-56)

**Goal**: Implement player progression and rewards

**Deliverables**:
- XP system
- Leveling system
- Coin economy
- Vehicle unlocks
- Ability unlocks
- Achievement system
- Reward distribution
- Transaction tracking

**Acceptance Criteria**:
- [ ] XP is awarded correctly
- [ ] Leveling works
- [ ] Coins are tracked
- [ ] Unlocks work
- [ ] Achievements trigger
- [ ] Rewards distribute
- [ ] Transactions are logged

---

### Phase 12: Tournament System (Weeks 57-62)

**Goal**: Implement competitive tournament system

**Deliverables**:
- Tournament creation
- Tournament registration
- Tournament scheduling
- Match management
- Prize distribution
- Tournament leaderboards
- Tournament history

**Acceptance Criteria**:
- [ ] Tournaments can be created
- [ ] Players can register
- [ ] Matches run correctly
- [ ] Prizes distribute
- [ ] Leaderboards update
- [ ] History is tracked

---

### Phase 13: Leaderboards & Rankings (Weeks 63-67)

**Goal**: Implement comprehensive leaderboard system

**Deliverables**:
- Global leaderboards
- Track-specific leaderboards
- Time-based leaderboards (daily, weekly, monthly)
- Ranking calculation
- Leaderboard caching
- Leaderboard API

**Acceptance Criteria**:
- [ ] Leaderboards display correctly
- [ ] Rankings calculate accurately
- [ ] Caching improves performance
- [ ] API is efficient
- [ ] Updates happen in real-time
- [ ] Filters work correctly

---

### Phase 14: Social Features (Weeks 68-73)

**Goal**: Implement social features

**Deliverables**:
- Friend system
- Friend requests
- Profile viewing
- In-game chat
- Party system
- Social notifications

**Acceptance Criteria**:
- [ ] Friend requests work
- [ ] Profiles can be viewed
- [ ] Chat functions correctly
- [ ] Parties can be formed
- [ ] Notifications appear
- [ ] Privacy settings work

---

### Phase 15: Admin Panel (Weeks 74-79)

**Goal**: Build comprehensive admin panel

**Deliverables**:
- User management
- Content management
- Tournament management
- Analytics dashboard
- Server monitoring
- Ban system
- Audit logs

**Acceptance Criteria**:
- [ ] Admin can manage users
- [ ] Admin can manage content
- [ ] Admin can manage tournaments
- [ ] Analytics display correctly
- [ ] Server status is visible
- [ ] Audit logs are complete

---

### Phase 16: Performance Optimization (Weeks 80-85)

**Goal**: Optimize performance across all systems

**Deliverables**:
- Rendering optimization (LOD, culling, instancing)
- Network optimization (compression, prioritization)
- Database optimization (indexing, queries)
- Asset optimization (compression, bundling)
- Code splitting
- Lazy loading
- Performance monitoring

**Acceptance Criteria**:
- [ ] Frame rate is stable (60fps)
- [ ] Network bandwidth is optimized
- [ ] Database queries are fast
- [ ] Assets load quickly
- [ ] Initial load time is <5s
- [ ] Memory usage is reasonable

---

### Phase 17: Testing & QA (Weeks 86-91)

**Goal**: Comprehensive testing and quality assurance

**Deliverables**:
- Unit tests (80% coverage)
- Integration tests
- E2E tests (Playwright)
- Load testing
- Security audit
- Cross-browser testing
- Mobile testing
- Bug fixes

**Acceptance Criteria**:
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass
- [ ] Load tests meet requirements
- [ ] Security issues resolved
- [ ] Works on all target browsers
- [ ] Works on mobile devices

---

### Phase 18: Beta Launch (Weeks 92-97)

**Goal**: Launch beta version to limited audience

**Deliverables**:
- Beta deployment
- Onboarding flow
- Feedback collection system
- Bug tracking
- Performance monitoring
- Analytics integration
- Beta user support

**Acceptance Criteria**:
- [ ] Beta is live
- [ ] Users can onboard successfully
- [ ] Feedback is collected
- [ ] Bugs are tracked
- [ ] Performance is monitored
- [ ] Analytics are working
- [ ] Support is available

---

### Phase 19: Beta Iteration (Weeks 98-105)

**Goal**: Iterate on beta feedback

**Deliverables**:
- Beta feedback analysis
- Priority bug fixes
- Feature improvements
- Balance adjustments
- Performance improvements
- Documentation updates

**Acceptance Criteria**:
- [ ] Critical bugs fixed
- [ ] User feedback addressed
- [ ] Game balance improved
- [ ] Performance enhanced
- [ ] Documentation complete
- [ ] Ready for launch

---

### Phase 20: Launch Preparation (Weeks 106-110)

**Goal**: Prepare for full launch

**Deliverables**:
- Final polish
- Marketing materials
- Launch day plan
- Scaling preparation
- Support documentation
- Community setup
- Launch announcement

**Acceptance Criteria**:
- [ ] All features polished
- [ ] Marketing materials ready
- [ ] Launch plan finalized
- [ ] Infrastructure scaled
- [ ] Documentation complete
- [ ] Community channels set up
- [ ] Ready for launch

---

### Phase 21: Launch (Week 111)

**Goal**: Full public launch

**Deliverables**:
- Production deployment
- Live monitoring
- Incident response plan
- Community management
- Support team ready
- Analytics tracking

**Acceptance Criteria**:
- [ ] Game is live
- [ ] Monitoring is active
- [ ] Support is available
- [ ] Community is engaged
- [ ] Analytics are tracking
- [ ] No critical issues

---

### Phase 22: Post-Launch Support (Ongoing)

**Goal**: Ongoing maintenance and updates

**Deliverables**:
- Regular updates
- New content (vehicles, tracks, abilities)
- Seasonal events
- Balance patches
- Feature additions
- Community features
- Performance improvements

**Acceptance Criteria**:
- [ ] Updates ship regularly
- [ ] New content is added
- [ ] Events run successfully
- [ ] Balance is maintained
- [ ] Community grows
- [ ] Performance stays good

---

## Success Metrics

### Technical Metrics
- Frame rate: 60fps on target hardware
- Network latency: <100ms for 90% of players
- Server uptime: 99.9%
- Load time: <5s initial load
- Bug rate: <5 critical bugs per month

### Business Metrics
- Daily Active Users (DAU)
- Monthly Active Users (MAU)
- Retention rate (Day 1, Day 7, Day 30)
- Average session duration
- Conversion rate (free to paid)
- Tournament participation rate

### Quality Metrics
- Crash rate: <0.1%
- Error rate: <0.5%
- Player satisfaction score
- Net Promoter Score (NPS)
- Support ticket volume
- Response time

---

## Risk Mitigation

### Technical Risks
- **Network latency**: Implement robust lag compensation
- **Server scaling**: Auto-scaling infrastructure
- **Performance bottlenecks**: Profiling and optimization
- **Security vulnerabilities**: Regular audits and testing

### Business Risks
- **Low player retention**: Engaging progression system
- **Cheating**: Server-authoritative gameplay
- **High infrastructure costs**: Efficient architecture
- **Competition**: Unique features and polish

### Development Risks
- **Scope creep**: Strict phase boundaries
- **Technical debt**: Clean architecture practices
- **Team burnout**: Realistic timelines
- **Feature delays**: Buffer time in schedule

---

## Conclusion

This architecture provides a solid foundation for building a production-quality AAA browser racing game. The phased approach ensures each component is built and tested before moving to the next, reducing risk and ensuring quality.

The separation between the Next.js frontend and Node.js game server allows for independent scaling and optimization. Supabase provides a robust backend for authentication and data management, while the custom WebSocket server ensures optimal real-time gameplay performance.

Clean architecture principles and SOLID design patterns will be followed throughout development to maintain code quality and enable future enhancements.

**Awaiting approval to proceed with Phase 1.**
