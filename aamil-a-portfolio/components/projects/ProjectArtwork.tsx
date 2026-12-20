import type { ProjectId } from '@/lib/projects';

/**
 * Original vector artwork for each project. No external images are needed,
 * so the cards stay sharp, fast and theme-aware.
 */
export function ProjectArtwork({ id }: { id: ProjectId }) {
  return (
    <div className="project-art" aria-hidden="true">
      <div className="project-art__canvas">
        {id === 'pose-cam' ? <PoseCamArt /> : null}
        {id === 'weather-anomaly' ? <WeatherArt /> : null}
        {id === 'hersafe' ? <HerSafeArt /> : null}
        {id === 'cropdoc' ? <CropDocArt /> : null}
      </div>
      <span className="project-art__sheen" />
    </div>
  );
}

function PoseCamArt() {
  return (
    <svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="pose-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--art-bg-2)" />
          <stop offset="1" stopColor="var(--art-bg)" />
        </linearGradient>
        <radialGradient id="pose-glow" cx="0.68" cy="0.36" r="0.58">
          <stop offset="0" stopColor="var(--art-accent)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--art-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="420" height="360" fill="url(#pose-bg)" />
      <rect width="420" height="360" fill="url(#pose-glow)" />

      {/* Viewfinder */}
      <rect x="64" y="46" width="292" height="272" fill="none" stroke="var(--art-line)" strokeWidth="1" />
      <g stroke="var(--art-line)" strokeWidth="1" strokeDasharray="2 6" opacity="0.7">
        <line x1="161.3" y1="46" x2="161.3" y2="318" />
        <line x1="258.7" y1="46" x2="258.7" y2="318" />
        <line x1="64" y1="136.7" x2="356" y2="136.7" />
        <line x1="64" y1="227.3" x2="356" y2="227.3" />
      </g>

      {/* Corner brackets */}
      <g stroke="var(--art-accent)" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M64 86V46h40" />
        <path d="M356 278v40h-40" />
      </g>

      {/* Camera glyph */}
      <g transform="translate(82 62)" fill="none" stroke="var(--art-ink)" strokeWidth="1.3" opacity="0.8">
        <rect x="0" y="4" width="30" height="20" rx="3" />
        <path d="M8 4l3-5h8l3 5" />
        <circle cx="15" cy="14" r="5.5" stroke="var(--art-accent)" />
      </g>
      <circle cx="330" cy="64" r="3" fill="var(--art-accent)" />
      <text x="312" y="60" textAnchor="end" className="art-text" fill="var(--art-mid)">
        LIVE VIEW
      </text>

      {/* Subject silhouette */}
      <g>
        <circle cx="210" cy="126" r="25" fill="var(--art-fill)" stroke="var(--art-ink)" strokeOpacity="0.55" strokeWidth="1.2" />
        <path
          d="M168 176c8-13 22-18 42-18s34 5 42 18l10 58-20 8-8-34v44h-48v-44l-8 34-20-8 10-58Z"
          fill="var(--art-fill)"
          stroke="var(--art-ink)"
          strokeOpacity="0.24"
          strokeWidth="1"
        />
      </g>

      {/* Pose skeleton */}
      <g stroke="var(--art-ink)" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M210 152v82" />
        <path d="M210 168l-46 6-24 42-12 44" />
        <path d="M210 168l48 4 30-30 16-34" />
        <path d="M196 234l-16 54" />
        <path d="M224 234l16 54" />
      </g>
      <g fill="var(--art-accent)">
        <circle cx="210" cy="126" r="5" />
        <circle cx="322" cy="108" r="6" />
        <circle cx="152" cy="260" r="5" />
        <circle cx="240" cy="288" r="4" />
      </g>
      <g fill="var(--art-ink)" stroke="var(--art-bg)" strokeWidth="2">
        <circle cx="210" cy="168" r="6" />
        <circle cx="164" cy="174" r="5" />
        <circle cx="258" cy="172" r="5" />
        <circle cx="140" cy="216" r="5" />
        <circle cx="288" cy="212" r="5" />
        <circle cx="210" cy="234" r="5" />
        <circle cx="180" cy="288" r="5" />
      </g>

      {/* Suggested angle target */}
      <g fill="none" stroke="var(--art-accent)">
        <circle cx="322" cy="108" r="17" strokeDasharray="3 5" opacity="0.9" />
        <circle cx="322" cy="108" r="27" strokeOpacity="0.25" />
        <path d="M322 122v16" strokeOpacity="0.5" strokeDasharray="2 4" />
      </g>

      <text x="64" y="338" className="art-text" fill="var(--art-mid)">
        FRAME / POSE / GUIDE
      </text>
      <text x="356" y="338" textAnchor="end" className="art-text" fill="var(--art-accent)">
        POSE CAM
      </text>
    </svg>
  );
}

function WeatherArt() {
  return (
    <svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="weather-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--art-bg-2)" />
          <stop offset="1" stopColor="var(--art-bg)" />
        </linearGradient>
        <radialGradient id="weather-glow" cx="0.6" cy="0.3" r="0.55">
          <stop offset="0" stopColor="var(--art-accent)" stopOpacity="0.24" />
          <stop offset="1" stopColor="var(--art-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="420" height="360" fill="url(#weather-bg)" />
      <rect width="420" height="360" fill="url(#weather-glow)" />

      {/* Chart grid */}
      <g stroke="var(--art-line)" strokeWidth="1">
        {[52, 106, 160, 214, 268].map((y) => (
          <line key={y} x1="38" y1={y} x2="382" y2={y} opacity="0.6" />
        ))}
        {[38, 124, 210, 296, 382].map((x) => (
          <line key={x} x1={x} y1="46" x2={x} y2="300" opacity="0.4" />
        ))}
      </g>

      {/* Normal range band */}
      <rect x="38" y="140" width="344" height="78" fill="var(--art-fill)" opacity="0.65" />
      <g stroke="var(--art-ink)" strokeWidth="1" strokeDasharray="4 5" opacity="0.42">
        <line x1="38" y1="140" x2="382" y2="140" />
        <line x1="38" y1="218" x2="382" y2="218" />
      </g>

      {/* Normal streams */}
      <path
        d="M38 166 C82 140 112 178 152 162 S226 146 264 166 S318 180 382 158"
        fill="none"
        stroke="var(--art-ink)"
        strokeOpacity="0.58"
        strokeWidth="1.8"
      />
      <path
        d="M38 240 C84 214 112 248 156 236 S230 210 270 232 S322 248 382 228"
        fill="none"
        stroke="var(--art-ink)"
        strokeOpacity="0.34"
        strokeWidth="1.5"
      />
      <path
        d="M38 190 C86 176 118 202 164 190 S224 180 268 192 S322 198 382 184"
        fill="none"
        stroke="var(--art-mid)"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeDasharray="2 5"
      />

      {/* Anomaly spike */}
      <path
        d="M38 198 C78 184 108 208 148 200 C176 194 192 204 206 198 C218 193 222 178 230 148 L241 80 C245 66 252 70 254 98 C258 144 266 188 286 202 C318 212 342 190 382 198"
        fill="none"
        stroke="var(--art-accent)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M241 80 L248 270"
        fill="none"
        stroke="var(--art-accent)"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="3 5"
      />

      {/* Anomaly marker */}
      <g fill="none" stroke="var(--art-accent)">
        <circle cx="247" cy="86" r="13" strokeWidth="1.6" />
        <circle cx="247" cy="86" r="23" strokeOpacity="0.4" />
        <circle cx="247" cy="86" r="34" strokeOpacity="0.18" />
      </g>
      <circle cx="247" cy="86" r="5" fill="var(--art-accent)" />

      {/* Alert card */}
      <g>
        <rect x="294" y="44" width="88" height="28" rx="14" fill="var(--art-fill)" stroke="var(--art-accent)" strokeWidth="1.1" />
        <circle cx="310" cy="58" r="3.5" fill="var(--art-accent)" />
        <text x="320" y="61.5" className="art-text" fill="var(--art-ink)">
          ALERT
        </text>
      </g>
      <path
        d="M268 78 C286 62 296 58 310 58"
        fill="none"
        stroke="var(--art-accent)"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.75"
      />

      {/* Left source ticks */}
      <g fill="var(--art-ink)" opacity="0.6">
        {[162, 189, 214, 240].map((y) => (
          <rect key={y} x="20" y={y - 1} width="8" height="2" rx="1" />
        ))}
      </g>

      <text x="38" y="334" className="art-text" fill="var(--art-mid)">
        STREAM / BASELINE / DEVIATION
      </text>
      <text x="382" y="334" textAnchor="end" className="art-text" fill="var(--art-accent)">
        ANOMALY DETECTED
      </text>
    </svg>
  );
}

function HerSafeArt() {
  return (
    <svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="safe-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--art-bg-2)" />
          <stop offset="1" stopColor="var(--art-bg)" />
        </linearGradient>
        <radialGradient id="safe-glow" cx="0.38" cy="0.56" r="0.58">
          <stop offset="0" stopColor="var(--art-accent)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--art-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="420" height="360" fill="url(#safe-bg)" />
      <rect width="420" height="360" fill="url(#safe-glow)" />

      {/* Map background */}
      <g stroke="var(--art-line)" strokeWidth="1" opacity="0.8">
        {[58, 122, 186, 250, 314].map((y) => (
          <line key={y} x1="24" y1={y} x2="396" y2={y} />
        ))}
        {[52, 118, 184, 250, 316, 382].map((x) => (
          <line key={x} x1={x} y1="34" x2={x} y2="316" />
        ))}
      </g>
      <path
        d="M24 250 L118 250 L118 186 L184 186 L184 122 L250 122"
        fill="none"
        stroke="var(--art-ink)"
        strokeOpacity="0.18"
        strokeWidth="6"
      />

      {/* Signal rings */}
      <g fill="none" stroke="var(--art-ink)">
        <circle cx="150" cy="176" r="72" strokeOpacity="0.16" />
        <circle cx="150" cy="176" r="110" strokeOpacity="0.1" strokeDasharray="4 8" />
        <circle cx="150" cy="176" r="148" strokeOpacity="0.08" />
      </g>

      {/* Phone */}
      <g>
        <rect x="104" y="70" width="94" height="206" rx="18" fill="var(--art-bg-2)" stroke="var(--art-ink)" strokeOpacity="0.55" strokeWidth="1.5" />
        <rect x="111" y="80" width="80" height="184" rx="12" fill="var(--art-fill)" stroke="var(--art-line)" strokeWidth="1" />
        <rect x="140" y="76" width="22" height="4" rx="2" fill="var(--art-ink)" opacity="0.4" />

        {/* screen map */}
        <g stroke="var(--art-line)" strokeWidth="1">
          <line x1="124" y1="110" x2="178" y2="110" />
          <line x1="124" y1="136" x2="178" y2="136" />
          <line x1="140" y1="96" x2="140" y2="160" />
          <line x1="162" y1="96" x2="162" y2="160" />
        </g>
        <circle cx="152" cy="122" r="12" fill="none" stroke="var(--art-accent)" strokeWidth="1" opacity="0.55" />
        <circle cx="152" cy="122" r="4.5" fill="var(--art-accent)" />

        {/* SOS button */}
        <circle cx="151" cy="218" r="27" fill="var(--art-accent)" />
        <circle cx="151" cy="218" r="34" fill="none" stroke="var(--art-accent)" strokeOpacity="0.34" strokeWidth="1" />
        <circle cx="151" cy="218" r="42" fill="none" stroke="var(--art-accent)" strokeOpacity="0.15" strokeWidth="1" />
        <text x="151" y="222" textAnchor="middle" className="art-text art-text--light">
          SOS
        </text>
      </g>

      {/* Location pin */}
      <g transform="translate(276 184)">
        <circle r="52" fill="none" stroke="var(--art-accent)" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 5" />
        <path
          d="M0-34c-16 0-29 12.5-29 28 0 21 29 48 29 48s29-27 29-48c0-15.5-13-28-29-28Z"
          fill="var(--art-accent)"
        />
        <circle cy="-6" r="10" fill="var(--art-bg)" />
        <circle cy="-6" r="4" fill="var(--art-accent)" />
      </g>

      {/* Transmission curves */}
      <g fill="none" stroke="var(--art-accent)" strokeWidth="1.2" strokeDasharray="4 5" opacity="0.72">
        <path d="M170 94 C212 68 262 68 322 84" />
        <path d="M188 112 C230 118 258 146 286 174" />
        <path d="M184 228 C230 244 268 242 324 238" />
      </g>

      {/* Emergency contacts */}
      {[
        [330, 84],
        [368, 162],
        [334, 240],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle r="17" fill="var(--art-bg-2)" stroke="var(--art-ink)" strokeOpacity="0.55" strokeWidth="1.3" />
          <circle cy="-4" r="4" fill="var(--art-ink)" opacity="0.8" />
          <path d="M-7 8c1.5-5 4-7 7-7s5.5 2 7 7" fill="none" stroke="var(--art-ink)" strokeOpacity="0.8" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="-12" r="3.5" fill="var(--art-accent)" />
        </g>
      ))}

      <text x="34" y="336" className="art-text" fill="var(--art-mid)">
        SHARE / SOS / NOTIFY
      </text>
      <text x="386" y="336" textAnchor="end" className="art-text" fill="var(--art-accent)">
        ACTIVE APP ONLY
      </text>
    </svg>
  );
}

function CropDocArt() {
  return (
    <svg viewBox="0 0 420 360" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="crop-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--art-bg-2)" />
          <stop offset="1" stopColor="var(--art-bg)" />
        </linearGradient>
        <radialGradient id="crop-glow" cx="0.32" cy="0.46" r="0.55">
          <stop offset="0" stopColor="var(--art-accent)" stopOpacity="0.2" />
          <stop offset="1" stopColor="var(--art-accent)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="crop-scan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--art-accent)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--art-accent)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--art-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="420" height="360" fill="url(#crop-bg)" />
      <rect width="420" height="360" fill="url(#crop-glow)" />

      {/* Leaf */}
      <g transform="translate(124 172) rotate(-10)">
        <path
          d="M0-118C78-80 92 8 0 116C-92 8-78-80 0-118Z"
          fill="var(--art-fill)"
          stroke="var(--art-ink)"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
        <g stroke="var(--art-ink)" strokeOpacity="0.42" strokeWidth="1.1" fill="none">
          <path d="M0-104V104" />
          <path d="M0-54C22-44 42-32 58-20" />
          <path d="M0-54C-22-44-42-32-58-20" />
          <path d="M0 2C26 12 48 26 64 40" />
          <path d="M0 2C-26 12-48 26-64 40" />
          <path d="M0 54C18 62 34 72 46 82" />
          <path d="M0 54C-18 62-34 72-46 82" />
        </g>

        {/* Disease spots */}
        <g fill="var(--art-accent)">
          <circle cx="30" cy="-38" r="11" opacity="0.88" />
          <circle cx="-28" cy="16" r="8" opacity="0.82" />
          <circle cx="24" cy="56" r="6" opacity="0.8" />
        </g>
        <g fill="none" stroke="var(--art-accent)" strokeWidth="1" strokeDasharray="3 4" opacity="0.75">
          <circle cx="30" cy="-38" r="19" />
          <circle cx="-28" cy="16" r="15" />
          <circle cx="24" cy="56" r="12" />
        </g>
      </g>

      {/* Capture / scan brackets */}
      <g stroke="var(--art-ink)" strokeOpacity="0.6" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M40 78V46h34" />
        <path d="M226 78V46h-34" />
        <path d="M40 274v32h34" />
        <path d="M226 274v32h-34" />
      </g>

      {/* Scan line */}
      <line x1="48" y1="156" x2="226" y2="156" stroke="url(#crop-scan)" strokeWidth="2.5" />
      <g stroke="var(--art-accent)" strokeOpacity="0.14" strokeWidth="1">
        {[90, 128, 194, 232].map((y) => (
          <line key={y} x1="48" y1={y} x2="226" y2={y} />
        ))}
        {[82, 118, 154, 190].map((x) => (
          <line key={x} x1={x} y1="52" x2={x} y2="300" />
        ))}
      </g>

      {/* Processing connectors */}
      <g fill="none" stroke="var(--art-ink)" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="3 4">
        <path d="M232 150H268" />
        <path d="M278 162V106" />
        <path d="M278 178V242" />
      </g>
      <g fill="var(--art-bg-2)" stroke="var(--art-ink)" strokeWidth="1.3">
        <rect x="266" y="140" width="24" height="24" rx="5" />
        <rect x="270" y="94" width="16" height="16" rx="4" />
        <rect x="270" y="234" width="16" height="16" rx="4" />
      </g>
      <circle cx="278" cy="152" r="3.5" fill="var(--art-accent)" />

      {/* Result card */}
      <g>
        <rect x="300" y="70" width="96" height="92" rx="10" fill="var(--art-fill)" stroke="var(--art-line)" strokeWidth="1.2" />
        <rect x="310" y="82" width="32" height="32" rx="6" fill="var(--art-accent)" opacity="0.28" stroke="var(--art-accent)" strokeWidth="1" />
        <path d="M318 104c5-9 12-11 18-14" fill="none" stroke="var(--art-accent)" strokeWidth="1.4" />
        <rect x="350" y="84" width="34" height="4" rx="2" fill="var(--art-ink)" opacity="0.72" />
        <rect x="350" y="94" width="24" height="3" rx="1.5" fill="var(--art-mid)" opacity="0.6" />
        <rect x="310" y="126" width="74" height="4" rx="2" fill="var(--art-ink)" opacity="0.34" />
        <rect x="310" y="136" width="58" height="4" rx="2" fill="var(--art-accent)" opacity="0.85" />
        <rect x="310" y="146" width="66" height="4" rx="2" fill="var(--art-ink)" opacity="0.24" />
      </g>

      {/* Treatment cards */}
      {[178, 252].map((y, index) => (
        <g key={y}>
          <rect x="300" y={y} width="96" height="58" rx="10" fill="var(--art-fill)" stroke="var(--art-line)" strokeWidth="1.2" />
          <circle cx="320" cy={y + 29} r="10" fill="none" stroke="var(--art-accent)" strokeWidth="1.4" />
          <path
            d={`M315 ${y + 29}l4 4 7-8`}
            fill="none"
            stroke="var(--art-accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="338" y={y + 20} width="44" height="4" rx="2" fill="var(--art-ink)" opacity="0.68" />
          <rect x="338" y={y + 30} width={index === 0 ? 30 : 36} height="3" rx="1.5" fill="var(--art-mid)" opacity="0.62" />
          <rect x="338" y={y + 39} width="22" height="3" rx="1.5" fill="var(--art-accent)" opacity="0.7" />
        </g>
      ))}

      <text x="40" y="336" className="art-text" fill="var(--art-mid)">
        UPLOAD / DETECT / TREAT
      </text>
      <text x="396" y="336" textAnchor="end" className="art-text" fill="var(--art-accent)">
        CROPDOC
      </text>
    </svg>
  );
}
