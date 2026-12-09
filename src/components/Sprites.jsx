/* Small vector ingredients that fly out of an opened dish. */
export function Sprite({ kind }) {
  switch (kind) {
    case "chilli":
      return (
        <svg viewBox="0 0 60 60"><path d="M8 50C18 30 34 14 50 12c4 0 5 4 2 6-14 8-26 20-38 34-3 3-8 1-6-2z" fill="#b5121b" /><path d="M14 44c10-12 20-22 32-28" stroke="#e0473f" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" /><path d="M50 12c2-4 5-6 8-6" stroke="#3f7d2a" strokeWidth="4" strokeLinecap="round" fill="none" /></svg>
      );
    case "anise":
      return (
        <svg viewBox="0 0 60 60">{Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45} 30 30)`}><path d="M30 30 L26 8 Q30 3 34 8 Z" fill="#7a3a17" /><circle cx="30" cy="14" r="2.6" fill="#c08a4a" /></g>
        ))}<circle cx="30" cy="30" r="4" fill="#4a2010" /></svg>
      );
    case "garlic":
      return (
        <svg viewBox="0 0 60 60"><path d="M30 8c10 8 18 18 16 30-2 10-10 14-16 14s-14-4-16-14C12 26 20 16 30 8z" fill="#f4ead6" stroke="#d6c6a6" strokeWidth="2" /><path d="M30 12v38M22 18c-4 10-4 22 2 30M38 18c4 10 4 22-2 30" stroke="#ddcfb2" strokeWidth="1.5" fill="none" /></svg>
      );
    case "lime":
      return (
        <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="#4f9a2a" /><circle cx="30" cy="30" r="20" fill="#e9f5c4" /><circle cx="30" cy="30" r="18" fill="#b6db5a" />{Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1="30" y1="30" x2={30 + 18 * Math.cos((i * Math.PI) / 4)} y2={30 + 18 * Math.sin((i * Math.PI) / 4)} stroke="#e9f5c4" strokeWidth="2" />
        ))}</svg>
      );
    case "peppercorn":
      return (
        <svg viewBox="0 0 60 60">{[[20, 24], [34, 18], [38, 34], [24, 38], [30, 28]].map(([x, y], i) => (
          <g key={i}><circle cx={x} cy={y} r="6" fill="#8b2a1a" /><circle cx={x - 2} cy={y - 2} r="2" fill="#c9533c" /></g>
        ))}</svg>
      );
    case "spring":
      return (
        <svg viewBox="0 0 60 60">{[[18, 22], [38, 20], [28, 40]].map(([x, y], i) => (
          <g key={i}><circle cx={x} cy={y} r="9" fill="none" stroke="#3f8f2a" strokeWidth="4" /><circle cx={x} cy={y} r="5" fill="none" stroke="#bfe39a" strokeWidth="2" /></g>
        ))}</svg>
      );
    case "cashew":
      return (
        <svg viewBox="0 0 60 60"><path d="M16 14c14-6 30 2 32 18 1 10-8 16-14 12-5-3-2-9-6-14-4-6-14-4-16-8-1-3 1-6 4-8z" fill="#e8c88e" stroke="#c9a46a" strokeWidth="2" /></svg>
      );
    case "ginger":
      return (
        <svg viewBox="0 0 60 60"><path d="M10 34c4-8 12-6 16-12s10-12 16-8 2 10 8 12 4 12-4 12-10 6-18 6-22-2-18-10z" fill="#d9b27a" stroke="#b08550" strokeWidth="2" /></svg>
      );
    case "mint":
      return (
        <svg viewBox="0 0 60 60"><path d="M30 6c14 8 18 28 0 48C12 34 16 14 30 6z" fill="#3c9a4a" /><path d="M30 10v40M30 22l-8-5M30 30l9-6M30 38l-8-4" stroke="#8fd19a" strokeWidth="1.6" fill="none" /></svg>
      );
    case "mango":
      return (
        <svg viewBox="0 0 60 60"><rect x="8" y="14" width="20" height="20" rx="4" fill="#f7a823" transform="rotate(-10 18 24)" /><rect x="30" y="24" width="20" height="20" rx="4" fill="#ffbe3b" transform="rotate(14 40 34)" /></svg>
      );
    default:
      return null;
  }
}

/** Orange brush-stroke ring behind the front dish. */
export function Splash() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <filter id="brushy" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="16" />
        </filter>
      </defs>
      <circle cx="100" cy="100" r="80" fill="none" stroke="#f26a1b" strokeWidth="20" filter="url(#brushy)" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="#ff8a3d" strokeWidth="2.5" strokeDasharray="1 9" strokeLinecap="round" />
      {[[22, 60, 3], [180, 130, 2.5], [150, 18, 2], [40, 170, 3.5], [188, 70, 2], [100, 6, 2.2]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#f26a1b" />
      ))}
    </svg>
  );
}
