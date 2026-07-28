import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, ReferenceDot, Legend,
} from 'recharts'
import { fmt, formatAbsoluteTime } from '@/components/common/format'
import { Button } from '@/components/ui/button'

export default function GaugeDetailChart({ meta, t, sd, metric, setMetric, chartData, peakTime, rateColor }) {
  return (
    <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0', padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{meta.name}</div>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>{meta.river} · {meta.basin} Basin</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant={metric === 'level' ? 'default' : 'outline'} onClick={() => setMetric('level')}>
            Level (m)
          </Button>
          <Button size="sm" variant={metric === 'discharge' ? 'default' : 'outline'} onClick={() => setMetric('discharge')}>
            Discharge (m³/s)
          </Button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={chartData} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="timestamp" tick={{ fontSize: 10, fill: '#94a3b8' }} minTickGap={45} />
          <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} domain={['auto', 'auto']} />
          <Tooltip formatter={(v, name) => [v == null ? '—' : v, name]} contentStyle={{ fontSize: 11, borderRadius: 7 }} />

          {metric === 'level' && t && (
            <>
              <ReferenceLine y={t.alert} stroke="#eab308" strokeDasharray="4 3" label={{ value: 'Alert', fontSize: 9, fill: '#ca8a04', position: 'insideTopLeft' }} />
              <ReferenceLine y={t.minor} stroke="#f97316" strokeDasharray="4 3" label={{ value: 'Minor', fontSize: 9, fill: '#ea580c', position: 'insideTopLeft' }} />
              <ReferenceLine y={t.major} stroke="#ef4444" strokeDasharray="4 3" label={{ value: 'Major', fontSize: 9, fill: '#dc2626', position: 'insideTopLeft' }} />
              <ReferenceLine y={t.critical} stroke="#991b1b" strokeDasharray="4 3" label={{ value: 'Critical', fontSize: 9, fill: '#7f1d1d', position: 'insideTopLeft' }} />
              <ReferenceDot x={formatAbsoluteTime(sd.peak.h)} y={sd.peak.level} r={5} fill="#2563eb" stroke="#fff" strokeWidth={2}
                label={{ value: `Peak ${fmt(sd.peak.level)}m`, fontSize: 10, fill: '#2563eb', position: 'top' }} />
            </>
          )}

          <Area type="monotone" dataKey="upperSpread" stroke="none" fill="#93c5fd" fillOpacity={0.35} name="Ensemble Upper Bound" connectNulls />
          <Area type="monotone" dataKey="lowerSpread" stroke="none" fill="#2563eb" fillOpacity={0.15} name="Ensemble Lower Bound" connectNulls />
          <Line type="monotone" dataKey="observed" stroke="#1e293b" strokeWidth={2.5} dot={false} name="Observed" connectNulls />
          <Line type="monotone" dataKey="forecast" stroke="#2563eb" strokeWidth={2} strokeDasharray="4 4" dot={false} name="Ensemble Mean Forecast" connectNulls />
          <Legend verticalAlign="bottom" height={24} wrapperStyle={{ fontSize: 10 }} />
        </ComposedChart>
      </ResponsiveContainer>

      <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11.5 }}>
        <span style={{ color: '#64748b' }}>Peak: <strong style={{ color: '#1e293b' }}>{fmt(sd.peak.level)} m</strong> at {peakTime.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        <span style={{ color: '#64748b' }}>Rate of rise: <strong style={{ color: rateColor }}>{sd.rateOfRise >= 0 ? '+' : ''}{fmt(sd.rateOfRise)} m/hr</strong></span>
      </div>
    </div>
  )
}