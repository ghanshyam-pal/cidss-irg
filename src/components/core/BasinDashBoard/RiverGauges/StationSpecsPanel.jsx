import { Panel, InfoRow } from '@/components/common/Panel'

export default function StationSpecsPanel({ meta }) {
  return (
    <Panel title="Station Technical Specifications & Infrastructure Metadata">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px 32px', padding: '4px 0' }}>
        <div>
          <InfoRow k="Station ID" v={meta.id} />
          <InfoRow k="Official Name" v={meta.officialName} />
          <InfoRow k="River / Basin" v={`${meta.river} · ${meta.basin}`} />
          <InfoRow k="Coordinates" v={`${meta.lat.toFixed(4)}, ${meta.lng.toFixed(4)}`} />
        </div>
        <div>
          <InfoRow k="Elevation" v={`${meta.elevation} m MSL`} />
          <InfoRow k="Catchment Area" v={`${meta.catchmentArea.toLocaleString()} km²`} />
          <InfoRow k="Gauge Zero (datum)" v={`${meta.gaugeZero.toFixed(1)} m MSL`} />
          <InfoRow k="Sensor Type" v={meta.sensorType} />
        </div>
        <div>
          <InfoRow k="Last Calibration" v={meta.lastCalibration} />
          <InfoRow k="Data Source" v={meta.dataSource} />
          <InfoRow k="Responsible Division" v={meta.officer.div} />
          <InfoRow k="Field Officer" v={`${meta.officer.name} · ${meta.officer.phone}`} />
        </div>
      </div>
    </Panel>
  )
}