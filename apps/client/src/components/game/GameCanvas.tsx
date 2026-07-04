'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { Suspense, useEffect, useState } from 'react';
import * as THREE from 'three';
import { GameEngine, type GameEngine as GameEngineType } from '@/lib/game/engine';
import type { GraphicsSettings, GameHudState } from '@/lib/game/types';

function SceneContent({
  settings,
  paused,
  onHudState,
}: {
  settings: GraphicsSettings;
  paused: boolean;
  onHudState: (state: GameHudState) => void;
}) {
  const { scene, camera, gl } = useThree();
  const [engine, setEngine] = useState<GameEngineType | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!scene || !camera || !gl) return;

    const gameEngine = new GameEngine(
      scene,
      camera as THREE.PerspectiveCamera,
      gl as THREE.WebGLRenderer
    );
    setEngine(gameEngine);

    const setup = async () => {
      await gameEngine.initialize();
      setReady(true);
    };

    setup();

    return () => {
      gameEngine.inputManager.dispose();
      gameEngine.audioManager.dispose();
    };
  }, [scene, camera, gl]);

  // Sync settings immediately when they change
  useEffect(() => {
    if (engine && ready) {
      engine.setSettings(settings);
    }
  }, [engine, ready, settings]);

  // Drive the scene update from the engine each frame
  useFrame((state, delta) => {
    if (!ready || !engine) return;

    // Always call sceneManager.update for clouds/crystals/grass/water animation
    engine.sceneManager.update(delta, state.clock.getElapsedTime(), camera);

    if (!paused) {
      const elapsed = state.clock.getElapsedTime();
      engine.update(delta, elapsed);
      onHudState(engine.getHudState());
    }
  });

  return (
    <>
      <Stars radius={150} depth={60} count={5000} factor={5} saturation={0.2} fade speed={0.6} />
    </>
  );
}

export function GameCanvas({
  settings,
  paused,
  onHudState,
}: {
  settings: GraphicsSettings;
  paused: boolean;
  onHudState: (state: GameHudState) => void;
}) {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-slate-950">
      <Canvas
        camera={{ position: [0, 2.5, 8], fov: 55, near: 0.1, far: 600 }}
        shadows
        gl={{
          antialias: settings.antiAliasing,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = settings.shadows;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <Suspense fallback={null}>
          <SceneContent settings={settings} paused={paused} onHudState={onHudState} />
        </Suspense>
      </Canvas>

      {/* Cinematic vignette overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 55%, rgba(5,8,22,0.55) 100%)',
        }}
      />
      {/* Subtle top gradient */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24"
        style={{
          background: 'linear-gradient(to bottom, rgba(5,8,22,0.5), transparent)',
        }}
      />
      {/* Subtle bottom gradient */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{
          background: 'linear-gradient(to top, rgba(5,8,22,0.5), transparent)',
        }}
      />
    </div>
  );
}
