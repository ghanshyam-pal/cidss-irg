// src/modules/m2-public-api/index.jsx
// M2 — Public Data API Portal
// Developer documentation, live tester, SDK examples, bulk downloads, key management

import { useState, useMemo } from 'react'
import { AreaChart, Area, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts'

// ─── Dummy data ────────────────────────────────────────────────────────────────

const HOURLY_TRAFFIC = Array.from({ length: 24 }, (_, i) => ({
  h: `${String(i).padStart(2,'0')}:00`,
  req: i < 6 ? 400 + Math.random()*200 : i < 9 ? 1200 + Math.random()*600 : i < 18 ? 2800 + Math.random()*800 : 900 + Math.random()*400,
}))

const SANDBOX_RESPONSES = {
  'gauges-timeseries': {
    gauge_id: 'G01',
    station_name: 'Kalu Ganga \u2013 Millakanda',
    basin: 'Kalu',
    river: 'Kalu Ganga',
    unit: 'm',
    interval: 'hourly',
    from: '2026-06-16T00:00:00Z',
    to:   '2026-06-17T14:00:00Z',
    readings: [
      { timestamp: '2026-06-16T00:00:00Z', level: 3.82, discharge: 1240, quality: 'good' },
      { timestamp: '2026-06-16T01:00:00Z', level: 3.91, discharge: 1280, quality: 'good' },
      { timestamp: '2026-06-16T02:00:00Z', level: 4.05, discharge: 1360, quality: 'good' },
      { timestamp: '2026-06-16T03:00:00Z', level: 4.18, discharge: 1420, quality: 'good' },
      { timestamp: '2026-06-16T04:00:00Z', level: 4.32, discharge: 1510, quality: 'good' },
      { timestamp: '2026-06-16T05:00:00Z', level: 4.45, discharge: 1580, quality: 'good' },
      { timestamp: '2026-06-16T06:00:00Z', level: 4.58, discharge: 1650, quality: 'good' },
      { timestamp: '2026-06-16T07:00:00Z', level: 4.70, discharge: 1720, quality: 'good' },
      { timestamp: '2026-06-16T08:00:00Z', level: 4.82, discharge: 1800, quality: 'good' },
    ],
    metadata: {
      threshold_alert: 4.0, threshold_minor: 4.3,
      threshold_major: 4.7, threshold_critical: 5.3,
      datum_elevation_msl: 12.0,
    },
  },
  'gauges-list': {
    count: 52, page: 1, per_page: 3,
    data: [
      { id: 'G01', name: 'Kalu Ganga \u2013 Millakanda', basin: 'Kalu', lat: 6.533, lng: 80.133, status: 'MAJOR_FLOOD', level: 4.82 },
      { id: 'G02', name: 'Kelani River \u2013 Hanwella', basin: 'Kelani', lat: 6.902, lng: 80.082, status: 'ALERT', level: 3.21 },
      { id: 'G03', name: 'Mahaweli \u2013 Manampitiya', basin: 'Mahaweli', lat: 7.888, lng: 81.098, status: 'NORMAL', level: 2.10 },
    ],
  },
  'alerts-active': {
    count: 3,
    data: [
      { id: 'AL001', level: 'MAJOR_FLOOD', gauge: 'G01', basin: 'Kalu', issued_at: '2026-06-17T14:00:00Z', value: 4.82 },
      { id: 'AL002', level: 'MAJOR_FLOOD', gauge: 'G08', basin: 'Walawe', issued_at: '2026-06-17T12:45:00Z', value: 5.10 },
      { id: 'AL003', level: 'MINOR_FLOOD', gauge: 'G05', basin: 'Nilwala', issued_at: '2026-06-17T13:15:00Z', value: 3.78 },
    ],
  },
  'reservoirs-list': {
    count: 6,
    data: [
      { id: 'RS01', name: 'Kotmale',     storage_pct: 91, storage_mcm: 158, capacity_mcm: 174, inflow_m3s: 280, outflow_m3s: 180 },
      { id: 'RS02', name: 'Victoria',    storage_pct: 82, storage_mcm: 589, capacity_mcm: 722, inflow_m3s: 420, outflow_m3s: 350 },
      { id: 'RS03', name: 'Randenigala', storage_pct: 74, storage_mcm: 408, capacity_mcm: 552, inflow_m3s: 190, outflow_m3s: 160 },
    ],
  },
  'flood-extent': {
    type: 'FeatureCollection',
    generated_at: '2026-06-17T14:00:00Z',
    model_run: '2026-06-17T14:00:00Z',
    features: [
      { type: 'Feature', properties: { basin: 'Kalu', depth_m: 1.8, gn_divisions: ['Kuruwita', 'Elapatha'], population_at_risk: 12400 }, geometry: { type: 'Polygon', coordinates: [[[80.1,6.5],[80.2,6.5],[80.2,6.6],[80.1,6.6],[80.1,6.5]]] } },
      { type: 'Feature', properties: { basin: 'Walawe', depth_m: 2.1, gn_divisions: ['Embilipitiya'], population_at_risk: 8200 }, geometry: { type: 'Polygon', coordinates: [[[80.8,6.3],[80.9,6.3],[80.9,6.4],[80.8,6.4],[80.8,6.3]]] } },
    ],
  },
}

const ENDPOINTS = [
  {
    group: 'Gauges',
    items: [
      { id: 'gauges-list',       method: 'GET', path: '/api/v1/gauges',                      desc: 'List all 52 gauge stations with current status', auth: false, sandbox: 'gauges-list',
        params: [{ name: 'basin', type: 'string', req: false, desc: 'Filter by basin name', ex: 'Kalu' }, { name: 'status', type: 'string', req: false, desc: 'Filter by alert status', ex: 'MAJOR_FLOOD' }, { name: 'page', type: 'integer', req: false, desc: 'Page number', ex: '1' }],
        notes: 'Returns paginated list. Default 50 per page. Includes current reading and status for each station.' },
      { id: 'gauges-single',     method: 'GET', path: '/api/v1/gauges/:id',                  desc: 'Single station metadata and current reading', auth: false, sandbox: 'gauges-list',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Station ID', ex: 'G01' }],
        notes: 'Returns full station metadata including coordinates, thresholds, sensor type, and current reading.' },
      { id: 'gauges-timeseries', method: 'GET', path: '/api/v1/gauges/:id/timeseries',       desc: 'Hourly level and discharge readings with date range filter', auth: true, sandbox: 'gauges-timeseries',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Station ID', ex: 'G01' }, { name: 'from', type: 'ISO8601', req: true, desc: 'Start datetime', ex: '2026-06-16T00:00:00Z' }, { name: 'to', type: 'ISO8601', req: true, desc: 'End datetime', ex: '2026-06-17T00:00:00Z' }, { name: 'interval', type: 'string', req: false, desc: 'hourly or daily', ex: 'hourly' }],
        notes: 'Data gaps during station maintenance are returned as null values. Maximum range: 365 days. Forecast data is updated every 6 hours after model run completes.' },
      { id: 'gauges-latest',     method: 'GET', path: '/api/v1/gauges/:id/latest',           desc: 'Most recent reading for a gauge station', auth: false, sandbox: 'gauges-list',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Station ID', ex: 'G01' }],
        notes: 'Returns single reading object with timestamp, level, discharge, and quality flag.' },
      { id: 'gauges-forecast',   method: 'GET', path: '/api/v1/gauges/:id/forecast',         desc: '48h ensemble forecast with percentile bands', auth: true, sandbox: 'gauges-timeseries',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Station ID', ex: 'G01' }, { name: 'horizons', type: 'string', req: false, desc: 'Comma-separated forecast hours', ex: '6,12,24,48' }],
        notes: 'Returns P10, P50, P90 ensemble percentiles. Updated after each model run (6-hourly).' },
      { id: 'gauges-breaches',   method: 'GET', path: '/api/v1/gauges/:id/breaches',         desc: 'Historical threshold breach log for a station', auth: true, sandbox: 'alerts-active',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Station ID', ex: 'G01' }, { name: 'from', type: 'ISO8601', req: false, desc: 'Start date', ex: '2025-01-01' }, { name: 'level', type: 'string', req: false, desc: 'Minimum alert level', ex: 'MINOR_FLOOD' }],
        notes: 'Returns all breach events including peak level, duration, and authorising officer.' },
    ],
  },
  {
    group: 'Reservoirs',
    items: [
      { id: 'reservoirs-list',   method: 'GET', path: '/api/v1/reservoirs',                  desc: 'All reservoir storage levels and inflow/outflow', auth: false, sandbox: 'reservoirs-list',
        params: [{ name: 'basin', type: 'string', req: false, desc: 'Filter by basin', ex: 'Mahaweli' }],
        notes: 'Returns current storage percentage, MCM values, inflow and outflow rates.' },
      { id: 'reservoirs-single', method: 'GET', path: '/api/v1/reservoirs/:id',              desc: 'Single reservoir with full operational data', auth: false, sandbox: 'reservoirs-list',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Reservoir ID', ex: 'RS01' }],
        notes: 'Includes spillway release schedule if available.' },
      { id: 'reservoirs-series', method: 'GET', path: '/api/v1/reservoirs/:id/timeseries',   desc: 'Historical storage series', auth: true, sandbox: 'gauges-timeseries',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Reservoir ID', ex: 'RS01' }, { name: 'from', type: 'ISO8601', req: false, desc: 'Start date', ex: '2025-01-01' }],
        notes: 'Daily storage readings going back to 2010 for major reservoirs.' },
    ],
  },
  {
    group: 'Rainfall',
    items: [
      { id: 'rainfall-list',    method: 'GET', path: '/api/v1/rainfall',                     desc: 'All rain gauge readings for last 24h', auth: false, sandbox: 'gauges-list',
        params: [{ name: 'basin', type: 'string', req: false, desc: 'Filter by basin', ex: 'Kalu' }],
        notes: 'Returns accumulated 1h, 3h, 6h, 12h, 24h totals for each rain gauge.' },
      { id: 'rainfall-series',  method: 'GET', path: '/api/v1/rainfall/:id/timeseries',      desc: 'Station rainfall timeseries', auth: true, sandbox: 'gauges-timeseries',
        params: [{ name: 'id', type: 'string', req: true, desc: 'Rain gauge ID', ex: 'R01' }, { name: 'from', type: 'ISO8601', req: false, desc: 'Start date', ex: '2026-06-01' }],
        notes: 'Returns hourly accumulations. Use daily interval for long date ranges.' },
      { id: 'rainfall-gridded', method: 'GET', path: '/api/v1/rainfall/gridded',             desc: 'IDW-interpolated gridded rainfall GeoJSON (experimental)', auth: true, sandbox: 'flood-extent',
        params: [{ name: 'date', type: 'ISO8601', req: true, desc: 'Date for gridded output', ex: '2026-06-17' }, { name: 'resolution', type: 'string', req: false, desc: 'Grid resolution km', ex: '5' }],
        notes: 'Experimental endpoint. Resolution is approximately 5km. Based on IDW interpolation from 47 rain gauges.' },
    ],
  },
  {
    group: 'Flood Forecast',
    items: [
      { id: 'flood-extent-latest', method: 'GET', path: '/api/v1/flood-extent/latest',       desc: 'Current flood extent as GeoJSON FeatureCollection', auth: false, sandbox: 'flood-extent',
        params: [{ name: 'basin', type: 'string', req: false, desc: 'Filter by basin', ex: 'Kalu' }],
        notes: 'Updated after each model run. Includes depth and affected GN division attributes.' },
      { id: 'flood-extent-hist',   method: 'GET', path: '/api/v1/flood-extent/historical/:date', desc: 'Archive flood extent for a given date', auth: true, sandbox: 'flood-extent',
        params: [{ name: 'date', type: 'string', req: true, desc: 'Date (YYYY-MM-DD)', ex: '2026-06-15' }],
        notes: 'Archive available from Jan 2025. Returns the flood extent from the model run closest to midday on the specified date.' },
      { id: 'ensemble',            method: 'GET', path: '/api/v1/ensemble/:gaugeId',          desc: 'Full ensemble percentile data for a gauge', auth: true, sandbox: 'gauges-timeseries',
        params: [{ name: 'gaugeId', type: 'string', req: true, desc: 'Gauge station ID', ex: 'G01' }, { name: 'horizon', type: 'integer', req: false, desc: 'Hours ahead (6/12/24/48)', ex: '24' }],
        notes: 'Returns 20-member ensemble with P10, P25, P50, P75, P90 percentiles and exceedance probabilities for each threshold.' },
    ],
  },
  {
    group: 'Alerts & Basins',
    items: [
      { id: 'alerts-active',  method: 'GET', path: '/api/v1/alerts/active',                  desc: 'All currently active threshold alerts', auth: false, sandbox: 'alerts-active',
        params: [{ name: 'level', type: 'string', req: false, desc: 'Minimum alert level', ex: 'MINOR_FLOOD' }],
        notes: 'Returns real-time alerts. Includes authorisation status — only authorised alerts are returned.' },
      { id: 'alerts-history', method: 'GET', path: '/api/v1/alerts/history',                 desc: 'Historical alert log with date range filter', auth: true, sandbox: 'alerts-active',
        params: [{ name: 'from', type: 'ISO8601', req: false, desc: 'Start date', ex: '2026-01-01' }, { name: 'gauge', type: 'string', req: false, desc: 'Filter by gauge ID', ex: 'G01' }],
        notes: 'Full audit trail of all issued alerts with timestamps and authorising officer.' },
      { id: 'basins',         method: 'GET', path: '/api/v1/basins',                         desc: 'Basin metadata and boundaries as GeoJSON', auth: false, sandbox: 'flood-extent',
        params: [],
        notes: 'Returns 8 major river basins with area, gauge count, and GeoJSON boundary polygons.' },
    ],
  },
]

const CODE_EXAMPLES = {
  Python: `import requests
import pandas as pd

API_KEY = "cidss-your-api-key-here"
BASE_URL = "https://api.cidss.irrigation.gov.lk/api/v1"

headers = {
    "X-API-Key": API_KEY,
    "Content-Type": "application/json"
}

# Fetch Kalu Ganga timeseries for last 48 hours
response = requests.get(
    f"{BASE_URL}/gauges/G01/timeseries",
    headers=headers,
    params={
        "from": "2026-06-16T00:00:00Z",
        "to":   "2026-06-17T14:00:00Z",
        "interval": "hourly"
    }
)

response.raise_for_status()
data = response.json()

# Convert to DataFrame
df = pd.DataFrame(data["readings"])
df["timestamp"] = pd.to_datetime(df["timestamp"])
df.set_index("timestamp", inplace=True)

print(f"Station: {data['station_name']}")
print(f"Peak level: {df['level'].max():.2f} m")
print(df[["level", "discharge"]].tail(10))

# Plot level over time
df["level"].plot(
    title=f"River Level — {data['station_name']}",
    ylabel="Level (m)", figsize=(12, 4)
)`,

  JavaScript: `const API_KEY = "cidss-your-api-key-here";
const BASE_URL = "https://api.cidss.irrigation.gov.lk/api/v1";

async function getGaugeTimeseries(gaugeId, from, to) {
  const params = new URLSearchParams({ from, to, interval: "hourly" });
  const url = \`\${BASE_URL}/gauges/\${gaugeId}/timeseries?\${params}\`;

  const response = await fetch(url, {
    headers: {
      "X-API-Key": API_KEY,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(\`API error \${response.status}: \${err.message}\`);
  }

  return response.json();
}

// Usage
const data = await getGaugeTimeseries(
  "G01",
  "2026-06-16T00:00:00Z",
  "2026-06-17T14:00:00Z"
);

console.log(\`Station: \${data.station_name}\`);
console.log(\`Readings: \${data.readings.length}\`);

const peakLevel = Math.max(...data.readings.map((r) => r.level));
console.log(\`Peak level: \${peakLevel.toFixed(2)} m\`);`,

  R: `library(httr)
library(jsonlite)
library(ggplot2)

api_key  <- "cidss-your-api-key-here"
base_url <- "https://api.cidss.irrigation.gov.lk/api/v1"

# Fetch timeseries
response <- GET(
  url   = paste0(base_url, "/gauges/G01/timeseries"),
  query = list(
    from     = "2026-06-16T00:00:00Z",
    to       = "2026-06-17T14:00:00Z",
    interval = "hourly"
  ),
  add_headers("X-API-Key" = api_key)
)

stop_for_status(response)
data <- fromJSON(content(response, "text"))
df   <- as.data.frame(data$readings)
df$timestamp <- as.POSIXct(df$timestamp, format="%Y-%m-%dT%H:%M:%SZ", tz="UTC")

# Plot
ggplot(df, aes(x=timestamp, y=level)) +
  geom_line(color="#2563eb", linewidth=1) +
  geom_hline(yintercept=data$metadata$threshold_major,
             color="red", linetype="dashed") +
  labs(title=paste("River Level —", data$station_name),
       x="Time (UTC)", y="Level (m)") +
  theme_minimal()`,

  curl: `# Fetch timeseries for Kalu Ganga (G01)
curl -X GET \\
  "https://api.cidss.irrigation.gov.lk/api/v1/gauges/G01/timeseries?from=2026-06-16T00:00:00Z&to=2026-06-17T14:00:00Z&interval=hourly" \\
  -H "X-API-Key: cidss-your-api-key-here" \\
  -H "Content-Type: application/json" | jq .

# List all active alerts (no auth required)
curl -X GET \\
  "https://api.cidss.irrigation.gov.lk/api/v1/alerts/active" \\
  -H "Content-Type: application/json" | jq .readings

# Get latest flood extent GeoJSON
curl -X GET \\
  "https://api.cidss.irrigation.gov.lk/api/v1/flood-extent/latest" \\
  -H "X-API-Key: cidss-your-api-key-here" \\
  -o flood_extent_latest.geojson`,

  PHP: `<?php
$apiKey  = "cidss-your-api-key-here";
$baseUrl = "https://api.cidss.irrigation.gov.lk/api/v1";

function cidssRequest(string $path, array $params = [], string $apiKey = ""): array {
    $url = $baseUrl . $path . ($params ? "?" . http_build_query($params) : "");
    $ch  = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL            => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => [
            "X-API-Key: {$apiKey}",
            "Content-Type: application/json",
        ],
    ]);
    $body = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($code !== 200) {
        throw new \\RuntimeException("API returned HTTP {$code}");
    }
    return json_decode($body, true);
}

// Fetch Kalu Ganga readings
$data = cidssRequest(
    "/gauges/G01/timeseries",
    ["from" => "2026-06-16T00:00:00Z", "to" => "2026-06-17T00:00:00Z"],
    $apiKey
);

echo "Station: " . $data["station_name"] . "\\n";
echo "Readings: " . count($data["readings"]) . "\\n";

$peakLevel = max(array_column($data["readings"], "level"));
echo sprintf("Peak level: %.2f m\\n", $peakLevel);`,
}

const BULK_DOWNLOADS = [
  { name: 'All Gauge Readings 2023', coverage: 'Jan–Dec 2023', records: '456,720', format: 'CSV', size: '48 MB', updated: '2024-01-15' },
  { name: 'All Gauge Readings 2022', coverage: 'Jan–Dec 2022', records: '441,360', format: 'CSV', size: '46 MB', updated: '2023-01-20' },
  { name: 'Historical Flood Events 1980–2024', coverage: '44 years', records: '284 events', format: 'CSV', size: '2.1 MB', updated: '2024-06-01' },
  { name: 'Basin Boundaries', coverage: 'Current', records: '8 basins', format: 'GeoJSON', size: '1.8 MB', updated: '2024-03-10' },
  { name: 'Reservoir Storage 2015–2024', coverage: '10 years', records: '6 reservoirs', format: 'CSV', size: '8.4 MB', updated: '2024-06-01' },
  { name: 'Ensemble Forecast Archive 2023', coverage: 'Jan–Dec 2023', records: 'All gauges', format: 'NetCDF', size: '220 MB', updated: '2024-01-15' },
]

const CHANGELOG = [
  { version: 'v1.2', date: '15 Jun 2025', color: '#16a34a', items: ['Added ensemble forecast endpoint /api/v1/ensemble/:gaugeId with P10/P50/P90 percentiles', 'Added GeoJSON flood extent archive endpoint', 'Rate limits increased to 200 req/min for verified research keys'] },
  { version: 'v1.1', date: '2 Mar 2025',  color: '#2563eb', items: ['Added discharge conversion endpoint using rating curves', 'Rainfall gridded IDW endpoint (experimental)', 'Standard rate limits increased to 100 req/min for registered keys'] },
  { version: 'v1.0', date: '15 Nov 2024', color: '#7c3aed', items: ['Public API launched with 52 gauge stations, 6 reservoirs, 8 basins', 'OpenAPI 3.0 documentation published', 'API key self-registration portal opened'] },
  { version: 'Beta', date: '1 Sep 2024',  color: '#64748b', items: ['Private beta with 12 research partners from University of Moratuwa and RIMES', 'Internal testing of gauge and reservoir endpoints'] },
]

// ─── Sub-components ────────────────────────────────────────────────────────────
const Card = ({ children, style = {} }) => (
  <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden', ...style }}>
    {children}
  </div>
)

const CardH = ({ title, sub, children }) => (
  <div style={{ padding: '13px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{title}</div>
      {sub && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{sub}</div>}
    </div>
    {children}
  </div>
)

function MethodBadge({ method }) {
  return (
    <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 4,
      background: method === 'GET' ? '#dcfce7' : '#dbeafe',
      color: method === 'GET' ? '#16a34a' : '#2563eb' }}>{method}</span>
  )
}

function AuthBadge({ auth }) {
  return (
    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 4,
      background: auth ? '#fef3c7' : '#f1f5f9',
      color: auth ? '#d97706' : '#64748b' }}>
      {auth ? '🔑 API Key' : '🌐 Public'}
    </span>
  )
}

function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div style={{ position: 'relative' }}>
      <button onClick={copy} style={{
        position: 'absolute', top: 10, right: 10,
        padding: '3px 10px', fontSize: 11, fontWeight: 600,
        background: copied ? '#dcfce7' : 'rgba(255,255,255,0.1)',
        color: copied ? '#16a34a' : '#94a3b8',
        border: '1px solid rgba(255,255,255,0.15)', borderRadius: 5, cursor: 'pointer',
      }}>{copied ? '✓ Copied' : 'Copy'}</button>
      <pre style={{
        background: '#0f172a', color: '#e2e8f0', borderRadius: 9,
        padding: '16px 14px', fontSize: 11.5, lineHeight: 1.7,
        overflowX: 'auto', margin: 0, fontFamily: "'Fira Code','SF Mono',monospace",
      }}>{code}</pre>
    </div>
  )
}

function JsonBlock({ data }) {
  const json = JSON.stringify(data, null, 2)
  const [copied, setCopied] = useState(false)
  const copy = () => { navigator.clipboard?.writeText(json); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  const download = () => {
    const blob = new Blob([json], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a'); a.href = url; a.download = 'cidss-response.json'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        <button onClick={copy} style={{ padding: '4px 10px', fontSize: 11, fontWeight: 600, borderRadius: 6, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#374151' }}>
          {copied ? '✓ Copied' : '📋 Copy'}
        </button>
        <button onClick={download} style={{ padding: '4px 10px', fontSize: 11, fontWeight: 600, borderRadius: 6, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#374151' }}>
          ⬇ Download JSON
        </button>
      </div>
      <pre style={{ background: '#0f172a', color: '#86efac', borderRadius: 9, padding: '14px', fontSize: 11, lineHeight: 1.7, overflowX: 'auto', overflowY: 'auto', maxHeight: 340, margin: 0, fontFamily: 'monospace' }}>
        {json}
      </pre>
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function M2PublicApiPage() {
  const [search, setSearch]         = useState('')
  const [selEndpoint, setSelEndpoint] = useState(ENDPOINTS[0].items[2]) // timeseries default
  const [codeTab, setCodeTab]       = useState('Python')
  const [testerParams, setTesterParams] = useState({ id: 'G01', from: '2026-06-16T00:00:00Z', to: '2026-06-17T14:00:00Z', interval: 'hourly', apiKey: 'demo-key-cidss-public' })
  const [testerState, setTesterState] = useState('idle')  // idle | loading | done
  const [testerResponse, setTesterResponse] = useState(null)
  const [testerTab, setTesterTab]   = useState('response')
  const [expandedGroup, setExpandedGroup] = useState('Gauges')
  const [apiKeyForm, setApiKeyForm] = useState({ name:'', org:'', email:'', useCase:'', agreed: false })
  const [generatedKey, setGeneratedKey] = useState(null)
  const [keyCopied, setKeyCopied]   = useState(false)

  const filteredEndpoints = useMemo(() => {
    if (!search.trim()) return ENDPOINTS
    const q = search.toLowerCase()
    return ENDPOINTS.map(g => ({
      ...g,
      items: g.items.filter(e => e.path.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q)),
    })).filter(g => g.items.length > 0)
  }, [search])

  const sendRequest = () => {
    setTesterState('loading')
    setTimeout(() => {
      setTesterResponse(SANDBOX_RESPONSES[selEndpoint.sandbox] || SANDBOX_RESPONSES['gauges-list'])
      setTesterState('done')
    }, 820)
  }

  const generateKey = () => {
    const hex = Array.from({ length: 12 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    setGeneratedKey(`cidss-${hex}`)
  }

  const copyKey = () => {
    navigator.clipboard?.writeText(generatedKey)
    setKeyCopied(true)
    setTimeout(() => setKeyCopied(false), 2000)
  }

  // Format table view of sandbox response
  const TableView = ({ data }) => {
    const arr = Array.isArray(data?.data) ? data.data : Array.isArray(data?.readings) ? data.readings : Array.isArray(data?.features) ? data.features.map(f => f.properties) : []
    if (!arr.length) return <div style={{ fontSize: 12, color: '#94a3b8', padding: 12 }}>No tabular data in this response.</div>
    const keys = Object.keys(arr[0])
    return (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {keys.map(k => <th key={k} style={{ padding: '6px 10px', textAlign: 'left', color: '#64748b', fontWeight: 700, borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>{k}</th>)}
            </tr>
          </thead>
          <tbody>
            {arr.map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #f8fafc' }}>
                {keys.map(k => <td key={k} style={{ padding: '6px 10px', color: '#374151', fontFamily: typeof row[k] === 'number' ? 'monospace' : 'inherit' }}>{String(row[k] ?? '—')}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div style={{ background: '#f0f4f8', minHeight: '100%', fontFamily: 'inherit' }}>

      {/* ── Header ── */}
      {/* <div style={{ background: '#0d2a4a', color: '#fff', padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>CIDSS Public Data API</h1>
            <p style={{ fontSize: 12, color: '#7da5c7', marginTop: 4, margin: '4px 0 0' }}>
              Irrigation Department of Sri Lanka · Real-time and historical hydrological data for research, policy, and humanitarian response
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, background: '#16a34a', color: '#fff', fontWeight: 700 }}>v1.2 · Stable</span>
            <span style={{ fontSize: 11, color: '#4ade80', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 6px #22c55e' }} />
              All systems operational
            </span>
            <button onClick={() => alert('GitHub repository will be published after internal review.')}
              style={{ padding: '6px 14px', fontSize: 12, fontWeight: 600, borderRadius: 7, border: '1px solid #2d5a84', background: 'transparent', color: '#7da5c7', cursor: 'pointer' }}>
              GitHub →
            </button>
          </div>
        </div>
        <div style={{ marginTop: 16, maxWidth: 420 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '8px 12px' }}>
            <span style={{ color: '#7da5c7' }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search endpoints…"
              style={{ border: 'none', outline: 'none', background: 'transparent', color: '#e2e8f0', fontSize: 13, flex: 1, '::placeholder': { color: '#4a7fad' } }} />
          </div>
        </div>
      </div> */}

      <div style={{ padding: 16 }}>

        {/* ── API health cards ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
          {[
            { label: 'API Uptime', val: '99.94%', sub: 'Last 30 days', color: '#16a34a', bg: '#f0fdf4' },
            { label: 'Avg Response', val: '142ms', sub: 'P95: 380ms', color: '#2563eb', bg: '#eff6ff' },
            { label: 'Requests Today', val: '48,291', sub: '+12% vs yesterday', color: '#7c3aed', bg: '#f5f3ff' },
            { label: 'Active API Keys', val: '184', sub: 'Registered consumers', color: '#0891b2', bg: '#ecfeff' },
          ].map(k => (
            <Card key={k.label}>
              <div style={{ padding: '14px 16px', borderTop: `3px solid ${k.color}`, background: k.bg }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 600 }}>{k.label}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.val}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{k.sub}</div>
              </div>
            </Card>
          ))}
        </div>

        {/* Traffic sparkline */}
        <Card style={{ marginBottom: 16 }}>
          <CardH title="Request Volume — Last 24 Hours" sub="Requests per hour across all endpoints" />
          <div style={{ padding: '10px 16px 14px' }}>
            <ResponsiveContainer width="100%" height={70}>
              <AreaChart data={HOURLY_TRAFFIC} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="10%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="90%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="h" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={3} />
                <YAxis tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 7 }} formatter={v => [`${Math.round(v)} req`, 'Requests']} />
                <Area type="monotone" dataKey="req" stroke="#2563eb" strokeWidth={1.5} fill="url(#tg)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* ── Three column: Explorer | Docs | Tester ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr 320px', gap: 14, marginBottom: 16 }}>

          {/* Endpoint explorer */}
          <Card style={{ maxHeight: 680, overflowY: 'auto' }}>
            <CardH title="Endpoints" />
            <div style={{ padding: '6px 0' }}>
              {filteredEndpoints.map(group => (
                <div key={group.group}>
                  <button onClick={() => setExpandedGroup(expandedGroup === group.group ? null : group.group)}
                    style={{ width: '100%', padding: '8px 14px', display: 'flex', justifyContent: 'space-between',
                      background: 'none', border: 'none', cursor: 'pointer', fontSize: 11,
                      fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'left' }}>
                    {group.group}
                    <span style={{ color: '#cbd5e1' }}>{expandedGroup === group.group ? '▲' : '▼'}</span>
                  </button>
                  {expandedGroup === group.group && group.items.map(ep => (
                    <div key={ep.id} onClick={() => setSelEndpoint(ep)}
                      style={{
                        padding: '8px 14px', cursor: 'pointer',
                        background: selEndpoint.id === ep.id ? '#eff6ff' : 'transparent',
                        borderLeft: selEndpoint.id === ep.id ? '3px solid #2563eb' : '3px solid transparent',
                        transition: 'all 0.15s',
                      }}
                      onMouseEnter={e => { if (selEndpoint.id !== ep.id) e.currentTarget.style.background = '#f8fafc' }}
                      onMouseLeave={e => { if (selEndpoint.id !== ep.id) e.currentTarget.style.background = 'transparent' }}
                    >
                      <div style={{ display: 'flex', gap: 6, marginBottom: 3 }}>
                        <MethodBadge method={ep.method} />
                        <AuthBadge auth={ep.auth} />
                      </div>
                      <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#374151', wordBreak: 'break-all' }}>{ep.path}</div>
                      <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{ep.desc}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Card>

          {/* Documentation */}
          <Card style={{ maxHeight: 680, overflowY: 'auto' }}>
            <div style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
                <MethodBadge method={selEndpoint.method} />
                <AuthBadge auth={selEndpoint.auth} />
                <span style={{ fontSize: 13, fontFamily: 'monospace', color: '#1e293b', fontWeight: 700 }}>{selEndpoint.path}</span>
              </div>
              <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, marginBottom: 16 }}>{selEndpoint.desc}</p>

              {/* Auth */}
              <div style={{ marginBottom: 14, padding: '10px 12px', background: selEndpoint.auth ? '#fefce8' : '#f0fdf4', borderRadius: 8, border: `1px solid ${selEndpoint.auth ? '#fde68a' : '#bbf7d0'}` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: selEndpoint.auth ? '#d97706' : '#16a34a', marginBottom: 3 }}>
                  {selEndpoint.auth ? '🔑 Authentication Required' : '🌐 Public Endpoint — No Authentication Required'}
                </div>
                {selEndpoint.auth && <div style={{ fontSize: 11, color: '#64748b' }}>Pass your API key in the request header: <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: 3 }}>X-API-Key: your-key</code></div>}
              </div>

              {/* Rate limits */}
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 14 }}>
                Rate limit: <strong>{selEndpoint.auth ? '100 req/min per key' : '10 req/min (unauthenticated)'}</strong>
              </div>

              {/* Parameters */}
              {selEndpoint.params.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Query Parameters</div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                    <thead>
                      <tr style={{ background: '#f8fafc' }}>
                        {['Parameter','Type','Required','Description','Example'].map(h => (
                          <th key={h} style={{ padding: '6px 10px', textAlign: 'left', color: '#94a3b8', fontWeight: 700, borderBottom: '1px solid #f1f5f9' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {selEndpoint.params.map(p => (
                        <tr key={p.name} style={{ borderBottom: '1px solid #f8fafc' }}>
                          <td style={{ padding: '6px 10px', fontFamily: 'monospace', color: '#2563eb', fontWeight: 600 }}>{p.name}</td>
                          <td style={{ padding: '6px 10px', color: '#64748b' }}>{p.type}</td>
                          <td style={{ padding: '6px 10px' }}>
                            <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 3, background: p.req ? '#fee2e2' : '#f1f5f9', color: p.req ? '#dc2626' : '#64748b', fontWeight: 700 }}>
                              {p.req ? 'Required' : 'Optional'}
                            </span>
                          </td>
                          <td style={{ padding: '6px 10px', color: '#374151' }}>{p.desc}</td>
                          <td style={{ padding: '6px 10px', fontFamily: 'monospace', color: '#64748b' }}>{p.ex}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Example response */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Example Response</div>
                <JsonBlock data={SANDBOX_RESPONSES[selEndpoint.sandbox] || SANDBOX_RESPONSES['gauges-list']} />
              </div>

              {/* Status codes */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>HTTP Status Codes</div>
                {[[200,'#16a34a','Success'],[400,'#f97316','Bad parameters'],[401,'#dc2626','Missing/invalid API key'],[404,'#64748b','Station not found'],[429,'#d97706','Rate limit exceeded'],[500,'#dc2626','Server error']].map(([code,color,desc]) => (
                  <div key={code} style={{ display: 'flex', gap: 10, marginBottom: 4, fontSize: 11 }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, color, width: 36 }}>{code}</span>
                    <span style={{ color: '#374151' }}>{desc}</span>
                  </div>
                ))}
              </div>

              {selEndpoint.notes && (
                <div style={{ padding: '10px 12px', background: '#eff6ff', borderRadius: 8, fontSize: 11, color: '#1d4ed8', lineHeight: 1.6 }}>
                  📝 {selEndpoint.notes}
                </div>
              )}
            </div>
          </Card>

          {/* Live tester */}
          <Card style={{ maxHeight: 680, overflowY: 'auto' }}>
            <CardH title="Try It Live" sub="Sandbox environment" />
            <div style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#2563eb', background: '#eff6ff', padding: '8px 10px', borderRadius: 7, marginBottom: 14, wordBreak: 'break-all' }}>
                GET {selEndpoint.path}
              </div>

              {/* Params */}
              {[
                { label: 'Station ID (id)', key: 'id', placeholder: 'G01' },
                { label: 'From datetime', key: 'from', placeholder: '2026-06-16T00:00:00Z' },
                { label: 'To datetime', key: 'to', placeholder: '2026-06-17T00:00:00Z' },
                { label: 'Interval', key: 'interval', placeholder: 'hourly' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 10 }}>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 3 }}>{f.label}</label>
                  <input value={testerParams[f.key]} onChange={e => setTesterParams(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    style={{ width: '100%', padding: '7px 9px', fontSize: 11, border: '1px solid #e2e8f0', borderRadius: 7, fontFamily: 'monospace', boxSizing: 'border-box', color: '#374151' }} />
                </div>
              ))}

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 3 }}>API Key</label>
                <input value={testerParams.apiKey} onChange={e => setTesterParams(p => ({ ...p, apiKey: e.target.value }))}
                  style={{ width: '100%', padding: '7px 9px', fontSize: 11, border: '1px solid #e2e8f0', borderRadius: 7, fontFamily: 'monospace', boxSizing: 'border-box', color: '#374151' }} />
              </div>

              <button onClick={sendRequest} disabled={testerState === 'loading'}
                style={{ width: '100%', padding: '10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer', marginBottom: 12, opacity: testerState === 'loading' ? 0.7 : 1 }}>
                {testerState === 'loading' ? '⏳ Sending…' : '▶ Send Request'}
              </button>

              {testerState === 'done' && testerResponse && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a' }}>✓ 200 OK · 142ms · 8.4 KB</span>
                  </div>
                  <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 6, padding: 2, gap: 2, marginBottom: 8 }}>
                    {['response','formatted'].map(t => (
                      <button key={t} onClick={() => setTesterTab(t)} style={{
                        flex: 1, padding: '4px 8px', fontSize: 11, fontWeight: 600, borderRadius: 4,
                        border: 'none', cursor: 'pointer',
                        background: testerTab === t ? '#fff' : 'transparent',
                        color: testerTab === t ? '#2563eb' : '#64748b',
                        boxShadow: testerTab === t ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
                    ))}
                  </div>
                  {testerTab === 'response' ? <JsonBlock data={testerResponse} /> : <TableView data={testerResponse} />}
                </div>
              )}

              <div style={{ marginTop: 12, padding: '8px 10px', background: '#fef9c3', borderRadius: 7, fontSize: 10, color: '#92400e' }}>
                💡 This tester uses a sandbox environment with simulated data. Connect a real API key for live production data.
              </div>
            </div>
          </Card>
        </div>

        {/* ── SDK & code examples ── */}
        <Card style={{ marginBottom: 16 }}>
          <CardH title="Connect in Any Language" sub="Ready-to-use code examples for the gauge timeseries endpoint" />
          <div style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 7, padding: 3, gap: 2, marginBottom: 14, width: 'fit-content' }}>
              {Object.keys(CODE_EXAMPLES).map(lang => (
                <button key={lang} onClick={() => setCodeTab(lang)} style={{
                  padding: '5px 14px', fontSize: 12, fontWeight: 700, borderRadius: 5,
                  border: 'none', cursor: 'pointer',
                  background: codeTab === lang ? '#fff' : 'transparent',
                  color: codeTab === lang ? '#2563eb' : '#64748b',
                  boxShadow: codeTab === lang ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                }}>{lang}</button>
              ))}
            </div>
            <CodeBlock code={CODE_EXAMPLES[codeTab]} lang={codeTab} />
            <div style={{ marginTop: 10, fontSize: 12, color: '#64748b' }}>
              Need help?{' '}
              <span onClick={() => alert('Full SDK documentation coming soon. Contact cidss-data@irrigation.gov.lk for early access.')}
                style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}>See the full SDK documentation →</span>
            </div>
          </div>
        </Card>

        {/* ── Bulk downloads ── */}
        <Card style={{ marginBottom: 16 }}>
          <CardH title="Download Historical Datasets" sub="Available without API key — no registration required" />
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Dataset','Coverage','Records','Format','Size','Last Updated',''].map(h => (
                    <th key={h} style={{ padding: '9px 14px', textAlign: 'left', color: '#94a3b8', fontWeight: 700, borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BULK_DOWNLOADS.map((d, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f8fafc' }}>
                    <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1e293b' }}>{d.name}</td>
                    <td style={{ padding: '10px 14px', color: '#64748b' }}>{d.coverage}</td>
                    <td style={{ padding: '10px 14px', color: '#64748b' }}>{d.records}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 4, background: '#eff6ff', color: '#2563eb', fontWeight: 700 }}>{d.format}</span>
                    </td>
                    <td style={{ padding: '10px 14px', color: '#64748b', fontFamily: 'monospace' }}>{d.size}</td>
                    <td style={{ padding: '10px 14px', color: '#94a3b8' }}>{d.updated}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <button onClick={() => alert('Download will be available after API key registration.')}
                        style={{ padding: '5px 12px', fontSize: 11, fontWeight: 700, background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: 6, cursor: 'pointer' }}>
                        ⬇ Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 16px', fontSize: 11, color: '#64748b', borderTop: '1px solid #f1f5f9' }}>
            Data is provided under the <strong>Creative Commons Attribution 4.0 International (CC BY 4.0)</strong> licence.
            Please cite: <em>Irrigation Department of Sri Lanka / RIMES CIDSS Platform</em>.
          </div>
        </Card>

        {/* ── API key management ── */}
        <Card style={{ marginBottom: 16 }}>
          <CardH title="API Key Management" sub="Register for free access to authenticated endpoints" />
          <div style={{ padding: '16px' }}>
            {!generatedKey ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                {[
                  { label: 'Your Name', key: 'name', type: 'text', placeholder: 'Dr. A. Perera' },
                  { label: 'Organisation', key: 'org', type: 'text', placeholder: 'University of Moratuwa' },
                  { label: 'Email Address', key: 'email', type: 'email', placeholder: 'you@organisation.lk' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>{f.label}</label>
                    <input type={f.type} value={apiKeyForm[f.key]} onChange={e => setApiKeyForm(p => ({ ...p, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      style={{ width: '100%', padding: '8px 10px', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 7, boxSizing: 'border-box', color: '#374151' }} />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Use Case</label>
                  <select value={apiKeyForm.useCase} onChange={e => setApiKeyForm(p => ({ ...p, useCase: e.target.value }))}
                    style={{ width: '100%', padding: '8px 10px', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 7, color: '#374151', background: '#fff' }}>
                    <option value="">-- Select use case --</option>
                    {['Research','Government','NGO','Journalism','App Development','Education','Other'].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
                    <input type="checkbox" checked={apiKeyForm.agreed} onChange={e => setApiKeyForm(p => ({ ...p, agreed: e.target.checked }))} style={{ marginTop: 2 }} />
                    <span style={{ fontSize: 12, color: '#374151' }}>
                      I agree to the CIDSS API Terms of Service. Data shall not be used for commercial resale without written permission from the Irrigation Department.
                    </span>
                  </label>
                </div>
                <div>
                  <button onClick={generateKey}
                    disabled={!apiKeyForm.name || !apiKeyForm.email || !apiKeyForm.useCase || !apiKeyForm.agreed}
                    style={{ padding: '10px 20px', background: (!apiKeyForm.name || !apiKeyForm.email || !apiKeyForm.useCase || !apiKeyForm.agreed) ? '#94a3b8' : '#2563eb',
                      color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700,
                      cursor: (!apiKeyForm.name || !apiKeyForm.email || !apiKeyForm.useCase || !apiKeyForm.agreed) ? 'not-allowed' : 'pointer' }}>
                    Request API Key
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '20px' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#16a34a', marginBottom: 10 }}>✅ Your API key has been generated</div>
                <div style={{ fontSize: 12, color: '#374151', marginBottom: 12 }}>Copy it now — it won't be shown again after you leave this page.</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#fff', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px' }}>
                  <code style={{ flex: 1, fontSize: 14, fontFamily: 'monospace', color: '#0f172a', fontWeight: 700 }}>{generatedKey}</code>
                  <button onClick={copyKey} style={{ padding: '5px 12px', fontSize: 11, fontWeight: 700, background: keyCopied ? '#dcfce7' : '#2563eb', color: keyCopied ? '#16a34a' : '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
                    {keyCopied ? '✓ Copied' : 'Copy Key'}
                  </button>
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 10 }}>Rate limit: 100 req/min · Need higher limits? Contact cidss-data@irrigation.gov.lk</div>
              </div>
            )}
          </div>
        </Card>

        {/* ── Changelog + Status ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>

          {/* Changelog */}
          <Card>
            <CardH title="API Changelog" />
            <div style={{ padding: '14px 16px' }}>
              {CHANGELOG.map((v, i) => (
                <div key={v.version} style={{ display: 'flex', gap: 14, marginBottom: 16, paddingBottom: 16, borderBottom: i < CHANGELOG.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  <div style={{ flexShrink: 0, textAlign: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: v.color, background: v.color + '15', padding: '3px 8px', borderRadius: 5, display: 'block', marginBottom: 4 }}>{v.version}</span>
                    <span style={{ fontSize: 10, color: '#94a3b8' }}>{v.date}</span>
                  </div>
                  <ul style={{ margin: 0, padding: '0 0 0 14px' }}>
                    {v.items.map((item, j) => (
                      <li key={j} style={{ fontSize: 12, color: '#374151', marginBottom: 4, lineHeight: 1.5 }}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>

          {/* Status */}
          <Card>
            <CardH title="Service Status" sub="Last 7 days — each dot = 1 day" />
            <div style={{ padding: '14px 16px' }}>
              {[
                { name: 'Gauges API',      dots: [1,1,1,1,1,1,1], uptime: 100 },
                { name: 'Reservoirs API',  dots: [1,1,1,1,1,1,1], uptime: 100 },
                { name: 'Rainfall API',    dots: [1,1,1,1,1,0.5,1], uptime: 99.2, note: 'Partial outage 2h — SCADA maintenance' },
                { name: 'Forecast API',    dots: [1,1,1,1,1,1,1], uptime: 100 },
                { name: 'Bulk Downloads',  dots: [1,1,1,1,1,1,1], uptime: 100 },
              ].map(s => (
                <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: '#374151', width: 130, flexShrink: 0 }}>{s.name}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {s.dots.map((d, i) => (
                      <div key={i} title={d < 1 ? s.note : 'Operational'} style={{
                        width: 14, height: 14, borderRadius: 3,
                        background: d === 1 ? '#22c55e' : d === 0.5 ? '#f59e0b' : '#ef4444',
                        cursor: d < 1 ? 'help' : 'default',
                      }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, fontFamily: 'monospace', color: s.uptime === 100 ? '#16a34a' : '#f59e0b', fontWeight: 700 }}>{s.uptime}%</span>
                </div>
              ))}
              <div style={{ marginTop: 12, fontSize: 11, color: '#94a3b8' }}>
                <span onClick={() => alert('Full incident history page coming soon.')} style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}>Incident history →</span>
              </div>
            </div>
          </Card>
        </div>

      </div>
    </div>
  )
}