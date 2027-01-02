import React from 'react';

export const KisanLogoMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 52C32 41 31 33 31 28"
      stroke="#7EE83A"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M31 36C18 34 11 24 12 13C23 14 31 22 31 36Z"
      fill="#8BF044"
    />
    <path
      d="M31 36C23 28 18 22 14 16"
      stroke="#DDFDA8"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.9"
    />
    <path
      d="M32 34C45 31 53 21 52 10C41 11 33 19 32 34Z"
      fill="#48C626"
    />
    <path
      d="M32 34C40 26 45 20 49 14"
      stroke="#C5FBA0"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.85"
    />
    <path
      d="M21 53Q32 46 43 53"
      stroke="#9CF055"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);

export const WeatherIcon: React.FC<{
  type: 'sun' | 'partly' | 'cloud' | 'rain';
  className?: string;
}> = ({ type, className = 'w-10 h-10' }) => {
  // One paint-server ID per instance, including repeated forecast icons.
  const gradientId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  if (type === 'sun') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={`${className} animate-sun-glow`} aria-hidden="true">
        <circle cx="32" cy="32" r="14" fill={`url(#${gradientId}-sun) #FFB020`} />
        <g className="animate-sun-spin">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
              key={angle}
              x1="32"
              y1="8"
              x2="32"
              y2="13"
              stroke="#FFA71A"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${angle} 32 32)`}
            />
          ))}
        </g>
        <defs>
          <radialGradient id={`${gradientId}-sun`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE56B" />
            <stop offset="100%" stopColor="#FF9E0B" />
          </radialGradient>
        </defs>
      </svg>
    );
  }

  if (type === 'partly') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <g className="animate-sun-glow" style={{ transformOrigin: '26px 24px' }}>
          <circle cx="26" cy="24" r="11" fill={`url(#${gradientId}-sun) #FFB020`} />
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <line
              key={angle}
              x1="26"
              y1="7"
              x2="26"
              y2="10.5"
              stroke="#FFB020"
              strokeWidth="3.2"
              strokeLinecap="round"
              transform={`rotate(${angle} 26 24)`}
            />
          ))}
        </g>
        <path
          className="animate-cloud-drift"
          d="M21 48H46C51 48 55 44 55 39C55 34.4 51.6 30.6 47.2 30.1C45.7 25.4 41.3 22 36 22C30.1 22 25.2 26.3 24.4 32C20.2 32.5 17 36.1 17 40.5C17 44.6 18.8 48 21 48Z"
          fill={`url(#${gradientId}-cloud) #D6E6F6`}
          stroke="#7999B9" strokeWidth="1.5"
        />
        <defs>
          <radialGradient id={`${gradientId}-sun`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE770" />
            <stop offset="100%" stopColor="#FFA00A" />
          </radialGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id={`${gradientId}-cloud`} x1="20" y1="22" x2="48" y2="48">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCEBFF" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (type === 'rain') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          className="animate-cloud-drift"
          d="M17 38H45C50 38 54 34 54 29C54 24.4 50.6 20.6 46.2 20.1C44.7 15.4 40.3 12 35 12C29.1 12 24.2 16.3 23.4 22C19.2 22.5 16 26.1 16 30.5C16 34.6 16.8 38 17 38Z"
          fill={`url(#${gradientId}-cloud) #779ABA`}
          stroke="#4F769D" strokeWidth="1.5"
        />
        <path className="animate-rain-drop-1" d="M23 44L20 51" stroke="#2D8CFF" strokeWidth="3.2" strokeLinecap="round" />
        <path className="animate-rain-drop-2" d="M33 44L30 51" stroke="#2D8CFF" strokeWidth="3.2" strokeLinecap="round" />
        <path className="animate-rain-drop-3" d="M43 44L40 51" stroke="#2D8CFF" strokeWidth="3.2" strokeLinecap="round" />
        <defs>
          <linearGradient gradientUnits="userSpaceOnUse" id={`${gradientId}-cloud`} x1="18" y1="12" x2="46" y2="38">
            <stop offset="0%" stopColor="#A6C8EB" />
            <stop offset="100%" stopColor="#5D88B8" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        className="animate-cloud-drift"
        d="M17 44H46C51 44 55 40 55 35C55 30.4 51.6 26.6 47.2 26.1C45.7 21.4 41.3 18 36 18C30.1 18 25.2 22.3 24.4 28C20.2 28.5 17 32.1 17 36.5C17 40.6 17 44 17 44Z"
        fill={`url(#${gradientId}-cloud) #A2BED6`}
        stroke="#6486A6" strokeWidth="1.8" strokeLinejoin="round"
      />
      <defs>
        <linearGradient gradientUnits="userSpaceOnUse" id={`${gradientId}-cloud`} x1="18" y1="18" x2="48" y2="44">
          <stop offset="0%" stopColor="#D2E2F0" />
          <stop offset="100%" stopColor="#769DBD" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const WaterDropIllustration: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <ellipse cx="32" cy="54" rx="18" ry="4" fill="#B6E4FF" opacity="0.65" />
    <ellipse cx="32" cy="54" rx="11" ry="2.5" stroke="#39A0F8" strokeWidth="1.5" opacity="0.7" />
    <path
      d="M32 8C32 8 15 27.5 15 38.5C15 47.6 22.6 54 32 54C41.4 54 49 47.6 49 38.5C49 27.5 32 8 32 8Z"
      fill="url(#dropGrad)"
    />
    <path
      d="M24 38C24 32.5 28 24 28 24C28 24 22 33 22 39C22 43 24.5 46 27.5 47C25.5 45 24 41.8 24 38Z"
      fill="#FFFFFF"
      opacity="0.55"
    />
    <defs>
      <linearGradient id="dropGrad" x1="20" y1="12" x2="44" y2="54">
        <stop offset="0%" stopColor="#72CEFF" />
        <stop offset="55%" stopColor="#1B8DF2" />
        <stop offset="100%" stopColor="#095CC2" />
      </linearGradient>
    </defs>
  </svg>
);

export const SprayerIllustration: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <ellipse cx="30" cy="55" rx="22" ry="5" fill="#9EE072" opacity="0.45" />
    <rect x="14" y="20" width="22" height="32" rx="7" fill="url(#tankGrad)" stroke="#C69100" strokeWidth="1.5" />
    <rect x="20" y="14" width="10" height="7" rx="2.5" fill="#1D6FA8" />
    <path d="M36 28C41 28 43 24 45 18L54 11" stroke="#30414B" strokeWidth="3" strokeLinecap="round" />
    <circle cx="55.5" cy="10" r="2.2" fill="#2A7CE0" />
    <path d="M56 12L61 15M56 10L62 9M54.5 12L58 18" stroke="#62B7FF" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="19" y="30" width="12" height="8" rx="2" fill="#FFFFFF" opacity="0.45" />
    <defs>
      <linearGradient id="tankGrad" x1="14" y1="20" x2="36" y2="52">
        <stop offset="0%" stopColor="#FFE14D" />
        <stop offset="100%" stopColor="#F0A800" />
      </linearGradient>
    </defs>
  </svg>
);
