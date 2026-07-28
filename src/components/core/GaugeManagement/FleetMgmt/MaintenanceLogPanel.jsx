import { Panel } from '@/components/common/Panel'

export default function MaintenanceLogPanel({ maintLog }) {
  return (
    <Panel title="Maintenance Log">
      <div style={{ maxHeight: 360, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {maintLog.map((m) => (
          <div key={m.id} style={{ borderLeft: '3px solid #2563eb', paddingLeft: 10, paddingBottom: 8, borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#1e293b' }}>{m.type}</span>
              <span style={{ fontSize: 10.5, color: '#94a3b8' }}>{m.date}</span>
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>{m.technician}</div>
            <div style={{ fontSize: 11, color: '#374151', margin: '3px 0' }}>{m.description}</div>
            {m.partsReplaced !== 'None' && <div style={{ fontSize: 10.5, color: '#7c3aed' }}>🔩 {m.partsReplaced} replaced</div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
              <span style={{ fontSize: 10.5, color: '#94a3b8' }}>Next: {m.nextVisit}</span>
              {m.photos > 0 && <span style={{ fontSize: 10.5, color: '#2563eb' }}>📷 {m.photos} photos</span>}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}