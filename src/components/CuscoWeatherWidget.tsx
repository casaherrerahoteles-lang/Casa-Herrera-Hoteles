import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Moon,
  RefreshCw,
  Sun,
  Wind,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface CuscoWeatherWidgetProps {
  latitude: number;
  longitude: number;
}

interface WeatherSnapshot {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
  fetchedAt: Date;
}

interface WeatherDisplayMeta {
  label: string;
  Icon: typeof Sun;
  iconColorClass: string;
}

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

function mapWmoWeather(code: number, isDay: boolean): WeatherDisplayMeta {
  if (code === 0) {
    return {
      label: isDay ? 'Cielo despejado' : 'Noche despejada',
      Icon: isDay ? Sun : Moon,
      iconColorClass: isDay ? 'text-[#E8C252]' : 'text-[#E5DEC9]',
    };
  }
  if (code === 1) {
    return {
      label: 'Mayormente despejado',
      Icon: isDay ? CloudSun : CloudMoon,
      iconColorClass: 'text-[#E8C252]',
    };
  }
  if (code === 2) {
    return {
      label: 'Parcialmente nublado',
      Icon: isDay ? CloudSun : CloudMoon,
      iconColorClass: 'text-[#E5DEC9]',
    };
  }
  if (code === 3) {
    return {
      label: 'Cielo cubierto',
      Icon: Cloud,
      iconColorClass: 'text-[#E5DEC9]',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: 'Neblina andina',
      Icon: CloudFog,
      iconColorClass: 'text-[#E5DEC9]',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      label: 'Llovizna ligera',
      Icon: CloudDrizzle,
      iconColorClass: 'text-[#93C5FD]',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      label: code === 61 || code === 80 ? 'Lluvia ligera' : 'Lluvia en Cusco',
      Icon: CloudRain,
      iconColorClass: 'text-[#93C5FD]',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      label: 'Nieve / Granizo',
      Icon: CloudSnow,
      iconColorClass: 'text-[#FAF8F4]',
    };
  }
  if (code >= 95) {
    return {
      label: 'Tormenta eléctrica',
      Icon: CloudLightning,
      iconColorClass: 'text-[#E8C252]',
    };
  }
  return {
    label: 'Clima variable',
    Icon: isDay ? CloudSun : CloudMoon,
    iconColorClass: 'text-[#E5DEC9]',
  };
}

function formatCuscoTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('es-PE', {
      timeZone: 'America/Lima',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '';
  }
}

export function CuscoWeatherWidget({
  latitude,
  longitude,
}: CuscoWeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [cuscoClock, setCuscoClock] = useState(() => formatCuscoTime(new Date()));

  const fetchWeather = useCallback(
    async (isManual = false) => {
      if (isManual) {
        setRefreshing(true);
      }
      setError(false);

      const safeLat = Number.isFinite(latitude) ? latitude : -13.52218;
      const safeLng = Number.isFinite(longitude) ? longitude : -71.97352;
      const endpoint =
        `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
          safeLat.toFixed(5)
        )}&longitude=${encodeURIComponent(
          safeLng.toFixed(5)
        )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&timezone=America%2FLima`;

      try {
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            apparent_temperature?: number;
            weather_code?: number;
            wind_speed_10m?: number;
            is_day?: number;
          };
        };

        if (!data.current || typeof data.current.temperature_2m !== 'number') {
          throw new Error('Payload incompleto');
        }

        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          apparentTemperature: Math.round(
            data.current.apparent_temperature ?? data.current.temperature_2m
          ),
          humidity: Math.round(data.current.relative_humidity_2m ?? 0),
          windSpeed: Math.round(data.current.wind_speed_10m ?? 0),
          weatherCode: data.current.weather_code ?? 0,
          isDay: data.current.is_day !== 0,
          fetchedAt: new Date(),
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [latitude, longitude]
  );

  useEffect(() => {
    void fetchWeather(false);
    const interval = window.setInterval(() => {
      void fetchWeather(false);
    }, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [fetchWeather]);

  useEffect(() => {
    const clockTimer = window.setInterval(() => {
      setCuscoClock(formatCuscoTime(new Date()));
    }, 30 * 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  const meta = weather
    ? mapWmoWeather(weather.weatherCode, weather.isDay)
    : null;
  const WeatherIcon = meta?.Icon ?? CloudSun;

  return (
    <div
      aria-label="Clima actual en Cusco en tiempo real"
      className="w-full rounded-xl border border-[#C89D3C]/30 bg-[#071E11]/75 p-4 text-[#FAF8F4]"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 text-xs text-[#E5DEC9] min-w-0">
          <span className="font-semibold text-[#C89D3C] tracking-wide">
            Clima en Cusco
          </span>
          {cuscoClock && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#E5DEC9]/80">
                {cuscoClock} h
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => void fetchWeather(true)}
          disabled={refreshing}
          aria-label="Actualizar clima de Cusco"
          title="Actualizar clima actual"
          className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-white/15 text-[#E5DEC9] hover:border-[#C89D3C] hover:text-[#FAF8F4] transition-colors disabled:opacity-50 shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      {loading && !weather ? (
        <div className="flex items-center justify-between py-2 animate-pulse">
          <div className="h-7 w-16 bg-white/10 rounded" />
          <div className="h-4 w-28 bg-white/10 rounded" />
        </div>
      ) : error && !weather ? (
        <div className="flex items-center justify-between gap-3 py-1 text-xs text-[#E5DEC9]/80">
          <span>No se pudo consultar el clima actual.</span>
          <button
            type="button"
            onClick={() => void fetchWeather(true)}
            className="text-[#C89D3C] font-medium hover:underline shrink-0"
          >
            Reintentar
          </button>
        </div>
      ) : weather && meta ? (
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <WeatherIcon
                className={`w-8 h-8 shrink-0 ${meta.iconColorClass}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-semibold text-[#FAF8F4] tabular-nums leading-none">
                    {weather.temperature}°C
                  </span>
                  <span className="text-xs text-[#E5DEC9]/75 tabular-nums">
                    Sensación {weather.apparentTemperature}°C
                  </span>
                </div>
                <p className="text-xs text-[#E5DEC9] mt-1 truncate">
                  {meta.label}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E5DEC9]/80 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-[#C89D3C]" aria-hidden="true" />
              <span>Humedad {weather.humidity}%</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-[#C89D3C]" aria-hidden="true" />
              <span>Viento {weather.windSpeed} km/h</span>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
