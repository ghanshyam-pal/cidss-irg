import { Panel } from '@/components/common/Panel'
import { GAUGE_STATUS, GAUGE_FLEET } from '@/modules/GaugeManagement/FleetOperations/gaugeManagementData'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import AlertBadge from '@/components/ui/AlertBadge'

const pctColor = (p) => p >= 90 ? '#16a34a' : p >= 70 ? '#d97706' : '#dc2626'
const batColor = (p) => p >= 50 ? '#16a34a' : p >= 20 ? '#d97706' : '#dc2626'

const COLUMNS = [
  ['id', 'ID'], ['name', 'Name'], ['basin', 'Basin'], ['status', 'Status'],
  ['lastReadingMinsAgo', 'Last Reading'], ['batteryPct', 'Bat %'],
  ['completeness24h', '24h Comp.'], ['completeness7d', '7d Comp.'], ['nextCalibration', 'Cal. Due'],
]

export default function FleetTable({
  filteredFleet, paginated, selectedId, onSelect, onRaiseFault,
  tableFilter, setTableFilter, basins, tableSort, sortBy,
  tablePage, setTablePage, totalPages, onExportCsv,
}) {
  return (
    <Panel
      title={`Full Gauge Fleet — ${filteredFleet.length} of ${GAUGE_FLEET.length} stations`}
      action={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { label: 'Status', key: 'status', opts: ['All', 'ONLINE', 'DELAYED', 'OFFLINE', 'MAINTENANCE'] },
            { label: 'Basin', key: 'basin', opts: basins },
            { label: 'Battery', key: 'battery', opts: ['All', 'OK', 'Low'] },
          ].map(({ label, key, opts }) => (
            <select key={key} value={tableFilter[key]}
              onChange={(e) => { setTableFilter((f) => ({ ...f, [key]: e.target.value })); setTablePage(0) }}
              style={{ fontSize: 11, padding: '5px 8px', border: '1px solid #e2e8f0', borderRadius: 6, background: '#fff' }}>
              {opts.map((o) => <option key={o} value={o}>{label}: {o}</option>)}
            </select>
          ))}
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#64748b', cursor: 'pointer' }}>
            <input type="checkbox" checked={tableFilter.calDue} onChange={(e) => setTableFilter((f) => ({ ...f, calDue: e.target.checked }))} />
            Cal. overdue
          </label>
          <Button size="sm" variant="outline" onClick={onExportCsv}>⬇ CSV</Button>
        </div>
      }
    >
      <div style={{ overflowX: 'auto' }}>
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMNS.map(([col, label]) => (
                <TableHead key={col} style={{ fontSize: 11, cursor: 'pointer', userSelect: 'none' }} onClick={() => sortBy(col)}>
                  {label} {tableSort.col === col ? (tableSort.dir === 1 ? '▲' : '▼') : ''}
                </TableHead>
              ))}
              <TableHead style={{ fontSize: 11 }}>Tickets</TableHead>
              <TableHead style={{ fontSize: 11 }}>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((g) => (
              <TableRow key={g.id} style={{ background: g.id === selectedId ? '#eff6ff' : 'transparent', cursor: 'pointer' }} onClick={() => onSelect(g.id)}>
                <TableCell style={{ fontSize: 11, fontFamily: 'monospace', fontWeight: 700 }}>{g.id}</TableCell>
                <TableCell style={{ fontSize: 11, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.name}</TableCell>
                <TableCell style={{ fontSize: 11 }}>{g.basin}</TableCell>
                <TableCell style={{ fontSize: 11 }}><AlertBadge level={g.status} statusMap={GAUGE_STATUS} /></TableCell>
                <TableCell style={{ fontSize: 11, color: g.lastReadingMinsAgo > 60 ? '#dc2626' : '#64748b' }}>{g.lastReadingMinsAgo}m ago</TableCell>
                <TableCell style={{ fontSize: 11, fontWeight: 700, color: batColor(g.batteryPct) }}>{g.batteryPct}%</TableCell>
                <TableCell style={{ fontSize: 11, fontWeight: 700, color: pctColor(g.completeness24h) }}>{g.completeness24h}%</TableCell>
                <TableCell style={{ fontSize: 11, fontWeight: 700, color: pctColor(g.completeness7d) }}>{g.completeness7d}%</TableCell>
                <TableCell style={{ fontSize: 11, color: g.calOverdue ? '#dc2626' : '#64748b', fontWeight: g.calOverdue ? 700 : 400 }}>{g.nextCalibration}</TableCell>
                <TableCell style={{ fontSize: 11 }}>
                  {g.faultTickets.length > 0 && (
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 4, background: '#fee2e2', color: '#dc2626' }}>{g.faultTickets.length}</span>
                  )}
                </TableCell>
                <TableCell style={{ whiteSpace: 'nowrap' }}>
                  <Button size="xs" variant="outline" onClick={(e) => { e.stopPropagation(); onSelect(g.id) }} style={{ marginRight: 4 }}>View</Button>
                  <Button size="xs" variant="destructive" onClick={(e) => { e.stopPropagation(); onSelect(g.id); onRaiseFault() }}>Fault</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
        <span style={{ fontSize: 11, color: '#94a3b8' }}>Page {tablePage + 1} of {totalPages}</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant="outline" disabled={tablePage === 0} onClick={() => setTablePage((p) => p - 1)}>← Prev</Button>
          <Button size="sm" variant="outline" disabled={tablePage >= totalPages - 1} onClick={() => setTablePage((p) => p + 1)}>Next →</Button>
        </div>
      </div>
    </Panel>
  )
}