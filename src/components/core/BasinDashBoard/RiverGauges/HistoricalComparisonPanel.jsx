import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Panel, InfoRow } from '@/components/common/Panel'
import { fmt } from '@/components/common/format'
import { NOW } from '@/modules/basin-dashboard/riverGauge/riverGaugeData'

export default function HistoricalComparisonPanel({ historical }) {
  const chartData = historical.last30ThisYear.map((d, i) => ({
    day: d.day,
    thisYear: d.level,
    lastYear: historical.last30LastYear[i].level,
  }))

  return (
    <Panel title="Historical Comparison">
      <InfoRow k="Same date last year" v={`${fmt(historical.sameDateLastYear)} m`} />
      <InfoRow k={`Seasonal avg (${historical.season})`} v={`${fmt(historical.seasonalAvg)} m`} />
      <InfoRow k="All-time record" v={`${fmt(historical.allTimeRecord)} m (${historical.recordDate})`} />
      <div style={{ margin: '8px 0', padding: '7px 10px', background: '#eff6ff', borderRadius: 7, fontSize: 11.5, color: '#1d4ed8', fontWeight: 600 }}>
        Currently at the {historical.percentile}th percentile for {NOW.toLocaleString('en-GB', { month: 'long' })}
      </div>
      <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>This year vs last year — last 30 days</div>
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={chartData}>
          <XAxis dataKey="day" tick={false} />
          <YAxis tick={{ fontSize: 9, fill: '#94a3b8' }} width={28} />
          <Tooltip contentStyle={{ fontSize: 10, borderRadius: 6 }} />
          <Bar dataKey="lastYear" fill="#94a3b8" radius={[2, 2, 0, 0]} name="Last year" />
          <Bar dataKey="thisYear" fill="#2563eb" radius={[2, 2, 0, 0]} name="This year" />
        </BarChart>
      </ResponsiveContainer>
    </Panel>
  )
}