import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Panel } from '@/components/common/Panel'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'

export default function QualityChartPanel({ qualChart, qualFlags }) {
  return (
    <Panel title="Data Quality — Last 30 Days">
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={qualChart} margin={{ left: -16, right: 4, top: 2, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="label" tick={false} />
          <YAxis tick={{ fontSize: 9, fill: '#94a3b8' }} />
          <Tooltip contentStyle={{ fontSize: 10, borderRadius: 7 }} labelFormatter={(l) => l} formatter={(v, n) => [v, n]} />
          <Bar dataKey="expected" fill="#e2e8f0" radius={[2, 2, 0, 0]} name="Expected" />
          <Bar dataKey="good" fill="#3b82f6" radius={[0, 0, 0, 0]} name="Received (good)" stackId="a" />
          <Bar dataKey="flagged" fill="#ef4444" radius={[2, 2, 0, 0]} name="Flagged" stackId="a" />
        </BarChart>
      </ResponsiveContainer>

      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', margin: '8px 0 5px' }}>Recent Quality Flags</div>
      <div style={{ maxHeight: 130, overflowY: 'auto' }}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead style={{ fontSize: 10 }}>Time</TableHead>
              <TableHead style={{ fontSize: 10 }}>Value</TableHead>
              <TableHead style={{ fontSize: 10 }}>Reason</TableHead>
              <TableHead style={{ fontSize: 10 }}>Decision</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {qualFlags.slice(0, 8).map((f) => (
              <TableRow key={f.id}>
                <TableCell style={{ fontSize: 10.5, fontFamily: 'monospace' }}>{f.timestamp}</TableCell>
                <TableCell style={{ fontSize: 10.5, fontFamily: 'monospace' }}>{f.value}m</TableCell>
                <TableCell style={{ fontSize: 10.5, color: '#64748b', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={f.reason}>
                  {f.reason}
                </TableCell>
                <TableCell style={{ fontSize: 10.5 }}>
                  {!f.reviewed ? <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Pending</span>
                    : f.accepted ? <span style={{ color: '#16a34a', fontWeight: 700 }}>✓ Accepted</span>
                    : <span style={{ color: '#dc2626', fontWeight: 700 }}>✕ Rejected</span>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Panel>
  )
}