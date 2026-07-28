import { Panel } from '@/components/common/Panel'
import { fmt } from '@/components/common/format'


import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'

export default function BreachLogPanel({ breachLog, selectedId }) {
  const exportCsv = () => {
    const header = 'Date,Time Breached,Level at Breach (m),Peak Level (m),Duration Above Threshold (h),Alert Level Reached,Authorised By\n'
    const rows = breachLog.map((b) =>
      `${b.date},${b.timeBreached},${b.levelAtBreach},${b.peakLevel},${b.durationHrs},${b.alertLevel},${b.authorisedBy}`
    ).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `breach-log-${selectedId}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Panel
      title="Recent Threshold Breaches (30 Days)"
      extra={<Button size="xs" variant="ghost" onClick={exportCsv}>CSV ⬇️</Button>}
    >
      <div style={{ overflowY: 'auto', maxHeight: 180 }}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead style={{ fontSize: 11 }}>Date/Time</TableHead>
              <TableHead style={{ fontSize: 11 }}>Alert Level</TableHead>
              <TableHead style={{ fontSize: 11 }}>Level / Peak</TableHead>
              <TableHead style={{ fontSize: 11 }}>Duration</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {breachLog.map((b) => (
              <TableRow key={b.id}>
                <TableCell style={{ fontSize: 11 }}>
                  <strong>{b.date}</strong> <span style={{ color: '#94a3b8' }}>{b.timeBreached}</span>
                </TableCell>
                <TableCell style={{ fontSize: 11 }}>
                  <span style={{ fontWeight: 600, color: b.alertLevel === 'Critical' || b.alertLevel === 'Major Flood' ? '#dc2626' : '#d97706' }}>
                    {b.alertLevel}
                  </span>
                </TableCell>
                <TableCell style={{ fontSize: 11 }}>
                  {fmt(b.levelAtBreach)}m / <strong style={{ color: '#1e293b' }}>{fmt(b.peakLevel)}m</strong>
                </TableCell>
                <TableCell style={{ fontSize: 11 }}>{b.durationHrs} hrs</TableCell>
              </TableRow>
            ))}
            {breachLog.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} style={{ color: '#94a3b8', padding: 10, textAlign: 'center' }}>
                  No breaches recorded this month.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Panel>
  )
}