export type PlayerStateName =
  | 'idle'
  | 'mount'
  | 'takeoff'
  | 'cruise'
  | 'fast'
  | 'boost'
  | 'brake'
  | 'hover'
  | 'landing'
  | 'celebrate';

export interface GraphicsSettings {
  bloom: boolean;
  ambientOcclusion: boolean;
  shadows: boolean;
  fog: boolean;
  hdr: boolean;
  renderScale: number;
  antiAliasing: boolean;
  drawDistance: number;
  cameraDistance: number;
  cameraHeight: number;
  postProcessing: boolean;
  vsync: boolean;
  motionBlur: boolean;
  volumeMaster: number; // 0 to 1
  volumeMusic: number;  // 0 to 1
  volumeSfx: number;    // 0 to 1
}

export interface EngineMetrics {
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
  playerSpeed: number;
  playerPosition: [number, number, number];
  cameraPosition: [number, number, number];
  playerVelocity: [number, number, number];
  playerState: PlayerStateName;
  altitude: number;
  heading: number;
}

export interface RaceMetrics {
  lap: number;
  totalLaps: number;
  checkpoint: number;
  totalCheckpoints: number;
  raceTime: number;
  lapTime: number;
  bestLap: number;
  wrongWay: boolean;
  zoneEffect: 'boost' | 'slow' | 'none';
  ringsCrossed: number;
}

export interface GameHudState {
  paused: boolean;
  countdown: number;
  speed: number;
  metrics: EngineMetrics;
  settings: GraphicsSettings;
  race: RaceMetrics;
}

export interface GameEngineEvents {
  'engine:ready': { engine: unknown };
  'engine:tick': { delta: number; elapsed: number };
  'engine:paused': { paused: boolean };
  'engine:countdown': { countdown: number };
  'engine:settings': { settings: GraphicsSettings };
  'player:state': { state: PlayerStateName };
  'player:speed': { speed: number };
  'race:checkpoint': { index: number; lapTime: number };
  'race:lap': { lap: number; lapTime: number; bestLap: number };
  'race:finish': { totalTime: number };
  'race:wrongway': { wrongWay: boolean };
  'race:reset': Record<string, never>;
  'zone:boost': { active: boolean };
  'zone:slow': { active: boolean };
  'ring:crossed': { index: number };
}
