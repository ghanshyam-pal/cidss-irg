export function badge(d, size = 11) {
  return {
    fontSize: size, fontWeight: 700, padding: '2px 7px', borderRadius: 5,
    background: d.bg, color: d.color, display: 'inline-flex', alignItems: 'center', gap: 4,
  }
}

export function toggleBtn(active) {
  return {
    fontSize: 11.5, fontWeight: 600, padding: '5px 10px', borderRadius: 6,
    cursor: 'pointer', border: '1px solid #e2e8f0',
    background: active ? '#2563eb' : '#fff',
    color: active ? '#fff' : '#475569',
  }
}