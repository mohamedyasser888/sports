'use client';

import { useEffect, useRef, useState } from 'react';
import type { GraphicsSettings, GameHudState } from '@/lib/game/types';

interface GameHudProps {
  hudState: GameHudState;
  settings: GraphicsSettings;
  onSettingsChange: (settings: GraphicsSettings) => void;
  onPause: () => void;
}

// ── Speedometer Arc ──────────────────────────────────────────────────────────
function SpeedometerArc({ speed, max = 150 }: { speed: number; max?: number }) {
  const r = 52;
  const cx = 64;
  const cy = 68;
  const startAngle = 215;
  const endAngle = 325;
  const totalArc = endAngle - startAngle;
  const fraction = Math.min(1, speed / max);
  const arcLen = fraction * totalArc;

  const polar = (angleDeg: number, radius: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  };

  const arcPath = (from: number, to: number, rr: number) => {
    const s = polar(from, rr);
    const e = polar(to, rr);
    const large = to - from > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${rr} ${rr} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const speedColor = speed > 120 ? '#f43f5e' : speed > 80 ? '#f59e0b' : '#22d3ee';
  const needleEnd = polar(startAngle + arcLen, 42);
  const needleBase1 = polar(startAngle + arcLen - 90, 4);
  const needleBase2 = polar(startAngle + arcLen + 90, 4);

  return (
    <svg width="128" height="100" viewBox="0 0 128 100" className="drop-shadow-xl">
      <path d={arcPath(startAngle, startAngle + totalArc, r)} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" strokeLinecap="round" />
      {fraction > 0 && (
        <path d={arcPath(startAngle, startAngle + arcLen, r)} fill="none" stroke={speedColor} strokeWidth="6" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${speedColor})` }} />
      )}
      <polygon
        points={`${needleEnd.x},${needleEnd.y} ${needleBase1.x},${needleBase1.y} ${cx},${cy} ${needleBase2.x},${needleBase2.y}`}
        fill={speedColor}
        style={{ filter: `drop-shadow(0 0 4px ${speedColor})` }}
      />
      <circle cx={cx} cy={cy} r={4} fill="#1e293b" stroke={speedColor} strokeWidth="2" />
      <text x={cx} y={cy + 22} textAnchor="middle" fill="white" fontSize="18" fontWeight="700" fontFamily="system-ui">
        {Math.round(speed)}
      </text>
      <text x={cx} y={cy + 33} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="7" fontFamily="system-ui" letterSpacing="2">
        MPH
      </text>
    </svg>
  );
}

// ── Compass ──────────────────────────────────────────────────────────────────
function HeadingCompass({ heading }: { heading: number }) {
  const deg = ((heading * 180) / Math.PI + 360) % 360;
  const cardinals = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <div className="relative flex h-9 w-56 items-center overflow-hidden rounded-full border border-white/10 bg-slate-950/80 backdrop-blur">
      <div className="absolute inset-0 flex items-center" style={{ transform: `translateX(calc(50% - ${(deg / 360) * 100}%))` }}>
        {ticks.map((t) => {
          const cardinal = cardinals[Math.round(t / 45) % 8];
          const isCardinal = t % 45 === 0;
          return (
            <div key={t} className="flex flex-col items-center" style={{ minWidth: '14px' }}>
              <div className={`${isCardinal ? 'h-3 w-px bg-cyan-400' : 'h-2 w-px bg-white/20'}`} />
              {isCardinal && <span className="text-[8px] font-bold text-cyan-300">{cardinal}</span>}
            </div>
          );
        })}
      </div>
      <div className="pointer-events-none absolute left-1/2 top-0 h-full -translate-x-1/2">
        <div className="mx-auto h-full w-px bg-amber-400" style={{ boxShadow: '0 0 6px #f59e0b' }} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-0.5">
        <span className="text-[9px] font-semibold tracking-widest text-amber-300">{Math.round(deg)}°</span>
      </div>
    </div>
  );
}

// ── Race HUD: Lap Counter ─────────────────────────────────────────────────────
function LapCounter({ lap, totalLaps, lapTime, bestLap }: { lap: number; totalLaps: number; lapTime: number; bestLap: number }) {
  const fmt = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    const ms = Math.floor((t % 1) * 100);
    return `${m}:${String(s).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-slate-950/80 px-5 py-2.5 backdrop-blur">
      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-black text-white" style={{ textShadow: '0 0 20px #a78bfa' }}>{lap}</span>
        <span className="text-lg font-bold text-slate-500">/ {totalLaps}</span>
      </div>
      <div className="text-[9px] font-bold uppercase tracking-[0.3em] text-violet-400">LAP</div>
      <div className="mt-0.5 flex gap-3 text-[10px]">
        <span className="text-slate-400">Current: <span className="text-cyan-300 font-mono">{fmt(lapTime)}</span></span>
        {bestLap > 0 && <span className="text-slate-400">Best: <span className="text-amber-300 font-mono">{fmt(bestLap)}</span></span>}
      </div>
    </div>
  );
}

// ── Checkpoint Strip ──────────────────────────────────────────────────────────
function CheckpointStrip({ checkpoint, total }: { checkpoint: number; total: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className="h-2 rounded-full transition-all duration-300"
          style={{
            width: i < checkpoint ? 14 : 8,
            background: i < checkpoint ? '#a78bfa' : 'rgba(255,255,255,0.12)',
            boxShadow: i < checkpoint ? '0 0 5px #a78bfa' : 'none',
          }}
        />
      ))}
      <span className="ml-1.5 text-[10px] font-semibold text-violet-400">{checkpoint}/{total}</span>
    </div>
  );
}

// ── Zone Effect Badge ─────────────────────────────────────────────────────────
function ZoneEffectBadge({ effect }: { effect: 'boost' | 'slow' | 'none' }) {
  if (effect === 'none') return null;

  const isBoost = effect === 'boost';
  return (
    <div
      className="flex items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-black uppercase tracking-widest"
      style={{
        background: isBoost ? 'rgba(34,197,94,0.2)' : 'rgba(147,51,234,0.2)',
        border: `1px solid ${isBoost ? '#22c55e' : '#9333ea'}`,
        color: isBoost ? '#86efac' : '#d8b4fe',
        textShadow: `0 0 12px ${isBoost ? '#22c55e' : '#9333ea'}`,
        animation: 'pulse 0.5s ease-in-out infinite',
      }}
    >
      {isBoost ? '⚡ BOOST ZONE' : '🌀 SLOW ZONE'}
    </div>
  );
}

// ── Boost Indicator ───────────────────────────────────────────────────────────
function BoostIndicator({ active }: { active: boolean }) {
  return (
    <div
      className="flex flex-col items-center gap-0.5 rounded-xl border px-3 py-2 transition-all duration-150"
      style={{
        borderColor: active ? '#f59e0b' : 'rgba(255,255,255,0.08)',
        background: active ? 'rgba(245,158,11,0.15)' : 'rgba(15,23,42,0.7)',
        boxShadow: active ? '0 0 18px rgba(245,158,11,0.5)' : 'none',
      }}
    >
      <span
        className="text-xl leading-none"
        style={{
          color: active ? '#fbbf24' : 'rgba(255,255,255,0.2)',
          filter: active ? 'drop-shadow(0 0 6px #f59e0b)' : 'none',
          animation: active ? 'pulse 0.3s ease-in-out infinite' : 'none',
        }}
      >
        ⚡
      </span>
      <span
        className="text-[8px] font-bold uppercase tracking-widest"
        style={{ color: active ? '#fbbf24' : 'rgba(255,255,255,0.2)' }}
      >
        BOOST
      </span>
    </div>
  );
}

// ── Slow Indicator ────────────────────────────────────────────────────────────
function SlowIndicator({ active }: { active: boolean }) {
  return (
    <div
      className="flex flex-col items-center gap-0.5 rounded-xl border px-3 py-2 transition-all duration-150"
      style={{
        borderColor: active ? '#9333ea' : 'rgba(255,255,255,0.08)',
        background: active ? 'rgba(147,51,234,0.15)' : 'rgba(15,23,42,0.7)',
        boxShadow: active ? '0 0 18px rgba(147,51,234,0.5)' : 'none',
      }}
    >
      <span
        className="text-xl leading-none"
        style={{
          color: active ? '#d8b4fe' : 'rgba(255,255,255,0.2)',
          filter: active ? 'drop-shadow(0 0 6px #9333ea)' : 'none',
          animation: active ? 'pulse 0.6s ease-in-out infinite' : 'none',
        }}
      >
        🌀
      </span>
      <span
        className="text-[8px] font-bold uppercase tracking-widest"
        style={{ color: active ? '#d8b4fe' : 'rgba(255,255,255,0.2)' }}
      >
        SLOW
      </span>
    </div>
  );
}

// ── Wrong Way Warning ─────────────────────────────────────────────────────────
function WrongWayWarning({ wrongWay }: { wrongWay: boolean }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (wrongWay) {
      setVisible(true);
    } else {
      const t = setTimeout(() => setVisible(false), 400);
      return () => clearTimeout(t);
    }
  }, [wrongWay]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 z-50"
      style={{ animation: 'wrongwayPulse 0.4s ease-in-out infinite' }}
    >
      <div
        className="rounded-2xl border-4 border-red-500 bg-red-950/80 px-10 py-4 text-center backdrop-blur"
        style={{ boxShadow: '0 0 40px rgba(239,68,68,0.8)' }}
      >
        <div className="text-4xl font-black tracking-widest text-red-400">⚠ WRONG WAY</div>
        <div className="mt-1 text-sm text-red-300/80">Turn around!</div>
      </div>
    </div>
  );
}

// ── State Badge ───────────────────────────────────────────────────────────────
const STATE_COLORS: Record<string, string> = {
  idle: 'bg-slate-700/80 text-slate-300',
  mount: 'bg-slate-700/80 text-slate-300',
  takeoff: 'bg-emerald-900/80 text-emerald-300',
  cruise: 'bg-cyan-900/80 text-cyan-300',
  fast: 'bg-sky-800/80 text-sky-200',
  boost: 'bg-amber-800/80 text-amber-300',
  brake: 'bg-red-900/80 text-red-300',
  hover: 'bg-violet-900/80 text-violet-300',
  landing: 'bg-blue-900/80 text-blue-300',
  celebrate: 'bg-fuchsia-900/80 text-fuchsia-300',
};

const STATE_LABELS: Record<string, string> = {
  idle: '◈ IDLE',
  mount: '⊕ MOUNT',
  takeoff: '↑ TAKEOFF',
  cruise: '→ CRUISE',
  fast: '⟹ FAST',
  boost: '⚡ BOOST',
  brake: '◼ BRAKE',
  hover: '◎ HOVER',
  landing: '↓ LAND',
  celebrate: '★ CELEBRATE',
};

// ── Settings Helpers ──────────────────────────────────────────────────────────
function SettingToggle({ label, value, onChange }: { label: string; value: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`pointer-events-auto flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
        value
          ? 'border-cyan-400/60 bg-cyan-950/60 text-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.2)]'
          : 'border-white/10 bg-slate-900/60 text-slate-500'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${value ? 'bg-cyan-400 shadow-[0_0_4px_#22d3ee]' : 'bg-slate-600'}`} />
      {label}
    </button>
  );
}

function VolumeSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-[10px]">
        <span className="text-slate-400">{label}</span>
        <span className="text-cyan-300">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="pointer-events-auto h-1 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-cyan-400"
      />
    </div>
  );
}

// ── Race Time Display ─────────────────────────────────────────────────────────
function RaceTimer({ raceTime }: { raceTime: number }) {
  const m = Math.floor(raceTime / 60);
  const s = Math.floor(raceTime % 60);
  const ms = Math.floor((raceTime % 1) * 100);
  const fmt = `${m}:${String(s).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;

  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-1.5 backdrop-blur">
      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">RACE</span>
      <span className="font-mono text-sm font-bold text-white">{fmt}</span>
    </div>
  );
}

// ── Main HUD Component ────────────────────────────────────────────────────────
export function GameHud({ hudState, settings, onSettingsChange, onPause }: GameHudProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const { metrics, speed, countdown, paused, race } = hudState;
  const prevState = useRef(metrics.playerState);
  const [stateFlash, setStateFlash] = useState(false);

  useEffect(() => {
    if (metrics.playerState !== prevState.current) {
      prevState.current = metrics.playerState;
      setStateFlash(true);
      const t = setTimeout(() => setStateFlash(false), 500);
      return () => clearTimeout(t);
    }
  }, [metrics.playerState]);

  const toggle = (key: keyof GraphicsSettings) => {
    onSettingsChange({ ...settings, [key]: !settings[key] });
  };

  const setVol = (key: keyof GraphicsSettings, v: number) => {
    onSettingsChange({ ...settings, [key]: v });
  };

  const altColor = metrics.altitude < 2 ? '#f43f5e' : metrics.altitude > 30 ? '#a78bfa' : '#4ade80';

  return (
    <>
      {/* CSS for animations */}
      <style>{`
        @keyframes wrongwayPulse {
          0%, 100% { opacity: 1; transform: translateX(-50%) translateY(-50%) scale(1); }
          50% { opacity: 0.7; transform: translateX(-50%) translateY(-50%) scale(1.04); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>

      {/* Wrong Way Warning (fixed overlay) */}
      <WrongWayWarning wrongWay={race.wrongWay} />

      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col select-none" style={{ fontFamily: "'Inter', 'system-ui', sans-serif" }}>

        {/* ── TOP BAR ─────────────────────────────────────── */}
        <div className="flex items-start justify-between px-5 pt-4">

          {/* Left: Flight badge + heading */}
          <div className="flex flex-col gap-2">
            <div
              className={`flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-slate-950/75 px-4 py-2 backdrop-blur transition-all duration-300 ${stateFlash ? 'ring-1 ring-cyan-400/60' : ''} ${STATE_COLORS[metrics.playerState] ?? 'bg-slate-800/80 text-slate-300'}`}
            >
              <span className="text-xs font-bold tracking-[0.2em]">
                {STATE_LABELS[metrics.playerState] ?? metrics.playerState.toUpperCase()}
              </span>
            </div>
            <HeadingCompass heading={metrics.heading} />
            {/* Checkpoint strip */}
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 backdrop-blur">
              <div className="mb-1 text-[9px] font-bold uppercase tracking-widest text-slate-500">Checkpoints</div>
              <CheckpointStrip checkpoint={race.checkpoint} total={race.totalCheckpoints} />
            </div>
          </div>

          {/* Center: Countdown / Lap / Zone */}
          <div className="flex flex-col items-center gap-2">
            {countdown > 0 ? (
              <div
                className="text-6xl font-black text-white"
                style={{ textShadow: '0 0 40px rgba(34,211,238,0.8)', letterSpacing: '-2px' }}
              >
                {countdown}
              </div>
            ) : (
              <>
                <LapCounter
                  lap={race.lap}
                  totalLaps={race.totalLaps}
                  lapTime={race.lapTime}
                  bestLap={race.bestLap}
                />
                <RaceTimer raceTime={race.raceTime} />
                <ZoneEffectBadge effect={race.zoneEffect} />
              </>
            )}
          </div>

          {/* Right: FPS + controls */}
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 backdrop-blur">
              <span className="text-xs text-slate-400">FPS</span>
              <span className={`text-sm font-bold ${metrics.fps >= 55 ? 'text-emerald-400' : metrics.fps >= 30 ? 'text-amber-400' : 'text-red-400'}`}>
                {metrics.fps}
              </span>
              <span className="ml-2 text-xs text-slate-500">{(metrics.frameTime * 1000).toFixed(1)}ms</span>
            </div>
            {/* Rings counter */}
            {race.ringsCrossed > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-950/40 px-3 py-1.5 backdrop-blur">
                <span className="text-amber-300 text-sm">◎</span>
                <span className="text-xs font-bold text-amber-300">{race.ringsCrossed} Rings</span>
              </div>
            )}
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setShowDebug((v) => !v)}
                className={`pointer-events-auto rounded-lg border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest transition-colors ${showDebug ? 'border-amber-400/60 text-amber-300' : 'border-white/10 text-slate-500'}`}
              >
                Debug
              </button>
              <button
                type="button"
                onClick={() => setShowSettings((v) => !v)}
                className={`pointer-events-auto rounded-lg border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest transition-colors ${showSettings ? 'border-fuchsia-400/60 text-fuchsia-300' : 'border-white/10 text-slate-500'}`}
              >
                ⚙ Settings
              </button>
              <button
                type="button"
                onClick={onPause}
                className="pointer-events-auto rounded-lg border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-300 transition-colors hover:border-white/30"
              >
                {paused ? '▶ Resume' : '⏸ Pause'}
              </button>
            </div>
          </div>
        </div>

        {/* ── DEBUG OVERLAY ───────────────────────────────── */}
        {showDebug && (
          <div className="pointer-events-none ml-5 mt-2 w-72 rounded-2xl border border-white/10 bg-slate-950/85 p-3 backdrop-blur text-[10px] leading-relaxed text-slate-400 font-mono">
            <div className="mb-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">Debug Metrics</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
              <span>Speed</span><span className="text-cyan-300">{speed.toFixed(1)} mph</span>
              <span>Altitude</span><span style={{ color: altColor }}>{metrics.altitude.toFixed(2)} m</span>
              <span>Heading</span><span className="text-amber-300">{((metrics.heading * 180) / Math.PI).toFixed(1)}°</span>
              <span>State</span><span className="text-fuchsia-300">{metrics.playerState}</span>
              <span>Lap</span><span className="text-violet-300">{race.lap}/{race.totalLaps}</span>
              <span>Checkpoint</span><span className="text-violet-300">{race.checkpoint}/{race.totalCheckpoints}</span>
              <span>Zone</span><span className={race.zoneEffect === 'boost' ? 'text-green-400' : race.zoneEffect === 'slow' ? 'text-purple-400' : 'text-slate-500'}>{race.zoneEffect}</span>
              <span>Wrong Way</span><span className={race.wrongWay ? 'text-red-400' : 'text-slate-500'}>{race.wrongWay ? 'YES' : 'no'}</span>
              <span>Draw Calls</span><span className="text-slate-300">{metrics.drawCalls}</span>
              <span>Triangles</span><span className="text-slate-300">{metrics.triangles.toLocaleString()}</span>
              <span>Pos X</span><span className="text-slate-300">{metrics.playerPosition[0].toFixed(1)}</span>
              <span>Pos Y</span><span className="text-slate-300">{metrics.playerPosition[1].toFixed(1)}</span>
              <span>Pos Z</span><span className="text-slate-300">{metrics.playerPosition[2].toFixed(1)}</span>
            </div>
          </div>
        )}

        {/* ── SPACER ──────────────────────────────────────── */}
        <div className="flex-1" />

        {/* ── BOTTOM HUD ──────────────────────────────────── */}
        <div className="flex items-end justify-between px-5 pb-5">

          {/* Controls help card */}
          <div className="rounded-2xl border border-white/8 bg-slate-950/70 px-4 py-3 backdrop-blur">
            <div className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.3em] text-slate-500">Controls</div>
            <div className="space-y-0.5 text-[11px] text-slate-400">
              <div><span className="mr-2 font-semibold text-slate-200">W/↑</span>Accelerate</div>
              <div><span className="mr-2 font-semibold text-slate-200">S/↓</span>Brake</div>
              <div><span className="mr-2 font-semibold text-slate-200">A/D / ←/→</span>Turn</div>
              <div><span className="mr-2 font-semibold text-slate-200">Space/Q</span>Climb</div>
              <div><span className="mr-2 font-semibold text-slate-200">E</span>Dive</div>
              <div><span className="mr-2 font-semibold text-slate-200">Ctrl/X</span>Boost</div>
              <div><span className="mr-2 font-semibold text-slate-200">H</span>Hover</div>
              <div><span className="mr-2 font-semibold text-slate-200">C</span>Celebrate</div>
              <div><span className="mr-2 font-semibold text-amber-300">R</span>Reset Race</div>
            </div>
          </div>

          {/* Center: Speedometer + altimeter + boost/slow indicators */}
          <div className="flex flex-col items-center gap-2">
            <SpeedometerArc speed={speed} />
            <div className="flex w-32 items-center gap-2 rounded-full border border-white/10 bg-slate-950/70 px-3 py-1.5 backdrop-blur">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">ALT</span>
              <div className="relative flex-1 h-1.5 rounded-full bg-white/10">
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-100"
                  style={{
                    width: `${Math.min(100, (metrics.altitude / 45) * 100)}%`,
                    background: altColor,
                    boxShadow: `0 0 6px ${altColor}`,
                  }}
                />
              </div>
              <span className="text-[10px] font-semibold" style={{ color: altColor }}>
                {metrics.altitude.toFixed(0)}m
              </span>
            </div>
            {/* Boost & Slow indicators row */}
            <div className="flex gap-2">
              <BoostIndicator active={race.zoneEffect === 'boost'} />
              <SlowIndicator active={race.zoneEffect === 'slow'} />
            </div>
          </div>

          {/* Right: Settings panel or status */}
          {showSettings ? (
            <div className="pointer-events-auto w-72 rounded-2xl border border-white/10 bg-slate-950/90 p-4 backdrop-blur">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-300">⚙ Settings</span>
                <button type="button" onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white">✕</button>
              </div>

              <div className="mb-3">
                <div className="mb-2 text-[9px] font-bold uppercase tracking-widest text-slate-500">Graphics</div>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    ['bloom', 'Bloom'],
                    ['ambientOcclusion', 'AO'],
                    ['shadows', 'Shadows'],
                    ['fog', 'Fog'],
                    ['hdr', 'HDR'],
                    ['postProcessing', 'Post FX'],
                    ['motionBlur', 'Motion Blur'],
                    ['antiAliasing', 'AA'],
                  ] as [keyof GraphicsSettings, string][]).map(([key, label]) => (
                    <SettingToggle key={key} label={label} value={settings[key] as boolean} onChange={() => toggle(key)} />
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <div className="mb-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">Render Scale</div>
                <div className="flex gap-1.5">
                  {[0.5, 0.75, 1.0, 1.25, 1.5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onSettingsChange({ ...settings, renderScale: s })}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors ${settings.renderScale === s ? 'border-cyan-400/60 text-cyan-300' : 'border-white/10 text-slate-500'}`}
                    >
                      {s}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="mb-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">Audio</div>
                <VolumeSlider label="Master" value={settings.volumeMaster} onChange={(v) => setVol('volumeMaster', v)} />
                <VolumeSlider label="Music" value={settings.volumeMusic} onChange={(v) => setVol('volumeMusic', v)} />
                <VolumeSlider label="SFX" value={settings.volumeSfx} onChange={(v) => setVol('volumeSfx', v)} />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/8 bg-slate-950/70 px-4 py-3 backdrop-blur text-right">
              <div className="mb-1 text-[9px] font-bold uppercase tracking-[0.3em] text-slate-500">Status</div>
              <div className="space-y-0.5 text-[11px] text-slate-400">
                <div>Bloom <span className={settings.bloom ? 'text-cyan-400' : 'text-slate-600'}>●</span></div>
                <div>Shadows <span className={settings.shadows ? 'text-cyan-400' : 'text-slate-600'}>●</span></div>
                <div>Fog <span className={settings.fog ? 'text-cyan-400' : 'text-slate-600'}>●</span></div>
                <div>HDR <span className={settings.hdr ? 'text-cyan-400' : 'text-slate-600'}>●</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Paused overlay */}
        {paused && (
          <div className="pointer-events-auto absolute inset-0 flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-sm">
            <div className="text-5xl font-black tracking-wider text-white" style={{ textShadow: '0 0 40px rgba(139,92,246,0.8)' }}>PAUSED</div>
            <div className="mt-4 text-sm text-slate-400">Press ESC or click Resume to continue</div>
            <button
              type="button"
              onClick={onPause}
              className="mt-6 rounded-xl border border-cyan-400/50 bg-cyan-950/50 px-6 py-2.5 text-sm font-semibold text-cyan-300 backdrop-blur transition-all hover:bg-cyan-900/60"
            >
              ▶ Resume
            </button>
          </div>
        )}
      </div>
    </>
  );
}
