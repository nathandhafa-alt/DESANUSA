import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Panel } from "./PageHeader";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const tooltipStyle = { borderRadius: 12, border: "1px solid var(--border)", background: "var(--popover)", color: "var(--popover-foreground)", fontSize: 12 };
const tick = { fontSize: 11, fill: "var(--muted-foreground)" };

export interface Series {
  key: string;
  label: string;
}

type Row = Record<string, string | number>;

export function BarChartCard({ title, description, data, xKey, series, height = 280, stacked }: { title: string; description?: string; data: Row[]; xKey: string; series: Series[]; height?: number; stacked?: boolean }) {
  return (
    <Panel title={title} {...(description ? { description } : {})}>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey={xKey} tick={tick} tickLine={false} axisLine={false} interval={0} />
            <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
            {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
            {series.map((s, i) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={COLORS[i % COLORS.length] ?? "var(--chart-1)"} radius={[6, 6, 0, 0]} {...(stacked ? { stackId: "a" } : {})} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

export function LineChartCard({ title, description, data, xKey, series, height = 280 }: { title: string; description?: string; data: Row[]; xKey: string; series: Series[]; height?: number }) {
  return (
    <Panel title={title} {...(description ? { description } : {})}>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey={xKey} tick={tick} tickLine={false} axisLine={false} />
            <YAxis tick={tick} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
            {series.map((s, i) => (
              <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={COLORS[i % COLORS.length] ?? "var(--chart-1)"} strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

export function PieChartCard({ title, description, data, height = 280 }: { title: string; description?: string; data: { name: string; value: number }[]; height?: number }) {
  const rows = data.filter((d) => d.value > 0);
  return (
    <Panel title={title} {...(description ? { description } : {})}>
      <div style={{ height }}>
        {rows.length === 0 ? (
          <p className="flex h-full items-center justify-center text-sm text-muted-foreground">Belum ada data.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={rows} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="80%" paddingAngle={3} stroke="none">
                {rows.map((d, i) => (
                  <Cell key={d.name} fill={COLORS[i % COLORS.length] ?? "var(--chart-1)"} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </Panel>
  );
}

/** Counts rows per value of `pick`, e.g. countBy(tourism, t => t.category). */
export function countBy<T>(rows: T[], pick: (r: T) => string): { name: string; value: number }[] {
  const m = new Map<string, number>();
  rows.forEach((r) => m.set(pick(r), (m.get(pick(r)) ?? 0) + 1));
  return Array.from(m, ([name, value]) => ({ name, value }));
}

/** Deterministic 6-month demo trend ending at `end` (no backend history exists yet). */
export function demoTrend(end: number, label = "nilai"): Row[] {
  const months = ["Jun", "Jul", "Agu", "Sep", "Okt", "Nov"];
  const f = [0.62, 0.7, 0.86, 0.78, 0.9, 1];
  return months.map((bulan, i) => ({ bulan, [label]: Math.round(end * (f[i] ?? 1)) }));
}
