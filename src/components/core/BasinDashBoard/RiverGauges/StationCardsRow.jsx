// import { BarChart, Bar, ResponsiveContainer } from 'recharts'
// import { ALERT_STATUS } from '@/modules/basin-dashboard/riverGauge/riverGaugeData'
// import { badge } from '@/components/common/styles'
// import { fmt } from '@/components/common/format'

// export default function StationCardsRow({ stations, selectedId, onSelect }) {
//   return (
//     <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
//       {stations.map((s) => {
//         const d = ALERT_STATUS[s.status]
//         const isSel = s.id === selectedId
//         return (
//           <div
//             key={s.id}
//             onClick={() => onSelect(s.id)}
//             style={{
//               minWidth: 192, flexShrink: 0, background: '#fff', borderRadius: 10, cursor: 'pointer',
//               border: isSel ? '2px solid #2563eb' : '1px solid #e2e8f0',
//               boxShadow: isSel ? '0 4px 14px rgba(37,99,235,0.18)' : '0 1px 4px rgba(0,0,0,0.04)',
//               padding: '12px 14px',
//             }}
//           >
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
//               <div>
//                 <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e293b', lineHeight: 1.25 }}>{s.meta.name.split(' – ')[0]}</div>
//                 <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{s.meta.basin} Basin</div>
//               </div>
//               <span style={badge(d, 10)}>{d.label}</span>
//             </div>
//             <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
//               <span style={{ fontSize: 24, fontWeight: 800, color: d.color }}>{fmt(s.sd.current)}</span>
//               <span style={{ fontSize: 11, color: '#94a3b8' }}>m</span>
//               <span style={{ fontSize: 13, marginLeft: 2 }}>{s.meta.trendHint}</span>
//             </div>
//             <div style={{ fontSize: 11, fontWeight: 600, color: s.change1h >= 0 ? '#dc2626' : '#16a34a', marginBottom: 6 }}>
//               {s.change1h >= 0 ? '+' : ''}{fmt(s.change1h)} m / 1h
//             </div>
//             <ResponsiveContainer width="100%" height={32}>
//               <BarChart data={s.sparkline}>
//                 <Bar dataKey="level" fill={d.dot} radius={[2, 2, 0, 0]} />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         )
//       })}
//       {stations.length === 0 && (
//         <div style={{ fontSize: 12, color: '#94a3b8', padding: '20px 0' }}>No stations match these filters.</div>
//       )}
//     </div>
//   )
// }

import AlertBadge from '@/components/ui/AlertBadge'
import { BarChart, Bar, ResponsiveContainer } from 'recharts'
import { ALERT_STATUS } from '@/modules/basin-dashboard/riverGauge/riverGaugeData'
// import { badge } from '@/components/common/styles'
import { fmt } from '@/components/common/format'

export default function StationCardsRow({ stations, selectedId, onSelect }) {
  return (
    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
      {stations.map((s) => {
        const d = ALERT_STATUS[s.status]
        const isSel = s.id === selectedId
        return (
          <div
            key={s.id}
            onClick={() => onSelect(s.id)}
            style={{
              minWidth: 192, flexShrink: 0, background: '#fff', borderRadius: 10, cursor: 'pointer',
              border: isSel ? '2px solid #2563eb' : '1px solid #e2e8f0',
              boxShadow: isSel ? '0 4px 14px rgba(37,99,235,0.18)' : '0 1px 4px rgba(0,0,0,0.04)',
              padding: '12px 14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e293b', lineHeight: 1.25 }}>{s.meta.name.split(' – ')[0]}</div>
                <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{s.meta.basin} Basin</div>
              </div>
              <AlertBadge level={s.status} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
              <span style={{ fontSize: 24, fontWeight: 800, color: d.color }}>{fmt(s.sd.current)}</span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>m</span>
              <span style={{ fontSize: 13, marginLeft: 2 }}>{s.meta.trendHint}</span>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: s.change1h >= 0 ? '#dc2626' : '#16a34a', marginBottom: 6 }}>
              {s.change1h >= 0 ? '+' : ''}{fmt(s.change1h)} m / 1h
            </div>
            <ResponsiveContainer width="100%" height={32}>
              <BarChart data={s.sparkline}>
                <Bar dataKey="level" fill={d.dot} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )
      })}
      {stations.length === 0 && (
        <div style={{ fontSize: 12, color: '#94a3b8', padding: '20px 0' }}>No stations match these filters.</div>
      )}
    </div>
  )
}