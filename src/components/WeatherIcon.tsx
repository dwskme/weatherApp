import type { WeatherIconKind } from '../types/weather';

interface WeatherIconProps {
  kind: WeatherIconKind;
  size?: number;
  className?: string;
}

export function WeatherIcon({ kind, size = 64, className = '' }: WeatherIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-icon w-icon--${kind} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sunGrad" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="moonGrad" x1="18" y1="12" x2="46" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>
        <linearGradient id="cloudGrad" x1="14" y1="22" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.78" />
        </linearGradient>
        <linearGradient id="cloudDarkGrad" x1="14" y1="20" x2="52" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="boltGrad" x1="30" y1="36" x2="36" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {kind === 'sun' && (
        <g>
          <g className="anim-spin-slow" style={{ transformOrigin: '32px 32px' }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="32"
                y1="7"
                x2="32"
                y2="13"
                stroke="#fde68a"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
          </g>
          <circle
            cx="32"
            cy="32"
            r="13.5"
            fill="url(#sunGrad)"
            className="anim-pulse-soft"
            style={{ transformOrigin: '32px 32px' }}
          />
        </g>
      )}

      {kind === 'moon' && (
        <g>
          <path
            d="M39.5 41.5C31.5 41.5 25 35 25 27C25 22.1 27.5 17.8 31.3 15.2C23.4 15.9 17.2 22.5 17.2 30.6C17.2 39.2 24.2 46.2 32.8 46.2C39.2 46.2 44.7 42.3 47 36.7C44.8 39.7 42.3 41.5 39.5 41.5Z"
            fill="url(#moonGrad)"
            className="anim-float-slow"
          />
          <circle cx="44" cy="18" r="1.8" fill="#e0f2fe" className="anim-twinkle" />
          <circle cx="50" cy="26" r="1.3" fill="#bae6fd" className="anim-twinkle-delay" />
          <circle cx="38" cy="13" r="1.1" fill="#ffffff" className="anim-twinkle-delay-2" />
        </g>
      )}

      {kind === 'partly-cloudy-day' && (
        <g>
          <g className="anim-spin-slow" style={{ transformOrigin: '24px 24px' }}>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="24"
                y1="8"
                x2="24"
                y2="12"
                stroke="#fde68a"
                strokeWidth="2.6"
                strokeLinecap="round"
                transform={`rotate(${deg} 24 24)`}
              />
            ))}
          </g>
          <circle cx="24" cy="24" r="9.5" fill="url(#sunGrad)" />
          <path
            d="M22 47H45C50 47 54 43.2 54 38.4C54 33.9 50.5 30.2 46 29.8C44.5 24.2 39.4 20 33.3 20C26.1 20 20.3 25.8 20.3 33C20.3 33.3 20.3 33.6 20.4 33.9C16.7 34.8 14 38.1 14 42C14 44.8 17.6 47 22 47Z"
            fill="url(#cloudGrad)"
            className="anim-drift"
          />
        </g>
      )}

      {kind === 'partly-cloudy-night' && (
        <g>
          <path
            d="M31.5 29.5C26.5 29.5 22.5 25.5 22.5 20.5C22.5 17.5 24 14.8 26.3 13.2C21.3 13.7 17.4 17.9 17.4 23C17.4 28.4 21.8 32.8 27.2 32.8C31.2 32.8 34.7 30.3 36.1 26.8C34.8 28.6 33.3 29.5 31.5 29.5Z"
            fill="url(#moonGrad)"
          />
          <circle cx="43" cy="14" r="1.4" fill="#e0f2fe" className="anim-twinkle" />
          <path
            d="M22 48H45C50 48 54 44.2 54 39.4C54 34.9 50.5 31.2 46 30.8C44.5 25.2 39.4 21 33.3 21C26.1 21 20.3 26.8 20.3 34C20.3 34.3 20.3 34.6 20.4 34.9C16.7 35.8 14 39.1 14 43C14 45.8 17.6 48 22 48Z"
            fill="url(#cloudGrad)"
            className="anim-drift"
          />
        </g>
      )}

      {kind === 'cloudy' && (
        <g>
          <path
            d="M27 36H48C52 36 55 33 55 29.2C55 25.7 52.3 22.8 48.8 22.5C47.6 18.2 43.7 15 39 15C33.4 15 28.9 19.5 28.9 25C28.9 25.2 28.9 25.4 29 25.6C26.1 26.3 24 28.9 24 31.9C24 34.2 25.3 36 27 36Z"
            fill="url(#cloudDarkGrad)"
            className="anim-drift-slow"
          />
          <path
            d="M19 48H43C48.2 48 52.5 44 52.5 39C52.5 34.3 48.8 30.4 44.2 30C42.6 24.2 37.3 20 31 20C23.5 20 17.5 26 17.5 33.5C17.5 33.8 17.5 34.1 17.6 34.4C13.8 35.3 11 38.7 11 42.8C11 45.7 14.6 48 19 48Z"
            fill="url(#cloudGrad)"
            className="anim-drift"
          />
        </g>
      )}

      {kind === 'fog' && (
        <g>
          <path
            d="M19 36H45C49.5 36 53 32.6 53 28.4C53 24.4 49.9 21.1 46 20.8C44.6 15.8 40 12 34.5 12C28 12 22.8 17.2 22.8 23.7C22.8 24 22.8 24.3 22.9 24.5C19.5 25.3 17 28.3 17 31.8C17 34.2 17.8 36 19 36Z"
            fill="url(#cloudGrad)"
            className="anim-drift-slow"
          />
          <line x1="14" y1="43" x2="50" y2="43" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.8" className="anim-fog-1" />
          <line x1="19" y1="50" x2="45" y2="50" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.6" className="anim-fog-2" />
        </g>
      )}

      {(kind === 'drizzle' || kind === 'rain') && (
        <g>
          <path
            d="M19 38H45C49.5 38 53 34.5 53 30.2C53 26.2 49.9 22.8 46 22.5C44.6 17.4 40 13.5 34.5 13.5C28 13.5 22.8 18.8 22.8 25.3C22.8 25.6 22.8 25.8 22.9 26.1C19.5 26.9 17 29.9 17 33.5C17 36 17.8 38 19 38Z"
            fill="url(#cloudGrad)"
            className="anim-drift-slow"
          />
          <line x1="23" y1="43" x2="20.5" y2="51" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" className="anim-rain-1" />
          <line x1="33" y1="43" x2="30.5" y2="52" stroke="#7dd3fc" strokeWidth="2.8" strokeLinecap="round" className="anim-rain-2" />
          {kind === 'rain' && (
            <line x1="43" y1="43" x2="40.5" y2="51" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" className="anim-rain-3" />
          )}
        </g>
      )}

      {kind === 'snow' && (
        <g>
          <path
            d="M19 37H45C49.5 37 53 33.5 53 29.2C53 25.2 49.9 21.8 46 21.5C44.6 16.4 40 12.5 34.5 12.5C28 12.5 22.8 17.8 22.8 24.3C22.8 24.6 22.8 24.8 22.9 25.1C19.5 25.9 17 28.9 17 32.5C17 35 17.8 37 19 37Z"
            fill="url(#cloudGrad)"
            className="anim-drift-slow"
          />
          <circle cx="22" cy="45" r="2.4" fill="#e0f2fe" className="anim-snow-1" />
          <circle cx="32" cy="48" r="2.6" fill="#ffffff" className="anim-snow-2" />
          <circle cx="42" cy="44" r="2.2" fill="#bae6fd" className="anim-snow-3" />
        </g>
      )}

      {kind === 'storm' && (
        <g>
          <path
            d="M19 37H45C49.5 37 53 33.5 53 29.2C53 25.2 49.9 21.8 46 21.5C44.6 16.4 40 12.5 34.5 12.5C28 12.5 22.8 17.8 22.8 24.3C22.8 24.6 22.8 24.8 22.9 25.1C19.5 25.9 17 28.9 17 32.5C17 35 17.8 37 19 37Z"
            fill="url(#cloudDarkGrad)"
            className="anim-drift-slow"
          />
          <path
            d="M34 36L27 47H33L30 57L41 44H35L38 36H34Z"
            fill="url(#boltGrad)"
            className="anim-flash"
          />
          <line x1="21" y1="42" x2="19" y2="49" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" className="anim-rain-1" />
          <line x1="45" y1="42" x2="43" y2="49" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" className="anim-rain-2" />
        </g>
      )}
    </svg>
  );
}
