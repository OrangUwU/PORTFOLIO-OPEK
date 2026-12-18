'use client';

import { useEffect, useState } from 'react';
import type { GitHubTelemetryResponse } from '@/app/api/github/route';
import type { WeatherTelemetryResponse } from '@/app/api/weather/route';

export interface LiveTelemetryBundle {
  github: GitHubTelemetryResponse | null;
  weather: WeatherTelemetryResponse | null;
}

let cachedBundle: LiveTelemetryBundle | null = null;
let pendingPromise: Promise<LiveTelemetryBundle> | null = null;

async function fetchTelemetryOnce(): Promise<LiveTelemetryBundle> {
  if (cachedBundle) return cachedBundle;
  if (pendingPromise) return pendingPromise;

  pendingPromise = Promise.all([
    fetch('/api/github')
      .then((r) => (r.ok ? (r.json() as Promise<GitHubTelemetryResponse>) : null))
      .catch(() => null),
    fetch('/api/weather')
      .then((r) => (r.ok ? (r.json() as Promise<WeatherTelemetryResponse>) : null))
      .catch(() => null),
  ]).then(([github, weather]) => {
    cachedBundle = { github, weather };
    return cachedBundle;
  });

  return pendingPromise;
}

export function useLiveTelemetry(): LiveTelemetryBundle {
  const [data, setData] = useState<LiveTelemetryBundle>(
    () => cachedBundle || { github: null, weather: null }
  );

  useEffect(() => {
    let active = true;
    fetchTelemetryOnce().then((res) => {
      if (active) setData(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return data;
}
