import React from 'react';

export default function TheoryCardArt({ modelType, primary = '#22d3ee', accent = '#a78bfa' }) {
  return (
    <svg viewBox="0 0 400 190" className="card-svg-art" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`bg-${modelType}`} cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor={primary} stopOpacity="0.26" />
          <stop offset="60%" stopColor={accent} stopOpacity="0.10" />
          <stop offset="100%" stopColor="#070b14" stopOpacity="1" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="400" height="190" fill={`url(#bg-${modelType})`} />

      {modelType === 'entanglement' && (
        <g filter="url(#glow)">
          <path d="M95,95 Q148,35 200,95 T305,95" fill="none" stroke={primary} strokeWidth="2.5" opacity="0.85" />
          <path d="M95,95 Q148,155 200,95 T305,95" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.85" />
          <circle cx="95" cy="95" r="22" fill={primary} fillOpacity="0.25" stroke={primary} strokeWidth="2" />
          <circle cx="95" cy="95" r="9" fill={primary} />
          <circle cx="305" cy="95" r="22" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2" />
          <circle cx="305" cy="95" r="9" fill={accent} />
          <polygon points="200,77 214,95 200,113 186,95" fill="#e0f2fe" opacity="0.9" />
        </g>
      )}

      {modelType === 'bloch' && (
        <g filter="url(#glow)">
          <circle cx="200" cy="95" r="64" fill={accent} fillOpacity="0.12" stroke={primary} strokeWidth="1.6" />
          <ellipse cx="200" cy="95" rx="64" ry="22" fill="none" stroke={primary} strokeWidth="1.4" opacity="0.7" />
          <ellipse cx="200" cy="95" rx="22" ry="64" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.55" />
          <line x1="200" y1="22" x2="200" y2="168" stroke="#cbd5e1" strokeWidth="1" opacity="0.5" />
          <line x1="200" y1="95" x2="245" y2="52" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="245" cy="52" r="7" fill="#fef08a" />
          <text x="200" y="18" fill={primary} fontSize="11" textAnchor="middle" fontWeight="700">|0⟩</text>
          <text x="200" y="182" fill="#fb7185" fontSize="11" textAnchor="middle" fontWeight="700">|1⟩</text>
        </g>
      )}

      {modelType === 'dna' && (
        <g filter="url(#glow)">
          {Array.from({ length: 13 }).map((_, i) => {
            const x = 58 + i * 24;
            const y1 = 95 + Math.sin(i * 0.65) * 44;
            const y2 = 95 - Math.sin(i * 0.65) * 44;
            return (
              <g key={i}>
                <line x1={x} y1={y1} x2={x} y2={y2} stroke={i % 2 === 0 ? '#22d3ee' : '#fbbf24'} strokeWidth="2.5" opacity="0.7" />
                <circle cx={x} cy={y1} r="5.5" fill={primary} />
                <circle cx={x} cy={y2} r="5.5" fill={accent} />
              </g>
            );
          })}
        </g>
      )}

      {modelType === 'neuron' && (
        <g filter="url(#glow)">
          <path d="M90,95 C140,60 190,125 255,92 C285,78 300,85 320,95" fill="none" stroke={primary} strokeWidth="3.5" />
          <circle cx="95" cy="95" r="24" fill={primary} fillOpacity="0.28" stroke={primary} strokeWidth="2" />
          <circle cx="95" cy="95" r="9" fill="#fef08a" />
          <line x1="76" y1="78" x2="42" y2="48" stroke={primary} strokeWidth="2" />
          <line x1="72" y1="98" x2="34" y2="108" stroke={primary} strokeWidth="2" />
          <line x1="82" y1="115" x2="48" y2="148" stroke={primary} strokeWidth="2" />
          <rect x="145" y="84" width="26" height="22" rx="10" fill="#38bdf8" fillOpacity="0.55" />
          <rect x="195" y="90" width="26" height="22" rx="10" fill="#38bdf8" fillOpacity="0.55" />
          <circle cx="235" cy="96" r="6" fill="#fef08a" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={335 + (i % 3) * 14} cy={70 + i * 11} r="3.5" fill={accent} />
          ))}
        </g>
      )}

      {modelType === 'neural' && (
        <g filter="url(#glow)">
          {[80, 165, 250, 325].map((x, li) =>
            Array.from({ length: li === 3 ? 3 : 4 }).map((_, i) => {
              const cnt = li === 3 ? 3 : 4;
              const y = 95 + (i - (cnt - 1) / 2) * 32;
              return (
                <g key={`${li}-${i}`}>
                  {li < 3 &&
                    Array.from({ length: li === 2 ? 3 : 4 }).map((__, j) => {
                      const cnt2 = li === 2 ? 3 : 4;
                      const y2 = 95 + (j - (cnt2 - 1) / 2) * 32;
                      return (
                        <line
                          key={j}
                          x1={x}
                          y1={y}
                          x2={li === 2 ? 325 : x + 85}
                          y2={y2}
                          stroke={li === 1 ? primary : accent}
                          strokeWidth="1"
                          opacity={0.28 + ((i + j) % 3) * 0.16}
                        />
                      );
                    })}
                  <circle cx={x} cy={y} r="7" fill={li === 0 ? '#22d3ee' : li === 3 ? '#34d399' : li === 1 ? primary : accent} />
                </g>
              );
            })
          )}
        </g>
      )}

      {modelType === 'atom' && (
        <g filter="url(#glow)">
          <ellipse cx="200" cy="95" rx="82" ry="26" fill="none" stroke={primary} strokeWidth="2" transform="rotate(-22 200 95)" />
          <ellipse cx="200" cy="95" rx="82" ry="26" fill="none" stroke={accent} strokeWidth="2" transform="rotate(34 200 95)" />
          <ellipse cx="200" cy="95" rx="76" ry="24" fill="none" stroke="#34d399" strokeWidth="1.6" transform="rotate(90 200 95)" />
          <circle cx="200" cy="95" r="16" fill={accent} fillOpacity="0.65" />
          <circle cx="268" cy="70" r="6" fill={primary} />
          <circle cx="136" cy="112" r="5.5" fill="#34d399" />
          <circle cx="200" cy="20" r="5.5" fill="#fbbf24" />
        </g>
      )}
    </svg>
  );
}
