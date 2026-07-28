import { Panel } from '@/components/common/Panel'
import { fmt } from '@/components/common/format'
import { ALERT_STATUS } from '@/modules/basin-dashboard/riverGauge/riverGaugeData'

function NeighborRow({ n }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: '4px 8px', borderRadius: 5, marginBottom: 4, alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#334155' }}>{n.name.split(' — ')[1] || n.name}</div>
        <div style={{ fontSize: 9, color: '#94a3b8' }}>{n.distanceKm} km away</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: ALERT_STATUS[n.status].color }}>{fmt(n.level)}m</div>
        <div style={{ fontSize: 8, fontWeight: 800, color: ALERT_STATUS[n.status].color }}>{n.status}</div>
      </div>
    </div>
  )
}

export default function HydraulicContextPanel({ neighbors }) {
  return (
    <Panel title="Hydraulic Context Network">
      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>Upstream Stations</div>
      {neighbors.upstream.map((n) => <NeighborRow key={n.id} n={n} />)}
      <div style={{ height: 1, background: '#e2e8f0', margin: '8px 0' }} />
      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>Downstream Stations</div>
      {neighbors.downstream.map((n) => <NeighborRow key={n.id} n={n} />)}
    </Panel>
  )
}