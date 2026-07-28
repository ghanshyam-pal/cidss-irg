import { Panel, InfoRow } from '@/components/common/Panel'
import { fmt } from '@/components/common/format'
import { NOW } from '@/modules/basin-dashboard/riverGauge/riverGaugeData'

export default function LiveReadingsPanel({ sd, statusD, readings, maxToday, minToday, rateColor }) {
  return (
    <Panel title="Live Readings">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: '#94a3b8' }}>Current ({NOW.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} LKT)</span>
        <span style={{ fontSize: 20, fontWeight: 800, color: statusD.color }}>{fmt(sd.current)} m</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 4, marginBottom: 8 }}>
        {Object.entries(readings).map(([k, v]) => (
          <div key={k} style={{ textAlign: 'center', background: '#f8fafc', borderRadius: 6, padding: '5px 2px' }}>
            <div style={{ fontSize: 9, color: '#94a3b8' }}>{k} ago</div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1e293b' }}>{fmt(v)}</div>
          </div>
        ))}
      </div>
      <InfoRow k="Max today" v={`${fmt(maxToday.observed)} m @ ${new Date(NOW.getTime() + maxToday.h * 3600000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`} />
      <InfoRow k="Min today" v={`${fmt(minToday.observed)} m @ ${new Date(NOW.getTime() + minToday.h * 3600000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 11.5, color: '#64748b' }}>Rate of rise</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: rateColor }}>{sd.rateOfRise >= 0 ? '+' : ''}{fmt(sd.rateOfRise)} m/hr</span>
      </div>
    </Panel>
  )
}