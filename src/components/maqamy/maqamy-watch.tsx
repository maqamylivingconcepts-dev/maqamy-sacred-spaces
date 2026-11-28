/**
 * MAQAMY chronograph-style watch face (original design): polished gold case
 * with crown and pushers, black engraved bezel, champagne sunburst dial,
 * three black sub-dials (Makkah time · Hijri day · running seconds) and gold
 * sword hands. Shows Malaysia time.
 */

const C = 200;
const rad = (deg: number) => (deg * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))] as const;

type Time = { h: number; m: number; s: number; ms: number };

function timeIn(date: Date, timeZone: string): Time {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(date).map((x) => [x.type, x.value]));
  return { h: Number(p["hour"]) % 24, m: Number(p["minute"]), s: Number(p["second"]), ms: date.getMilliseconds() };
}

/** Sword hand with a black inlay, pointing up before rotation. */
function SwordHand({ deg, length, width, tail }: { deg: number; length: number; width: number; tail: number }) {
  const w = width / 2;
  return (
    <g transform={`rotate(${deg} ${C} ${C})`} filter="url(#mw-shadow)">
      <path d={`M${C} ${C - length} L${C + w} ${C - length + 18} L${C + w * 0.8} ${C + tail} L${C - w * 0.8} ${C + tail} L${C - w} ${C - length + 18} Z`} fill="url(#mw-polish)" stroke="#7a5a1e" strokeWidth="0.6" />
      <path d={`M${C} ${C - length + 12} L${C + w * 0.42} ${C - length + 24} L${C + w * 0.3} ${C - 14} L${C - w * 0.3} ${C - 14} L${C - w * 0.42} ${C - length + 24} Z`} fill="#141414" />
    </g>
  );
}

function SubDial({ cx, cy, label, children }: { cx: number; cy: number; label: string; children: React.ReactNode }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="33" fill="url(#mw-sub)" stroke="url(#mw-polish)" strokeWidth="1.8" />
      {[26, 20, 14].map((r) => <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="#ffffff" strokeOpacity="0.05" />)}
      <text x={cx} y={cy + 17} textAnchor="middle" fontSize="5" letterSpacing="1.2" fill="#d9b867">{label}</text>
      {children}
    </g>
  );
}

function SubHand({ cx, cy, deg, length, width = 1.6 }: { cx: number; cy: number; deg: number; length: number; width?: number }) {
  return (
    <g transform={`rotate(${deg} ${cx} ${cy})`}>
      <rect x={cx - width / 2} y={cy - length} width={width} height={length + 5} rx={width / 2} fill="#e9cf8a" />
      <circle cx={cx} cy={cy} r="2.6" fill="url(#mw-polish)" />
    </g>
  );
}

export function MaqamyWatch({ now, hijriDay, label }: { now: Date; hijriDay: number | null; label: string }) {
  const my = timeIn(now, "Asia/Kuala_Lumpur");
  const mk = timeIn(now, "Asia/Riyadh");
  const hourDeg = (my.h % 12) * 30 + my.m / 2;
  const minDeg = my.m * 6 + my.s / 10;
  const secDeg = (my.s + my.ms / 1000) * 6;

  return (
    <div className="mx-auto aspect-square w-full max-w-[22rem]">
      <svg viewBox="0 0 410 400" className="h-full w-full overflow-visible" role="img" aria-label={label}>
        <defs>
          <linearGradient id="mw-polish" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbeab6" /><stop offset="0.28" stopColor="#d8b25d" /><stop offset="0.5" stopColor="#9c7428" /><stop offset="0.72" stopColor="#e2c06d" /><stop offset="1" stopColor="#8a6420" />
          </linearGradient>
          <radialGradient id="mw-dial" cx="0.42" cy="0.38" r="0.75">
            <stop offset="0" stopColor="#f4e2ae" /><stop offset="0.45" stopColor="#dcc17c" /><stop offset="1" stopColor="#a9853f" />
          </radialGradient>
          <radialGradient id="mw-sub" cx="0.4" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#2b2b2b" /><stop offset="1" stopColor="#0a0a0a" />
          </radialGradient>
          <linearGradient id="mw-bezel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a2a2a" /><stop offset="0.5" stopColor="#0c0c0c" /><stop offset="1" stopColor="#1c1c1c" />
          </linearGradient>
          <linearGradient id="mw-glare" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" /><stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter id="mw-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.6" floodColor="#000" floodOpacity="0.45" /></filter>
          <filter id="mw-case" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#000" floodOpacity="0.55" /></filter>
          <clipPath id="mw-dial-clip"><circle cx={C} cy={C} r="140" /></clipPath>
        </defs>

        {/* Crown and chronograph pushers */}
        {[-34, 34].map((a) => (
          <g key={a} transform={`rotate(${90 + a} ${C} ${C})`}>
            <rect x={C - 7} y={C - 196} width="14" height="16" rx="2" fill="url(#mw-polish)" stroke="#6f4f17" strokeWidth="0.6" />
          </g>
        ))}
        <g>
          <rect x={C + 180} y={C - 13} width="18" height="26" rx="3" fill="url(#mw-polish)" stroke="#6f4f17" strokeWidth="0.6" />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1={C + 182} y1={C - 10 + i * 2.9} x2={C + 196} y2={C - 10 + i * 2.9} stroke="#6f4f17" strokeWidth="0.6" />)}
        </g>

        {/* Case */}
        <circle cx={C} cy={C} r="184" fill="url(#mw-polish)" filter="url(#mw-case)" />
        <circle cx={C} cy={C} r="178" fill="none" stroke="#fff3cf" strokeOpacity="0.5" strokeWidth="1" />

        {/* Black bezel, engraved in gold */}
        <circle cx={C} cy={C} r="172" fill="url(#mw-bezel)" />
        {Array.from({ length: 60 }, (_, i) => {
          const d = i * 6;
          if (i % 5 === 0) return null;
          const [x1, y1] = pt(C, C, 168, d); const [x2, y2] = pt(C, C, 163, d);
          return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d9b867" strokeWidth="0.8" strokeOpacity="0.7" />;
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const n = i * 5;
          const d = n * 6;
          if (n === 0) {
            const [x, y] = pt(C, C, 158, 0);
            return <path key="tri" d={`M${x - 7} ${y - 6} L${x + 7} ${y - 6} L${x} ${y + 6} Z`} fill="#e9cf8a" />;
          }
          const [x, y] = pt(C, C, 157, d);
          return <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="15" fill="#e9cf8a" className="font-display" transform={`rotate(${d > 90 && d < 270 ? d + 180 : d} ${x} ${y})`}>{String(n).padStart(2, "0")}</text>;
        })}
        <circle cx={C} cy={C} r="146" fill="none" stroke="url(#mw-polish)" strokeWidth="5" />

        {/* Champagne sunburst dial */}
        <circle cx={C} cy={C} r="140" fill="url(#mw-dial)" />
        <g clipPath="url(#mw-dial-clip)" opacity="0.18">
          {Array.from({ length: 120 }, (_, i) => { const [x, y] = pt(C, C, 140, i * 3); return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke={i % 2 ? "#ffffff" : "#6d5220"} strokeWidth="0.6" />; })}
        </g>
        {/* Minute track */}
        {Array.from({ length: 300 }, (_, i) => {
          const d = i * 1.2;
          const major = i % 25 === 0, minute = i % 5 === 0;
          const [x1, y1] = pt(C, C, 137, d); const [x2, y2] = pt(C, C, major ? 128 : minute ? 131 : 134, d);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a2c10" strokeWidth={major ? 1.4 : minute ? 0.9 : 0.4} strokeOpacity={minute ? 0.9 : 0.5} />;
        })}

        {/* Applied hour batons (sub-dials sit at 3, 6 and 9) */}
        {Array.from({ length: 12 }, (_, i) => {
          if (i === 3 || i === 6 || i === 9) return null;
          const d = i * 30;
          const pair = i === 0;
          return (
            <g key={i} transform={`rotate(${d} ${C} ${C})`} filter="url(#mw-shadow)">
              {(pair ? [-6, 6] : [0]).map((dx) => (
                <g key={dx}>
                  <rect x={C + dx - 3.5} y={C - 124} width="7" height="26" rx="1.2" fill="url(#mw-polish)" stroke="#7a5a1e" strokeWidth="0.5" />
                  <rect x={C + dx - 1.3} y={C - 121} width="2.6" height="20" rx="1" fill="#141414" />
                </g>
              ))}
            </g>
          );
        })}

        {/* Dial text */}
        <text x={C} y={C - 70} textAnchor="middle" fontSize="15" letterSpacing="4.5" fill="#1a1407" className="font-display">MAQAMY</text>
        <text x={C} y={C - 58} textAnchor="middle" fontSize="5.5" letterSpacing="2" fill="#3a2c10">WAKTU SOLAT</text>
        <text x={C} y={C + 118} textAnchor="middle" fontSize="5" letterSpacing="2" fill="#3a2c10">MADE IN MALAYSIA</text>

        {/* Sub-dial 9: Makkah time */}
        <SubDial cx={C - 64} cy={C} label="MAKKAH">
          {Array.from({ length: 12 }, (_, i) => { const [x1, y1] = pt(C - 64, C, 30, i * 30); const [x2, y2] = pt(C - 64, C, i % 3 === 0 ? 24 : 27, i * 30); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e9cf8a" strokeWidth={i % 3 === 0 ? 1.4 : 0.7} />; })}
          <SubHand cx={C - 64} cy={C} deg={(mk.h % 12) * 30 + mk.m / 2} length={15} width={2.4} />
          <SubHand cx={C - 64} cy={C} deg={mk.m * 6} length={24} />
        </SubDial>

        {/* Sub-dial 3: Hijri day of month (1–30) */}
        <SubDial cx={C + 64} cy={C} label="HIJRI">
          {[10, 20, 30].map((n) => {
            const d = (n / 30) * 360;
            const [x, y] = pt(C + 64, C, 22, d);
            return <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="6" fill="#e9cf8a">{n}</text>;
          })}
          {Array.from({ length: 30 }, (_, i) => { const d = (i / 30) * 360; const [x1, y1] = pt(C + 64, C, 30, d); const [x2, y2] = pt(C + 64, C, 28, d); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e9cf8a" strokeWidth="0.6" />; })}
          {hijriDay ? <SubHand cx={C + 64} cy={C} deg={(hijriDay / 30) * 360} length={24} /> : null}
        </SubDial>

        {/* Sub-dial 6: running seconds */}
        <SubDial cx={C} cy={C + 64} label="SEC">
          {Array.from({ length: 12 }, (_, i) => { const [x1, y1] = pt(C, C + 64, 30, i * 30); const [x2, y2] = pt(C, C + 64, i % 3 === 0 ? 24 : 27, i * 30); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e9cf8a" strokeWidth={i % 3 === 0 ? 1.4 : 0.7} />; })}
          <SubHand cx={C} cy={C + 64} deg={my.s * 6} length={24} width={1.2} />
        </SubDial>

        {/* Main hands (Malaysia time) */}
        <SwordHand deg={hourDeg} length={84} width={11} tail={14} />
        <SwordHand deg={minDeg} length={124} width={8.5} tail={18} />
        <g transform={`rotate(${secDeg} ${C} ${C})`} filter="url(#mw-shadow)">
          <rect x={C - 0.8} y={C - 134} width="1.6" height="160" fill="#f1d98f" />
          <rect x={C - 2.4} y={C + 10} width="4.8" height="18" rx="2.4" fill="url(#mw-polish)" />
        </g>
        <circle cx={C} cy={C} r="7" fill="url(#mw-polish)" stroke="#6f4f17" strokeWidth="0.6" />
        <circle cx={C} cy={C} r="2.2" fill="#141414" />

        {/* Crystal reflection */}
        <path d={`M${C - 128} ${C - 40} A140 140 0 0 1 ${C + 40} ${C - 128} A190 190 0 0 0 ${C - 128} ${C - 40} Z`} fill="url(#mw-glare)" />
      </svg>
    </div>
  );
}
