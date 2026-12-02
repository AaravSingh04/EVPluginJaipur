import React from 'react';

export const WelcomeEvHeroIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full max-w-[280px]',
}) => (
  <svg
    viewBox="0 0 360 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="evBgMint" x1="20" y1="10" x2="340" y2="200" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E8F1EA" />
        <stop offset="100%" stopColor="#F5F5EF" />
      </linearGradient>
      <linearGradient id="evBody" x1="70" y1="88" x2="265" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E8F1EA" />
      </linearGradient>
      <linearGradient id="evAccent" x1="282" y1="54" x2="322" y2="170" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#245C43" />
        <stop offset="100%" stopColor="#3A7959" />
      </linearGradient>
    </defs>

    {/* Soft Jaipur Arch Backdrop */}
    <rect x="24" y="18" width="312" height="176" rx="32" fill="url(#evBgMint)" />
    <path
      d="M110 176V102C110 72 138 52 174 52C210 52 238 72 238 102V176"
      stroke="#C9DDD0"
      strokeWidth="2"
      strokeDasharray="5 5"
    />

    {/* Ground Shadow */}
    <ellipse cx="166" cy="176" rx="112" ry="10" fill="#252C29" fillOpacity="0.08" />

    {/* Charging Station Pedestal */}
    <rect x="280" y="54" width="40" height="120" rx="12" fill="#252C29" />
    <rect x="287" y="64" width="26" height="32" rx="6" fill="#E8F1EA" />
    {/* Lightning Bolt inside Charger Screen */}
    <path
      d="M302 70L295 81H300L298 90L305 79H300L302 70Z"
      fill="#245C43"
    />
    <rect x="292" y="106" width="16" height="4" rx="2" fill="#245C43" />

    {/* Charging Cable */}
    <path
      d="M280 128C262 128 258 158 242 158C228 158 228 134 218 130"
      stroke="url(#evAccent)"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <circle cx="218" cy="130" r="5" fill="#245C43" stroke="#FFFFFF" strokeWidth="2" />

    {/* Indian Compact EV SUV Silhouette */}
    <path
      d="M52 148C50 135 56 120 72 114L104 92C116 84 134 80 158 80H194C214 80 230 88 244 104L258 118C268 122 272 132 270 148C270 156 264 162 254 162H68C58 162 52 156 52 148Z"
      fill="url(#evBody)"
      stroke="#252C29"
      strokeWidth="3"
      strokeLinejoin="round"
    />

    {/* Cabin Windows */}
    <path
      d="M112 96L134 86H188C204 86 218 92 228 106L234 114H106L112 96Z"
      fill="#252C29"
    />
    <line x1="168" y1="86" x2="168" y2="114" stroke="#E8F1EA" strokeWidth="2" strokeOpacity="0.4" />

    {/* Forest Green EV Door Accent & Headlight */}
    <path d="M88 132H198" stroke="#245C43" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M58 128L72 124" stroke="#245C43" strokeWidth="4" strokeLinecap="round" />
    <path d="M254 128L265 130" stroke="#E5A13B" strokeWidth="3.5" strokeLinecap="round" />

    {/* Wheels */}
    <circle cx="102" cy="160" r="20" fill="#252C29" />
    <circle cx="102" cy="160" r="10" fill="#E8F1EA" />
    <circle cx="102" cy="160" r="4" fill="#245C43" />

    <circle cx="226" cy="160" r="20" fill="#252C29" />
    <circle cx="226" cy="160" r="10" fill="#E8F1EA" />
    <circle cx="226" cy="160" r="4" fill="#245C43" />

    {/* Floating Clean Status Pill */}
    <rect x="40" y="34" width="74" height="26" rx="13" fill="#FFFFFF" stroke="#E5E8E1" />
    <circle cx="54" cy="47" r="4.5" fill="#245C43" />
    <rect x="64" y="44" width="38" height="6" rx="3" fill="#252C29" fillOpacity="0.85" />
  </svg>
);

export const VehicleSilhouette: React.FC<{ className?: string }> = ({
  className = 'h-12 w-20',
}) => (
  <svg
    viewBox="0 0 120 68"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="60" cy="60" rx="46" ry="4" fill="#252C29" fillOpacity="0.08" />
    <path
      d="M12 46C12 38 16 33 24 30L38 19C44 15 52 13 62 13H78C87 13 94 17 100 25L106 32C110 34 112 39 111 46C111 50 108 53 103 53H20C15 53 12 50 12 46Z"
      fill="#FFFFFF"
      stroke="#252C29"
      strokeWidth="2.2"
    />
    <path d="M40 21L49 16H76C82 16 88 19 92 26L94 29H36L40 21Z" fill="#252C29" />
    <path d="M32 38H84" stroke="#245C43" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="34" cy="52" r="9" fill="#252C29" />
    <circle cx="34" cy="52" r="4" fill="#E8F1EA" />
    <circle cx="88" cy="52" r="9" fill="#252C29" />
    <circle cx="88" cy="52" r="4" fill="#E8F1EA" />
  </svg>
);
