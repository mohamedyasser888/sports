import * as THREE from 'three';
import type { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import type { GraphicsSettings, GameHudState, PlayerStateName, RaceMetrics } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// EventBus
// ─────────────────────────────────────────────────────────────────────────────

export interface ManagerLike {
  readonly name: string;
}

export class EventBus {
  private listeners = new Map<string, Set<(payload?: unknown) => void>>();

  public on<T>(event: string, listener: (payload: T) => void): () => void {
    const handlers = this.listeners.get(event) ?? new Set<(payload?: unknown) => void>();
    handlers.add(listener as (payload?: unknown) => void);
    this.listeners.set(event, handlers);

    return () => {
      handlers.delete(listener as (payload?: unknown) => void);
    };
  }

  public emit<T>(event: string, payload?: T): void {
    const handlers = this.listeners.get(event);
    if (!handlers) {
      return;
    }

    handlers.forEach((listener) => listener(payload));
  }
}

export class BaseManager implements ManagerLike {
  public readonly name: string;

  protected constructor(name: string, protected readonly bus: EventBus) {
    this.name = name;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AssetManager
// ─────────────────────────────────────────────────────────────────────────────

export class AssetManager extends BaseManager {
  private registry = new Map<string, THREE.Object3D>();

  constructor(bus: EventBus) {
    super('asset', bus);
  }

  public registerAsset(key: string, asset: THREE.Object3D): void {
    this.registry.set(key, asset);
  }

  public createAsset(key: string): THREE.Object3D {
    const existing = this.registry.get(key);
    if (existing) {
      return existing.clone(true);
    }

    const generated = this.createPlaceholderAsset(key);
    this.registry.set(key, generated);
    return generated.clone(true);
  }

  private createPlaceholderAsset(key: string): THREE.Object3D {
    const group = new THREE.Group();

    switch (key) {
      case 'wizard': {
        // Robe / body
        const robe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.4, 1.1, 8),
          new THREE.MeshStandardMaterial({ color: '#5b21b6', emissive: '#2e0e73', roughness: 0.6 }),
        );
        robe.position.y = 0.55;
        // Chest emblem glow
        const emblem = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 6, 6),
          new THREE.MeshStandardMaterial({ color: '#f0abfc', emissive: '#c026d3', emissiveIntensity: 2 }),
        );
        emblem.position.set(0, 0.72, 0.31);
        // Head
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 12, 12),
          new THREE.MeshStandardMaterial({ color: '#fde8c8', roughness: 0.9 }),
        );
        head.position.set(0, 1.28, 0);
        // Hat brim
        const brim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.38, 0.38, 0.06, 12),
          new THREE.MeshStandardMaterial({ color: '#1e1b4b' }),
        );
        brim.position.set(0, 1.5, 0);
        // Hat cone
        const hatCone = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.6, 10),
          new THREE.MeshStandardMaterial({ color: '#1e1b4b' }),
        );
        hatCone.position.set(0, 1.86, 0);
        // Hat star
        const hatStar = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.07),
          new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.5 }),
        );
        hatStar.position.set(0, 2.19, 0);
        // Arms
        const armL = new THREE.Mesh(
          new THREE.CylinderGeometry(0.07, 0.06, 0.55, 6),
          new THREE.MeshStandardMaterial({ color: '#5b21b6', roughness: 0.6 }),
        );
        armL.position.set(-0.42, 0.8, 0);
        armL.rotation.z = 0.5;
        const armR = armL.clone();
        armR.position.set(0.42, 0.8, 0);
        armR.rotation.z = -0.5;
        group.add(robe, emblem, head, brim, hatCone, hatStar, armL, armR);
        break;
      }
      case 'broom': {
        // Handle
        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.04, 1.8, 8),
          new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.7, metalness: 0.1 }),
        );
        // Twig bristles
        for (let i = 0; i < 8; i++) {
          const twig = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.004, 0.45, 4),
            new THREE.MeshStandardMaterial({ color: '#4d7c0f' }),
          );
          const angle = (i / 8) * Math.PI * 2;
          twig.position.set(Math.cos(angle) * 0.09, -1.0, Math.sin(angle) * 0.09);
          twig.rotation.x = 0.3;
          twig.rotation.z = angle + Math.PI;
          group.add(twig);
        }
        // Magic binding ring
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.1, 0.018, 6, 12),
          new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.2, metalness: 0.8 }),
        );
        ring.position.y = -0.72;
        group.add(handle, ring);
        break;
      }
      case 'cloud': {
        const sizes = [0.9, 1.2, 1.0, 0.75, 0.85, 0.6];
        const offsets = [[0, 0, 0], [1.1, 0.3, 0], [-0.9, 0.25, 0], [0.6, 0.65, 0.3], [-0.4, 0.55, -0.3], [1.8, 0, 0]];
        sizes.forEach((s, i) => {
          const sphere = new THREE.Mesh(
            new THREE.SphereGeometry(s, 7, 7),
            new THREE.MeshStandardMaterial({ color: '#e0e7ff', roughness: 1, transparent: true, opacity: 0.78 }),
          );
          const [ox, oy, oz] = offsets[i] as [number, number, number];
          sphere.position.set(ox, oy, oz);
          group.add(sphere);
        });
        break;
      }
      case 'crystal': {
        const shards = 4;
        for (let i = 0; i < shards; i++) {
          const h = 0.9 + Math.random() * 0.8;
          const shard = new THREE.Mesh(
            new THREE.ConeGeometry(0.18 + Math.random() * 0.12, h, 5),
            new THREE.MeshStandardMaterial({
              color: i % 2 === 0 ? '#22d3ee' : '#a78bfa',
              emissive: i % 2 === 0 ? '#0e7490' : '#6d28d9',
              emissiveIntensity: 0.8,
              metalness: 0.6,
              roughness: 0.2,
              transparent: true,
              opacity: 0.85,
            }),
          );
          const angle = (i / shards) * Math.PI * 2;
          shard.position.set(Math.cos(angle) * 0.22, h / 2, Math.sin(angle) * 0.22);
          shard.rotation.x = (Math.random() - 0.5) * 0.3;
          shard.rotation.z = (Math.random() - 0.5) * 0.3;
          group.add(shard);
        }
        break;
      }
      case 'tree': {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.18, 1.4, 7),
          new THREE.MeshStandardMaterial({ color: '#5c3317', roughness: 0.9 }),
        );
        trunk.position.y = 0.7;
        const colours = ['#15803d', '#16a34a', '#22c55e'];
        for (let i = 0; i < 3; i++) {
          const canopy = new THREE.Mesh(
            new THREE.ConeGeometry(0.65 - i * 0.12, 0.9, 7),
            new THREE.MeshStandardMaterial({ color: colours[i] }),
          );
          canopy.position.y = 1.4 + i * 0.55;
          group.add(canopy);
        }
        group.add(trunk);
        break;
      }
      case 'island': {
        const earth = new THREE.Mesh(
          new THREE.CylinderGeometry(2.2, 1.6, 1.0, 14),
          new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.85 }),
        );
        const rock = new THREE.Mesh(
          new THREE.ConeGeometry(1.4, 1.8, 10),
          new THREE.MeshStandardMaterial({ color: '#44403c', roughness: 0.9 }),
        );
        rock.position.y = -1.3;
        rock.rotation.x = Math.PI;
        const grass = new THREE.Mesh(
          new THREE.CylinderGeometry(2.3, 2.3, 0.15, 14),
          new THREE.MeshStandardMaterial({ color: '#4ade80', roughness: 0.9 }),
        );
        grass.position.y = 0.55;
        group.add(earth, rock, grass);
        break;
      }
      case 'castle': {
        const keep = new THREE.Mesh(
          new THREE.BoxGeometry(3.2, 5.5, 2.6),
          new THREE.MeshStandardMaterial({ color: '#3b3256', roughness: 0.8, metalness: 0.2 }),
        );
        keep.position.y = 2.75;
        for (const tx of [-2.0, 2.0]) {
          const tower = new THREE.Mesh(
            new THREE.CylinderGeometry(0.65, 0.65, 6.5, 10),
            new THREE.MeshStandardMaterial({ color: '#2d2450', roughness: 0.7 }),
          );
          tower.position.set(tx, 3.25, 0);
          const cap = new THREE.Mesh(
            new THREE.ConeGeometry(0.8, 1.4, 10),
            new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.5, metalness: 0.3 }),
          );
          cap.position.set(tx, 7.2, 0);
          group.add(tower, cap);
        }
        const gate = new THREE.Mesh(
          new THREE.BoxGeometry(1.0, 2.0, 0.3),
          new THREE.MeshStandardMaterial({ color: '#1e1b2e' }),
        );
        gate.position.set(0, 1.0, 1.35);
        for (let i = -1; i <= 1; i++) {
          const merlon = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.6, 0.4),
            new THREE.MeshStandardMaterial({ color: '#3b3256' }),
          );
          merlon.position.set(i * 1.1, 5.8, 0);
          group.add(merlon);
        }
        for (const [wx, wy] of [[-0.7, 3.5], [0.7, 3.5], [0, 4.8]]) {
          const win = new THREE.Mesh(
            new THREE.PlaneGeometry(0.3, 0.45),
            new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 3, transparent: true, opacity: 0.9 }),
          );
          win.position.set(wx, wy, 1.32);
          group.add(win);
        }
        group.add(keep, gate);
        break;
      }
      case 'mountain': {
        const mountain = new THREE.Mesh(
          new THREE.ConeGeometry(1.5, 2.6, 8),
          new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.95 }),
        );
        const snow = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 0.9, 8),
          new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.8 }),
        );
        snow.position.y = 1.8;
        group.add(mountain, snow);
        break;
      }
      case 'grass': {
        for (let i = 0; i < 3; i++) {
          const blade = new THREE.Mesh(
            new THREE.PlaneGeometry(0.06, 0.55),
            new THREE.MeshStandardMaterial({ color: '#4ade80', side: THREE.DoubleSide, roughness: 0.9 }),
          );
          blade.position.set((i - 1) * 0.08, 0.275, 0);
          blade.rotation.x = -Math.PI / 2 + 0.3;
          blade.rotation.y = (i * Math.PI) / 3;
          group.add(blade);
        }
        break;
      }
      default: {
        const fallback = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.5, 0.5),
          new THREE.MeshStandardMaterial({ color: '#ffffff' }),
        );
        group.add(fallback);
        break;
      }
    }

    return group;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PracticeTrackManager
// ─────────────────────────────────────────────────────────────────────────────

interface CheckpointData {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  triggered: boolean;
  mesh: THREE.Mesh;
}

export class PracticeTrackManager extends BaseManager {
  private scene: Scene | null = null;
  private curve: THREE.CatmullRomCurve3 | null = null;
  private trackObjects: THREE.Object3D[] = [];
  private checkpoints: CheckpointData[] = [];
  private startFinishArch: THREE.Group | null = null;

  // Race state
  private currentLap = 1;
  private totalLaps = 3;
  private currentCheckpoint = 0;
  private totalCheckpoints = 10;
  private raceTime = 0;
  private lapTime = 0;
  private bestLap = Infinity;
  private raceStarted = false;
  private raceFinished = false;
  private wrongWay = false;
  private ringsCrossed = 0;
  private lastWrongWayCheck = 0;
  private wrongWayCooldown = 0;

  constructor(bus: EventBus) {
    super('track', bus);
  }

  public initialize(scene: Scene): void {
    this.scene = scene;
    this.buildTrack();
    this.buildCheckpoints();
    this.buildStartFinish();
  }

  private buildTrack(): void {
    if (!this.scene) return;

    // 20-point CatmullRomCurve3 — sweeping magical aerial race course
    const points = [
      new THREE.Vector3(0, 3, 0),        // 0  start/finish
      new THREE.Vector3(10, 4.5, -8),    // 1  gentle curve out
      new THREE.Vector3(22, 7, -16),     // 2  banking right
      new THREE.Vector3(28, 10, -26),    // 3  climbing
      new THREE.Vector3(24, 14, -38),    // 4  peak right
      new THREE.Vector3(15, 16, -50),    // 5  high altitude
      new THREE.Vector3(2, 17, -58),     // 6  crossing over
      new THREE.Vector3(-10, 15, -62),   // 7  sweeping left
      new THREE.Vector3(-22, 12, -58),   // 8  diving left
      new THREE.Vector3(-30, 9, -48),    // 9  deep left bank
      new THREE.Vector3(-32, 6, -36),    // 10 low pass
      new THREE.Vector3(-28, 5, -24),    // 11 bottom of left arc
      new THREE.Vector3(-20, 4, -14),    // 12 straight back
      new THREE.Vector3(-12, 3.5, -6),   // 13 final curve
      new THREE.Vector3(-5, 3, -2),      // 14 approach
      new THREE.Vector3(0, 3, 0),        // 15 closed loop
    ];

    this.curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5);

    // Render a semi-transparent track guide tube
    const tubeGeo = new THREE.TubeGeometry(this.curve, 120, 1.8, 8, true);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: '#7c3aed',
      emissive: '#4c1d95',
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    this.scene.add(tube);
    this.trackObjects.push(tube);

    // Centre line guide (thinner, more opaque)
    const lineGeo = new THREE.TubeGeometry(this.curve, 120, 0.18, 5, true);
    const lineMat = new THREE.MeshBasicMaterial({
      color: '#c084fc',
      transparent: true,
      opacity: 0.55,
    });
    const line = new THREE.Mesh(lineGeo, lineMat);
    this.scene.add(line);
    this.trackObjects.push(line);

    // Direction arrows along the track
    this.buildDirectionArrows();
  }

  private buildDirectionArrows(): void {
    if (!this.scene || !this.curve) return;
    const arrowCount = 30;
    const arrowMat = new THREE.MeshStandardMaterial({
      color: '#f0abfc',
      emissive: '#c026d3',
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0.85,
    });
    for (let i = 0; i < arrowCount; i++) {
      const t = i / arrowCount;
      const pos = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();

      const arrowGroup = new THREE.Group();

      // Arrow head (cone pointing forward)
      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.7, 5),
        arrowMat.clone(),
      );
      head.rotation.z = -Math.PI / 2;
      head.position.x = 0.35;
      arrowGroup.add(head);

      // Arrow shaft
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.55, 5),
        arrowMat.clone(),
      );
      shaft.rotation.z = Math.PI / 2;
      shaft.position.x = -0.05;
      arrowGroup.add(shaft);

      arrowGroup.position.copy(pos);
      // Align to tangent
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(up, tangent).normalize();
      const correctedUp = new THREE.Vector3().crossVectors(tangent, right).normalize();
      const m = new THREE.Matrix4().makeBasis(tangent, correctedUp, right.clone().negate());
      arrowGroup.setRotationFromMatrix(m);

      this.scene.add(arrowGroup);
      this.trackObjects.push(arrowGroup);
    }
  }

  private buildCheckpoints(): void {
    if (!this.scene || !this.curve) return;

    this.checkpoints = [];

    for (let i = 0; i < this.totalCheckpoints; i++) {
      // Space checkpoints evenly but skip the very start (t=0 is start/finish)
      const t = (i + 1) / (this.totalCheckpoints + 1);
      const position = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();

      // Checkpoint arch: two pillars + glowing crossbar
      const cpGroup = new THREE.Group();

      // Left pillar
      const pillarGeo = new THREE.CylinderGeometry(0.12, 0.15, 5, 7);
      const pillarMat = new THREE.MeshStandardMaterial({ color: '#6d28d9', emissive: '#4c1d95', emissiveIntensity: 0.5 });
      const pillarL = new THREE.Mesh(pillarGeo, pillarMat);
      pillarL.position.set(-2.5, 0, 0);
      const pillarR = pillarL.clone();
      pillarR.position.set(2.5, 0, 0);

      // Crossbar
      const barMat = new THREE.MeshStandardMaterial({
        color: '#a78bfa',
        emissive: '#7c3aed',
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.85,
      });
      const barGeo = new THREE.CylinderGeometry(0.08, 0.08, 5.2, 6);
      barGeo.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2));
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.y = 2.5;

      // Checkpoint number indicator: small numbered disc above the arch
      const numRingMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        emissive: '#f59e0b',
        emissiveIntensity: 1.8,
        transparent: true,
        opacity: 0.9,
      });
      const numRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 16), numRingMat);
      numRing.position.set(0, 3.8, 0);

      // Small sphere indicating checkpoint number (1–10) using segments
      for (let seg = 0; seg < i + 1 && seg < 10; seg++) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.07, 5, 5),
          new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 2 }),
        );
        const dotAngle = (seg / 10) * Math.PI * 2;
        dot.position.set(Math.cos(dotAngle) * 0.55, 3.8, Math.sin(dotAngle) * 0.55);
        cpGroup.add(dot);
      }

      // Detection plane (invisible, for proximity check)
      const detPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(5.5, 5),
        new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }),
      );
      detPlane.position.y = 1.5;

      cpGroup.add(pillarL, pillarR, bar, numRing, detPlane);
      cpGroup.position.copy(position);

      // Orient the arch perpendicular to the track tangent
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      const correctedUp = new THREE.Vector3().crossVectors(right, tangent).normalize();
      const m = new THREE.Matrix4().makeBasis(right, correctedUp, tangent.clone().negate());
      cpGroup.setRotationFromMatrix(m);

      this.scene.add(cpGroup);
      this.trackObjects.push(cpGroup);

      this.checkpoints.push({
        position: position.clone(),
        tangent: tangent.clone(),
        triggered: false,
        mesh: detPlane,
      });
    }
  }

  private buildStartFinish(): void {
    if (!this.scene || !this.curve) return;

    const startPos = this.curve.getPointAt(0);
    const startTangent = this.curve.getTangentAt(0).normalize();

    this.startFinishArch = new THREE.Group();

    // Large arch pillars
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 0.7, metalness: 0.4 });
    for (const x of [-3.5, 3.5]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 7, 10), pillarMat);
      pillar.position.set(x, 0, 0);
      this.startFinishArch.add(pillar);
    }

    // Top banner
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 0.5, 0.2),
      new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 2 }),
    );
    banner.position.y = 3.5;
    this.startFinishArch.add(banner);

    // Checkered flags (simplified quads)
    const flagMat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    const flagBlack = new THREE.MeshBasicMaterial({ color: '#111111', side: THREE.DoubleSide });
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const isBlack = (row + col) % 2 === 0;
        const sq = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), isBlack ? flagBlack : flagMat);
        sq.position.set(-0.75 + col * 0.5, 3.25 + row * 0.5 - 0.75, 0.15);
        this.startFinishArch.add(sq);
      }
    }

    this.startFinishArch.position.copy(startPos);

    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(startTangent, up).normalize();
    const correctedUp = new THREE.Vector3().crossVectors(right, startTangent).normalize();
    const m = new THREE.Matrix4().makeBasis(right, correctedUp, startTangent.clone().negate());
    this.startFinishArch.setRotationFromMatrix(m);

    this.scene.add(this.startFinishArch);
    this.trackObjects.push(this.startFinishArch);
  }

  public update(delta: number, playerPosition: THREE.Vector3, playerHeading: number): void {
    if (this.raceFinished) return;

    // Race timer
    if (this.raceStarted) {
      this.raceTime += delta;
      this.lapTime += delta;
    }

    // Animate checkpoint arches (gentle pulse)
    const time = performance.now() * 0.001;
    for (const cp of this.checkpoints) {
      if (cp.mesh.parent) {
        const scale = 1.0 + Math.sin(time * 2.0) * 0.04;
        cp.mesh.parent.scale.y = scale;
      }
    }

    // Check wrong-way detection
    this.lastWrongWayCheck += delta;
    if (this.lastWrongWayCheck > 0.5) {
      this.lastWrongWayCheck = 0;
      this.checkWrongWay(playerPosition, playerHeading);
    }

    if (this.wrongWayCooldown > 0) {
      this.wrongWayCooldown -= delta;
    }

    // Check checkpoint proximity
    if (this.raceStarted && this.curve) {
      const nextCpIdx = this.currentCheckpoint % this.totalCheckpoints;
      const cp = this.checkpoints[nextCpIdx];
      if (cp && !cp.triggered) {
        const dist = playerPosition.distanceTo(cp.position);
        if (dist < 6.0) {
          cp.triggered = true;
          this.currentCheckpoint++;
          this.bus.emit('race:checkpoint', { index: nextCpIdx, lapTime: this.lapTime });

          // Check if this was the last checkpoint of a lap
          if (this.currentCheckpoint >= this.totalCheckpoints) {
            this.completeLap();
          }
        }
      }

      // Check start/finish line for lap completion (position-based fallback)
      if (this.currentCheckpoint >= this.totalCheckpoints) {
        const startPos = this.curve.getPointAt(0);
        const distToStart = playerPosition.distanceTo(startPos);
        if (distToStart < 7.0) {
          this.completeLap();
        }
      }
    } else if (!this.raceStarted && this.curve) {
      // Start race when player approaches start line
      const startPos = this.curve.getPointAt(0);
      const distToStart = playerPosition.distanceTo(startPos);
      if (distToStart < 10.0) {
        this.raceStarted = true;
        // Reset all checkpoints
        for (const cp of this.checkpoints) {
          cp.triggered = false;
        }
      }
    }
  }

  private completeLap(): void {
    // Store best lap
    if (this.lapTime < this.bestLap) {
      this.bestLap = this.lapTime;
    }

    this.bus.emit('race:lap', { lap: this.currentLap, lapTime: this.lapTime, bestLap: this.bestLap });

    if (this.currentLap >= this.totalLaps) {
      this.raceFinished = true;
      this.bus.emit('race:finish', { totalTime: this.raceTime });
    } else {
      this.currentLap++;
      this.lapTime = 0;
      this.currentCheckpoint = 0;
      // Reset checkpoint triggers for next lap
      for (const cp of this.checkpoints) {
        cp.triggered = false;
      }
    }
  }

  private checkWrongWay(playerPosition: THREE.Vector3, playerHeading: number): void {
    if (!this.curve) return;

    // Find closest point on track
    let minDist = Infinity;
    let bestT = 0;
    const samples = 60;
    for (let i = 0; i < samples; i++) {
      const t = i / samples;
      const pt = this.curve.getPointAt(t);
      const d = playerPosition.distanceTo(pt);
      if (d < minDist) {
        minDist = d;
        bestT = t;
      }
    }

    if (minDist > 25) {
      // Too far from track, skip detection
      return;
    }

    // Get track tangent at closest point
    const trackTangent = this.curve.getTangentAt(bestT);

    // Player forward vector
    const playerForward = new THREE.Vector3(
      Math.sin(playerHeading),
      0,
      Math.cos(playerHeading),
    );

    // Dot product: negative = wrong way
    const dot = playerForward.dot(trackTangent);
    const isWrongWay = dot < -0.4 && this.wrongWayCooldown <= 0;

    if (isWrongWay !== this.wrongWay) {
      this.wrongWay = isWrongWay;
      if (isWrongWay) {
        this.wrongWayCooldown = 3.0;
      }
      this.bus.emit('race:wrongway', { wrongWay: this.wrongWay });
    }
  }

  public getRaceMetrics(): Partial<RaceMetrics> {
    return {
      lap: this.currentLap,
      totalLaps: this.totalLaps,
      checkpoint: this.currentCheckpoint % this.totalCheckpoints,
      totalCheckpoints: this.totalCheckpoints,
      raceTime: this.raceTime,
      lapTime: this.lapTime,
      bestLap: this.bestLap === Infinity ? 0 : this.bestLap,
      wrongWay: this.wrongWay,
      ringsCrossed: this.ringsCrossed,
    };
  }

  public getPlayerStartPosition(): THREE.Vector3 {
    if (!this.curve) return new THREE.Vector3(0, 3, 0);
    return this.curve.getPointAt(0).add(new THREE.Vector3(0, 1, 0));
  }

  /** Reset the race — returns to lap 1, clears timers and checkpoints */
  public resetRace(): void {
    this.currentLap = 1;
    this.currentCheckpoint = 0;
    this.raceTime = 0;
    this.lapTime = 0;
    this.bestLap = Infinity;
    this.raceStarted = false;
    this.raceFinished = false;
    this.wrongWay = false;
    this.wrongWayCooldown = 0;
    this.lastWrongWayCheck = 0;
    this.ringsCrossed = 0;
    for (const cp of this.checkpoints) {
      cp.triggered = false;
    }
    this.bus.emit('race:reset', {});
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ObstacleManager
// ─────────────────────────────────────────────────────────────────────────────

interface ObstacleData {
  mesh: THREE.Object3D;
  type: 'rock' | 'storm' | 'ring' | 'bludger' | 'boost' | 'slow' | 'wind';
  position: THREE.Vector3;
  radius: number;
  velocity?: THREE.Vector3;
  phase?: number;
  active: boolean;
}

export class ObstacleManager extends BaseManager {
  private scene: Scene | null = null;
  private obstacles: ObstacleData[] = [];
  private windZones: { position: THREE.Vector3; radius: number; direction: THREE.Vector3; strength: number }[] = [];
  private activeZoneEffect: 'boost' | 'slow' | 'none' = 'none';
  private ringObjects: THREE.Group[] = [];
  private bludger: ObstacleData | null = null;
  private _boostForce = new THREE.Vector3();
  private _slowFactor = 1.0;

  constructor(bus: EventBus) {
    super('obstacles', bus);
  }

  public initialize(scene: Scene): void {
    this.scene = scene;
    this.buildWindZones();
    this.buildMovingRocks();
    this.buildMagicalStorms();
    this.buildFloatingRings();
    this.buildBludger();
    this.buildZones();
  }

  private buildWindZones(): void {
    // Invisible wind gust zones
    this.windZones = [
      { position: new THREE.Vector3(15, 8, -25), radius: 8, direction: new THREE.Vector3(1, 0, 0.3).normalize(), strength: 18 },
      { position: new THREE.Vector3(-20, 6, -40), radius: 7, direction: new THREE.Vector3(-0.8, 0.2, 0.5).normalize(), strength: 22 },
      { position: new THREE.Vector3(0, 14, -50), radius: 10, direction: new THREE.Vector3(0.5, -0.3, 0.8).normalize(), strength: 15 },
    ];

    // Visual wind ribbon markers
    if (!this.scene) return;
    for (const wz of this.windZones) {
      for (let i = 0; i < 6; i++) {
        const ribbon = new THREE.Mesh(
          new THREE.PlaneGeometry(0.08, 3.5),
          new THREE.MeshBasicMaterial({
            color: '#7dd3fc',
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide,
          }),
        );
        ribbon.position.copy(wz.position);
        ribbon.position.add(new THREE.Vector3(
          (Math.random() - 0.5) * wz.radius * 1.5,
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * wz.radius * 1.5,
        ));
        ribbon.userData.phase = Math.random() * Math.PI * 2;
        ribbon.userData.windDir = wz.direction.clone();
        ribbon.lookAt(ribbon.position.clone().add(wz.direction));
        this.scene.add(ribbon);
        this.obstacles.push({
          mesh: ribbon,
          type: 'wind',
          position: ribbon.position.clone(),
          radius: 0.5,
          active: true,
          phase: ribbon.userData.phase as number,
        });
      }
    }
  }

  private buildMovingRocks(): void {
    if (!this.scene) return;
    const rockPositions = [
      new THREE.Vector3(8, 6, -18),
      new THREE.Vector3(-14, 8, -32),
      new THREE.Vector3(20, 10, -42),
      new THREE.Vector3(-5, 7, -28),
    ];

    for (const pos of rockPositions) {
      const rockGroup = new THREE.Group();
      // Multi-sphere rock shape
      const rockMat = new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.95, metalness: 0.05 });
      const sizes = [1.0, 0.75, 0.65, 0.5];
      const rockOffsets = [[0, 0, 0], [0.5, 0.3, 0.2], [-0.4, 0.2, -0.3], [0.1, 0.5, 0.4]];
      for (let i = 0; i < sizes.length; i++) {
        const size = sizes[i] ?? 1.0;
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(size, 7, 7), rockMat);
        const [ox, oy, oz] = (rockOffsets[i] ?? [0, 0, 0]) as [number, number, number];
        sphere.position.set(ox, oy, oz);
        sphere.castShadow = true;
        rockGroup.add(sphere);
      }
      rockGroup.position.copy(pos);

      this.scene.add(rockGroup);
      this.obstacles.push({
        mesh: rockGroup,
        type: 'rock',
        position: pos.clone(),
        radius: 2.2,
        velocity: new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize().multiplyScalar(3 + Math.random() * 3),
        phase: Math.random() * Math.PI * 2,
        active: true,
      });
    }
  }

  private buildMagicalStorms(): void {
    if (!this.scene) return;
    const stormPositions = [
      new THREE.Vector3(-8, 11, -44),
      new THREE.Vector3(16, 9, -30),
    ];

    for (const pos of stormPositions) {
      const stormGroup = new THREE.Group();
      const stormMat = new THREE.MeshBasicMaterial({ color: '#7c3aed', transparent: true, opacity: 0.6 });

      // Rotating particle cluster
      for (let i = 0; i < 24; i++) {
        const p = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.25 + Math.random() * 0.25, 0),
          stormMat.clone(),
        );
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = Math.random() * Math.PI * 2;
        const r = 2.5 + Math.random() * 1.5;
        p.position.set(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi),
        );
        p.userData.orbitRadius = r;
        p.userData.orbitPhi = phi;
        p.userData.orbitTheta = theta;
        stormGroup.add(p);
      }

      // Core sphere
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(1.2, 12, 12),
        new THREE.MeshStandardMaterial({ color: '#4c1d95', emissive: '#7c3aed', emissiveIntensity: 1.5, transparent: true, opacity: 0.8 }),
      );
      stormGroup.add(core);
      stormGroup.position.copy(pos);

      this.scene.add(stormGroup);
      this.obstacles.push({
        mesh: stormGroup,
        type: 'storm',
        position: pos.clone(),
        radius: 4.5,
        phase: Math.random() * Math.PI * 2,
        active: true,
      });
    }
  }

  private buildFloatingRings(): void {
    if (!this.scene) return;
    const ringPositions = [
      new THREE.Vector3(10, 7, -15),
      new THREE.Vector3(-5, 10, -30),
      new THREE.Vector3(18, 13, -42),
      new THREE.Vector3(-15, 9, -22),
      new THREE.Vector3(0, 6, -8),
      new THREE.Vector3(8, 11, -48),
    ];

    this.ringObjects = [];
    for (const pos of ringPositions) {
      const ringGroup = new THREE.Group();
      const ringMat = new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        emissive: '#d97706',
        emissiveIntensity: 1.5,
        metalness: 0.6,
        roughness: 0.2,
      });
      const torus = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.2, 10, 32), ringMat);
      torus.rotation.x = Math.PI / 2;
      ringGroup.add(torus);

      // Outer glow ring
      const glowMat = new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.3 });
      const glowRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.15, 8, 32), glowMat);
      glowRing.rotation.x = Math.PI / 2;
      ringGroup.add(glowRing);

      ringGroup.position.copy(pos);
      this.scene.add(ringGroup);
      this.ringObjects.push(ringGroup);

      this.obstacles.push({
        mesh: ringGroup,
        type: 'ring',
        position: pos.clone(),
        radius: 3.0,
        phase: Math.random() * Math.PI * 2,
        active: true,
      });
    }
  }

  private buildBludger(): void {
    if (!this.scene) return;
    const bludgerGroup = new THREE.Group();

    const bludgerMat = new THREE.MeshStandardMaterial({
      color: '#1f2937',
      emissive: '#991b1b',
      emissiveIntensity: 0.8,
      roughness: 0.4,
      metalness: 0.6,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 14), bludgerMat);
    body.castShadow = true;

    // Spikes
    for (let i = 0; i < 8; i++) {
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.45, 5),
        bludgerMat.clone(),
      );
      const phi = Math.acos(2 * (i / 7) - 1);
      const theta = i * (Math.PI * 2 / 8);
      spike.position.set(Math.sin(phi) * Math.cos(theta) * 1.1, Math.cos(phi) * 1.1, Math.sin(phi) * Math.sin(theta) * 1.1);
      spike.lookAt(spike.position.clone().multiplyScalar(2));
      bludgerGroup.add(spike);
    }
    bludgerGroup.add(body);
    bludgerGroup.position.set(5, 5, -15);

    this.scene.add(bludgerGroup);
    this.bludger = {
      mesh: bludgerGroup,
      type: 'bludger',
      position: new THREE.Vector3(5, 5, -15),
      radius: 1.8,
      velocity: new THREE.Vector3(2, 0, 2),
      active: true,
    };
    this.obstacles.push(this.bludger);
  }

  private buildZones(): void {
    if (!this.scene) return;

    // Boost zones: glowing green pads
    const boostPositions = [
      new THREE.Vector3(6, 3.5, -12),
      new THREE.Vector3(-10, 5, -35),
    ];
    for (const pos of boostPositions) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(3.0, 3.0, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#15803d', emissiveIntensity: 1.8, transparent: true, opacity: 0.75 }),
      );
      pad.position.copy(pos);
      this.scene.add(pad);
      this.obstacles.push({
        mesh: pad,
        type: 'boost',
        position: pos.clone(),
        radius: 3.2,
        active: true,
      });

      // Arrow markers
      for (let a = 0; a < 3; a++) {
        const arrow = new THREE.Mesh(
          new THREE.ConeGeometry(0.4, 0.9, 4),
          new THREE.MeshBasicMaterial({ color: '#86efac' }),
        );
        arrow.position.copy(pos);
        arrow.position.y += 1.5 + a * 0.8;
        arrow.rotation.x = Math.PI;
        this.scene.add(arrow);
      }
    }

    // Slow zones: foggy purple pads
    const slowPositions = [
      new THREE.Vector3(-18, 4, -18),
      new THREE.Vector3(14, 9, -48),
    ];
    for (const pos of slowPositions) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(3.5, 3.5, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: '#9333ea', emissive: '#6b21a8', emissiveIntensity: 1.2, transparent: true, opacity: 0.6 }),
      );
      pad.position.copy(pos);
      this.scene.add(pad);
      this.obstacles.push({
        mesh: pad,
        type: 'slow',
        position: pos.clone(),
        radius: 3.8,
        active: true,
      });
    }
  }

  public update(delta: number, elapsed: number, playerPosition: THREE.Vector3, _playerVelocity: THREE.Vector3): {
    zoneEffect: 'boost' | 'slow' | 'none';
    windForce: THREE.Vector3;
    collisionNormal: THREE.Vector3 | null;
    ringCrossed: boolean;
  } {
    const result = {
      zoneEffect: 'none' as 'boost' | 'slow' | 'none',
      windForce: new THREE.Vector3(),
      collisionNormal: null as THREE.Vector3 | null,
      ringCrossed: false,
    };

    for (const obs of this.obstacles) {
      if (!obs.active) continue;

      switch (obs.type) {
        case 'wind': {
          // Animate ribbon
          const ph = (obs.phase ?? 0) + elapsed;
          obs.mesh.position.copy(obs.position);
          obs.mesh.position.y += Math.sin(ph * 1.2) * 0.5;
          (obs.mesh as THREE.Mesh).rotation.y = elapsed * 0.5;
          break;
        }
        case 'rock': {
          // Sine-wave movement
          const ph = obs.phase ?? 0;
          obs.mesh.position.x = obs.position.x + Math.sin(elapsed * 0.7 + ph) * 5;
          obs.mesh.position.y = obs.position.y + Math.cos(elapsed * 0.5 + ph) * 2;
          obs.mesh.rotation.y = elapsed * 0.8;
          // Collision
          const dRock = playerPosition.distanceTo(obs.mesh.position);
          if (dRock < obs.radius + 1.2) {
            result.collisionNormal = playerPosition.clone().sub(obs.mesh.position).normalize();
          }
          break;
        }
        case 'storm': {
          obs.mesh.rotation.y = elapsed * 1.2 + (obs.phase ?? 0);
          obs.mesh.rotation.x = elapsed * 0.5;
          obs.mesh.position.y = obs.position.y + Math.sin(elapsed * 0.8 + (obs.phase ?? 0)) * 2;
          // Animate children orbiting
          obs.mesh.children.forEach((child, ci) => {
            if (ci < obs.mesh.children.length - 1) {
              const ph2 = (child.userData.orbitPhi as number) ?? 0;
              const th2 = ((child.userData.orbitTheta as number) ?? 0) + elapsed * 0.9;
              const r2 = (child.userData.orbitRadius as number) ?? 3;
              child.position.set(
                r2 * Math.sin(ph2) * Math.cos(th2),
                r2 * Math.sin(ph2) * Math.sin(th2),
                r2 * Math.cos(ph2),
              );
            }
          });
          // Collision
          const dStorm = playerPosition.distanceTo(obs.mesh.position);
          if (dStorm < obs.radius) {
            result.collisionNormal = playerPosition.clone().sub(obs.mesh.position).normalize();
          }
          break;
        }
        case 'ring': {
          // Float gently
          obs.mesh.position.y = obs.position.y + Math.sin(elapsed * 1.1 + (obs.phase ?? 0)) * 0.8;
          obs.mesh.rotation.z = elapsed * 0.4;
          // Check if player flew through ring (close proximity)
          const dRing = playerPosition.distanceTo(obs.mesh.position);
          if (dRing < 2.8 && obs.active) {
            result.ringCrossed = true;
            // Visual feedback: scale pulse
            obs.mesh.scale.setScalar(1.3);
          } else {
            obs.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), delta * 5);
          }
          break;
        }
        case 'bludger': {
          // Simple tracking behavior: slowly moves toward player
          if (obs.velocity) {
            const toPlayer = playerPosition.clone().sub(obs.mesh.position).normalize();
            obs.velocity.lerp(toPlayer.multiplyScalar(8), delta * 0.5);
            obs.velocity.y += Math.sin(elapsed * 2) * 0.5;
            obs.mesh.position.add(obs.velocity.clone().multiplyScalar(delta));
            obs.mesh.rotation.x = elapsed * 1.5;
            obs.mesh.rotation.z = elapsed * 1.2;
            // Keep within bounds
            obs.mesh.position.x = Math.max(-40, Math.min(40, obs.mesh.position.x));
            obs.mesh.position.y = Math.max(2, Math.min(20, obs.mesh.position.y));
            obs.mesh.position.z = Math.max(-60, Math.min(5, obs.mesh.position.z));
            // Collision
            const dBludger = playerPosition.distanceTo(obs.mesh.position);
            if (dBludger < obs.radius + 1.0) {
              result.collisionNormal = playerPosition.clone().sub(obs.mesh.position).normalize();
            }
          }
          break;
        }
        case 'boost': {
          // Pulse animation
          const pulseMat = (obs.mesh as THREE.Mesh).material as THREE.MeshStandardMaterial;
          pulseMat.emissiveIntensity = 1.4 + Math.sin(elapsed * 3) * 0.6;
          // Zone detection
          const dBoost = playerPosition.distanceTo(obs.position);
          if (dBoost < obs.radius) {
            result.zoneEffect = 'boost';
          }
          break;
        }
        case 'slow': {
          const slowMat = (obs.mesh as THREE.Mesh).material as THREE.MeshStandardMaterial;
          slowMat.emissiveIntensity = 0.8 + Math.sin(elapsed * 2) * 0.3;
          const dSlow = playerPosition.distanceTo(obs.position);
          if (dSlow < obs.radius) {
            result.zoneEffect = 'slow';
          }
          break;
        }
      }
    }

    // Wind zone effect on player velocity
    for (const wz of this.windZones) {
      const d = playerPosition.distanceTo(wz.position);
      if (d < wz.radius) {
        const strength = (1 - d / wz.radius) * wz.strength;
        result.windForce.add(wz.direction.clone().multiplyScalar(strength * delta));
      }
    }

    this.activeZoneEffect = result.zoneEffect;
    return result;
  }

  public getActiveZoneEffect(): 'boost' | 'slow' | 'none' {
    return this.activeZoneEffect;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SceneManager
// ─────────────────────────────────────────────────────────────────────────────

export class SceneManager extends BaseManager {
  private sceneRef: Scene | null = null;
  private playerGroup: THREE.Group | null = null;
  private environmentObjects: THREE.Object3D[] = [];
  private clouds: THREE.Object3D[] = [];
  private crystals: THREE.Object3D[] = [];
  private grass: THREE.Object3D[] = [];
  private islands: THREE.Object3D[] = [];
  private water: THREE.Mesh | null = null;
  private environmentReady = false;
  private maxDrawDistance = 120;
  private timeAccumulator = 0;
  public colliders: { position: THREE.Vector3; radius: number }[] = [];

  constructor(bus: EventBus, private readonly assetManager: AssetManager) {
    super('scene', bus);
  }

  public initialize(scene: Scene): void {
    this.sceneRef = scene;
    scene.background = new THREE.Color('#050816');
    scene.fog = new THREE.FogExp2('#050816', 0.012);

    this.buildBaseEnvironment();
    this.playerGroup = this.createPlayer();
    this.sceneRef.add(this.playerGroup);
  }

  public update(delta: number, elapsed: number, camera?: THREE.Camera): void {
    if (!this.sceneRef) {
      return;
    }

    if (!this.environmentReady) {
      this.buildEnvironment();
      this.environmentReady = true;
    }

    this.timeAccumulator += delta;

    if (this.water) {
      const positions = this.water.geometry.attributes.position as THREE.BufferAttribute;
      for (let index = 0; index < positions.count; index += 1) {
        const x = positions.getX(index);
        const z = positions.getZ(index);
        positions.setY(index, Math.sin(x * 0.12 + elapsed * 1.2) * 0.04 + Math.cos(z * 0.1 + elapsed * 0.8) * 0.03);
      }
      positions.needsUpdate = true;
    }

    this.clouds.forEach((cloud, index) => {
      cloud.position.x += delta * (0.2 + index * 0.002);
      cloud.position.y = 18 + Math.sin(elapsed + index) * 0.7 + Math.sin(index * 0.7) * 0.4;
      if (cloud.position.x > 80) {
        cloud.position.x = -80;
      }
    });

    this.crystals.forEach((crystal, index) => {
      crystal.rotation.y += delta * 0.3 + index * 0.01;
      crystal.position.y = (crystal.userData.baseY as number ?? crystal.position.y) + Math.sin(elapsed * 1.4 + index) * 0.2;
    });

    this.grass.forEach((patch, index) => {
      patch.rotation.z = Math.sin(elapsed * 2 + index) * 0.08;
    });

    this.islands.forEach((island, index) => {
      island.position.y = 0.4 + Math.sin(elapsed * 0.8 + index) * 0.2;
    });

    if (camera) {
      this.applyLod(camera);
    }
  }

  public getPlayer(): THREE.Group | null {
    return this.playerGroup;
  }

  public setVisibility(visible: boolean): void {
    if (this.playerGroup) {
      this.playerGroup.visible = visible;
    }
  }

  public setDrawDistance(distance: number): void {
    this.maxDrawDistance = distance;
  }

  public getEnvironmentObjects(): THREE.Object3D[] {
    return this.environmentObjects;
  }

  private buildBaseEnvironment(): void {
    if (!this.sceneRef) {
      return;
    }

    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(250, 32, 32),
      new THREE.MeshBasicMaterial({ color: '#070d1f', side: THREE.BackSide }),
    );
    this.sceneRef.add(sky);
    this.environmentObjects.push(sky);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200, 64, 64),
      new THREE.MeshStandardMaterial({ color: '#1a2d1f', roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.sceneRef.add(ground);
    this.environmentObjects.push(ground);

    this.water = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80, 32, 32),
      new THREE.MeshPhysicalMaterial({ color: '#1d4ed8', transmission: 0.8, transparent: true, opacity: 0.72, roughness: 0.15 }),
    );
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.set(0, 0.2, 25);
    this.water.receiveShadow = true;
    this.sceneRef.add(this.water);
    this.environmentObjects.push(this.water);
  }

  private buildEnvironment(): void {
    if (!this.sceneRef || this.environmentReady) {
      return;
    }

    this.colliders = [];

    // ── Clouds ──
    for (let index = 0; index < 22; index += 1) {
      const cloud = this.assetManager.createAsset('cloud') as THREE.Group;
      cloud.position.set(Math.random() * 160 - 80, 14 + Math.random() * 12, -60 + Math.random() * 120);
      cloud.scale.setScalar(1.5 + Math.random() * 2.5);
      cloud.userData.baseScale = cloud.scale.x;
      this.sceneRef.add(cloud);
      this.environmentObjects.push(cloud);
      this.clouds.push(cloud);
    }

    // ── Ground-level islands ──
    for (let index = 0; index < 6; index += 1) {
      const island = this.assetManager.createAsset('island') as THREE.Group;
      island.position.set(-35 + index * 14, 0.4, -8 - index * 4);
      island.scale.setScalar(1.2 + Math.random() * 0.9);
      island.castShadow = true;
      island.receiveShadow = true;
      island.userData.baseScale = island.scale.x;
      this.sceneRef.add(island);
      this.environmentObjects.push(island);
      this.islands.push(island);
      this.colliders.push({ position: island.position.clone(), radius: island.scale.x * 2.5 });
    }

    // ── Sky islands ──
    const skyIslandPositions = [
      [0, 8, -30], [-18, 11, -42], [22, 9, -38], [-8, 14, -55],
      [14, 6, -22], [-26, 10, -28],
    ];
    for (const [sx, sy, sz] of skyIslandPositions) {
      const sIsland = this.assetManager.createAsset('island') as THREE.Group;
      sIsland.position.set(sx, sy, sz);
      sIsland.scale.setScalar(1.4 + Math.random() * 1.0);
      sIsland.castShadow = true;
      sIsland.userData.baseScale = sIsland.scale.x;
      this.sceneRef.add(sIsland);
      this.environmentObjects.push(sIsland);
      this.islands.push(sIsland);
      this.colliders.push({ position: sIsland.position.clone(), radius: sIsland.scale.x * 2.6 });

      for (let t = 0; t < 3; t++) {
        const tree = this.assetManager.createAsset('tree') as THREE.Group;
        tree.position.set(
          sx + (Math.random() - 0.5) * 3.5,
          sy + 0.9,
          sz + (Math.random() - 0.5) * 3.5,
        );
        tree.scale.setScalar(0.8 + Math.random() * 0.5);
        tree.userData.baseScale = tree.scale.x;
        this.sceneRef.add(tree);
        this.environmentObjects.push(tree);
      }
    }

    // ── Castle ──
    const castleIsland = this.assetManager.createAsset('island') as THREE.Group;
    castleIsland.position.set(-12, 0, -22);
    castleIsland.scale.setScalar(2.8);
    castleIsland.userData.baseScale = 2.8;
    this.sceneRef.add(castleIsland);
    this.environmentObjects.push(castleIsland);

    const castle = this.assetManager.createAsset('castle') as THREE.Group;
    castle.position.set(-12, 0.55, -22);
    castle.castShadow = true;
    castle.receiveShadow = true;
    castle.userData.baseScale = 1.0;
    this.sceneRef.add(castle);
    this.environmentObjects.push(castle);
    this.colliders.push({ position: castle.position.clone(), radius: 6.0 });

    // ── Crystal clusters ──
    const crystalPositions = [
      [8, 1.2, -14], [-6, 1.5, -18], [16, 1.0, -8], [-18, 1.3, -12],
      [4, 8.8, -30], [-17, 10.8, -42], [21, 8.8, -38],
      [12, 1.1, -24], [-24, 1.4, -20], [0, 1.5, -36],
      [6, 14.8, -55], [-7, 13.8, -55],
      [28, 1.2, -16], [-32, 1.3, -18], [20, 9.5, -22], [-25, 9.8, -28],
    ];
    for (const [cx, cy, cz] of crystalPositions) {
      const crystal = this.assetManager.createAsset('crystal') as THREE.Group;
      crystal.position.set(cx, cy, cz);
      const sc = 0.8 + Math.random() * 0.7;
      crystal.scale.setScalar(sc);
      crystal.castShadow = true;
      crystal.userData.baseScale = sc;
      crystal.userData.baseY = cy;
      this.sceneRef.add(crystal);
      this.environmentObjects.push(crystal);
      this.crystals.push(crystal);
      this.colliders.push({ position: crystal.position.clone(), radius: sc * 1.1 });
    }

    // ── Ground grass ──
    for (let index = 0; index < 120; index += 1) {
      const grass = this.assetManager.createAsset('grass') as THREE.Group;
      grass.position.set(Math.random() * 100 - 50, 0.01, Math.random() * 100 - 50);
      grass.rotation.y = Math.random() * Math.PI * 2;
      grass.scale.setScalar(0.7 + Math.random() * 0.7);
      grass.userData.baseScale = grass.scale.x;
      this.sceneRef.add(grass);
      this.environmentObjects.push(grass);
      this.grass.push(grass);
    }

    // ── Trees ──
    for (let index = 0; index < 18; index += 1) {
      const tree = this.assetManager.createAsset('tree') as THREE.Group;
      tree.position.set(Math.random() * 80 - 40, 0.0, -40 + Math.random() * 60);
      tree.scale.setScalar(1.0 + Math.random() * 0.7);
      tree.userData.baseScale = tree.scale.x;
      this.sceneRef.add(tree);
      this.environmentObjects.push(tree);
      this.colliders.push({ position: tree.position.clone(), radius: tree.scale.x * 0.9 });
    }

    // ── Background mountains ──
    for (let index = 0; index < 10; index += 1) {
      const mountain = this.assetManager.createAsset('mountain') as THREE.Group;
      mountain.position.set(-72 + index * 16, 0.0, -80 + Math.random() * 20);
      mountain.scale.set(3.0 + Math.random() * 1.5, 2.2 + Math.random() * 2.0, 3.5 + Math.random() * 1.5);
      mountain.castShadow = true;
      mountain.userData.baseScale = mountain.scale.x;
      this.sceneRef.add(mountain);
      this.environmentObjects.push(mountain);
      this.colliders.push({ position: mountain.position.clone(), radius: mountain.scale.x * 4.8 });
    }
  }

  private applyLod(camera: THREE.Camera): void {
    this.environmentObjects.forEach((object) => {
      const distance = camera.position.distanceTo(object.position);
      const baseScale = (object.userData.baseScale as number) ?? 1;
      if (distance > this.maxDrawDistance) {
        object.visible = false;
        return;
      }
      object.visible = true;
      if (distance > this.maxDrawDistance * 0.7) {
        object.scale.setScalar(baseScale * 0.7);
      } else {
        object.scale.setScalar(baseScale);
      }
    });
  }

  private createPlayer(): THREE.Group {
    const group = new THREE.Group();
    const wizard = this.assetManager.createAsset('wizard') as THREE.Object3D;
    const broom = this.assetManager.createAsset('broom') as THREE.Object3D;

    wizard.position.set(0, 0.35, 0.1);
    wizard.rotation.x = 0.18;
    broom.position.set(0, 0.05, 0);
    broom.rotation.z = Math.PI / 2;
    broom.rotation.y = 0;

    const glow = new THREE.PointLight('#a78bfa', 2.8, 5.0);
    glow.position.set(0, -0.5, 0);
    group.add(wizard, broom, glow);
    group.position.set(0, 3, 0);

    return group;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CameraManager
// ─────────────────────────────────────────────────────────────────────────────

export class CameraManager extends BaseManager {
  private cameraRef: PerspectiveCamera | null = null;
  private currentDistance = 6.2;
  private currentHeight = 2.5;
  private shakeOffset = new THREE.Vector3();
  private lastTarget = new THREE.Vector3();
  private currentFov = 55;
  private currentLookAt = new THREE.Vector3();

  constructor(bus: EventBus) {
    super('camera', bus);
  }

  public initialize(camera: PerspectiveCamera): void {
    this.cameraRef = camera;
    this.cameraRef.position.set(0, 2.5, 6.2);
    this.cameraRef.lookAt(0, 0, 0);
  }

  public update(delta: number, target: THREE.Vector3, speed: number, settings: GraphicsSettings, heading: number, wobbly: boolean, sceneManager?: SceneManager): void {
    if (!this.cameraRef) {
      return;
    }

    const dt = Math.min(delta, 0.1);

    const speedFactor = Math.min(1.0, speed / 150.0);
    const dynamicDistance = THREE.MathUtils.lerp(this.currentDistance, settings.cameraDistance + speedFactor * 3.5, dt * 2.5);
    const dynamicHeight = THREE.MathUtils.lerp(this.currentHeight, settings.cameraHeight + speedFactor * 1.5, dt * 2.5);
    this.currentDistance = dynamicDistance;
    this.currentHeight = dynamicHeight;

    const behindDir = new THREE.Vector3(
      -Math.sin(heading),
      0.15,
      -Math.cos(heading),
    ).normalize();

    const desiredPos = target.clone().add(behindDir.multiplyScalar(dynamicDistance));
    desiredPos.y = target.y + dynamicHeight;

    this.shakeOffset.set(0, 0, 0);
    if (wobbly) {
      const shakeAmt = 0.5;
      this.shakeOffset.set(
        (Math.random() - 0.5) * shakeAmt,
        (Math.random() - 0.5) * shakeAmt,
        (Math.random() - 0.5) * shakeAmt,
      );
    } else if (speed > 80.0) {
      const shakeAmt = 0.05 * ((speed - 80.0) / 70.0);
      this.shakeOffset.set(
        Math.sin(performance.now() * 0.05) * shakeAmt,
        Math.cos(performance.now() * 0.04) * shakeAmt,
        0,
      );
    }
    desiredPos.add(this.shakeOffset);
    desiredPos.y = Math.max(1.2, desiredPos.y);

    if (sceneManager && sceneManager.colliders.length > 0) {
      for (const col of sceneManager.colliders) {
        const dist = desiredPos.distanceTo(col.position);
        const minDist = col.radius + 1.5;
        if (dist < minDist) {
          const pushDir = desiredPos.clone().sub(col.position).normalize();
          desiredPos.copy(col.position).add(pushDir.multiplyScalar(minDist));
        }
      }
    }

    this.cameraRef.position.lerp(desiredPos, dt * 4.5);

    const lookAtTarget = target.clone();
    lookAtTarget.y += 0.8;
    this.currentLookAt.lerp(lookAtTarget, dt * 5.0);
    this.cameraRef.lookAt(this.currentLookAt);

    const desiredFov = 55.0 + speedFactor * 20.0;
    this.currentFov = THREE.MathUtils.lerp(this.currentFov, desiredFov, dt * 3.0);
    this.cameraRef.fov = this.currentFov;
    this.cameraRef.updateProjectionMatrix();

    this.lastTarget.copy(target);
  }

  public setDistance(distance: number): void {
    this.currentDistance = distance;
  }

  public setHeight(height: number): void {
    this.currentHeight = height;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PhysicsManager (enhanced flight polish)
// ─────────────────────────────────────────────────────────────────────────────

export class PhysicsManager extends BaseManager {
  private velocity = new THREE.Vector3();
  private position = new THREE.Vector3();
  private playerGroup: THREE.Group | null = null;
  private rollAngle = 0;
  private pitchAngle = 0;
  private wobblyTime = 0;
  private collisionCooldown = 0;
  private boostImpulseTimer = 0;
  private hoverOscPhase = 0;

  constructor(bus: EventBus) {
    super('physics', bus);
  }

  public async initialize(_scene: Scene): Promise<void> {
    this.position.set(0, 3, 0);
  }

  public attachPlayer(playerGroup: THREE.Group): void {
    this.playerGroup = playerGroup;
  }

  public update(
    delta: number,
    input: { turn: number; accelerate: number; brake: boolean; boost: boolean; hover: boolean; climb: boolean; dive: boolean; celebrate: boolean },
    playerState: { speed: number; altitude: number; state: PlayerStateName; heading: number; velocity: THREE.Vector3 },
    sceneManager?: SceneManager,
    zoneEffect?: 'boost' | 'slow' | 'none',
    windForce?: THREE.Vector3,
    obstacleCollision?: THREE.Vector3 | null,
  ): void {
    const dt = Math.min(delta, 0.1);

    // Decay timers
    if (this.collisionCooldown > 0) this.collisionCooldown -= dt;
    if (this.wobblyTime > 0) this.wobblyTime -= dt;
    if (this.boostImpulseTimer > 0) this.boostImpulseTimer -= dt;

    // Zone modifiers
    const zoneBoostMult = zoneEffect === 'boost' ? 1.35 : 1.0;
    const zoneSlowMult = zoneEffect === 'slow' ? 0.55 : 1.0;

    // Boost logic
    const boostActive = input.boost && !input.brake && this.collisionCooldown <= 0;
    const boostPower = boostActive ? 1.8 * zoneBoostMult : 1.0;
    const accelRate = boostActive ? 45.0 : 26.0;
    const decelRate = input.brake ? 60.0 : 16.0;

    const maxSpeed = (boostActive ? 150.0 : 100.0) * zoneBoostMult * zoneSlowMult;

    let targetSpeed = 0;
    if (this.collisionCooldown <= 0) {
      if (input.accelerate > 0) {
        targetSpeed = maxSpeed * input.accelerate;
      } else if (input.brake) {
        targetSpeed = 10.0;
      } else if (input.hover) {
        targetSpeed = 0.0;
      } else {
        targetSpeed = 0.0;
      }
    } else {
      targetSpeed = 10.0;
    }

    if (playerState.speed < targetSpeed) {
      playerState.speed = Math.min(targetSpeed, playerState.speed + accelRate * dt);
    } else if (playerState.speed > targetSpeed) {
      playerState.speed = Math.max(targetSpeed, playerState.speed - decelRate * dt);
    }

    // Boost impulse: sudden velocity surge on boost start
    if (boostActive && this.boostImpulseTimer <= 0) {
      this.boostImpulseTimer = 0.15;
      const impulse = new THREE.Vector3(
        Math.sin(playerState.heading),
        0,
        Math.cos(playerState.heading),
      ).multiplyScalar(boostPower * 5.0);
      this.velocity.add(impulse);
    }

    // Air drag
    const dragCoeff = boostActive ? 0.012 : 0.04;
    playerState.speed -= playerState.speed * dragCoeff * dt;

    // Yaw
    const speedRatio = Math.min(1.0, playerState.speed / 40.0);
    const yawRate = 2.2 * speedRatio;
    if (this.collisionCooldown <= 0) {
      playerState.heading -= input.turn * yawRate * dt;
    }

    // Banking (roll) — stronger during boost
    const boostRollExtra = boostActive ? 0.2 : 0.0;
    const targetRoll = -input.turn * (0.45 + boostRollExtra) * speedRatio;
    this.rollAngle = THREE.MathUtils.lerp(this.rollAngle, targetRoll, dt * 6.0);

    // Counter-roll on brake
    if (input.brake) {
      this.rollAngle = THREE.MathUtils.lerp(this.rollAngle, 0, dt * 8.0);
    }

    // Altitude / Pitch
    let targetPitch = 0;
    let liftSpeed = 0;

    if (this.collisionCooldown <= 0) {
      if (input.climb) {
        liftSpeed = 14.0;
        targetPitch = 0.32;
      } else if (input.dive) {
        liftSpeed = -14.0;
        targetPitch = -0.32;
      } else if (input.hover) {
        // Hover stabilization: gentle Y oscillation
        this.hoverOscPhase += dt * 1.8;
        liftSpeed = Math.sin(this.hoverOscPhase) * 1.2;
        targetPitch = 0.0;
      } else {
        liftSpeed = 0;
        targetPitch = 0.0;
      }
    }
    this.pitchAngle = THREE.MathUtils.lerp(this.pitchAngle, targetPitch, dt * 5.0);

    // Apply altitude change
    playerState.altitude += liftSpeed * dt;

    // Landing polish: smooth approach to minimum altitude
    if (playerState.altitude < 2.0 && !input.climb) {
      playerState.altitude = THREE.MathUtils.lerp(playerState.altitude, 2.0, dt * 3.0);
    }

    playerState.altitude = Math.max(0.8, Math.min(45.0, playerState.altitude));

    // Direction vector
    const forward = new THREE.Vector3(
      Math.sin(playerState.heading),
      targetPitch,
      Math.cos(playerState.heading),
    ).normalize();

    const targetVelocity = forward.clone().multiplyScalar(playerState.speed * 0.15);
    const driftAlignSpeed = input.brake ? 1.5 : 3.8;
    this.velocity.lerp(targetVelocity, dt * driftAlignSpeed);

    // Apply wind force
    if (windForce && windForce.lengthSq() > 0) {
      this.velocity.add(windForce);
    }

    // Slow zone: dampen velocity
    if (zoneEffect === 'slow') {
      this.velocity.multiplyScalar(1 - 0.4 * dt);
    }

    // Collision recovery
    let collisionDetected = false;
    const collisionNormal = new THREE.Vector3();

    // Ground collision
    if (playerState.altitude <= 0.8) {
      playerState.altitude = 0.8;
      if (this.velocity.y < -0.5) {
        collisionDetected = true;
        collisionNormal.set(0, 1, 0);
      }
    }

    // Scene colliders
    if (sceneManager && sceneManager.colliders.length > 0 && this.playerGroup) {
      const playerPos = this.playerGroup.position;
      for (const col of sceneManager.colliders) {
        const dist = playerPos.distanceTo(col.position);
        const minDist = col.radius + 1.2;
        if (dist < minDist && this.collisionCooldown <= 0) {
          collisionDetected = true;
          collisionNormal.copy(playerPos).sub(col.position).normalize();
          this.position.copy(col.position).add(collisionNormal.clone().multiplyScalar(minDist + 0.05));
          break;
        }
      }
    }

    // Obstacle collisions
    if (obstacleCollision && this.collisionCooldown <= 0) {
      collisionDetected = true;
      collisionNormal.copy(obstacleCollision);
    }

    if (collisionDetected && this.collisionCooldown <= 0) {
      this.collisionCooldown = 0.8;
      this.wobblyTime = 0.6;

      const bounce = collisionNormal.clone().multiplyScalar(this.velocity.dot(collisionNormal));
      this.velocity.sub(bounce.multiplyScalar(2.0));
      this.velocity.multiplyScalar(0.35);
      playerState.speed = this.velocity.length() / 0.15;

      this.bus.emit('physics:collision', {});
    }

    // Update position
    const nextPosition = this.position.clone().add(this.velocity.clone().multiplyScalar(dt));
    nextPosition.y = playerState.altitude;
    this.position.copy(nextPosition);

    playerState.velocity.copy(this.velocity);

    if (this.playerGroup) {
      this.playerGroup.position.copy(this.position);
      this.playerGroup.rotation.set(this.pitchAngle, playerState.heading, this.rollAngle);
    }
  }

  public getWobblyTime(): number {
    return this.wobblyTime;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// LightingManager (improved)
// ─────────────────────────────────────────────────────────────────────────────

export class LightingManager extends BaseManager {
  private ambient: THREE.AmbientLight | null = null;
  private directional: THREE.DirectionalLight | null = null;
  private hemi: THREE.HemisphereLight | null = null;
  private magicPointA: THREE.PointLight | null = null;
  private magicPointB: THREE.PointLight | null = null;
  private timeOfDay = 0; // 0–1 cyclic
  private todSpeed = 0.006; // very slow day cycle

  constructor(bus: EventBus) {
    super('lighting', bus);
  }

  public initialize(scene: Scene): void {
    // Ambient for fill
    this.ambient = new THREE.AmbientLight('#93c5fd', 0.35);

    // Main directional (sun)
    this.directional = new THREE.DirectionalLight('#fff8e7', 1.6);
    this.directional.position.set(25, 40, 15);
    this.directional.castShadow = true;
    this.directional.shadow.mapSize.set(2048, 2048);
    this.directional.shadow.camera.near = 0.5;
    this.directional.shadow.camera.far = 200;
    this.directional.shadow.camera.left = -80;
    this.directional.shadow.camera.right = 80;
    this.directional.shadow.camera.top = 80;
    this.directional.shadow.camera.bottom = -80;
    this.directional.shadow.bias = -0.0005;
    this.directional.shadow.radius = 3; // soft shadows

    // Sky dome hemisphere
    this.hemi = new THREE.HemisphereLight('#4f46e5', '#134e4a', 0.75);

    // Magic accent lights
    this.magicPointA = new THREE.PointLight('#8b5cf6', 2.2, 35, 2);
    this.magicPointA.position.set(-10, 8, -22);
    this.magicPointB = new THREE.PointLight('#06b6d4', 1.5, 28, 2);
    this.magicPointB.position.set(18, 12, -40);

    scene.add(this.ambient, this.hemi, this.directional, this.magicPointA, this.magicPointB);
  }

  public update(delta: number, settings: GraphicsSettings): void {
    if (!this.directional || !this.ambient || !this.hemi || !this.magicPointA || !this.magicPointB) return;

    // Time-of-day: slow drift
    this.timeOfDay = (this.timeOfDay + delta * this.todSpeed) % 1.0;
    const tod = this.timeOfDay;

    // Cycle colours: dawn → day → dusk → night
    const sunAngle = tod * Math.PI * 2;
    const dayFactor = Math.max(0, Math.sin(sunAngle));
    const duskFactor = Math.max(0, Math.sin(sunAngle * 2)) * 0.5;

    const sunColor = new THREE.Color().lerpColors(
      new THREE.Color('#1a0a2e'), // night
      new THREE.Color('#fff8e7'), // day
      dayFactor,
    );
    this.directional.color.copy(sunColor);
    this.directional.intensity = settings.hdr ? (0.6 + dayFactor * 1.2) : (0.5 + dayFactor * 0.8);
    this.directional.position.set(
      25 * Math.cos(sunAngle),
      20 + 25 * Math.sin(sunAngle),
      15,
    );

    const ambColor = new THREE.Color().lerpColors(
      new THREE.Color('#0d0d2b'), // night
      new THREE.Color('#bfdbfe'), // day
      dayFactor,
    );
    this.ambient.color.copy(ambColor);
    this.ambient.intensity = settings.ambientOcclusion ? (0.2 + dayFactor * 0.4) : (0.1 + dayFactor * 0.25);

    // Dusk: orange-pink hemisphere
    if (duskFactor > 0.1) {
      this.hemi.color.lerpColors(new THREE.Color('#4f46e5'), new THREE.Color('#f97316'), duskFactor);
    } else {
      this.hemi.color.set(settings.hdr ? '#4f46e5' : '#3730a3');
    }
    this.hemi.intensity = settings.hdr ? 0.85 : 0.55;

    // Volumetric fog: denser at night
    // (actual fog applied via applySettings)

    // Magic points pulse
    this.magicPointA.intensity = (settings.bloom ? 2.2 : 1.2) + Math.sin(performance.now() * 0.002) * 0.4;
    this.magicPointB.intensity = (settings.bloom ? 1.5 : 0.8) + Math.cos(performance.now() * 0.0025) * 0.3;
  }

  public applySettings(settings: GraphicsSettings): void {
    if (!this.directional || !this.ambient || !this.hemi || !this.magicPointA) return;

    this.directional.castShadow = settings.shadows;
    this.directional.shadow.radius = settings.shadows ? 3 : 0;
    this.magicPointA.intensity = settings.bloom ? 2.2 : 1.0;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ParticleManager (improved)
// ─────────────────────────────────────────────────────────────────────────────

export class ParticleManager extends BaseManager {
  private particles: THREE.Mesh[] = [];
  private trail: THREE.Mesh[] = [];
  private boostParticles: THREE.Mesh[] = [];
  private ambientParticles: THREE.Mesh[] = [];
  private speedLines: THREE.Mesh[] = [];
  private crystalSparkles: THREE.Mesh[] = [];
  private collisionSparks: THREE.Mesh[] = [];
  private windRibbons: THREE.Mesh[] = [];
  private scene: Scene | null = null;
  private collisionSparksTimer = 0;
  private boostBurstTimer = 0;
  private boostBurstRing: THREE.Mesh | null = null;

  constructor(bus: EventBus) {
    super('particles', bus);
  }

  public initialize(scene: Scene): void {
    this.scene = scene;

    // ── Broom glow particles ──
    for (let i = 0; i < 120; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 4, 4),
        new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.7 }),
      );
      scene.add(p);
      this.particles.push(p);
    }

    // ── Trail ──
    for (let i = 0; i < 50; i++) {
      const t = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 4, 4),
        new THREE.MeshBasicMaterial({ color: '#f0abfc', transparent: true, opacity: 0.8 }),
      );
      scene.add(t);
      this.trail.push(t);
    }

    // ── Boost particles ──
    for (let i = 0; i < 50; i++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 4, 4),
        new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.75 }),
      );
      scene.add(b);
      this.boostParticles.push(b);
    }

    // ── Ambient magic sparkles ──
    for (let i = 0; i < 40; i++) {
      const a = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.035, 0),
        new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.5 }),
      );
      scene.add(a);
      this.ambientParticles.push(a);
    }

    // ── Speed lines ──
    for (let i = 0; i < 30; i++) {
      const line = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 2.5 + Math.random() * 2.5, 3),
        new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.0 }),
      );
      scene.add(line);
      this.speedLines.push(line);
    }

    // ── Crystal sparkles ──
    for (let i = 0; i < 30; i++) {
      const sp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.06, 0),
        new THREE.MeshBasicMaterial({ color: '#a78bfa', transparent: true, opacity: 0.0 }),
      );
      scene.add(sp);
      this.crystalSparkles.push(sp);
    }

    // ── Collision sparks ──
    for (let i = 0; i < 20; i++) {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 4, 4),
        new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.0 }),
      );
      scene.add(sp);
      this.collisionSparks.push(sp);
    }

    // ── Wind ribbons ──
    for (let i = 0; i < 15; i++) {
      const ribbon = new THREE.Mesh(
        new THREE.PlaneGeometry(0.06, 2.5),
        new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
      );
      scene.add(ribbon);
      this.windRibbons.push(ribbon);
    }

    // ── Boost burst ring ──
    this.boostBurstRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.06, 6, 24),
      new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.0 }),
    );
    scene.add(this.boostBurstRing);

    // Listen for collision events
    this.bus.on('physics:collision', () => {
      this.collisionSparksTimer = 0.5;
    });
  }

  public triggerBoostBurst(): void {
    this.boostBurstTimer = 0.6;
  }

  public update(delta: number, playerPosition: THREE.Vector3, speed: number, boost: boolean, windForce?: THREE.Vector3): void {
    const time = performance.now() * 0.001;
    const speedNorm = Math.min(1, speed / 100);

    // ── Broom glow orbs ──
    this.particles.forEach((p, i) => {
      const angle = (i / this.particles.length) * Math.PI * 2 + time * 0.6;
      p.position.set(
        playerPosition.x + Math.cos(angle) * 0.38,
        playerPosition.y - 0.18 + Math.sin(i + time * 0.8) * 0.15,
        playerPosition.z + Math.sin(angle) * 0.38,
      );
      p.scale.setScalar(0.18 + speed * 0.004);
      (p.material as THREE.MeshBasicMaterial).opacity = Math.min(0.9, 0.2 + speed * 0.004);
    });

    // ── Trail ──
    this.trail.forEach((t, i) => {
      const offset = i * 0.1;
      t.position.set(
        playerPosition.x - Math.sin(time + i * 0.3) * offset * 0.3,
        playerPosition.y - 0.12 + Math.sin(time + i) * 0.04,
        playerPosition.z - offset,
      );
      t.scale.setScalar(Math.max(0.01, 0.18 - i * 0.003) * (1 + speedNorm));
      (t.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.5 - i * 0.01) * speedNorm;
    });

    // ── Boost particles ──
    this.boostParticles.forEach((b, i) => {
      const spread = boost ? 1.6 : 0.4;
      b.position.set(
        playerPosition.x + Math.cos(i * 0.7 + time) * spread,
        playerPosition.y + Math.sin(i * 0.5 + time * 0.7) * spread * 0.5,
        playerPosition.z + Math.sin(i * 0.6 + time) * spread,
      );
      b.scale.setScalar(boost ? 0.5 : 0.12);
      (b.material as THREE.MeshBasicMaterial).opacity = boost ? 0.9 : 0.1;
    });

    // ── Ambient sparkles ──
    this.ambientParticles.forEach((a, i) => {
      a.position.set(
        playerPosition.x + Math.cos(i * 0.7 + time) * 3.5,
        playerPosition.y + 1.5 + Math.sin(i * 0.5 + time * 0.7) * 1.0,
        playerPosition.z + Math.sin(i * 0.6 + time) * 3.5,
      );
      a.scale.setScalar(0.12 + Math.sin(time + i) * 0.04);
      (a.material as THREE.MeshBasicMaterial).opacity = 0.3 + Math.sin(time + i) * 0.1;
    });

    // ── Speed lines (visible at high speed) ──
    this.speedLines.forEach((line, i) => {
      const visible = speedNorm > 0.4;
      const mat = line.material as THREE.MeshBasicMaterial;
      if (visible) {
        line.position.set(
          playerPosition.x + (Math.random() - 0.5) * 5,
          playerPosition.y + (Math.random() - 0.5) * 2,
          playerPosition.z - 2 - i * 0.5,
        );
        line.rotation.x = Math.PI / 2;
        mat.opacity = (speedNorm - 0.4) * 0.8;
      } else {
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, 0, delta * 5);
      }
    });

    // ── Crystal sparkles (near player) ──
    this.crystalSparkles.forEach((sp, i) => {
      sp.position.set(
        playerPosition.x + Math.cos(i * 1.2 + time * 0.9) * 4.5,
        playerPosition.y + Math.sin(i * 0.8 + time) * 2.5,
        playerPosition.z + Math.sin(i * 1.1 + time * 0.7) * 4.5,
      );
      sp.rotation.y = time + i;
      const mat = sp.material as THREE.MeshBasicMaterial;
      mat.opacity = (0.3 + Math.sin(time * 2 + i) * 0.2) * (speed > 5 ? 1 : speed / 5);
    });

    // ── Collision sparks ──
    if (this.collisionSparksTimer > 0) {
      this.collisionSparksTimer -= delta;
      this.collisionSparks.forEach((sp, i) => {
        sp.position.set(
          playerPosition.x + (Math.random() - 0.5) * 3,
          playerPosition.y + Math.random() * 2,
          playerPosition.z + (Math.random() - 0.5) * 3,
        );
        sp.scale.setScalar(0.3 + Math.random() * 0.3);
        (sp.material as THREE.MeshBasicMaterial).opacity = this.collisionSparksTimer * 2.0;
        (sp.material as THREE.MeshBasicMaterial).color.setHex(i % 2 === 0 ? 0xfbbf24 : 0xf43f5e);
      });
    } else {
      this.collisionSparks.forEach((sp) => {
        (sp.material as THREE.MeshBasicMaterial).opacity = 0;
      });
    }

    // ── Wind ribbons ──
    if (windForce && windForce.lengthSq() > 0.01) {
      const windStr = windForce.length();
      this.windRibbons.forEach((r, i) => {
        r.position.set(
          playerPosition.x + (Math.random() - 0.5) * 6,
          playerPosition.y + (Math.random() - 0.5) * 3,
          playerPosition.z + (Math.random() - 0.5) * 6,
        );
        r.rotation.z = time * 2 + i;
        r.lookAt(r.position.clone().add(windForce));
        (r.material as THREE.MeshBasicMaterial).opacity = Math.min(0.7, windStr * 0.08);
      });
    } else {
      this.windRibbons.forEach((r) => {
        (r.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.lerp(
          (r.material as THREE.MeshBasicMaterial).opacity,
          0,
          delta * 3,
        );
      });
    }

    // ── Boost burst ring ──
    if (this.boostBurstRing) {
      if (this.boostBurstTimer > 0) {
        this.boostBurstTimer -= delta;
        const progress = 1 - this.boostBurstTimer / 0.6;
        this.boostBurstRing.position.copy(playerPosition);
        this.boostBurstRing.scale.setScalar(1 + progress * 8);
        (this.boostBurstRing.material as THREE.MeshBasicMaterial).opacity = (1 - progress) * 0.8;
      } else {
        (this.boostBurstRing.material as THREE.MeshBasicMaterial).opacity = 0;
      }
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AnimationManager (full 10-state machine)
// ─────────────────────────────────────────────────────────────────────────────

export class AnimationManager extends BaseManager {
  private state: PlayerStateName = 'idle';
  private prevState: PlayerStateName = 'idle';
  private timeAccumulator = 0;
  private stateDwellTime = 0;
  private minDwellTime = 0.12; // minimum time in each state

  constructor(bus: EventBus) {
    super('animation', bus);
  }

  public update(
    delta: number,
    playerGroup: THREE.Group | null,
    input: { turn: number; accelerate: number; brake: boolean; boost: boolean; hover: boolean; climb: boolean; dive: boolean; celebrate: boolean },
    speed: number,
  ): void {
    this.timeAccumulator += delta;
    this.stateDwellTime += delta;

    if (!playerGroup) return;

    // ── State machine transitions (with dwell guard) ──
    const canTransition = this.stateDwellTime >= this.minDwellTime;
    if (canTransition) {
      let nextState: PlayerStateName = this.state;

      if (input.celebrate) {
        nextState = 'celebrate';
      } else if (input.boost && speed > 5) {
        nextState = 'boost';
      } else if (input.brake) {
        nextState = 'brake';
      } else if (input.hover) {
        nextState = 'hover';
      } else if (input.climb) {
        nextState = 'takeoff';
      } else if (input.dive) {
        nextState = 'landing';
      } else if (speed > 85) {
        nextState = 'fast';
      } else if (speed > 15) {
        nextState = 'cruise';
      } else if (speed > 0.5) {
        nextState = 'mount';
      } else {
        nextState = 'idle';
      }

      if (nextState !== this.state) {
        this.prevState = this.state;
        this.state = nextState;
        this.stateDwellTime = 0;
        this.bus.emit('player:state', { state: this.state });
      }
    }

    const t = this.timeAccumulator;
    const wizard = playerGroup.children[0];
    const broom = playerGroup.children[1];
    if (!wizard || !broom) return;

    // ── Per-state visual animations ──
    switch (this.state) {
      case 'idle': {
        // Gentle floating bob
        wizard.position.y = 0.35 + Math.sin(t * 1.5) * 0.05;
        wizard.rotation.y = Math.sin(t * 0.4) * 0.06;
        broom.rotation.y = Math.sin(t * 0.5) * 0.05;
        playerGroup.position.y = THREE.MathUtils.lerp(playerGroup.position.y, playerGroup.position.y, delta * 2);
        break;
      }
      case 'mount': {
        wizard.position.y = 0.35 + Math.sin(t * 1.8) * 0.04;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, 0.18, delta * 3);
        break;
      }
      case 'takeoff': {
        wizard.position.y = 0.35 + Math.sin(t * 3) * 0.06;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, 0.35, delta * 5);
        broom.rotation.y = Math.sin(t * 2) * 0.08;
        break;
      }
      case 'cruise': {
        wizard.position.y = 0.35 + Math.sin(t * 2.5) * 0.04;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, 0.22, delta * 4);
        broom.rotation.y = Math.sin(t * 1.5) * 0.04;
        break;
      }
      case 'fast': {
        wizard.position.y = 0.35 + Math.sin(t * 4) * 0.035;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, 0.38, delta * 6);
        broom.rotation.y = Math.sin(t * 3) * 0.06;
        break;
      }
      case 'boost': {
        wizard.position.y = 0.35 + Math.sin(t * 6) * 0.03;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, 0.48, delta * 8);
        wizard.scale.setScalar(0.97 + Math.sin(t * 8) * 0.03); // subtle pulse
        broom.rotation.y = Math.sin(t * 5) * 0.1;
        break;
      }
      case 'brake': {
        wizard.position.y = 0.35 + Math.sin(t * 1.5) * 0.03;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, -0.15, delta * 5);
        wizard.scale.setScalar(1.0);
        break;
      }
      case 'hover': {
        wizard.position.y = 0.35 + Math.sin(t * 1.2) * 0.08;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, 0.0, delta * 4);
        wizard.rotation.z = Math.sin(t * 0.8) * 0.08;
        broom.rotation.y = Math.sin(t * 0.6) * 0.12;
        break;
      }
      case 'landing': {
        wizard.position.y = 0.35 + Math.sin(t * 2) * 0.04;
        wizard.rotation.x = THREE.MathUtils.lerp(wizard.rotation.x, -0.25, delta * 5);
        wizard.scale.setScalar(1.0);
        break;
      }
      case 'celebrate': {
        wizard.position.y = 0.35 + Math.abs(Math.sin(t * 4)) * 0.3;
        wizard.rotation.y = t * 2.5;
        wizard.scale.setScalar(1.0 + Math.abs(Math.sin(t * 6)) * 0.08);
        broom.rotation.y = t * 1.5;
        break;
      }
    }

    // Ensure scale returns to normal in non-boost/celebrate states
    if (this.state !== 'boost' && this.state !== 'celebrate') {
      wizard.scale.setScalar(THREE.MathUtils.lerp(wizard.scale.x, 1.0, delta * 3));
    }
  }

  public getCurrentState(): PlayerStateName {
    return this.state;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AudioManager (enhanced)
// ─────────────────────────────────────────────────────────────────────────────

export class AudioManager extends BaseManager {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;

  private windNoise: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;

  private ambientOsc: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientOsc2: OscillatorNode | null = null;
  private ambientGain2: GainNode | null = null;

  private arpPhase = 0;
  private arpTimer = 0;
  private wrongWayBeepTimer = 0;
  private isWrongWay = false;

  // Pentatonic arpeggio for ambient magic
  private readonly arpNotes = [220, 261.6, 293.7, 349.2, 392, 440, 523.3];

  constructor(bus: EventBus) {
    super('audio', bus);
  }

  public initialize(): void {
    if (typeof window === 'undefined') return;

    try {
      this.context = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.masterGain = this.context.createGain();
      this.masterGain.connect(this.context.destination);

      this.musicGain = this.context.createGain();
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.context.createGain();
      this.sfxGain.connect(this.masterGain);

      // Wind noise
      const bufferSize = 2 * this.context.sampleRate;
      const noiseBuffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      this.windNoise = this.context.createBufferSource();
      this.windNoise.buffer = noiseBuffer;
      this.windNoise.loop = true;

      this.windFilter = this.context.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.Q.value = 1.2;
      this.windFilter.frequency.value = 350;

      this.windGain = this.context.createGain();
      this.windGain.gain.value = 0;

      this.windNoise.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.sfxGain);
      this.windNoise.start();

      // Broom engine
      this.engineOsc = this.context.createOscillator();
      this.engineOsc.type = 'triangle';
      this.engineOsc.frequency.value = 80;

      this.engineFilter = this.context.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 220;

      this.engineGain = this.context.createGain();
      this.engineGain.gain.value = 0;

      this.engineOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();

      // Ambient magical drone A
      this.ambientOsc = this.context.createOscillator();
      this.ambientOsc.type = 'sine';
      this.ambientOsc.frequency.value = 110;
      this.ambientGain = this.context.createGain();
      this.ambientGain.gain.value = 0.04;
      this.ambientOsc.connect(this.ambientGain);
      this.ambientGain.connect(this.musicGain);
      this.ambientOsc.start();

      // Ambient magical drone B (fifth harmony)
      this.ambientOsc2 = this.context.createOscillator();
      this.ambientOsc2.type = 'triangle';
      this.ambientOsc2.frequency.value = 165;
      this.ambientGain2 = this.context.createGain();
      this.ambientGain2.gain.value = 0.025;
      this.ambientOsc2.connect(this.ambientGain2);
      this.ambientGain2.connect(this.musicGain);
      this.ambientOsc2.start();

    } catch (e) {
      console.warn('Failed to initialize Web Audio API', e);
    }
  }

  public updateVolume(settings: GraphicsSettings): void {
    if (!this.context || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    this.masterGain.gain.setTargetAtTime(settings.volumeMaster, this.context.currentTime, 0.1);
    this.musicGain.gain.setTargetAtTime(settings.volumeMusic, this.context.currentTime, 0.1);
    this.sfxGain.gain.setTargetAtTime(settings.volumeSfx, this.context.currentTime, 0.1);
  }

  public updateSounds(speed: number, isBoosting: boolean): void {
    if (!this.context || this.context.state === 'suspended') return;

    const normSpeed = Math.min(150, speed) / 150;

    // Broom engine hum
    if (this.engineOsc && this.engineGain && this.engineFilter) {
      const baseFreq = 65 + normSpeed * 160;
      this.engineOsc.frequency.setTargetAtTime(baseFreq, this.context.currentTime, 0.1);
      const baseGain = 0.04 + (isBoosting ? 0.22 : 0.0) + normSpeed * 0.16;
      this.engineGain.gain.setTargetAtTime(baseGain, this.context.currentTime, 0.15);
      const filterCutoff = 160 + normSpeed * 480;
      this.engineFilter.frequency.setTargetAtTime(filterCutoff, this.context.currentTime, 0.1);
    }

    // Wind
    if (this.windGain && this.windFilter) {
      const targetGain = normSpeed * 0.38;
      this.windGain.gain.setTargetAtTime(targetGain, this.context.currentTime, 0.15);
      const targetFreq = 180 + normSpeed * 950;
      this.windFilter.frequency.setTargetAtTime(targetFreq, this.context.currentTime, 0.1);
    }
  }

  public updateAmbient(delta: number): void {
    if (!this.context || this.context.state === 'suspended') return;

    // Arpeggio sequence
    this.arpTimer += delta;
    if (this.arpTimer > 0.55) {
      this.arpTimer = 0;
      this.arpPhase = (this.arpPhase + 1) % this.arpNotes.length;
      if (this.ambientOsc) {
        const freq = this.arpNotes[this.arpPhase] ?? 220;
        this.ambientOsc.frequency.setTargetAtTime(freq, this.context.currentTime, 0.05);
      }
      if (this.ambientOsc2) {
        const freq2 = this.arpNotes[(this.arpPhase + 2) % this.arpNotes.length] ?? 293.7;
        this.ambientOsc2.frequency.setTargetAtTime(freq2, this.context.currentTime, 0.05);
      }
    }

    // Wrong-way warning beep
    if (this.isWrongWay) {
      this.wrongWayBeepTimer += delta;
      if (this.wrongWayBeepTimer > 0.8) {
        this.wrongWayBeepTimer = 0;
        this.playWrongWayBeep();
      }
    }
  }

  public setWrongWay(wrongWay: boolean): void {
    this.isWrongWay = wrongWay;
    if (!wrongWay) this.wrongWayBeepTimer = 0;
  }

  public playBoost(): void {
    if (!this.context || !this.sfxGain || this.context.state === 'suspended') return;

    const osc = this.context.createOscillator();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, this.context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(750, this.context.currentTime + 0.4);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(250, this.context.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2500, this.context.currentTime + 0.4);
    filter.Q.value = 3.5;

    gain.gain.setValueAtTime(0.01, this.context.currentTime);
    gain.gain.linearRampToValueAtTime(0.28, this.context.currentTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.6);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.context.currentTime + 0.6);
  }

  public playCollision(): void {
    if (!this.context || !this.sfxGain || this.context.state === 'suspended') return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, this.context.currentTime);
    osc.frequency.linearRampToValueAtTime(35, this.context.currentTime + 0.35);

    gain.gain.setValueAtTime(0.7, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.context.currentTime + 0.4);

    // Noise burst
    const bufferSize = Math.floor(0.2 * this.context.sampleRate);
    const noiseBuffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const outputData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      outputData[i] = Math.random() * 2 - 1;
    }
    const noiseNode = this.context.createBufferSource();
    noiseNode.buffer = noiseBuffer;

    const noiseFilter = this.context.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 950;

    const noiseGain = this.context.createGain();
    noiseGain.gain.setValueAtTime(0.25, this.context.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.2);

    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noiseNode.start();
    noiseNode.stop(this.context.currentTime + 0.2);
  }

  public playCheckpoint(): void {
    if (!this.context || !this.sfxGain || this.context.state === 'suspended') return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, this.context.currentTime);
    osc.frequency.linearRampToValueAtTime(880, this.context.currentTime + 0.1);

    gain.gain.setValueAtTime(0.2, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.context.currentTime + 0.3);
  }

  public playLapComplete(): void {
    if (!this.context || !this.sfxGain || this.context.state === 'suspended') return;

    const ctx = this.context;
    const sfx = this.sfxGain;
    // Ascending fanfare arpeggio
    const notes = [440, 554.4, 659.3, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.12;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      osc.connect(gain);
      gain.connect(sfx);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playReset(): void {
    if (!this.context || !this.sfxGain || this.context.state === 'suspended') return;
    const ctx = this.context;
    const sfx = this.sfxGain;
    // Descending chime on race reset
    const notes = [880, 659.3, 440, 330];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.1;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(sfx);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  private playWrongWayBeep(): void {
    if (!this.context || !this.sfxGain || this.context.state === 'suspended') return;

    const osc = this.context.createOscillator();
    const gain = this.context.createGain();

    osc.type = 'square';
    osc.frequency.value = 220;

    gain.gain.setValueAtTime(0.15, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(this.context.currentTime + 0.15);
  }

  public resume(): void {
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  public dispose(): void {
    if (this.context) {
      this.context.close();
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// InputManager
// ─────────────────────────────────────────────────────────────────────────────

export class InputManager extends BaseManager {
  private pressed = new Set<string>();

  public state = {
    turn: 0,
    accelerate: 0,
    brake: false,
    boost: false,
    hover: false,
    climb: false,
    dive: false,
    celebrate: false,
    reset: false,
  };

  private readonly bindings = {
    turnLeft: ['arrowleft', 'a'],
    turnRight: ['arrowright', 'd'],
    accelerate: ['arrowup', 'w'],
    brake: ['arrowdown', 's', 'shift'],
    boost: ['control', 'x'],
    hover: ['h'],
    pause: ['escape'],
    climb: ['space', 'q'],
    dive: ['e'],
    celebrate: ['c'],
    reset: ['r'],
  };

  constructor(bus: EventBus) {
    super('input', bus);
  }

  public initialize(): void {
    if (typeof window === 'undefined') return;

    try {
      const saved = window.localStorage.getItem('magical-racing-keybindings');
      if (saved) {
        Object.assign(this.bindings, JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Could not load custom keybindings', e);
    }

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  public dispose(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }

  public getBindings() {
    return this.bindings;
  }

  public rebindKey(action: keyof typeof this.bindings, index: number, newKey: string): void {
    if (typeof window === 'undefined') return;
    this.bindings[action][index] = newKey.toLowerCase();
    try {
      window.localStorage.setItem('magical-racing-keybindings', JSON.stringify(this.bindings));
    } catch (e) {
      console.warn('Could not save custom keybindings', e);
    }
  }

  public update(): void {
    const isPressed = (keys: string[]) => keys.some((k) => this.pressed.has(k.toLowerCase()));

    const turnLeft = isPressed(this.bindings.turnLeft);
    const turnRight = isPressed(this.bindings.turnRight);
    const accelerate = isPressed(this.bindings.accelerate);
    const brake = isPressed(this.bindings.brake);

    this.state.turn = (turnRight ? 1 : 0) - (turnLeft ? 1 : 0);
    this.state.accelerate = (accelerate ? 1 : 0) - (brake ? 1 : 0);
    this.state.brake = brake;
    this.state.boost = isPressed(this.bindings.boost);
    this.state.hover = isPressed(this.bindings.hover);
    this.state.climb = isPressed(this.bindings.climb);
    this.state.dive = isPressed(this.bindings.dive);
    this.state.celebrate = isPressed(this.bindings.celebrate);
    this.state.reset = isPressed(this.bindings.reset);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'F11' || event.key === 'F12' || (event.ctrlKey && event.key === 'r')) {
      return;
    }
    const key = event.key.toLowerCase();
    this.pressed.add(key);

    if (this.bindings.pause.includes(key)) {
      event.preventDefault();
      this.bus.emit('engine:paused', { paused: true });
    }
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    this.pressed.delete(event.key.toLowerCase());
  };

  private handleBlur = (): void => {
    this.pressed.clear();
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// PerformanceManager (with optimization guidance)
// ─────────────────────────────────────────────────────────────────────────────

export class PerformanceManager extends BaseManager {
  private fps = 60;
  private frameTime = 0.016;
  private frameAccumulator = 0;
  private frames = 0;
  private drawCallHistory: number[] = [];
  private lowFpsFrames = 0;

  constructor(bus: EventBus) {
    super('performance', bus);
  }

  public update(delta: number, renderer: WebGLRenderer): { fps: number; frameTime: number; drawCalls: number; triangles: number } {
    this.frameAccumulator += delta;
    this.frames += 1;
    if (this.frameAccumulator >= 0.25) {
      this.fps = Math.round(this.frames / this.frameAccumulator);
      this.frameTime = this.frameAccumulator / this.frames;
      this.frameAccumulator = 0;
      this.frames = 0;
    }

    const drawCalls = renderer.info.render.calls;
    const triangles = renderer.info.render.triangles;

    this.drawCallHistory.push(drawCalls);
    if (this.drawCallHistory.length > 60) this.drawCallHistory.shift();

    // Low FPS counter for adaptive quality
    if (this.fps < 30) {
      this.lowFpsFrames++;
    } else {
      this.lowFpsFrames = Math.max(0, this.lowFpsFrames - 1);
    }

    // Reset renderer info each frame for accurate counts
    renderer.info.reset();

    return { fps: this.fps, frameTime: this.frameTime, drawCalls, triangles };
  }

  public getAverageDrawCalls(): number {
    if (this.drawCallHistory.length === 0) return 0;
    return this.drawCallHistory.reduce((a, b) => a + b, 0) / this.drawCallHistory.length;
  }

  public isLowPerformance(): boolean {
    return this.lowFpsFrames > 90; // 90 consecutive frames below 30fps
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ResourceManager
// ─────────────────────────────────────────────────────────────────────────────

export class ResourceManager extends BaseManager {
  private cache = new Map<string, THREE.Texture>();

  constructor(bus: EventBus) {
    super('resource', bus);
  }

  public getTexture(key: string): THREE.Texture {
    const cached = this.cache.get(key);
    if (cached) return cached;

    const texture = new THREE.CanvasTexture(this.createCanvas(key));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    this.cache.set(key, texture);
    return texture;
  }

  private createCanvas(key: string): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    ctx.fillStyle = key === 'cloud' ? '#dbeafe' : '#4ade80';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = key === 'cloud' ? '#ffffff' : '#22c55e';
    ctx.beginPath();
    ctx.arc(64, 96, 40, 0, Math.PI * 2);
    ctx.arc(128, 72, 56, 0, Math.PI * 2);
    ctx.arc(190, 96, 40, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SaveManager
// ─────────────────────────────────────────────────────────────────────────────

export class SaveManager extends BaseManager {
  public static readonly STORAGE_KEY = 'magical-racing-engine-settings';

  constructor(bus: EventBus) {
    super('save', bus);
  }

  public loadSettings(): GraphicsSettings {
    if (typeof window === 'undefined') return this.defaultSettings();

    try {
      const raw = window.localStorage.getItem(SaveManager.STORAGE_KEY);
      if (!raw) return this.defaultSettings();
      return { ...this.defaultSettings(), ...JSON.parse(raw) } as GraphicsSettings;
    } catch {
      return this.defaultSettings();
    }
  }

  public saveSettings(settings: GraphicsSettings): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SaveManager.STORAGE_KEY, JSON.stringify(settings));
  }

  public defaultSettings(): GraphicsSettings {
    return {
      bloom: true,
      ambientOcclusion: true,
      shadows: true,
      fog: true,
      hdr: true,
      renderScale: 1,
      antiAliasing: true,
      drawDistance: 120,
      cameraDistance: 6.2,
      cameraHeight: 2.5,
      postProcessing: true,
      vsync: true,
      motionBlur: true,
      volumeMaster: 0.5,
      volumeMusic: 0.4,
      volumeSfx: 0.6,
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GameEngine
// ─────────────────────────────────────────────────────────────────────────────

export class GameEngine {
  public readonly bus = new EventBus();
  public readonly assetManager = new AssetManager(this.bus);
  public readonly sceneManager = new SceneManager(this.bus, this.assetManager);
  public readonly cameraManager = new CameraManager(this.bus);
  public readonly physicsManager = new PhysicsManager(this.bus);
  public readonly lightingManager = new LightingManager(this.bus);
  public readonly particleManager = new ParticleManager(this.bus);
  public readonly animationManager = new AnimationManager(this.bus);
  public readonly audioManager = new AudioManager(this.bus);
  public readonly inputManager = new InputManager(this.bus);
  public readonly performanceManager = new PerformanceManager(this.bus);
  public readonly resourceManager = new ResourceManager(this.bus);
  public readonly saveManager = new SaveManager(this.bus);
  public readonly trackManager = new PracticeTrackManager(this.bus);
  public readonly obstacleManager = new ObstacleManager(this.bus);

  private scene: Scene | null = null;
  private camera: PerspectiveCamera | null = null;
  private renderer: WebGLRenderer | null = null;
  private settings: GraphicsSettings;
  private paused = false;
  private countdown = 3;
  private playerState = {
    speed: 0,
    altitude: 3.0,
    state: 'idle' as PlayerStateName,
    heading: 0,
    velocity: new THREE.Vector3(),
  };
  private playerPosition = new THREE.Vector3();
  private lastCountdown = 0;
  private hudState: GameHudState;
  private wasBoosting = false;
  private wasResetting = false;
  private windForce = new THREE.Vector3();
  private zoneEffect: 'boost' | 'slow' | 'none' = 'none';
  private ringsCrossed = 0;

  constructor(scene: Scene, camera: PerspectiveCamera, renderer: WebGLRenderer) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.settings = this.saveManager.loadSettings();
    this.hudState = {
      paused: false,
      countdown: this.countdown,
      speed: 0,
      metrics: {
        fps: 60,
        frameTime: 0.016,
        drawCalls: 0,
        triangles: 0,
        playerSpeed: 0,
        playerPosition: [0, 0, 0],
        cameraPosition: [0, 0, 0],
        playerVelocity: [0, 0, 0],
        playerState: 'idle',
        altitude: 3.0,
        heading: 0,
      },
      settings: this.settings,
      race: {
        lap: 1,
        totalLaps: 3,
        checkpoint: 0,
        totalCheckpoints: 10,
        raceTime: 0,
        lapTime: 0,
        bestLap: 0,
        wrongWay: false,
        zoneEffect: 'none',
        ringsCrossed: 0,
      },
    };
  }

  public async initialize(): Promise<void> {
    this.sceneManager.initialize(this.scene as Scene);
    this.cameraManager.initialize(this.camera as PerspectiveCamera);
    this.lightingManager.initialize(this.scene as Scene);
    this.particleManager.initialize(this.scene as Scene);
    this.trackManager.initialize(this.scene as Scene);
    this.obstacleManager.initialize(this.scene as Scene);
    this.inputManager.initialize();
    this.audioManager.initialize();
    await this.physicsManager.initialize(this.scene as Scene);
    this.physicsManager.attachPlayer(this.sceneManager.getPlayer() as THREE.Group);

    // Position player at track start
    const startPos = this.trackManager.getPlayerStartPosition();
    this.playerState.altitude = startPos.y;
    this.playerPosition.copy(startPos);

    // Event subscriptions
    this.bus.on('physics:collision', () => {
      this.audioManager.playCollision();
    });

    this.bus.on<{ index: number; lapTime: number }>('race:checkpoint', () => {
      this.audioManager.playCheckpoint();
    });

    this.bus.on<{ lap: number; lapTime: number; bestLap: number }>('race:lap', () => {
      this.audioManager.playLapComplete();
    });

    this.bus.on<{ wrongWay: boolean }>('race:wrongway', (payload) => {
      this.audioManager.setWrongWay(payload.wrongWay);
    });

    this.applySettings(this.settings);
    this.bus.emit('engine:ready', { engine: this });
  }

  public update(delta: number, elapsed: number): void {
    if (!this.scene || !this.camera || !this.renderer || this.paused) return;

    // Resume AudioContext on first user input
    this.audioManager.resume();

    this.inputManager.update();
    this.lastCountdown += delta;
    if (this.countdown > 0 && this.lastCountdown > 1) {
      this.countdown -= 1;
      this.lastCountdown = 0;
      this.bus.emit('engine:countdown', { countdown: this.countdown });
    }

    const inputState = this.inputManager.state;

    // Race reset on R key
    if (inputState.reset && !this.wasResetting) {
      this.trackManager.resetRace();
      this.audioManager.playReset();
      const startPos = this.trackManager.getPlayerStartPosition();
      this.playerState.altitude = startPos.y;
      this.playerState.speed = 0;
      this.playerState.heading = 0;
      this.playerState.velocity.set(0, 0, 0);
      this.playerPosition.copy(startPos);
      this.ringsCrossed = 0;
      const playerGroup = this.sceneManager.getPlayer();
      if (playerGroup) {
        playerGroup.position.copy(startPos);
        playerGroup.rotation.set(0, 0, 0);
      }
    }
    this.wasResetting = inputState.reset;

    // Obstacle update → zone effect + wind force + collision
    const obsResult = this.obstacleManager.update(
      delta,
      elapsed,
      this.playerPosition,
      this.playerState.velocity,
    );
    this.zoneEffect = obsResult.zoneEffect;
    this.windForce.copy(obsResult.windForce);

    if (obsResult.ringCrossed) {
      this.ringsCrossed++;
      this.bus.emit('ring:crossed', { index: this.ringsCrossed });
    }

    // Physics update (with zone + wind + obstacle collision)
    this.physicsManager.update(
      delta,
      inputState,
      this.playerState,
      this.sceneManager,
      this.zoneEffect,
      this.windForce,
      obsResult.collisionNormal,
    );

    // Boost burst on boost start
    if (inputState.boost && !this.wasBoosting) {
      this.audioManager.playBoost();
      this.particleManager.triggerBoostBurst();
    }
    this.wasBoosting = inputState.boost;

    // Animation state machine
    this.animationManager.update(delta, this.sceneManager.getPlayer(), inputState, this.playerState.speed);
    this.playerState.state = this.animationManager.getCurrentState();

    this.playerPosition.copy(this.sceneManager.getPlayer()?.position ?? new THREE.Vector3());

    // Track update
    this.trackManager.update(delta, this.playerPosition, this.playerState.heading);

    // Audio
    this.audioManager.updateSounds(this.playerState.speed, inputState.boost);
    this.audioManager.updateAmbient(delta);
    this.bus.emit('player:speed', { speed: this.playerState.speed });

    // Camera
    const wobbly = this.physicsManager.getWobblyTime() > 0;
    this.cameraManager.update(delta, this.playerPosition, this.playerState.speed, this.settings, this.playerState.heading, wobbly, this.sceneManager);

    // Particles
    this.particleManager.update(delta, this.playerPosition, this.playerState.speed, inputState.boost, this.windForce);

    // Lighting time-of-day
    this.lightingManager.update(delta, this.settings);

    // Renderer settings
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2) * this.settings.renderScale);

    // Volumetric fog density based on altitude
    if (this.settings.fog && this.scene) {
      const altitudeFogFactor = Math.max(0.008, 0.02 - this.playerState.altitude * 0.0004);
      this.scene.fog = new THREE.FogExp2('#050816', altitudeFogFactor);
    }

    const metrics = this.performanceManager.update(delta, this.renderer);
    const raceMetrics = this.trackManager.getRaceMetrics();

    this.hudState = {
      paused: this.paused,
      countdown: this.countdown,
      speed: this.playerState.speed,
      metrics: {
        fps: metrics.fps,
        frameTime: metrics.frameTime,
        drawCalls: metrics.drawCalls,
        triangles: metrics.triangles,
        playerSpeed: this.playerState.speed,
        playerPosition: [this.playerPosition.x, this.playerPosition.y, this.playerPosition.z],
        cameraPosition: [this.camera.position.x, this.camera.position.y, this.camera.position.z],
        playerVelocity: [this.playerState.velocity.x, this.playerState.velocity.y, this.playerState.velocity.z],
        playerState: this.playerState.state,
        altitude: this.playerState.altitude,
        heading: this.playerState.heading,
      },
      settings: this.settings,
      race: {
        lap: raceMetrics.lap ?? 1,
        totalLaps: raceMetrics.totalLaps ?? 3,
        checkpoint: raceMetrics.checkpoint ?? 0,
        totalCheckpoints: raceMetrics.totalCheckpoints ?? 10,
        raceTime: raceMetrics.raceTime ?? 0,
        lapTime: raceMetrics.lapTime ?? 0,
        bestLap: raceMetrics.bestLap ?? 0,
        wrongWay: raceMetrics.wrongWay ?? false,
        zoneEffect: this.zoneEffect,
        ringsCrossed: this.ringsCrossed,
      },
    };

    this.bus.emit('engine:tick', { delta, elapsed });
  }

  public togglePause(): void {
    this.paused = !this.paused;
    this.bus.emit('engine:paused', { paused: this.paused });
  }

  public setSettings(settings: GraphicsSettings): void {
    this.settings = settings;
    this.saveManager.saveSettings(settings);
    this.applySettings(settings);
    this.bus.emit('engine:settings', { settings });
  }

  public getHudState(): GameHudState {
    return this.hudState;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  private applySettings(settings: GraphicsSettings): void {
    if (!this.scene || !this.renderer || !this.camera) return;

    this.renderer.shadowMap.enabled = settings.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = settings.hdr ? 1.25 : 0.9;
    this.renderer.setClearColor('#050816');
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2) * settings.renderScale);

    // Volumetric fog
    if (settings.fog) {
      this.scene.fog = new THREE.FogExp2('#050816', 0.012);
    } else {
      this.scene.fog = null;
    }

    this.camera.fov = 55 + (settings.renderScale > 1 ? 2 : 0);
    this.lightingManager.applySettings(settings);
    this.audioManager.updateVolume(settings);
    this.sceneManager.setDrawDistance(settings.drawDistance);
  }
}
