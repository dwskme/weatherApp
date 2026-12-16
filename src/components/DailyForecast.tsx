import { formatTemp, getWeatherMeta } from '../services/weatherApi';
import type { DailyPoint, TempUnit } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyPoint[];
  unit: TempUnit;
}

function formatDayName(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  const date = new Date(`${dateStr}T12:00:00`);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function DailyForecast({ daily, unit }: DailyForecastProps) {
  const weekMin = Math.min(...daily.map((d) => d.tempMin));
  const weekMax = Math.max(...daily.map((d) => d.tempMax));
  const span = Math.max(1, weekMax - weekMin);

  return (
    <section className="glass-card block-daily" aria-label="7-day forecast">
      <div className="block-header">
        <span className="block-title">7-Day Outlook</span>
        <span className="block-sub">Low · High</span>
      </div>
      <div className="daily-list">
        {daily.map((day, idx) => {
          const meta = getWeatherMeta(day.weatherCode, true);
          const leftPct = ((day.tempMin - weekMin) / span) * 100;
          const widthPct = Math.max(8, ((day.tempMax - day.tempMin) / span) * 100);

          return (
            <div key={day.date} className="daily-row">
              <span className="daily-day">{formatDayName(day.date, idx)}</span>
              <div className="daily-icon-wrap">
                <WeatherIcon kind={meta.icon} size={28} />
                {day.precipProbabilityMax >= 20 && (
                  <span className="daily-rain">{day.precipProbabilityMax}%</span>
                )}
              </div>
              <span className="daily-low">{formatTemp(day.tempMin, unit)}°</span>
              <div className="temp-bar-track" aria-hidden="true">
                <div
                  className="temp-bar-fill"
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                />
              </div>
              <span className="daily-high">{formatTemp(day.tempMax, unit)}°</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
