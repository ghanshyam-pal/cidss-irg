import { Button } from '@/components/ui/button'

const PRIORITY_COLOR = { Critical: '#dc2626', High: '#ea580c', Medium: '#d97706', Low: '#64748b' }
const PRIORITY_BG = { Critical: '#fee2e2', High: '#ffedd5', Medium: '#fef9c3', Low: '#f1f5f9' }

export default function FaultTicketsPanel({ openTickets, ticketsOpen, setTicketsOpen, onSelectGauge, onResolve }) {
  const criticalCount = openTickets.filter((t) => t.priority === 'Critical').length

  return (
    <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '11px 12px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setTicketsOpen((v) => !v)}>
        {ticketsOpen
          ? <>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#1e293b' }}>Fault Tickets</span>
              <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 5, background: '#fee2e2', color: '#dc2626' }}>{criticalCount} critical</span>
            </>
          : <span style={{ fontSize: 12, color: '#94a3b8', writingMode: 'vertical-rl', transform: 'rotate(180deg)', display: 'block', padding: '8px 0' }}>
              Fault Tickets ({openTickets.length})
            </span>
        }
      </div>
      {ticketsOpen && (
        <>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: 12, fontSize: 11, color: '#64748b' }}>
            <span><strong style={{ color: '#dc2626' }}>{openTickets.filter(t => t.priority === 'Critical').length}</strong> critical</span>
            <span><strong style={{ color: '#ea580c' }}>{openTickets.filter(t => t.priority === 'High').length}</strong> high</span>
            <span><strong>{openTickets.length}</strong> total</span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '6px 10px' }}>
            {openTickets.map((t) => (
              <div key={t.id} style={{ borderBottom: '1px solid #f8fafc', padding: '8px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#1e293b', cursor: 'pointer' }} onClick={() => onSelectGauge(t.gaugeId)}>{t.gaugeId}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 4, background: PRIORITY_BG[t.priority], color: PRIORITY_COLOR[t.priority] }}>{t.priority}</span>
                </div>
                <div style={{ fontSize: 10.5, color: '#64748b' }}>{t.type} · {t.daysOpen}d open</div>
                <div style={{ fontSize: 10.5, color: '#94a3b8', marginBottom: 4 }}>{t.assignedTo}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 10, fontWeight: 600, color: t.status === 'In Progress' ? '#d97706' : '#dc2626' }}>{t.status}</span>
                  <Button size="xs" variant="outline" onClick={() => onResolve(t.id)} style={{ borderColor: '#16a34a', color: '#16a34a' }}>Resolve</Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}