import { Fragment } from 'react'
import { MapContainer, GeoJSON, CircleMarker, Popup, Tooltip as LTooltip, useMap } from 'react-leaflet'
import { GAUGE_FLEET } from '@/modules/GaugeManagement/FleetOperations/gaugeManagementData'
import srilankaGeo from '../../../../data/geojsons/slk_country.json'
import { Button } from '@/components/ui/button'

const SL_BOUNDS = [[5.7, 79.4], [10.05, 82.1]]
const SL_CENTER = [7.87, 80.77]

const MARKER_COLORS = {
  ONLINE:      { fill: '#22c55e', label: 'Online' },
  DELAYED:     { fill: '#eab308', label: 'Delayed' },
  OFFLINE:     { fill: '#ef4444', label: 'Offline' },
  MAINTENANCE: { fill: '#94a3b8', label: 'Maintenance' },
  RECENT_CAL:  { fill: '#3b82f6', label: 'Recently Cal.' },
}

function MapControls() {
  const map = useMap()
  const s = { width: 28, height: 28, border: '1px solid #e2e8f0', background: '#fff', borderRadius: 5, cursor: 'pointer', fontSize: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }
  return (
    <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 1000, display: 'flex', gap: 6 }}>
      <button style={s} onClick={() => map.zoomIn()}>🔍+</button>
      <button style={s} onClick={() => map.zoomOut()}>🔍-</button>
      <button style={s} onClick={() => map.fitBounds(SL_BOUNDS)}>⛶</button>
    </div>
  )
}

export default function OperationalHealthMap({ selectedId, onSelect }) {
  return (
    <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
      <div style={{ padding: '11px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>Operational Health Map</span>
        <div style={{ display: 'flex', gap: 10 }}>
          {Object.entries(MARKER_COLORS).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: v.fill, display: 'inline-block' }} />
              <span style={{ fontSize: 10.5, color: '#64748b' }}>{v.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'relative', height: 420 }}>
        <MapContainer center={SL_CENTER} zoom={7} minZoom={6.5} maxZoom={12}
          maxBounds={SL_BOUNDS} maxBoundsViscosity={0.8} zoomSnap={0.1}
          scrollWheelZoom zoomControl={false} attributionControl={false}
          style={{ height: '100%', width: '100%', background: 'linear-gradient(135deg,#e0f2fe 0%,#bae6fd 40%,#e0f2fe 100%)' }}>
          <GeoJSON data={srilankaGeo} style={() => ({ color: '#64748b', weight: 1.2, fillColor: '#f8fafc', fillOpacity: 0.5 })} />
          {GAUGE_FLEET.map((g) => {
            const mc = MARKER_COLORS[g.markerStatus]
            const isSel = g.id === selectedId
            return (
              <Fragment key={g.id}>
                <CircleMarker center={[g.lat, g.lng]} radius={isSel ? 14 : 10}
                  pathOptions={{ stroke: false, fillColor: mc.fill, fillOpacity: 0.22 }}
                  eventHandlers={{ click: () => onSelect(g.id) }} />
                <CircleMarker center={[g.lat, g.lng]} radius={isSel ? 7 : 5}
                  pathOptions={{ color: '#fff', weight: isSel ? 2 : 1.5, fillColor: mc.fill, fillOpacity: 1 }}
                  eventHandlers={{ click: () => onSelect(g.id) }}>
                  <LTooltip direction="top" offset={[0, -6]}>{g.id} · {g.status}</LTooltip>
                  <Popup>
                    <div style={{ fontSize: 12, minWidth: 160 }}>
                      <div style={{ fontWeight: 700, marginBottom: 3 }}>{g.name}</div>
                      <div>Status: <span style={{ fontWeight: 700, color: mc.fill }}>{g.status}</span></div>
                      <div>Battery: {g.batteryPct}%</div>
                      <div>Last reading: {g.lastReadingMinsAgo}m ago</div>
                      <Button size="sm" onClick={() => onSelect(g.id)} style={{ marginTop: 6, width: '100%' }}>
                        Load detail →
                      </Button>
                    </div>
                  </Popup>
                </CircleMarker>
              </Fragment>
            )
          })}
          <MapControls />
        </MapContainer>
      </div>
    </div>
  )
}