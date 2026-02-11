import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';
import type { TasteProfile } from '../../types';

interface TasteRadarProps {
  profile: TasteProfile;
}

export function TasteRadar({ profile }: TasteRadarProps) {
  const data = Object.entries(profile.genres).map(([genre, value]) => ({
    genre,
    value: Math.round(value * 100),
  }));

  if (data.length < 3) {
    return (
      <div className="glass-panel rounded-xl p-6 text-center">
        <p className="text-kiro-muted text-sm">
          Watch more anime to build your taste profile
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-xl p-6">
      <h3 className="text-lg font-display font-semibold mb-4">Your Taste Profile</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid stroke="rgba(108, 92, 231, 0.2)" />
          <PolarAngleAxis
            dataKey="genre"
            tick={{ fill: '#8888aa', fontSize: 11 }}
          />
          <Radar
            dataKey="value"
            stroke="#6c5ce7"
            fill="#6c5ce7"
            fillOpacity={0.25}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>

      <div className="mt-4 flex flex-wrap gap-2">
        {profile.top_genre && (
          <span className="px-3 py-1 bg-kiro-accent/20 text-kiro-accent-light text-xs rounded-full">
            Top: {profile.top_genre}
          </span>
        )}
        {profile.top_studio && (
          <span className="px-3 py-1 bg-kiro-pink/20 text-kiro-pink text-xs rounded-full">
            Fav Studio: {profile.top_studio}
          </span>
        )}
      </div>
    </div>
  );
}
