import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface StatusChartProps {
  breakdown: Record<string, number>;
}

const STATUS_COLORS: Record<string, string> = {
  watching: '#6c5ce7',
  completed: '#00cec9',
  plan_to_watch: '#a29bfe',
  dropped: '#fd79a8',
  on_hold: '#fdcb6e',
};

const STATUS_LABELS: Record<string, string> = {
  watching: 'Watching',
  completed: 'Completed',
  plan_to_watch: 'Plan to Watch',
  dropped: 'Dropped',
  on_hold: 'On Hold',
};

export function StatusChart({ breakdown }: StatusChartProps) {
  const data = Object.entries(breakdown).map(([status, count]) => ({
    name: STATUS_LABELS[status] || status,
    value: count,
    color: STATUS_COLORS[status] || '#8888aa',
  }));

  if (!data.length) {
    return (
      <div className="glass-panel rounded-xl p-6 text-center">
        <p className="text-kiro-muted text-sm">No watchlist data yet</p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-xl p-6">
      <h3 className="text-lg font-display font-semibold mb-4">Watchlist Breakdown</h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: '#1a1a2e',
              border: '1px solid #2a2a3e',
              borderRadius: '8px',
              fontSize: '12px',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap justify-center gap-3 mt-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5 text-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
            <span className="text-kiro-muted">
              {d.name}: {d.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
