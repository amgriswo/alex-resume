import type { PagesFunction } from '@cloudflare/workers-types'

interface Spot {
  name: string
  lat: number
  lon: number
  region: string
}

// Comprehensive surf spot database covering major coastlines
const SURF_SPOTS: Spot[] = [
  // ── California ──
  { name: 'Huntington Beach',  lat: 33.6553, lon: -117.9992, region: 'Huntington Beach, CA' },
  { name: 'Trestles',          lat: 33.3878, lon: -117.5919, region: 'San Clemente, CA' },
  { name: 'Oceanside Pier',    lat: 33.1955, lon: -117.3796, region: 'Oceanside, CA' },
  { name: "Swami's",           lat: 33.0371, lon: -117.2920, region: 'Encinitas, CA' },
  { name: 'Blacks Beach',      lat: 32.8868, lon: -117.2531, region: 'La Jolla, CA' },
  { name: 'Ocean Beach Pier',  lat: 32.7478, lon: -117.2541, region: 'San Diego, CA' },
  { name: 'Imperial Beach',    lat: 32.5796, lon: -117.1346, region: 'Imperial Beach, CA' },
  { name: 'San Onofre',        lat: 33.3764, lon: -117.5684, region: 'San Clemente, CA' },
  { name: 'Newport Beach',     lat: 33.5930, lon: -117.8827, region: 'Newport Beach, CA' },
  { name: 'El Porto',          lat: 33.8949, lon: -118.4206, region: 'Manhattan Beach, CA' },
  { name: 'Venice Breakwater',  lat: 33.9850, lon: -118.4775, region: 'Venice, CA' },
  { name: 'Malibu Surfrider',  lat: 34.0355, lon: -118.6818, region: 'Malibu, CA' },
  { name: 'Zuma Beach',        lat: 34.0228, lon: -118.8234, region: 'Malibu, CA' },
  { name: 'Rincon Point',      lat: 34.3714, lon: -119.4782, region: 'Ventura, CA' },
  { name: 'C Street',          lat: 34.2731, lon: -119.2931, region: 'Ventura, CA' },
  { name: 'Pismo Beach',       lat: 35.1389, lon: -120.6454, region: 'Pismo Beach, CA' },
  { name: 'Morro Bay',         lat: 35.3680, lon: -120.8652, region: 'Morro Bay, CA' },
  { name: 'Steamer Lane',      lat: 36.9515, lon: -122.0263, region: 'Santa Cruz, CA' },
  { name: 'Pleasure Point',    lat: 36.9630, lon: -121.9765, region: 'Santa Cruz, CA' },
  { name: 'Pacifica',          lat: 37.6133, lon: -122.4943, region: 'Pacifica, CA' },
  { name: 'Ocean Beach SF',    lat: 37.7596, lon: -122.5108, region: 'San Francisco, CA' },
  { name: 'Stinson Beach',     lat: 37.8986, lon: -122.6438, region: 'Stinson Beach, CA' },

  // ── Oregon / Washington ──
  { name: 'Short Sands',       lat: 45.7564, lon: -123.9672, region: 'Oswald West, OR' },
  { name: 'Seaside Point',     lat: 45.9932, lon: -123.9271, region: 'Seaside, OR' },
  { name: 'Cannon Beach',      lat: 45.8918, lon: -123.9615, region: 'Cannon Beach, OR' },
  { name: 'Westport',          lat: 46.8890, lon: -124.1131, region: 'Westport, WA' },
  { name: 'La Push',           lat: 47.9067, lon: -124.6359, region: 'La Push, WA' },

  // ── Hawaii ──
  { name: 'Pipeline',          lat: 21.6656, lon: -158.0539, region: 'North Shore, HI' },
  { name: 'Sunset Beach',      lat: 21.6780, lon: -158.0411, region: 'North Shore, HI' },
  { name: 'Waikiki',           lat: 21.2726, lon: -157.8231, region: 'Honolulu, HI' },
  { name: "Jaws (Pe'ahi)",     lat: 20.9426, lon: -156.2866, region: 'Maui, HI' },
  { name: 'Honolua Bay',       lat: 21.0131, lon: -156.6388, region: 'Maui, HI' },

  // ── East Coast — Northeast ──
  { name: 'Montauk',           lat: 41.0359, lon: -71.9510, region: 'Montauk, NY' },
  { name: 'Long Beach',        lat: 40.5879, lon: -73.6549, region: 'Long Beach, NY' },
  { name: 'Rockaway Beach',    lat: 40.5837, lon: -73.8148, region: 'Queens, NY' },
  { name: 'Belmar',            lat: 40.1792, lon: -74.0143, region: 'Belmar, NJ' },
  { name: 'Manasquan Inlet',   lat: 40.1020, lon: -74.0338, region: 'Manasquan, NJ' },
  { name: 'Narragansett',      lat: 41.4377, lon: -71.4553, region: 'Narragansett, RI' },
  { name: 'Block Island',      lat: 41.1739, lon: -71.5558, region: 'Block Island, RI' },

  // ── East Coast — Mid-Atlantic ──
  { name: 'Ocean City MD',     lat: 38.3365, lon: -75.0849, region: 'Ocean City, MD' },
  { name: 'Virginia Beach',    lat: 36.8354, lon: -75.9707, region: 'Virginia Beach, VA' },
  { name: 'Cape Hatteras',     lat: 35.2271, lon: -75.5352, region: 'Outer Banks, NC' },

  // ── East Coast — Southeast ──
  { name: 'Wrightsville Beach', lat: 34.2087, lon: -77.7964, region: 'Wrightsville, NC' },
  { name: 'Folly Beach',       lat: 32.6552, lon: -79.9403, region: 'Charleston, SC' },
  { name: 'Jacksonville Beach', lat: 30.2866, lon: -81.3932, region: 'Jacksonville, FL' },
  { name: 'New Smyrna Beach',  lat: 29.0258, lon: -80.9270, region: 'New Smyrna, FL' },
  { name: 'Cocoa Beach',       lat: 28.3200, lon: -80.6076, region: 'Cocoa Beach, FL' },
  { name: 'Sebastian Inlet',   lat: 27.8561, lon: -80.4487, region: 'Melbourne Beach, FL' },

  // ── Gulf Coast ──
  { name: 'Pensacola Beach',   lat: 30.3269, lon: -87.1424, region: 'Pensacola, FL' },
  { name: 'Gulf Shores',       lat: 30.2460, lon: -87.7008, region: 'Gulf Shores, AL' },
  { name: 'South Padre Island', lat: 26.1118, lon: -97.1681, region: 'South Padre, TX' },
  { name: 'Galveston',         lat: 29.2855, lon: -94.7877, region: 'Galveston, TX' },

  // ── Great Lakes ──
  { name: 'Sheboygan',         lat: 43.7508, lon: -87.7145, region: 'Sheboygan, WI' },
  { name: 'Grand Haven',       lat: 43.0631, lon: -86.2587, region: 'Grand Haven, MI' },
  { name: 'Presque Isle',      lat: 42.1649, lon: -80.1200, region: 'Erie, PA' },

  // ── International — Mexico ──
  { name: 'Puerto Escondido',  lat: 15.8615, lon: -97.0736, region: 'Oaxaca, Mexico' },
  { name: 'Sayulita',          lat: 20.8699, lon: -105.4418, region: 'Nayarit, Mexico' },
  { name: 'Todos Santos',      lat: 23.4478, lon: -110.2253, region: 'Baja Sur, Mexico' },

  // ── International — Central America / Caribbean ──
  { name: 'Tamarindo',         lat: 10.3000, lon: -85.8419, region: 'Guanacaste, Costa Rica' },
  { name: 'Playa Hermosa CR',  lat: 9.5568,  lon: -84.5830, region: 'Puntarenas, Costa Rica' },
  { name: 'Rincón',            lat: 18.3362, lon: -67.2550, region: 'Rincón, Puerto Rico' },

  // ── International — Europe ──
  { name: 'Hossegor',          lat: 43.6694, lon: -1.4436,  region: 'Landes, France' },
  { name: 'Nazaré',            lat: 39.6032, lon: -9.0713,  region: 'Nazaré, Portugal' },
  { name: 'Peniche',           lat: 39.3601, lon: -9.3805,  region: 'Peniche, Portugal' },
  { name: 'Ericeira',          lat: 38.9633, lon: -9.4193,  region: 'Ericeira, Portugal' },
  { name: 'Fistral Beach',     lat: 50.4161, lon: -5.1028,  region: 'Newquay, UK' },
  { name: 'Mundaka',           lat: 43.4072, lon: -2.6981,  region: 'Basque Country, Spain' },
  { name: 'Bundoran',          lat: 54.4768, lon: -8.2804,  region: 'Donegal, Ireland' },

  // ── International — Australia ──
  { name: 'Bondi Beach',       lat: -33.8915, lon: 151.2767, region: 'Sydney, Australia' },
  { name: 'Bells Beach',       lat: -38.3686, lon: 144.2810, region: 'Torquay, Australia' },
  { name: 'Snapper Rocks',     lat: -28.1665, lon: 153.5497, region: 'Gold Coast, Australia' },
  { name: 'Margaret River',    lat: -33.9518, lon: 114.9920, region: 'Western Australia' },
  { name: 'Noosa Heads',       lat: -26.3781, lon: 153.0981, region: 'Sunshine Coast, Australia' },
  { name: 'Manly Beach',       lat: -33.7969, lon: 151.2880, region: 'Sydney, Australia' },

  // ── International — South America ──
  { name: 'Punta de Lobos',    lat: -34.4196, lon: -72.0456, region: 'Pichilemu, Chile' },
  { name: 'Chicama',           lat: -7.8447,  lon: -79.4500, region: 'La Libertad, Peru' },
  { name: 'Florianópolis',     lat: -27.6036, lon: -48.5211, region: 'Santa Catarina, Brazil' },
  { name: 'Itacaré',           lat: -14.2781, lon: -38.9956, region: 'Bahia, Brazil' },

  // ── International — Asia / Pacific ──
  { name: 'Uluwatu',           lat: -8.8294,  lon: 115.0853, region: 'Bali, Indonesia' },
  { name: 'G-Land',            lat: -8.6913,  lon: 114.3708, region: 'Java, Indonesia' },
  { name: 'Cloud 9',           lat: 9.7870,   lon: 126.1597, region: 'Siargao, Philippines' },
  { name: 'Raglan',            lat: -37.8086, lon: 174.8571, region: 'Waikato, New Zealand' },
  { name: "Teahupo'o",         lat: -17.8530, lon: -149.2570, region: 'Tahiti, French Polynesia' },
  { name: 'Shonan',            lat: 35.3266,  lon: 139.3416, region: 'Kanagawa, Japan' },

  // ── International — Africa ──
  { name: "J-Bay",             lat: -33.9650, lon: 25.9565,  region: 'Eastern Cape, South Africa' },
  { name: 'Anchor Point',      lat: 30.5386,  lon: -9.7060,  region: 'Taghazout, Morocco' },
  { name: 'Skeleton Bay',      lat: -24.7560, lon: 14.5243,  region: 'Namibia' },
]

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export const onRequestGet: PagesFunction = async ({ request }) => {
  const url = new URL(request.url)
  const cf = (request as any).cf

  const lat = parseFloat(url.searchParams.get('lat') ?? '') || cf?.latitude
  const lon = parseFloat(url.searchParams.get('lon') ?? '') || cf?.longitude

  if (!lat || !lon) {
    return new Response(JSON.stringify({ error: 'Location unavailable', spots: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Calculate distance to every spot
  const withDistance = SURF_SPOTS.map(spot => ({
    ...spot,
    distance: haversineDistance(lat, lon, spot.lat, spot.lon),
  }))

  // Sort by distance
  withDistance.sort((a, b) => a.distance - b.distance)

  // Nearest beach is the closest spot
  const nearest = withDistance[0]

  // Find 3 nearby spots around the nearest beach (excluding the nearest itself)
  // Also exclude Oceanside Pier since it's always shown separately
  const nearby = withDistance
    .filter(s => s.name !== nearest.name && s.name !== 'Oceanside Pier')
    .slice(0, 3)

  const formatSpot = (s: typeof nearest) => ({
    name: s.name,
    lat: s.lat,
    lon: s.lon,
    region: s.region,
    distance_km: Math.round(s.distance),
  })

  return new Response(JSON.stringify({
    userLat: lat,
    userLon: lon,
    nearest: formatSpot(nearest),
    nearby: nearby.map(formatSpot),
  }), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600', // cache 1 hour — spots don't change often
    },
  })
}
