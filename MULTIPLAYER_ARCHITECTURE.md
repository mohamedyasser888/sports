# Multiplayer Architecture Design Document

This document outlines the network topology, synchronization strategies, room lifecycles, and special-role subsystems designed for the magical broomstick racing game.

---

## 1. Network Topology & Authority Model
The multiplayer system utilizes a **Client-Server / Server-Authority model**. 
* **Server Authority**: The server is the single source of truth for the game state, physics simulation, track checkpoints, race timer, obstacle positions, and lap validation.
* **Client Role**: Clients read user input, send inputs to the server, run local client-side prediction, and render state updates received from the server.
* **Benefits**: 
  - Prevents speed hacking or trajectory cheating.
  - Enforces lap completion validation and checkpoint sequencing.
  - Ensures synchronization of moving obstacles (rocks, bludger, storms) across all players.

---

## 2. Temporal Metrics & Synchronization
### Tick Rate (60 Hz)
* The server simulates physics and game logic at a fixed update loop of **60 Hz** (approx. `16.67ms` per tick).
* This matches the client simulation rate, minimizing rounding and simulation drift between prediction and reconciliation loops.

### Snapshot Frequency (20 Hz)
* State snapshots are transmitted from the server to all connected clients at **20 Hz** (approx. every `50ms` or every 3 ticks).
* Snapshots include position, velocity, rotation, current state name, active power-ups/zone effects, and race status (lap, current checkpoint) for all players, alongside animated obstacle vectors.
* Clients use **linear interpolation** with a client-side buffer (typically `100ms` or 2 snapshot intervals) to render smooth player movement for remote entities, avoiding jitter.

---

## 3. Client Simulation & Lag Mitigation

* **Client Prediction**: To avoid input latency (feelings of sluggish control), the local client immediately predicts its new position and velocity using the same flight physics equation as the server the instant keys are pressed. Inputs are stamped with a sequential **Tick Number** and stored in a local pending input buffer.
* **Server Reconciliation**: When the client receives a server snapshot containing the authoritative state for a past tick:
  1. The client compares its predicted position/velocity at that tick with the server’s state.
  2. If the difference exceeds a small threshold (e.g., `0.05m`), the client snaps its state to the server's snapshot.
  3. The client then re-applies all pending inputs in its local buffer that occurred *after* that tick to reconstruct the current local state immediately.
* **Lag Compensation**: Used specifically for collision checks and object interactions (e.g., Bludger hits, ring crossings). The server maintains a short history buffer of past player positions (up to `250ms`). When checking if a collision hit a player, the server rewinds player collision volumes back to the timestamp/tick that matches the sender’s latency, ensuring hits register as they were seen on the client's screen.

---

## 4. Packet Protocol
Communication runs over secure WebSockets or WebRTC Data Channels using a compact JSON or binary protocol:

| Packet Header | Payload Structure | Description |
| :--- | :--- | :--- |
| `C_INPUT` | `{ tick, turn, accel, boost, pitch, roll, climb, dive }` | Sent by clients every input tick |
| `S_SNAPSHOT` | `{ tick, players: [ { id, pos, vel, rot, lap, cp, state } ], obstacles: [ ... ] }` | Broadcast by server at 20 Hz |
| `C_JOIN` | `{ roomId, token, spectate: boolean }` | Client join request |
| `S_ROOM_STATE` | `{ status, players, countdown }` | Broadcast during lobby transitions |

---

## 5. Room Lifecycle
The server-side room manager orchestrates matches through the following state transitions:
1. **Lobby**: Players join, select broomsticks/wizards, chat, and toggle ready states.
2. **Pre-Race**: Assets are locked; server syncs countdown timers and loads environmental variables.
3. **Countdown**: Authoritative countdown starts on server (3... 2... 1... GO!). Input is locked on physics.
4. **Racing**: Match in progress. Server runs validation loops for lap triggers and collision responses.
5. **Post-Race**: Displays scoreboards, best laps, and room leaderboards. Handles automatic cleanup of idle players.

---

## 6. Specialized Role Architectures

### Spectator Architecture
* Spectators connect via a read-only stream. They do not send input packets and their updates do not affect server physics loops.
* The server flags these connections to receive high-frequency snapshot data without priority filtering, allowing spectators to view the scene from orbital cameras or first-person viewpoints behind any racer.

### Commentator Architecture
* Similar to Spectators, but with specialized data layers:
  - Receives real-time race telemetry (e.g., margins, closing speeds, lead changes, checkpoint splits, collision counts).
  - Integrates voice-chat feeds that broadcast down to all spectators.
  - Can activate "Director Cam Mode," which auto-targets racers with high velocity or close proximity matchups.

### Referee Controls
* Authenticated admins/referees can send control commands during any state of the room lifecycle:
  - **Match Controls**: Pause race, force-restart countdown, extend race timer.
  - **Penalty Application**: Inflict speed dampeners, force a player to respawn at their last checkpoint, or disqualify racers.
  - **Map Overrides**: Force animated obstacle spawn triggers (e.g., spawn extra bludgers, change wind gust direction).

---

## 7. Replay Architecture
* **Server Recording**: The server logs every snapshot packet alongside tick numbers to a database or memory-stream buffer during the match.
* **Deterministic Playback**: To replay a match, the client downloads the historical log of snapshots. The game engine plays back these snapshots using the same interpolation system as remote players, allowing full camera controls, slow-motion, rewind, and fast-forward scrubbing.
* **File Size Efficiency**: Rather than recording physics states at 60 Hz, the replay saves 20 Hz keyframe snapshots, resulting in minimal storage footprint (approx. `150 KB` per minute of racing).
