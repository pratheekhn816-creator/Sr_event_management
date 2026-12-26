export default function Logo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="SR Events logo">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b8" /><stop offset=".5" stopColor="#D4AF37" /><stop offset="1" stopColor="#8a6a12" />
        </linearGradient>
      </defs>
      <path className="ribbon" d="M8 62 C 16 20, 62 2, 92 40" fill="none" stroke="url(#g)" strokeWidth="3" strokeLinecap="round" />
      <path d="M72 8l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" fill="#fff0b8" />
      <text x="50" y="76" textAnchor="middle" fontSize="52" fill="url(#g)" style={{ fontFamily: "var(--font-display)" }}>SR</text>
    </svg>
  );
}
