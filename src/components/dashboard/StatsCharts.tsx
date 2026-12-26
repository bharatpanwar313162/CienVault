"use client";

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CONTENT_TYPE_META, WATCH_STATUS_META } from "@/lib/constants";
import type { DashboardStats } from "@/types/media";

interface StatsChartsProps {
  stats: DashboardStats;
}

export function StatsCharts({ stats }: StatsChartsProps) {
  const statusData = [
    { name: "Watched", value: stats.byStatus.watched, color: WATCH_STATUS_META.watched.hex },
    { name: "Watching", value: stats.byStatus.watching, color: WATCH_STATUS_META.watching.hex },
    { name: "Watchlist", value: stats.byStatus.want_to_watch, color: WATCH_STATUS_META.want_to_watch.hex },
    { name: "On Hold", value: stats.byStatus.on_hold, color: WATCH_STATUS_META.on_hold.hex },
    { name: "Dropped", value: stats.byStatus.dropped, color: WATCH_STATUS_META.dropped.hex },
  ].filter((d) => d.value > 0);

  const typeData = [
    { name: "Movies", value: stats.byContentType.movie, color: CONTENT_TYPE_META.movie.hex },
    { name: "Web Series", value: stats.byContentType.web_series, color: CONTENT_TYPE_META.web_series.hex },
    { name: "TV Shows", value: stats.byContentType.tv_show, color: CONTENT_TYPE_META.tv_show.hex },
    { name: "Anime", value: stats.byContentType.anime, color: CONTENT_TYPE_META.anime.hex },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Status Breakdown Donut */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#11111a]/90 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Status Breakdown</h3>
            <p className="text-xs text-zinc-500">
              {stats.completionRate}% of your collection completed
            </p>
          </div>
          <span className="rounded-lg bg-violet-500/15 px-2.5 py-1 text-xs font-bold text-violet-300">
            {stats.totalItems} total
          </span>
        </div>

        {statusData.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-sm text-zinc-500">
            Add titles to see status insights
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#14141f",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-1">
              {statusData.map((entry) => (
                <div
                  key={entry.name}
                  className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-zinc-300">{entry.name}</span>
                  </div>
                  <span className="font-semibold text-white">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Category Distribution Bar Chart */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#11111a]/90 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Library by Category</h3>
            <p className="text-xs text-zinc-500">
              {stats.totalEpisodesWatched} episodes logged across series
            </p>
          </div>
          {stats.averageRating !== null && (
            <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300">
              ★ {stats.averageRating}/10 avg
            </span>
          )}
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={typeData}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#71717a", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{
                  backgroundColor: "#14141f",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {typeData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
