import { Panel, InfoRow, QualPill } from '@/components/common/Panel'
import { GAUGE_STATUS } from '@/modules/GaugeManagement/FleetOperations/gaugeManagementData'
import { Button } from '@/components/ui/button'
import AlertBadge from '@/components/ui/AlertBadge'

const fmt2 = (n) => typeof n === 'number' ? n.toFixed(2) : '—'
const pctColor = (p) => p >= 90 ? '#16a34a' : p >= 70 ? '#d97706' : '#dc2626'
const batColor = (p) => p >= 50 ? '#16a34a' : p >= 20 ? '#d97706' : '#dc2626'

export default function GaugeDetailPanel({ gauge, onCopyCoords, onAdminAction, onOpenMaintModal, onOpenFaultModal }) {
  if (!gauge) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', maxHeight: 470 }}>

      <Panel title={`${gauge.id} — ${gauge.name.split(' — ')[0]}`}>
        <InfoRow k="Official name" v={gauge.officialName} />
        <InfoRow k="River / Basin" v={`${gauge.river} · ${gauge.basin}`} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>GPS</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#1e293b', fontFamily: 'monospace', cursor: 'pointer' }} onClick={onCopyCoords}>
            {gauge.lat}, {gauge.lng} 📋
          </span>
        </div>
        <InfoRow k="Elevation" v={`${gauge.elevation} m MSL`} />
        <InfoRow k="Installed" v={gauge.installDate} />
        <InfoRow k="Sensor" v={`${gauge.sensorMake} ${gauge.sensorModel}`} />
        <InfoRow k="Division" v={gauge.division} />
        <InfoRow k="Field Officer" v={`${gauge.officer} · ${gauge.phone}`} />
      </Panel>

      <Panel title="Live Status">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#1e293b' }}>Transmission</span>
          <AlertBadge level={gauge.status} statusMap={GAUGE_STATUS} />
        </div>
        <InfoRow k="Last reading" v={`${gauge.lastReadingMinsAgo} min ago`} />
        <InfoRow k="Tx interval" v={`Every ${gauge.expectedInterval} min`} />
        <InfoRow k="Missed (consecutive)" v={gauge.consecutiveMissed === 0 ? '—' : gauge.consecutiveMissed} />
        {gauge.signalStrength != null && <InfoRow k="Signal strength" v={`${gauge.signalStrength} dBm`} />}
        <InfoRow k="Battery" v={
          <span style={{ fontWeight: 700, color: batColor(gauge.batteryPct) }}>
            {gauge.batteryVoltage}V · {gauge.batteryPct}% ({gauge.batteryTrend.toLowerCase()})
          </span>
        } />
        {gauge.solarStatus && <InfoRow k="Solar panel" v={gauge.solarStatus} />}
        {gauge.predictedFailureDays && (
          <div style={{ marginTop: 6, padding: '6px 10px', background: '#fef9c3', borderRadius: 6, fontSize: 11.5, color: '#92400e', fontWeight: 600 }}>
            ⚡ ML: Predicted failure in ~{gauge.predictedFailureDays} days based on battery drain rate
          </div>
        )}
      </Panel>

      <Panel title="Data Quality">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <QualPill label="24h completeness" value={`${gauge.completeness24h}%`} color={pctColor(gauge.completeness24h)} />
          <QualPill label="7-day completeness" value={`${gauge.completeness7d}%`} color={pctColor(gauge.completeness7d)} />
        </div>
        <InfoRow k="Outliers" v={gauge.outlierCount} />
        <InfoRow k="Frozen values" v={gauge.frozenCount} />
        <InfoRow k="Spike flags" v={gauge.spikeCount} />
        <InfoRow k="Anomaly score (ML)" v={
          <span style={{ fontWeight: 700, color: gauge.anomalyScore > 0.7 ? '#dc2626' : gauge.anomalyScore > 0.4 ? '#d97706' : '#16a34a' }}>
            {gauge.anomalyScore} {gauge.anomalyScore > 0.7 ? '⚠' : ''}
          </span>
        } />
        {gauge.missingGaps.map((g2, i) => (
          <div key={i} style={{ fontSize: 11, color: '#dc2626', marginTop: 2 }}>
            Gap: {g2.startHoursAgo}h ago · {g2.durationH}h duration
          </div>
        ))}
      </Panel>

      <Panel title="Calibration">
        <InfoRow k="Last calibration" v={gauge.lastCalibration} />
        <InfoRow k="Next due" v={
          <span style={{ fontWeight: 700, color: gauge.calOverdue ? '#dc2626' : '#16a34a' }}>
            {gauge.nextCalibration} {gauge.calOverdue ? '⚠ OVERDUE' : ''}
          </span>
        } />
        <InfoRow k="Certificate ref" v={gauge.calRef} />
        <InfoRow k="Drift (mm)" v={fmt2(gauge.driftMm)} />
        <InfoRow k="Calibrated by" v={gauge.calibratedBy} />
        <div style={{ marginTop: 8, fontSize: 11, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>Last 5 calibrations</div>
        {gauge.calibrationHistory.map((c, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, marginBottom: 3, color: '#64748b' }}>
            <span>{c.date}</span><span>{c.tech}</span><span style={{ fontFamily: 'monospace' }}>{c.drift > 0 ? '+' : ''}{c.drift}mm</span><span style={{ color: '#94a3b8' }}>{c.ref}</span>
          </div>
        ))}
      </Panel>

      <Panel title="Admin Actions">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <Button size="sm" variant="secondary" onClick={() => onAdminAction(`${gauge.id} marked as Under Maintenance`)}>🔧 Mark Maintenance</Button>
          <Button size="sm" variant="destructive" onClick={() => onAdminAction(`${gauge.id} decommissioned`)}>🚫 Decommission</Button>
          <Button size="sm" variant="outline" onClick={() => onAdminAction(`Manual poll triggered for ${gauge.id}`)}>🔄 Force Re-fetch</Button>
          <Button size="sm" variant="ghost" onClick={() => onAdminAction('Override mode — select reading in quality flags table')}>✏️ Override Reading</Button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <Button style={{ flex: 1 }} onClick={onOpenMaintModal}>+ Add Maintenance Record</Button>
          <Button style={{ flex: 1 }} variant="outline" onClick={onOpenFaultModal}>⚠ Raise Fault Report</Button>
        </div>
      </Panel>
    </div>
  )
}