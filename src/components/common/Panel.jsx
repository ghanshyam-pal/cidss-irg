export function Panel({ title, action, children }) {
  return (
    <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', padding: '13px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e293b' }}>{title}</div>
        {action}
      </div>
      {children}
    </div>
  )
}

export function InfoRow({ k, v }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 5 }}>
      <span style={{ fontSize: 11, color: '#94a3b8', flexShrink: 0 }}>{k}</span>
      <span style={{ fontSize: 11.5, color: '#1e293b', fontWeight: 600, textAlign: 'right' }}>{v}</span>
    </div>
  )
}

export function StatCard({ icon, label, main, sub, color, bg }) {
  return (
    <div style={{ background: bg, borderRadius: 10, padding: '14px 18px', border: `1px solid ${color}22` }}>
      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{icon} {label}</div>
      <div style={{ fontSize: 28, fontWeight: 900, color, lineHeight: 1.1 }}>{main}</div>
      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{sub}</div>
    </div>
  )
}

export function QualPill({ label, value, color }) {
  return (
    <div style={{ textAlign: 'center', background: '#f8fafc', borderRadius: 7, padding: '6px 4px' }}>
      <div style={{ fontSize: 9.5, color: '#94a3b8', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 800, color }}>{value}</div>
    </div>
  )
}

export function UptimeStat({ label, value, color }) {
  return (
    <div style={{ textAlign: 'center', background: '#f8fafc', borderRadius: 6, padding: '5px 3px' }}>
      <div style={{ fontSize: 9, color: '#94a3b8' }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 800, color }}>{value}</div>
    </div>
  )
}