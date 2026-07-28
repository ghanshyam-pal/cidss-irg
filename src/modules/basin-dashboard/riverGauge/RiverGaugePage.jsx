import { useState, useMemo } from 'react'
import {
  STATION_IDS, STATION_META, THRESHOLDS, ALERT_STATUS,
  classify, generateSeries, readingsAt, generateHistorical,
  generateBreachLog, generateNeighbors, NOW,
} from './riverGaugeData'
import { formatAbsoluteTime } from '@/components/common/format'
import FilterBar from '@/components/core/BasinDashBoard/RiverGauges/FilterBar'
import StationCardsRow from '@/components/core/BasinDashBoard/RiverGauges/StationCardsRow'
import GaugeDetailChart from '@/components/core/BasinDashBoard/RiverGauges/GaugeDetailChart'
import LiveReadingsPanel from '@/components/core/BasinDashBoard/RiverGauges/LiveReadingsPanel'
import ThresholdTablePanel from '@/components/core/BasinDashBoard/RiverGauges/ThresholdTablePanel'
import HistoricalComparisonPanel from '@/components/core/BasinDashBoard/RiverGauges/HistoricalComparisonPanel'
import BreachLogPanel from '@/components/core/BasinDashBoard/RiverGauges/BreachLogPanel'
import HydraulicContextPanel from '@/components/core/BasinDashBoard/RiverGauges/HydraulicContextPanel'
import StationSpecsPanel from '@/components/core/BasinDashBoard/RiverGauges/StationSpecsPanel'

export default function RiverGaugePage() {
  const [search, setSearch] = useState('')
  const [basinFilter, setBasinFilter] = useState('All Basins')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState('level')
  const [selectedId, setSelectedId] = useState('G01')
  const [zoomHrs, setZoomHrs] = useState(72)
  const [metric, setMetric] = useState('level')
  const [customHrs, setCustomHrs] = useState(72)
  const [showCustom, setShowCustom] = useState(false)

  const allStations = useMemo(() => STATION_IDS.map((id) => {
    const meta = STATION_META[id]
    const t = THRESHOLDS[id]
    const sd = generateSeries(id)
    const status = classify(meta.baseLevel, t)
    const change1h = +(sd.current - readingsAt(sd, 1)).toFixed(2)
    const sparkline = sd.series.slice(-6).map((p) => ({ h: p.h, level: p.observed }))
    return { id, meta, t, sd, status, change1h, sparkline }
  }), [])

  const basinNames = ['All Basins', ...new Set(allStations.map((s) => s.meta.basin))]

  const filteredStations = useMemo(() => {
    let list = allStations.filter((s) =>
      (search === '' || s.meta.name.toLowerCase().includes(search.toLowerCase())) &&
      (basinFilter === 'All Basins' || s.meta.basin === basinFilter) &&
      (statusFilter === 'All' ||
        (statusFilter === 'Alert' && s.status === 'ALERT') ||
        (statusFilter === 'Flood' && ['MINOR_FLOOD', 'MAJOR_FLOOD', 'CRITICAL'].includes(s.status)))
    )
    list = [...list].sort((a, b) => {
      if (sortBy === 'level') return b.sd.current - a.sd.current
      if (sortBy === 'name') return a.meta.name.localeCompare(b.meta.name)
      if (sortBy === 'basin') return a.meta.basin.localeCompare(b.meta.basin)
      return 0
    })
    return list
  }, [allStations, search, basinFilter, statusFilter, sortBy])

  const activeCount = allStations.filter((s) => s.status !== 'NORMAL').length

  const meta = STATION_META[selectedId]
  const t = THRESHOLDS[selectedId]
  const sd = useMemo(() => generateSeries(selectedId), [selectedId])
  const historical = useMemo(() => generateHistorical(selectedId), [selectedId])
  const breachLog = useMemo(() => generateBreachLog(selectedId), [selectedId])
  const neighbors = useMemo(() => generateNeighbors(selectedId), [selectedId])
  const status = classify(sd.current, t)
  const statusD = ALERT_STATUS[status]

  const effectiveZoom = showCustom ? customHrs : zoomHrs

  const chartData = useMemo(() => {
    const past = sd.series.filter((p) => p.h >= -effectiveZoom).map((p) => {
      const isLevel = metric === 'level'
      const val = isLevel ? p.observed : p.discharge
      return { h: p.h, timestamp: formatAbsoluteTime(p.h), observed: val, upperSpread: null, lowerSpread: null, forecast: null }
    })

    const future = sd.forecastSeries.map((p) => {
      const isLevel = metric === 'level'
      const baseF = isLevel ? p.forecast : p.dischargeForecast
      const multiplier = isLevel ? 0.12 : 2.5
      return {
        h: p.h,
        timestamp: formatAbsoluteTime(p.h),
        observed: null,
        upperSpread: +(baseF + p.h * multiplier * 0.4).toFixed(2),
        lowerSpread: Math.max(0.1, +(baseF - p.h * multiplier * 0.25).toFixed(2)),
        forecast: baseF,
      }
    })

    const currentVal = metric === 'level' ? sd.current : sd.series[sd.series.length - 1].discharge
    const nowPoint = { h: 0, timestamp: formatAbsoluteTime(0), observed: currentVal, upperSpread: currentVal, lowerSpread: currentVal, forecast: currentVal }

    return [...past, nowPoint, ...future]
  }, [sd, effectiveZoom, metric])

  const peakTime = new Date(NOW.getTime() + sd.peak.h * 3600000)
  const rateColor = Math.abs(sd.rateOfRise) > 0.15 ? '#dc2626' : Math.abs(sd.rateOfRise) > 0.06 ? '#d97706' : '#16a34a'

  const readings = {
    '1h': readingsAt(sd, 1), '3h': readingsAt(sd, 3), '6h': readingsAt(sd, 6),
    '12h': readingsAt(sd, 12), '24h': readingsAt(sd, 24),
  }
  const today = sd.series.slice(-24)
  const maxToday = today.reduce((a, b) => (b.observed > a.observed ? b : a), today[0])
  const minToday = today.reduce((a, b) => (b.observed < a.observed ? b : a), today[0])

  return (
    <div style={{ background: '#f0f4f8', minHeight: '100%', fontFamily: 'inherit' }}>
      <FilterBar
        search={search} setSearch={setSearch}
        basinFilter={basinFilter} setBasinFilter={setBasinFilter} basinNames={basinNames}
        statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        sortBy={sortBy} setSortBy={setSortBy}
        activeCount={activeCount} totalCount={STATION_IDS.length}
      />

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <StationCardsRow stations={filteredStations} selectedId={selectedId} onSelect={setSelectedId} />

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 14 }}>
          <GaugeDetailChart
            meta={meta} t={t} sd={sd} metric={metric} setMetric={setMetric}
            chartData={chartData} peakTime={peakTime} rateColor={rateColor}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <LiveReadingsPanel sd={sd} statusD={statusD} readings={readings} maxToday={maxToday} minToday={minToday} rateColor={rateColor} />
            <ThresholdTablePanel t={t} sd={sd} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr 0.9fr', gap: 14 }}>
          <HistoricalComparisonPanel historical={historical} />
          <BreachLogPanel breachLog={breachLog} selectedId={selectedId} />
          <HydraulicContextPanel neighbors={neighbors} />
        </div>

        <div style={{ width: '100%', marginTop: 6 }}>
          <StationSpecsPanel meta={meta} />
        </div>
      </div>
    </div>
  )
}