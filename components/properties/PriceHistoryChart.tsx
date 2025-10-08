"use client";

import * as React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceDot,
} from "recharts";

type Point = { noted_at: string; price_usd: number | null };
type ChartRow = { date: string; price: number; ma3?: number };

const fmtFull = (n: number) =>
  n.toLocaleString(undefined, { maximumFractionDigits: 0 });
const fmtCompact = (n: number) =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

function moneyFull(n: number) {
  return `$${fmtFull(n)}`;
}
function moneyCompact(n: number) {
  return `$${fmtCompact(n)}`;
}

function toRows(history: Point[]): ChartRow[] {
  const rows: ChartRow[] = (history ?? [])
    .filter((h) => typeof h.price_usd === "number")
    .map((h) => ({
      date: new Date(h.noted_at).toLocaleDateString(undefined, {
        month: "short",
        year: "2-digit",
      }),
      price: h.price_usd as number,
    }))
    .reverse();

  if (rows.length >= 3) {
    for (let i = 0; i < rows.length; i++) {
      const win = rows.slice(Math.max(0, i - 2), i + 1);
      const avg =
        win.reduce((acc, r) => acc + r.price, 0) / Math.max(1, win.length);
      rows[i].ma3 = Math.round(avg);
    }
  }
  return rows;
}

export default function PriceHistoryChart({ history }: { history: Point[] }) {
  const data = toRows(history);

  if (data.length === 0) {
    return (
      <div className="h-56 w-full overflow-hidden rounded-lg border border-[#0F172A14] bg-[linear-gradient(135deg,#F4FAE980,#fff)] p-4 md:h-64 lg:h-72">
        <div className="flex h-full items-center justify-center text-sm text-[#0F172A]/70">
          Price history not provided by seller.
        </div>
      </div>
    );
  }

  const first = data[0]?.price ?? 0;
  const last = data[data.length - 1]?.price ?? 0;
  const delta = last - first;
  const deltaPct = first ? (delta / first) * 100 : 0;

  let minPrice = data[0].price;
  let maxPrice = data[0].price;
  let minIdx = 0;
  let maxIdx = 0;
  data.forEach((r, i) => {
    if (r.price < minPrice) {
      minPrice = r.price;
      minIdx = i;
    }
    if (r.price > maxPrice) {
      maxPrice = r.price;
      maxIdx = i;
    }
  });

  const trendSymbol = delta > 0 ? "↑" : delta < 0 ? "↓" : "→";

  return (
    <div className="space-y-3">
      {/* Analytics strip (wrap-safe) */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[
          { label: "Last", value: last },
          { label: "High", value: maxPrice },
          { label: "Low", value: minPrice },
          {
            label: "3-pt avg",
            value: Math.round(
              data.reduce((s, r) => s + r.price, 0) / data.length
            ),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-lg border border-[#0F172A14] bg-white px-3 py-2"
          >
            <div className="text-[11px] uppercase tracking-wide text-[#475569]">
              {item.label}
            </div>
            <div className="text-sm font-semibold text-[#0F172A] break-words">
              <span className="md:hidden" title={`$${fmtFull(item.value)}`}>
                {moneyCompact(item.value)}
              </span>
              <span className="hidden md:inline">{moneyFull(item.value)}</span>
            </div>
          </div>
        ))}

        <div className="rounded-lg border border-[#0F172A14] bg-white px-3 py-2">
          <div className="text-[11px] uppercase tracking-wide text-[#475569]">
            Change
          </div>
          <div
            className={`text-sm font-semibold ${
              delta >= 0 ? "text-[#166534]" : "text-[#9A3412]"
            }`}
            title={`${trendSymbol} $${fmtFull(
              Math.abs(delta)
            )} (${deltaPct.toFixed(1)}%)`}
          >
            <span className="md:hidden">
              {trendSymbol} {moneyCompact(Math.abs(delta))} (
              {deltaPct.toFixed(1)}%)
            </span>
            <span className="hidden md:inline">
              {trendSymbol} ${fmtFull(Math.abs(delta))} ({deltaPct.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-56 w-full overflow-hidden rounded-lg border border-[#0F172A14] bg-white md:h-72 lg:h-80">
        <ResponsiveContainer>
          <LineChart
            data={data}
            margin={{ top: 8, right: 12, left: 8, bottom: 6 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              interval="preserveStartEnd"
              tick={{ fontSize: 10 }}
              height={28}
            />
            <YAxis
              tick={{ fontSize: 10 }}
              width={60}
              allowDecimals={false}
              tickFormatter={(v: number) => fmtCompact(v).replace(/^/, "$")}
            />
            <Tooltip
              formatter={(v: number) => moneyFull(Number(v))}
              labelClassName="text-xs"
              contentStyle={{ borderRadius: 10, borderColor: "#0F172A14" }}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#D97913"
              strokeWidth={2}
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
              name="Price"
            />
            {data.some((r) => typeof r.ma3 === "number") && (
              <Line
                type="monotone"
                dataKey="ma3"
                stroke="#73981D"
                strokeWidth={2}
                dot={false}
                name="3-pt avg"
              />
            )}
            <ReferenceDot
              x={data[minIdx].date}
              y={data[minIdx].price}
              r={4}
              fill="#0F172A"
              stroke="none"
              label={{ value: "● low", position: "bottom", fontSize: 10 }}
            />
            <ReferenceDot
              x={data[maxIdx].date}
              y={data[maxIdx].price}
              r={4}
              fill="#0F172A"
              stroke="none"
              label={{ value: "● high", position: "top", fontSize: 10 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
