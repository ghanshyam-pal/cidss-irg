export default function ModalField({ label, type = 'text', options, value, onChange }) {
  const s = { width: '100%', fontSize: 12, padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: 7, marginTop: 4, boxSizing: 'border-box' }
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>{label}</label>
      {type === 'select'
        ? <select value={value} onChange={(e) => onChange(e.target.value)} style={s}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>
        : type === 'textarea'
        ? <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} style={{ ...s, resize: 'vertical' }} />
        : <input type={type} value={value} onChange={(e) => onChange(e.target.value)} style={s} />}
    </div>
  )
}