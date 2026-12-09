import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import type { DashboardSummary, HazardType } from '../../types/models';
import { HAZARD_TYPES, labelOf } from '../../utils/constants';
import { ProgressBar } from '../ui/Feedback';

export function ResourceAvailabilityChart({ summary }: { summary: DashboardSummary }) {
  const { available, limited, out_of_stock } = summary.supply_status;
  const total = available + limited + out_of_stock;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  const rows = [
    { label: 'Available', count: available, percent: pct(available), tone: 'success' as const },
    { label: 'Limited', count: limited, percent: pct(limited), tone: 'warning' as const },
    { label: 'Out of stock', count: out_of_stock, percent: pct(out_of_stock), tone: 'danger' as const },
  ];

  return (
    <div className="card flex flex-col gap-3 p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-card-title text-ink">Resource availability</h2>
        <span className="text-[11px] text-muted">{total} stock records</span>
      </div>
      {total === 0 ? (
        <p className="py-4 text-[13px] text-muted">No inventory items recorded yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-ink">{r.label}</span>
                <span className="font-semibold text-muted">
                  {r.percent}% <span className="font-normal">({r.count})</span>
                </span>
              </div>
              <ProgressBar value={r.percent} tone={r.tone} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const HAZARD_COLORS = ['#2563eb', '#f59e0b', '#dc2626', '#9333ea', '#164e63', '#64748b'];

export function HazardBreakdownChart({ summary }: { summary: DashboardSummary }) {
  const entries = Object.entries(summary.hazards)
    .filter(([, count]) => (count ?? 0) > 0)
    .map(([key, count]) => ({
      key,
      name: labelOf(HAZARD_TYPES, key as HazardType),
      count: count ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  const total = entries.reduce((sum, e) => sum + e.count, 0);

  return (
    <div className="card flex flex-col gap-3 p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-card-title text-ink">Affected areas by hazard</h2>
        <span className="text-[11px] text-muted">{total} zones</span>
      </div>
      {entries.length === 0 ? (
        <p className="py-4 text-[13px] text-muted">No affected areas recorded yet.</p>
      ) : (
        <div className="h-[170px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={entries} layout="vertical" margin={{ top: 0, right: 16, left: 4, bottom: 0 }}>
              <XAxis type="number" allowDecimals={false} hide />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12, fill: '#122f3c' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: '#f5f8fa' }}
                contentStyle={{ borderRadius: 8, borderColor: '#dce5eb', fontSize: 12 }}
                formatter={(val: number) => [`${val} (${Math.round((val / total) * 100)}%)`, 'Areas']}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={14}>
                {entries.map((entry, idx) => (
                  <Cell key={entry.key} fill={HAZARD_COLORS[idx % HAZARD_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
