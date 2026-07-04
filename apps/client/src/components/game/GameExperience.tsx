'use client';

import { useEffect, useState } from 'react';
import { GameCanvas } from '@/components/game/GameCanvas';
import { GameHud } from '@/components/game/GameHud';
import { SaveManager } from '@/lib/game/engine';
import type { GraphicsSettings, GameHudState } from '@/lib/game/types';

const saveManager = new SaveManager({} as never);

const defaultSettings = (): GraphicsSettings => ({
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
});

export function GameExperience() {
  const [settings, setSettings] = useState<GraphicsSettings>(defaultSettings);
  const [paused, setPaused] = useState(false);
  const [hudState, setHudState] = useState<GameHudState>({
    paused: false,
    countdown: 3,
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
      altitude: 2.4,
      heading: 0,
    },
    settings: defaultSettings(),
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
  });

  useEffect(() => {
    const loaded = saveManager.loadSettings();
    setSettings(loaded);
    setHudState((current) => ({ ...current, settings: loaded }));
  }, []);

  const handleSettingsChange = (nextSettings: GraphicsSettings) => {
    setSettings(nextSettings);
    setHudState((current) => ({ ...current, settings: nextSettings }));
    saveManager.saveSettings(nextSettings);
  };

  const handlePauseToggle = () => {
    setPaused((current) => {
      const next = !current;
      setHudState((value) => ({ ...value, paused: next }));
      return next;
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <GameCanvas settings={settings} paused={paused} onHudState={setHudState} />
      <GameHud
        hudState={hudState}
        settings={settings}
        onSettingsChange={handleSettingsChange}
        onPause={handlePauseToggle}
      />
    </div>
  );
}
