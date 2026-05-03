"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartDatum {
  label: string;
  value: number;
}

export function BarChartCard({
  title,
  data,
}: {
  title: string;
  data: ChartDatum[];
}) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <Card className="surface-card">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.map((item, index) => (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>{item.label}</span>
              <span className="font-semibold">{item.value}</span>
            </div>
            <div className="h-3 rounded-full bg-muted">
              <div
                className="h-3 rounded-full"
                style={{
                  width: `${(item.value / max) * 100}%`,
                  backgroundColor: `var(--color-chart-${(index % 5) + 1})`,
                }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function DonutChartCard({
  title,
  data,
}: {
  title: string;
  data: ChartDatum[];
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const segments = data.map((item, index) => {
    const start = data
      .slice(0, index)
      .reduce((sum, segment) => sum + (segment.value / total) * 100, 0);
    const size = (item.value / total) * 100;
    return {
      ...item,
      start,
      size,
      color: `var(--color-chart-${(index % 5) + 1})`,
    };
  });

  const background = `conic-gradient(${segments
    .map((segment) => `${segment.color} ${segment.start}% ${segment.start + segment.size}%`)
    .join(", ")})`;

  return (
    <Card className="surface-card">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6 md:flex-row md:items-start">
        <div className="relative h-48 w-48 rounded-full" style={{ background }}>
          <div className="absolute inset-8 rounded-full bg-card" />
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <p className="text-3xl font-bold">{total}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Total</p>
            </div>
          </div>
        </div>
        <div className="w-full space-y-3">
          {segments.map((segment) => (
            <div key={segment.label} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.color }} />
                <span>{segment.label}</span>
              </div>
              <span className="font-semibold">{segment.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function TrendLineCard({
  title,
  data,
}: {
  title: string;
  data: ChartDatum[];
}) {
  const max = Math.max(...data.map((item) => item.value), 1);
  const points = data
    .map((item, index) => {
      const x = (index / Math.max(data.length - 1, 1)) * 100;
      const y = 100 - (item.value / max) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <Card className="surface-card">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <svg viewBox="0 0 100 100" className="h-48 w-full overflow-visible">
          <polyline
            fill="none"
            stroke="var(--color-chart-1)"
            strokeWidth="3"
            points={points}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {data.map((item, index) => {
            const x = (index / Math.max(data.length - 1, 1)) * 100;
            const y = 100 - (item.value / max) * 100;
            return (
              <circle
                key={item.label}
                cx={x}
                cy={y}
                r="3"
                fill={`var(--color-chart-${(index % 5) + 1})`}
              />
            );
          })}
        </svg>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-4">
          {data.map((item) => (
            <div key={item.label}>
              <p className="font-semibold text-foreground">{item.value}</p>
              <p>{item.label}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
