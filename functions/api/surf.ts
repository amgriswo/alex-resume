import type { PagesFunction } from '@cloudflare/workers-types'

interface Env { RATE_LIMIT: KVNamespace }

function cardinal(deg: number): string {
  const dirs = ['N','NE','E','SE','S','SW','W','NW']
  return dirs[Math.round(deg / 45) % 8]
}

export const onRequestGet: PagesFunction<Env> = async ({ request }) => {
  const url = new URL(request.url)
  const cf = (request as any).cf

  // Use query params if provided (spot selection), else fall back to CF geo
  const lat = parseFloat(url.searchParams.get('lat') ?? '') || cf?.latitude
  const lon = parseFloat(url.searchParams.get('lon') ?? '') || cf?.longitude
  const locationName = url.searchParams.get('name') || `${cf?.city || 'Your Location'}${cf?.region ? ', ' + cf.region : ''}`

  if (!lat || !lon) {
    return new Response(JSON.stringify({ error: 'Location unavailable' }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    })
  }

  const tz = cf?.timezone || 'America/Los_Angeles'

  // Fetch marine + wind data in parallel
  const [marineRes, windRes] = await Promise.all([
    fetch(
      `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}` +
      `&current=wave_height,swell_wave_period,swell_wave_direction` +
      `&hourly=wave_height,swell_wave_period&forecast_days=3&timezone=${encodeURIComponent(tz)}`
    ),
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
      `&hourly=wind_speed_10m,wind_direction_10m&wind_speed_unit=mph&forecast_days=3&timezone=${encodeURIComponent(tz)}`
    ),
  ])

  if (!marineRes.ok || !windRes.ok) {
    return new Response(JSON.stringify({ error: 'Marine data unavailable' }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    })
  }

  const [marine, wind] = await Promise.all([marineRes.json() as any, windRes.json() as any])

  // Build 48-hour forecast sampled at 6am, 2pm, 10pm
  const waveHeights: number[] = marine.hourly?.wave_height ?? []
  const swellPeriods: number[] = marine.hourly?.swell_wave_period ?? []
  const windSpeeds: number[] = wind.hourly?.wind_speed_10m ?? []
  const windDirs: number[] = wind.hourly?.wind_direction_10m ?? []
  const times: string[] = marine.hourly?.time ?? []

  // Sample indices: hours 6, 14, 22, 30, 38, 46 (6am/2pm/10pm for 2 days)
  const SAMPLE_HOURS = [6, 14, 22, 30, 38, 46]
  const LABELS = ['Today 6AM', 'Today 2PM', 'Tonight', 'Tmr 6AM', 'Tmr 2PM', 'Tmr Night']

  const forecast = SAMPLE_HOURS.map((h, i) => ({
    label: LABELS[i],
    time: times[h] ?? '',
    waveHeight: parseFloat(((waveHeights[h] ?? 0) * 3.281).toFixed(1)),  // m → ft
    swellPeriod: Math.round(swellPeriods[h] ?? 0),
    windSpeed: Math.round(windSpeeds[h] ?? 0),
    windDir: cardinal(windDirs[h] ?? 0),
  }))

  const windDeg = wind.current?.wind_direction_10m ?? 0

  return new Response(JSON.stringify({
    location: locationName,
    current: {
      waveHeight: parseFloat(((marine.current?.wave_height ?? 0) * 3.281).toFixed(1)),
      swellPeriod: Math.round(marine.current?.swell_wave_period ?? 0),
      windSpeed: Math.round(wind.current?.wind_speed_10m ?? 0),
      windGusts: Math.round(wind.current?.wind_gusts_10m ?? 0),
      windDir: cardinal(windDeg),
      windDeg,
    },
    forecast,
  }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
  })
}
