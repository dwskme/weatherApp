import type {
  AirQuality,
  DailyPoint,
  GeoLocation,
  HourlyPoint,
  WeatherBundle,
  WeatherMeta,
} from '../types/weather';

export const DEFAULT_LOCATION: GeoLocation = {
  id: 'default-zurich',
  name: 'Zurich',
  admin1: 'Zurich',
  country: 'Switzerland',
  countryCode: 'CH',
  latitude: 47.3769,
  longitude: 8.5417,
  timezone: 'Europe/Zurich',
};

export function getWeatherMeta(code: number, isDay: boolean): WeatherMeta {
  if (code === 0) {
    return isDay
      ? { label: 'Clear Sky', theme: 'clear-day', icon: 'sun', accent: '#f5b942' }
      : { label: 'Clear Night', theme: 'clear-night', icon: 'moon', accent: '#93c5fd' };
  }
  if (code === 1 || code === 2) {
    return isDay
      ? {
          label: code === 1 ? 'Mainly Clear' : 'Partly Cloudy',
          theme: 'partly-cloudy-day',
          icon: 'partly-cloudy-day',
          accent: '#60a5fa',
        }
      : {
          label: code === 1 ? 'Mainly Clear' : 'Partly Cloudy',
          theme: 'partly-cloudy-night',
          icon: 'partly-cloudy-night',
          accent: '#818cf8',
        };
  }
  if (code === 3) {
    return { label: 'Overcast', theme: 'cloudy', icon: 'cloudy', accent: '#94a3b8' };
  }
  if (code === 45 || code === 48) {
    return { label: 'Foggy', theme: 'fog', icon: 'fog', accent: '#cbd5e1' };
  }
  if (code >= 51 && code <= 57) {
    return { label: 'Drizzle', theme: 'rain', icon: 'drizzle', accent: '#38bdf8' };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      label: code >= 80 ? 'Rain Showers' : 'Rain',
      theme: 'rain',
      icon: 'rain',
      accent: '#38bdf8',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Snow', theme: 'snow', icon: 'snow', accent: '#bae6fd' };
  }
  if (code >= 95 && code <= 99) {
    return { label: 'Thunderstorm', theme: 'storm', icon: 'storm', accent: '#c084fc' };
  }
  return { label: 'Cloudy', theme: 'cloudy', icon: 'cloudy', accent: '#94a3b8' };
}

function classifyAqi(usAqi: number): Pick<AirQuality, 'label' | 'tone'> {
  if (usAqi <= 50) return { label: 'Good', tone: 'good' };
  if (usAqi <= 100) return { label: 'Moderate', tone: 'fair' };
  if (usAqi <= 150) return { label: 'Sensitive', tone: 'moderate' };
  return { label: 'Unhealthy', tone: 'poor' };
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal,
): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '6');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) throw new Error('City search failed');
  const data = (await res.json()) as {
    results?: Array<{
      id: number;
      name: string;
      admin1?: string;
      country: string;
      country_code?: string;
      latitude: number;
      longitude: number;
      timezone?: string;
    }>;
  };

  return (data.results ?? []).map((item) => ({
    id: `${item.id}`,
    name: item.name,
    admin1: item.admin1,
    country: item.country,
    countryCode: item.country_code,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone ?? 'auto',
  }));
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<GeoLocation> {
  try {
    const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    url.searchParams.set('latitude', latitude.toFixed(4));
    url.searchParams.set('longitude', longitude.toFixed(4));
    url.searchParams.set('localityLanguage', 'en');

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Reverse geocode failed');
    const data = (await res.json()) as {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryName?: string;
      countryCode?: string;
    };

    const name = data.city || data.locality || data.principalSubdivision || 'Your Location';
    return {
      id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name,
      admin1: data.principalSubdivision,
      country: data.countryName || '',
      countryCode: data.countryCode,
      latitude,
      longitude,
      timezone: 'auto',
    };
  } catch {
    return {
      id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name: 'Current Location',
      country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      latitude,
      longitude,
      timezone: 'auto',
    };
  }
}

export async function fetchWeatherBundle(
  location: GeoLocation,
  signal?: AbortSignal,
): Promise<WeatherBundle> {
  const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
  forecastUrl.searchParams.set('latitude', String(location.latitude));
  forecastUrl.searchParams.set('longitude', String(location.longitude));
  forecastUrl.searchParams.set('timezone', 'auto');
  forecastUrl.searchParams.set(
    'current',
    [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
  );
  forecastUrl.searchParams.set(
    'hourly',
    [
      'temperature_2m',
      'precipitation_probability',
      'weather_code',
      'is_day',
      'uv_index',
      'visibility',
    ].join(','),
  );
  forecastUrl.searchParams.set(
    'daily',
    [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
    ].join(','),
  );
  forecastUrl.searchParams.set('forecast_days', '7');

  const aqiUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  aqiUrl.searchParams.set('latitude', String(location.latitude));
  aqiUrl.searchParams.set('longitude', String(location.longitude));
  aqiUrl.searchParams.set('current', 'us_aqi,pm2_5,pm10');

  const [forecastRes, aqiRes] = await Promise.all([
    fetch(forecastUrl.toString(), { signal }),
    fetch(aqiUrl.toString(), { signal }).catch(() => null),
  ]);

  if (!forecastRes.ok) {
    throw new Error('Unable to load live weather data');
  }

  const f = (await forecastRes.json()) as {
    timezone: string;
    current: {
      time: string;
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      is_day: number;
      precipitation: number;
      weather_code: number;
      cloud_cover: number;
      surface_pressure: number;
      wind_speed_10m: number;
      wind_direction_10m: number;
    };
    hourly: {
      time: string[];
      temperature_2m: number[];
      precipitation_probability: number[];
      weather_code: number[];
      is_day: number[];
      uv_index: number[];
      visibility: number[];
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      sunrise: string[];
      sunset: string[];
      uv_index_max: number[];
      precipitation_probability_max: number[];
    };
  };

  // Find current hour index in hourly array
  const currentHourPrefix = f.current.time.slice(0, 13);
  const startIdx = Math.max(
    0,
    f.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix)),
  );

  const hourly: HourlyPoint[] = f.hourly.time
    .slice(startIdx, startIdx + 24)
    .map((time, offset) => {
      const idx = startIdx + offset;
      return {
        time,
        temperature: f.hourly.temperature_2m[idx] ?? f.current.temperature_2m,
        weatherCode: f.hourly.weather_code[idx] ?? f.current.weather_code,
        isDay: (f.hourly.is_day[idx] ?? f.current.is_day) === 1,
        precipProbability: f.hourly.precipitation_probability[idx] ?? 0,
      };
    });

  const daily: DailyPoint[] = f.daily.time.map((date, idx) => ({
    date,
    weatherCode: f.daily.weather_code[idx] ?? 0,
    tempMax: f.daily.temperature_2m_max[idx] ?? 0,
    tempMin: f.daily.temperature_2m_min[idx] ?? 0,
    precipProbabilityMax: f.daily.precipitation_probability_max[idx] ?? 0,
    sunrise: f.daily.sunrise[idx] ?? '',
    sunset: f.daily.sunset[idx] ?? '',
    uvIndexMax: f.daily.uv_index_max[idx] ?? 0,
  }));

  let airQuality: AirQuality | null = null;
  if (aqiRes && aqiRes.ok) {
    try {
      const aqiData = (await aqiRes.json()) as {
        current?: { us_aqi?: number; pm2_5?: number; pm10?: number };
      };
      if (aqiData.current && typeof aqiData.current.us_aqi === 'number') {
        const usAqi = Math.round(aqiData.current.us_aqi);
        airQuality = {
          usAqi,
          pm25: Math.round((aqiData.current.pm2_5 ?? 0) * 10) / 10,
          pm10: Math.round((aqiData.current.pm10 ?? 0) * 10) / 10,
          ...classifyAqi(usAqi),
        };
      }
    } catch {
      airQuality = null;
    }
  }

  return {
    location: { ...location, timezone: f.timezone || location.timezone },
    current: {
      temperature: f.current.temperature_2m,
      apparentTemperature: f.current.apparent_temperature,
      humidity: f.current.relative_humidity_2m,
      windSpeed: f.current.wind_speed_10m,
      windDirection: f.current.wind_direction_10m,
      pressure: Math.round(f.current.surface_pressure),
      uvIndex: Math.round((f.hourly.uv_index[startIdx] ?? 0) * 10) / 10,
      visibility: Math.round((f.hourly.visibility[startIdx] ?? 10000) / 1000),
      cloudCover: f.current.cloud_cover,
      precipitation: f.current.precipitation,
      weatherCode: f.current.weather_code,
      isDay: f.current.is_day === 1,
      time: f.current.time,
    },
    hourly,
    daily,
    airQuality,
    fetchedAt: Date.now(),
  };
}

export function formatTemp(celsius: number, unit: 'C' | 'F'): number {
  return unit === 'C' ? Math.round(celsius) : Math.round((celsius * 9) / 5 + 32);
}

export function windCompass(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(degrees / 45) % 8];
}
