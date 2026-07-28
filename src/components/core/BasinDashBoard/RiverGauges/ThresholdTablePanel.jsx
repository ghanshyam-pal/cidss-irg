import { Panel } from '@/components/common/Panel'

export default function ThresholdTablePanel({ t, sd }) {
  return (
    <Panel title="Threshold Table">
      {t ? ['alert', 'minor', 'major', 'critical'].map((key) => {
        const val = t[key]
        const diff = +(sd.current - val).toFixed(2)
        const labelMap = { alert: 'Alert', minor: 'Minor Flood', major: 'Major Flood', critical: 'Critical' }
        return (
          <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, color: '#374151', fontWeight: 600 }}>{labelMap[key]}</span>
            <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#64748b' }}>{val.toFixed(2)} m</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: diff >= 0 ? '#dc2626' : '#16a34a' }}>
              {diff >= 0 ? `${Math.abs(diff).toFixed(2)}m above` : `${Math.abs(diff).toFixed(2)}m below`}
            </span>
          </div>
        )
      }) : <div style={{ fontSize: 11.5, color: '#94a3b8' }}>No threshold data available for this station item.</div>}
    </Panel>
  )
}