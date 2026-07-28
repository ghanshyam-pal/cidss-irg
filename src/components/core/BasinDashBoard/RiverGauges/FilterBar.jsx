export default function FilterBar({
  search, setSearch,
  basinFilter, setBasinFilter, basinNames,
  statusFilter, setStatusFilter,
  sortBy, setSortBy,
  activeCount, totalCount,
}) {
  return (
    <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '12px 24px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="🔍 Search station by name..."
        style={{ fontSize: 12, padding: '7px 12px', border: '1px solid #e2e8f0', borderRadius: 7, width: 220 }}
      />
      <select value={basinFilter} onChange={(e) => setBasinFilter(e.target.value)} style={{ fontSize: 12, fontWeight: 600, padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 7, background: '#fff' }}>
        {basinNames.map((b) => <option key={b} value={b}>{b}</option>)}
      </select>
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ fontSize: 12, fontWeight: 600, padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 7, background: '#fff' }}>
        {['All', 'Alert', 'Flood'].map((s) => (
          <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s === 'Flood' ? 'Flood Only' : 'Alert Only'}</option>
        ))}
      </select>
      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ fontSize: 12, fontWeight: 600, padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 7, background: '#fff' }}>
        <option value="level">Sort: Level (high → low)</option>
        <option value="name">Sort: Name</option>
        <option value="basin">Sort: Basin</option>
      </select>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 12, color: '#64748b' }}>Active / Alert stations</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#fff', background: '#dc2626', borderRadius: 12, padding: '3px 11px' }}>{activeCount} / {totalCount}</span>
      </div>
    </div>
  )
}