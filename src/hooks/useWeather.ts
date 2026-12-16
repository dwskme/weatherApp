import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_LOCATION,
  fetchWeatherBundle,
  reverseGeocode,
} from '../services/weatherApi';
import type { GeoLocation, TempUnit, WeatherBundle } from '../types/weather';

const STORAGE_LOCATION_KEY = 'aether_location_v2';
const STORAGE_UNIT_KEY = 'aether_unit_v2';
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

function loadStoredLocation(): GeoLocation {
  try {
    const raw = localStorage.getItem(STORAGE_LOCATION_KEY);
    if (!raw) return DEFAULT_LOCATION;
    const parsed = JSON.parse(raw) as GeoLocation;
    if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_LOCATION;
}

function loadStoredUnit(): TempUnit {
  try {
    const raw = localStorage.getItem(STORAGE_UNIT_KEY);
    if (raw === 'F' || raw === 'C') return raw;
  } catch {
    // ignore storage errors
  }
  return 'C';
}

export function useWeather() {
  const [location, setLocationState] = useState<GeoLocation>(loadStoredLocation);
  const [unit, setUnitState] = useState<TempUnit>(loadStoredUnit);
  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [locating, setLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  const setLocation = useCallback((next: GeoLocation) => {
    setLocationState(next);
    try {
      localStorage.setItem(STORAGE_LOCATION_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const setUnit = useCallback((next: TempUnit) => {
    setUnitState(next);
    try {
      localStorage.setItem(STORAGE_UNIT_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const loadWeather = useCallback(
    async (target: GeoLocation, isBackground = false, signal?: AbortSignal) => {
      if (isBackground) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const bundle = await fetchWeatherBundle(target, signal);
        setWeather(bundle);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load weather');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  // Fetch when location changes
  useEffect(() => {
    const controller = new AbortController();
    void loadWeather(location, false, controller.signal);
    return () => controller.abort();
  }, [location, loadWeather]);

  // Real-time background refresh every 5 minutes
  useEffect(() => {
    const id = window.setInterval(() => {
      void loadWeather(location, true);
    }, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [location, loadWeather]);

  // Live clock tick (every second)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const refresh = useCallback(() => {
    void loadWeather(location, true);
  }, [location, loadWeather]);

  const locateMe = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by your browser');
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const geo = await reverseGeocode(
            pos.coords.latitude,
            pos.coords.longitude,
          );
          setLocation(geo);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setError('Location permission denied. Search for any city instead.');
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }, [setLocation]);

  return {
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
  };
}
