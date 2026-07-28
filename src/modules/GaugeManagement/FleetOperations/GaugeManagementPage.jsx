import { useState, useMemo } from 'react'
import {
  GAUGE_FLEET, ALL_FAULT_TICKETS, GAUGE_STATUS, computeFleetStats,
  generateTransmissionHeatmap, generateQualityChart, generateQualityFlags,
  generateMaintenanceLog, TECHNICIANS,
} from './gaugeManagementData'
import FleetSummaryBar from '@/components/core/GaugeManagement/FleetMgmt/FleetSummaryBar'
import OperationalHealthMap from '@/components/core/GaugeManagement/FleetMgmt/OperationalHealthMap'
import GaugeDetailPanel from '@/components/core/GaugeManagement/FleetMgmt/GaugeDetailPanel'
import TransmissionHeatmap from '@/components/core/GaugeManagement/FleetMgmt/TransmissionHeatmap'
import QualityChartPanel from '@/components/core/GaugeManagement/FleetMgmt/QualityChartPanel'
import MaintenanceLogPanel from '@/components/core/GaugeManagement/FleetMgmt/MaintenanceLogPanel'
import FleetTable from '@/components/core/GaugeManagement/FleetMgmt/FleetTable'
import FaultTicketsPanel from '@/components/core/GaugeManagement/FleetMgmt/FaultTicketsPanel'
import AddMaintenanceDialog from '@/components/core/GaugeManagement/FleetMgmt/AddMaintenanceDialog'
import RaiseFaultDialog from '@/components/core/GaugeManagement/FleetMgmt/RaiseFaultDialog'

export default function GaugeManagementPage() {
  const [selectedId, setSelectedId] = useState('G001')
  const [tableFilter, setTableFilter] = useState({ status: 'All', basin: 'All', battery: 'All', calDue: false })
  const [tableSort, setTableSort] = useState({ col: 'id', dir: 1 })
  const [tablePage, setTablePage] = useState(0)
  const [ticketsOpen, setTicketsOpen] = useState(true)
  const [showMaintModal, setShowMaintModal] = useState(false)
  const [showFaultModal, setShowFaultModal] = useState(false)
  const [maintForm, setMaintForm] = useState({ date: '', type: 'Routine Inspection', technician: TECHNICIANS[0], notes: '', nextVisit: '' })
  const [faultForm, setFaultForm] = useState({ description: '', priority: 'High' })
  const [adminMsg, setAdminMsg] = useState('')

  const fleet = useMemo(() => computeFleetStats(), [])
  const gauge = useMemo(() => GAUGE_FLEET.find((g) => g.id === selectedId), [selectedId])
  const heatmap = useMemo(() => generateTransmissionHeatmap(selectedId), [selectedId])
  const qualChart = useMemo(() => generateQualityChart(selectedId), [selectedId])
  const qualFlags = useMemo(() => generateQualityFlags(selectedId), [selectedId])
  const maintLog = useMemo(() => generateMaintenanceLog(selectedId), [selectedId])

  const openTickets = ALL_FAULT_TICKETS
  const basins = ['All', ...new Set(GAUGE_FLEET.map((g) => g.basin))]

  const filteredFleet = useMemo(() => {
    let list = GAUGE_FLEET.filter((g) =>
      (tableFilter.status === 'All' || g.status === tableFilter.status) &&
      (tableFilter.basin === 'All' || g.basin === tableFilter.basin) &&
      (tableFilter.battery === 'All' || (tableFilter.battery === 'Low' && g.batteryPct < 20) || (tableFilter.battery === 'OK' && g.batteryPct >= 20)) &&
      (!tableFilter.calDue || g.calOverdue)
    )
    const col = tableSort.col
    list = [...list].sort((a, b) => {
      const av = a[col]; const bv = b[col]
      if (av == null) return 1; if (bv == null) return -1
      return (av < bv ? -1 : av > bv ? 1 : 0) * tableSort.dir
    })
    return list
  }, [tableFilter, tableSort])

  const PAGE_SIZE = 10
  const paginated = filteredFleet.slice(tablePage * PAGE_SIZE, (tablePage + 1) * PAGE_SIZE)
  const totalPages = Math.ceil(filteredFleet.length / PAGE_SIZE)

  const sortBy = (col) => setTableSort((s) => ({ col, dir: s.col === col ? -s.dir : 1 }))
  const adminAction = (msg) => { setAdminMsg(msg); setTimeout(() => setAdminMsg(''), 3000) }

  const exportCSV = () => {
    const hdr = 'ID,Name,Basin,River,Status,Last Reading,Battery %,24h Completeness,Cal Due,Open Tickets\n'
    const rows = filteredFleet.map((g) =>
      `${g.id},"${g.name}",${g.basin},${g.river},${g.status},${g.lastReading.toISOString()},${g.batteryPct},${g.completeness24h},${g.nextCalibration},${g.faultTickets.length}`
    ).join('\n')
    const blob = new Blob([hdr + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'gauge-fleet.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ background: '#f0f4f8', minHeight: '100%', fontFamily: 'inherit' }}>
      <FleetSummaryBar fleet={fleet} />

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 14 }}>
          <OperationalHealthMap selectedId={selectedId} onSelect={setSelectedId} />
          <div>
            <GaugeDetailPanel
              gauge={gauge}
              onCopyCoords={() => { navigator.clipboard?.writeText?.(`${gauge.lat}, ${gauge.lng}`); adminAction('Coordinates copied!') }}
              onAdminAction={adminAction}
              onOpenMaintModal={() => setShowMaintModal(true)}
              onOpenFaultModal={() => setShowFaultModal(true)}
            />
            {adminMsg && <div style={{ marginTop: 8, fontSize: 11, color: '#16a34a', fontWeight: 700 }}>✓ {adminMsg}</div>}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 0.9fr', gap: 14 }}>
          <TransmissionHeatmap heatmap={heatmap} />
          <QualityChartPanel qualChart={qualChart} qualFlags={qualFlags} />
          <MaintenanceLogPanel maintLog={maintLog} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: ticketsOpen ? '1fr 340px' : '1fr 36px', gap: 14, transition: 'grid-template-columns .2s' }}>
          <FleetTable
            filteredFleet={filteredFleet}
            paginated={paginated}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onRaiseFault={() => setShowFaultModal(true)}
            tableFilter={tableFilter}
            setTableFilter={setTableFilter}
            basins={basins}
            tableSort={tableSort}
            sortBy={sortBy}
            tablePage={tablePage}
            setTablePage={setTablePage}
            totalPages={totalPages}
            onExportCsv={exportCSV}
          />
          <FaultTicketsPanel
            openTickets={openTickets}
            ticketsOpen={ticketsOpen}
            setTicketsOpen={setTicketsOpen}
            onSelectGauge={setSelectedId}
            onResolve={(id) => adminAction(`Ticket ${id} marked Resolved`)}
          />
        </div>
      </div>

      <AddMaintenanceDialog
        isOpen={showMaintModal}
        onClose={() => setShowMaintModal(false)}
        gauge={gauge}
        form={maintForm}
        setForm={setMaintForm}
        onSave={() => { adminAction(`Maintenance record saved for ${gauge?.id}`); setShowMaintModal(false) }}
      />
      <RaiseFaultDialog
        isOpen={showFaultModal}
        onClose={() => setShowFaultModal(false)}
        gauge={gauge}
        form={faultForm}
        setForm={setFaultForm}
        onSubmit={() => { adminAction(`Fault ticket raised for ${gauge?.id} [${faultForm.priority}]`); setShowFaultModal(false) }}
      />
    </div>
  )
}