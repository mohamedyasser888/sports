'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getVehicles, getTracks, getAbilities } from '@/lib/database';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ vehicles: 0, tracks: 0, abilities: 0 });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [vehicles, tracks, abilities] = await Promise.all([
          getVehicles(supabase),
          getTracks(supabase),
          getAbilities(supabase),
        ]);
        setStats({
          vehicles: vehicles.length,
          tracks: tracks.length,
          abilities: abilities.length,
        });
      } catch {
        // Stats remain at 0
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [supabase]);

  const cards = [
    {
      label: 'Vehicles',
      count: stats.vehicles,
      href: '/admin/vehicles',
      color: 'from-purple-500 to-pink-500',
    },
    {
      label: 'Tracks',
      count: stats.tracks,
      href: '/admin/tracks',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      label: 'Abilities',
      count: stats.abilities,
      href: '/admin/abilities',
      color: 'from-yellow-500 to-orange-500',
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
      <p className="text-gray-400 mb-8">Manage game content and configuration</p>

      <div className="grid md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-colors group"
          >
            <div
              className={`w-12 h-12 rounded-lg bg-gradient-to-r ${card.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
            >
              <span className="text-2xl">
                {card.label === 'Vehicles' ? '🏎️' : card.label === 'Tracks' ? '🏁' : '✨'}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white">{card.label}</h3>
            <p className="text-3xl font-bold text-white mt-2">
              {loading ? '—' : card.count}
            </p>
            <p className="text-sm text-gray-500 mt-1">Manage {card.label.toLowerCase()}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
