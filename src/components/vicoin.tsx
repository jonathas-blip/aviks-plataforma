/** Moedinha Vicoin: azul, com o rostinho do Vicks no centro. */
export function VicoinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="Vicoin">
      <defs>
        <radialGradient id="vicoin-g" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#9cc9f5" />
          <stop offset="0.55" stopColor="#3f88d6" />
          <stop offset="1" stopColor="#1f5a9e" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18.5" fill="url(#vicoin-g)" stroke="#173f6e" strokeWidth="2" />
      <circle cx="20" cy="20" r="14" fill="none" stroke="#cfe5fb" strokeWidth="1.2" strokeDasharray="2 2.2" opacity=".8" />
      {/* rostinho do Vicks */}
      <ellipse cx="20" cy="21" rx="9" ry="8.4" fill="#eaf4ff" stroke="#173f6e" strokeWidth="1.4" />
      <ellipse cx="16.8" cy="20" rx="1.5" ry="2" fill="#173f6e" />
      <ellipse cx="23.2" cy="20" rx="1.5" ry="2" fill="#173f6e" />
      <path d="M16.6 24 Q20 26.8 23.4 24" stroke="#173f6e" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="14.6" cy="23" r="1.2" fill="#f4a3b4" opacity=".8" />
      <circle cx="25.4" cy="23" r="1.2" fill="#f4a3b4" opacity=".8" />
      <path d="M11 12 Q15 8 20 8" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}
