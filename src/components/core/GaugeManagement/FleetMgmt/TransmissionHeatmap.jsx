import { Panel, UptimeStat } from '@/components/common/Panel'
import { NOW } from '@/modules/GaugeManagement/FleetOperations/gaugeManagementData'

const HEATMAP_COLORS = { OK: '#22c55e', LATE: '#eab308', MISSING: '#ef4444' }
const pctColor = (p) => p >= 90 ? '#16a34a' : p >= 70 ? '#d97706' : '#dc2626'

export default function TransmissionHeatmap({ heatmap }) {
  const heatDays = [...new Set(heatmap.map((c) => c.day))].sort((a, b) => a - b)

  const ok30 = heatmap.filter((c) => c.state === 'OK').length
  const uptime30 = Math.round((ok30 / heatmap.length) * 100)
  const hm7 = heatmap.filter((c) => c.day >= 23)
  const uptime7 = Math.round((hm7.filter((c) => c.state === 'OK').length / hm7.length) * 100)

  let longestOutage = 0, currentRun = 0
  heatmap.forEach((c) => {
    if (c.state === 'MISSING') { currentRun++; longestOutage = Math.max(longestOutage, currentRun) }
    else currentRun = 0
  })

  return (
    <Panel title="Transmission Timeline — Last 30 Days">
      <div style={{ display: 'flex', gap: 4, fontSize: 10, color: '#94a3b8', marginBottom: 8 }}>
        {['OK', 'LATE', 'MISSING'].map((s) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: HEATMAP_COLORS[s], display: 'inline-block' }} />
            <span>{s}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 1, marginBottom: 2, paddingLeft: 28 }}>
        {[0, 6, 12, 18, 23].map((h) => (
          <span key={h} style={{ fontSize: 8.5, color: '#94a3b8', flex: '6', textAlign: 'left' }}>
            {String(h).padStart(2, '0')}h
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {heatDays.map((day) => {
          const dayCells = heatmap.filter((c) => c.day === day)
          const daysAgo = 29 - day
          const d = new Date(NOW.getTime() - daysAgo * 86400000)
          return (
            <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <span style={{ width: 26, fontSize: 8.5, color: '#94a3b8', textAlign: 'right', marginRight: 2, flexShrink: 0 }}>
                {d.getDate()}/{d.getMonth() + 1}
              </span>
              {dayCells.map((c) => (
                <div
                  key={c.hour}
                  title={`${d.toLocaleDateString('en-GB')} ${String(c.hour).padStart(2, '0')}:00 — ${c.state}`}
                  style={{ flex: 1, height: 9, borderRadius: 1.5, background: HEATMAP_COLORS[c.state], cursor: 'default', opacity: 0.88 }}
                />
              ))}
            </div>
          )
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 12 }}>
        <UptimeStat label="7-day" value={`${uptime7}%`} color={pctColor(uptime7)} />
        <UptimeStat label="30-day" value={`${uptime30}%`} color={pctColor(uptime30)} />
        <UptimeStat label="Longest outage" value={`${longestOutage}h`} color={longestOutage > 24 ? '#dc2626' : '#d97706'} />
        <UptimeStat label="Missed total" value={heatmap.filter((c) => c.state === 'MISSING').length} color="#64748b" />
      </div>
    </Panel>
  )
}