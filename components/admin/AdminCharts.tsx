// Small charts for the admin dashboard. Hand-drawn SVG and CSS bars —
// no new packages, no extra cost. Navy and gold only, to match the brand.

export function CorridorBars({
  data,
}: {
  data: { label: string; count: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <ul className="space-y-4">
      {data.map((d) => (
        <li key={d.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-semibold text-navy-900">{d.label}</span>
            <span className="font-bold text-navy-900">{d.count}</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gold-500"
              style={{ width: `${Math.round((d.count / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function WeekBars({
  data,
}: {
  data: { label: string; count: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="flex items-end gap-2 sm:gap-3" style={{ height: 140 }}>
      {data.map((d) => (
        <div
          key={d.label}
          className="flex flex-1 flex-col items-center justify-end gap-2 self-stretch"
        >
          <span className="text-xs font-bold text-navy-900">{d.count}</span>
          <div
            className="w-full rounded-t-lg bg-gold-500"
            style={{
              height: `${Math.max(4, Math.round((d.count / max) * 100))}px`,
            }}
          />
          <span className="text-[11px] font-semibold text-slate-500">
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function VerdictDonut({
  pass,
  flag,
  fix,
}: {
  pass: number;
  flag: number;
  fix: number;
}) {
  const total = pass + flag + fix;
  const C = 2 * Math.PI * 54;
  const segs = [
    { label: "Pass", value: pass, color: "#059669" },
    { label: "Needs a look", value: flag, color: "#C9A227" },
    { label: "Needs a fix", value: fix, color: "#DC2626" },
  ];
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg
        width="140"
        height="140"
        viewBox="0 0 140 140"
        role="img"
        aria-label={`Pass ${pass}, needs a look ${flag}, needs a fix ${fix}`}
      >
        <circle
          cx="70"
          cy="70"
          r="54"
          fill="none"
          stroke="#F1F5F9"
          strokeWidth="18"
        />
        {total > 0 &&
          segs.map((s) => {
            const len = (s.value / total) * C;
            const el = (
              <circle
                key={s.label}
                cx="70"
                cy="70"
                r="54"
                fill="none"
                stroke={s.color}
                strokeWidth="18"
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 70 70)"
              />
            );
            offset += len;
            return el;
          })}
        <text x="70" y="67" textAnchor="middle" fill="#0B1F3A" fontSize="26" fontWeight="800">
          {total}
        </text>
        <text x="70" y="85" textAnchor="middle" fill="#64748B" fontSize="11">
          checks
        </text>
      </svg>
      <ul className="space-y-2">
        {segs.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-sm">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: s.color }}
            />
            <span className="font-semibold text-navy-900">{s.label}</span>
            <span className="text-slate-500">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
