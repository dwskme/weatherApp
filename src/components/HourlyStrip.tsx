import { formatTemp, getWeatherMeta } from '../services/weatherApi';
import type { HourlyPoint, TempUnit } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface HourlyStripProps {
  hourly: HourlyPoint[];
  unit: TempUnit;
}

function formatHour(iso: string, index: number): string {
  if (index === 0) return 'Now';
  const hourStr = iso.slice(11, 13);
  const hour = Number.parseInt(hourStr, 10);
  if (Number.isNaN(hour)) return hourStr;
  return `${String(hour).padStart(2, '0')}:00`;
}

export function HourlyStrip({ hourly, unit }: HourlyStripProps) {
  return (
    <section className="glass-card block-hourly" aria-label="Hourly forecast">
      <div className="block-header">
        <span className="block-title">24-Hour Forecast</span>
        <span className="block-sub">Live hourly trend</span>
      </div>
      <div className="hourly-scroll">
        {hourly.slice(0, 18).map((pt, idx) => {
          const meta = getWeatherMeta(pt.weatherCode, pt.isDay);
          return (
            <div
              key={pt.time}
              className={`hour-pill ${idx === 0 ? 'is-now' : ''}`}
            >
              <span className="hour-time">{formatHour(pt.time, idx)}</span>
              <WeatherIcon kind={meta.icon} size={34} />
              <span className="hour-temp">{formatTemp(pt.temperature, unit)}°</span>
              <span className="hour-rain">
                {pt.precipProbability > 0 ? `${pt.precipProbability}%` : '·'}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
