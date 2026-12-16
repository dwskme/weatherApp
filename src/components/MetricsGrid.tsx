import { formatTemp, windCompass } from '../services/weatherApi';
import type { AirQuality, CurrentWeather, DailyPoint, TempUnit } from '../types/weather';

interface MetricsGridProps {
  current: CurrentWeather;
  today: DailyPoint | undefined;
  airQuality: AirQuality | null;
  unit: TempUnit;
}

function uvLabel(uv: number): string {
  if (uv < 3) return 'Low';
  if (uv < 6) return 'Moderate';
  if (uv < 8) return 'High';
  if (uv < 11) return 'Very High';
  return 'Extreme';
}

function formatClock(iso: string): string {
  if (!iso || iso.length < 16) return '--:--';
  return iso.slice(11, 16);
}

export function MetricsGrid({ current, today, airQuality, unit }: MetricsGridProps) {
  const uvPct = Math.min(100, (current.uvIndex / 11) * 100);

  return (
    <section className="metrics-grid" aria-label="Weather details">
      <article className="glass-card metric-card">
        <span className="metric-label">Feels Like</span>
        <strong className="metric-value">
          {formatTemp(current.apparentTemperature, unit)}°
        </strong>
        <span className="metric-note">
          Humidity {current.humidity}% · Cloud {current.cloudCover}%
        </span>
      </article>

      <article className="glass-card metric-card">
        <span className="metric-label">Wind</span>
        <div className="metric-inline">
          <strong className="metric-value">
            {Math.round(current.windSpeed)} <small>km/h</small>
          </strong>
          <span
            className="wind-compass"
            style={{ transform: `rotate(${current.windDirection}deg)` }}
            title={`Wind direction ${current.windDirection}°`}
          >
            ↑
          </span>
        </div>
        <span className="metric-note">
          Direction {windCompass(current.windDirection)} ({current.windDirection}°)
        </span>
      </article>

      <article className="glass-card metric-card">
        <span className="metric-label">UV Index</span>
        <strong className="metric-value">
          {current.uvIndex} <small>{uvLabel(current.uvIndex)}</small>
        </strong>
        <div className="uv-track" aria-hidden="true">
          <div className="uv-dot" style={{ left: `${uvPct}%` }} />
        </div>
      </article>

      <article className="glass-card metric-card">
        <span className="metric-label">Air Quality</span>
        {airQuality ? (
          <>
            <div className="metric-inline">
              <strong className="metric-value">{airQuality.usAqi}</strong>
              <span className={`aqi-badge aqi-${airQuality.tone}`}>
                {airQuality.label}
              </span>
            </div>
            <span className="metric-note">
              PM2.5 {airQuality.pm25} · PM10 {airQuality.pm10} µg/m³
            </span>
          </>
        ) : (
          <>
            <strong className="metric-value">--</strong>
            <span className="metric-note">Unavailable</span>
          </>
        )}
      </article>

      <article className="glass-card metric-card">
        <span className="metric-label">Sun Cycle</span>
        <div className="sun-times">
          <div>
            <span className="sun-sub">Sunrise</span>
            <strong>{formatClock(today?.sunrise ?? '')}</strong>
          </div>
          <div>
            <span className="sun-sub">Sunset</span>
            <strong>{formatClock(today?.sunset ?? '')}</strong>
          </div>
        </div>
        <span className="metric-note">
          Peak UV {today ? Math.round(today.uvIndexMax) : '--'}
        </span>
      </article>

      <article className="glass-card metric-card">
        <span className="metric-label">Atmosphere</span>
        <strong className="metric-value">
          {current.pressure} <small>hPa</small>
        </strong>
        <span className="metric-note">
          Visibility {current.visibility} km · Rain {current.precipitation} mm
        </span>
      </article>
    </section>
  );
}
