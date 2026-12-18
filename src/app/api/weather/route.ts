import { NextResponse } from 'next/server';

export const revalidate = 900;

export interface WeatherNode {
  tempC: number;
  humidityPct: number;
  windKmh: number;
  condition: string;
}

export interface WeatherTelemetryResponse {
  banyuwangi: WeatherNode;
  ijen: WeatherNode;
  updatedAt: string;
  live: boolean;
}

const FALLBACK_WEATHER: WeatherTelemetryResponse = {
  banyuwangi: {
    tempC: 28.4,
    humidityPct: 76,
    windKmh: 11.2,
    condition: 'COASTAL CLEAR',
  },
  ijen: {
    tempC: 12.6,
    humidityPct: 84,
    windKmh: 14.8,
    condition: 'HIGHLAND MIST',
  },
  updatedAt: new Date().toISOString(),
  live: false,
};

function decodeWeatherCode(code: number): string {
  if (code === 0) return 'CLEAR SKY';
  if (code <= 3) return 'PARTLY CLOUDY';
  if (code <= 48) return 'CALDERA MIST';
  if (code <= 67) return 'HIGHLAND RAIN';
  if (code <= 82) return 'MONSOON SHOWER';
  return 'STORM CELL';
}

interface OpenMeteoPayload {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
    weather_code?: number;
  };
}

export async function GET() {
  const bwiUrl =
    'https://api.open-meteo.com/v1/forecast?latitude=-8.2162&longitude=114.3725&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FJakarta';
  const ijenUrl =
    'https://api.open-meteo.com/v1/forecast?latitude=-8.058&longitude=114.242&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FJakarta';

  try {
    const [bwiRes, ijenRes] = await Promise.all([
      fetch(bwiUrl, { next: { revalidate: 900 } }),
      fetch(ijenUrl, { next: { revalidate: 900 } }),
    ]);

    if (!bwiRes.ok || !ijenRes.ok) {
      return NextResponse.json(FALLBACK_WEATHER);
    }

    const bwi = (await bwiRes.json()) as OpenMeteoPayload;
    const ijen = (await ijenRes.json()) as OpenMeteoPayload;

    const payload: WeatherTelemetryResponse = {
      banyuwangi: {
        tempC: Number((bwi.current?.temperature_2m ?? FALLBACK_WEATHER.banyuwangi.tempC).toFixed(1)),
        humidityPct: Math.round(bwi.current?.relative_humidity_2m ?? FALLBACK_WEATHER.banyuwangi.humidityPct),
        windKmh: Number((bwi.current?.wind_speed_10m ?? FALLBACK_WEATHER.banyuwangi.windKmh).toFixed(1)),
        condition: decodeWeatherCode(bwi.current?.weather_code ?? 1),
      },
      ijen: {
        tempC: Number((ijen.current?.temperature_2m ?? FALLBACK_WEATHER.ijen.tempC).toFixed(1)),
        humidityPct: Math.round(ijen.current?.relative_humidity_2m ?? FALLBACK_WEATHER.ijen.humidityPct),
        windKmh: Number((ijen.current?.wind_speed_10m ?? FALLBACK_WEATHER.ijen.windKmh).toFixed(1)),
        condition: decodeWeatherCode(ijen.current?.weather_code ?? 2),
      },
      updatedAt: new Date().toISOString(),
      live: true,
    };

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(FALLBACK_WEATHER);
  }
}
