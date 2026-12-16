import { DailyForecast } from './components/DailyForecast';
import { HourlyStrip } from './components/HourlyStrip';
import { MetricsGrid } from './components/MetricsGrid';
import { SearchBar } from './components/SearchBar';
import { WeatherIcon } from './components/WeatherIcon';
import { useWeather } from './hooks/useWeather';
import { formatTemp, getWeatherMeta } from './services/weatherApi';

function formatLocalTime(nowMs: number, timezone: string): { time: string; date: string } {
  try {
    const dateObj = new Date(nowMs);
    const time = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(dateObj);
    const date = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(dateObj);
    return { time, date };
  } catch {
    const dateObj = new Date(nowMs);
    return {
      time: dateObj.toTimeString().slice(0, 8),
      date: dateObj.toDateString(),
    };
  }
}

function formatUpdatedAgo(fetchedAt: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - fetchedAt) / 1000));
  if (diffSec < 15) return 'Updated just now';
  if (diffSec < 60) return `Updated ${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  return `Updated ${mins}m ago`;
}

export default function App() {
  const {
    location,
    setLocation,
    unit,
    setUnit,
    weather,
    loading,
    refreshing,
    locating,
    error,
    now,
    refresh,
    locateMe,
  } = useWeather();

  const meta = weather
    ? getWeatherMeta(weather.current.weatherCode, weather.current.isDay)
    : { label: 'Loading…', theme: 'partly-cloudy-night' as const, icon: 'partly-cloudy-night' as const, accent: '#60a5fa' };

  const clock = formatLocalTime(now, weather?.location.timezone || location.timezone);
  const today = weather?.daily[0];

  return (
    <div className="app-shell" data-theme={meta.theme}>
      <div className="ambient-bg" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>

      <main className="dashboard">
        <SearchBar
          currentLocation={weather?.location ?? location}
          unit={unit}
          refreshing={refreshing}
          locating={locating}
          onSelectLocation={setLocation}
          onToggleUnit={setUnit}
          onLocateMe={locateMe}
          onRefresh={refresh}
        />

        {error && (
          <div className="glass-card error-banner" role="alert">
            <span>{error}</span>
            <button type="button" onClick={refresh}>
              Retry
            </button>
          </div>
        )}

        {loading && !weather ? (
          <section className="bento-grid loading-skeleton" aria-busy="true">
            <div className="glass-card skeleton-hero" />
            <div className="glass-card skeleton-hourly" />
            <div className="glass-card skeleton-daily" />
            <div className="glass-card skeleton-metrics" />
          </section>
        ) : weather ? (
          <section className="bento-grid">
            {/* Hero Block */}
            <article className="glass-card block-hero">
              <div className="hero-top">
                <div className="hero-location">
                  <div className="live-badge">
                    <span className="live-dot" />
                    <span>Live · {formatUpdatedAgo(weather.fetchedAt, now)}</span>
                  </div>
                  <h1>{weather.location.name}</h1>
                  <p className="hero-region">
                    {[weather.location.admin1, weather.location.country]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
                <div className="hero-clock">
                  <span className="clock-time">{clock.time}</span>
                  <span className="clock-date">{clock.date}</span>
                </div>
              </div>

              <div className="hero-main">
                <div className="hero-temp-wrap">
                  <span className="hero-temp">
                    {formatTemp(weather.current.temperature, unit)}°
                  </span>
                  <div className="hero-cond">
                    <span className="cond-label">{meta.label}</span>
                    {today && (
                      <span className="cond-range">
                        H {formatTemp(today.tempMax, unit)}° · L{' '}
                        {formatTemp(today.tempMin, unit)}°
                      </span>
                    )}
                  </div>
                </div>
                <div className="hero-icon">
                  <WeatherIcon kind={meta.icon} size={112} />
                </div>
              </div>
            </article>

            {/* Hourly Strip */}
            <HourlyStrip hourly={weather.hourly} unit={unit} />

            {/* 7-Day Forecast */}
            <DailyForecast daily={weather.daily} unit={unit} />

            {/* Bento Metrics */}
            <MetricsGrid
              current={weather.current}
              today={today}
              airQuality={weather.airQuality}
              unit={unit}
            />
          </section>
        ) : null}
      </main>
    </div>
  );
}
