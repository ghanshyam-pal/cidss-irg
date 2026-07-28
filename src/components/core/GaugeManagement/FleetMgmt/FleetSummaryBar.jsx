import { StatCard } from '@/components/common/Panel'

export default function FleetSummaryBar({ fleet }) {
  return (
    <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '14px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <StatCard
          icon="📡" label="Total Gauges"
          main={`${fleet.total}`}
          sub={`${fleet.active} active · ${fleet.offline} offline`}
          color={fleet.offline > 3 ? '#dc2626' : fleet.offline > 0 ? '#d97706' : '#16a34a'}
          bg={fleet.offline > 3 ? '#fee2e2' : fleet.offline > 0 ? '#fef9c3' : '#dcfce7'}
        />
        <StatCard
          icon="📶" label="Transmission Health"
          main={`${fleet.transmissionHealth}%`}
          sub="last 1 hour on schedule"
          color={fleet.transmissionHealth < 80 ? '#dc2626' : fleet.transmissionHealth < 90 ? '#d97706' : '#16a34a'}
          bg={fleet.transmissionHealth < 80 ? '#fee2e2' : fleet.transmissionHealth < 90 ? '#fef9c3' : '#dcfce7'}
        />
        <StatCard
          icon="🔋" label="Battery Status"
          main={`${fleet.lowBattery}`}
          sub="gauges below 20% battery"
          color={fleet.lowBattery > 3 ? '#dc2626' : fleet.lowBattery > 0 ? '#d97706' : '#16a34a'}
          bg={fleet.lowBattery > 3 ? '#fee2e2' : fleet.lowBattery > 0 ? '#fef9c3' : '#dcfce7'}
        />
        <StatCard
          icon="🔧" label="Calibration Due"
          main={`${fleet.calOverdue}`}
          sub="gauges overdue this month"
          color={fleet.calOverdue > 5 ? '#dc2626' : fleet.calOverdue > 0 ? '#d97706' : '#16a34a'}
          bg={fleet.calOverdue > 5 ? '#fee2e2' : fleet.calOverdue > 0 ? '#fef9c3' : '#dcfce7'}
        />
      </div>
    </div>
  )
}