import { memo, Fragment, useMemo, useState } from "react";
import {
  MapContainer,
  GeoJSON,
  CircleMarker,
  Circle,
  Polyline,
  Marker,
  Popup,
  Tooltip as LeafletTooltip,
} from "react-leaflet";
import L from "leaflet";
import { SL_CENTER, SL_BOUNDS } from "@/data";
import {
  ALERT_STATUS,
  SUBBASIN_DATA,
  FLOOD_EXTENT_DATA,
  RADAR_DATA,
  WIND_DATA,
  TEMP_DATA,
  HUMIDITY_DATA,
  CYCLONE_TRACK,
  CYCLONE_COLORS,
} from "@/data/basinDashboard";
import { resolveCoords, getStatusClasses } from "@/utils/dashboardHelpers";
import MapControls from "@/components/common/MapControls";
import LayerPanel from "@/components/core/BasinDashBoard/LayerPanel";
import {
  Layers,
  Map,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Waves,
  CloudRain,
  Info,
  ChevronRight,
} from "lucide-react";
import slmap from "@/data/geojsons/srilanka.geo.json";
import riverBasins from "@/data/geojsons/RiverBasin.json";

// ─── Value → color scales for meteo/hydro overlays ────────────────────────────
const radarColor = (dbz) =>
  dbz >= 45 ? "#dc2626" : dbz >= 35 ? "#f97316" : dbz >= 25 ? "#facc15" : "#4ade80";
const tempColor = (t) =>
  t >= 32 ? "#dc2626" : t >= 28 ? "#f97316" : t >= 24 ? "#facc15" : "#60a5fa";
const humidityColor = (p) =>
  p >= 80 ? "#0891b2" : p >= 65 ? "#06b6d4" : p >= 50 ? "#67e8f9" : "#cffafe";
const windColor = (s) => (s >= 20 ? "#dc2626" : s >= 12 ? "#f59e0b" : "#22c55e");

// ─── Dynamic legend config, keyed by layer id (matches HYDRO_LAYERS/METEO_LAYERS ids) ──
const LEGEND_CONFIG = {
  basins: {
    title: "River Basins",
    items: [["#3b82f6", "Basin Boundary"]],
  },
  subbasins: {
    title: "Sub-basins",
    items: [["#06b6d4", "Sub-basin Boundary"]],
  },
  gauges: {
    title: "River Gauges",
    items: [
      ["#ef4444", "Major Flood"],
      ["#f97316", "Minor Flood"],
      ["#eab308", "Alert"],
      ["#22c55e", "Nominal Range"],
    ],
  },
  reservoirs: {
    title: "Reservoirs",
    items: [["#8b5cf6", "Reservoir Node"]],
  },
  flood: {
    title: "Flood Extent",
    items: [
      ["#7f1d1d", "Critical"],
      ["#dc2626", "Major Flood"],
      ["#f97316", "Minor Flood"],
      ["#eab308", "Alert / Watch"],
    ],
  },
  rainGauge: {
    title: "Rain Gauges",
    items: [["#06b6d4", "Rain Station"]],
  },
  radar: {
    title: "Radar Reflectivity",
    items: [
      ["#dc2626", "Severe ≥45 dBZ"],
      ["#f97316", "Heavy 35–45 dBZ"],
      ["#facc15", "Moderate 25–35 dBZ"],
      ["#4ade80", "Light <25 dBZ"],
    ],
  },
  wind: {
    title: "Wind Speed",
    items: [
      ["#dc2626", "Strong ≥20 km/h"],
      ["#f59e0b", "Moderate 12–20 km/h"],
      ["#22c55e", "Light <12 km/h"],
    ],
  },
  temp: {
    title: "Temperature",
    items: [
      ["#dc2626", "≥32°C"],
      ["#f97316", "28–32°C"],
      ["#facc15", "24–28°C"],
      ["#60a5fa", "<24°C"],
    ],
  },
  humidity: {
    title: "Humidity",
    items: [
      ["#0891b2", "≥80%"],
      ["#06b6d4", "65–80%"],
      ["#67e8f9", "50–65%"],
      ["#cffafe", "<50%"],
    ],
  },
  cyclone: {
    title: "Cyclone Track",
    items: [
      ["#dc2626", "Severe Cyclonic Storm"],
      ["#f97316", "Cyclonic Storm"],
      ["#facc15", "Deep Depression"],
      ["#a3e635", "Depression"],
    ],
  },
};

const windIcon = (dirDeg, color) =>
  L.divIcon({
    className: "",
    html: `<div style="transform: rotate(${dirDeg}deg); width:18px; height:18px; display:flex; align-items:center; justify-content:center;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="${color}" stroke="#fff" stroke-width="1">
        <path d="M12 2 L18 14 L12 11 L6 14 Z" />
      </svg>
    </div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

const BasinMapWidget = memo(
  ({
    mapMode,
    setMapMode,
    showLayerPanel,
    setLayerPanel,
    hydroLayers,
    setHydroLayers,
    meteoLayers,
    setMeteoLayers,
    selGauge,
    setSelGauge,
    visibleMarkers,
  }) => {
    const isActive = (list, id) => list.find((l) => l.id === id)?.active;

    const impactMetrics = useMemo(() => {
      let floodCount = 0;
      let alertCount = 0;
      let criticalReservoirs = 0;

      visibleMarkers.forEach((m) => {
        if (m.status === "MAJOR_FLOOD" || m.status === "MINOR_FLOOD")
          floodCount++;
        if (m.status === "ALERT") alertCount++;
        if (m.type === "reservoir" && m.level > 85) criticalReservoirs++;
      });

      return { floodCount, alertCount, criticalReservoirs };
    }, [visibleMarkers]);

    // Which layer ids are currently active, for the dynamic legend + pill tracker
    const activeLayerList = mapMode === "hydro" ? hydroLayers : meteoLayers;
    const activeLegendKeys = activeLayerList
      .filter((l) => l.active && LEGEND_CONFIG[l.id])
      .map((l) => l.id);

    return (
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/40 border border-slate-100/90 overflow-hidden flex flex-col h-full w-full max-w-full">
        {/* Top Header Control Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 border-b border-slate-100 bg-slate-50/30">
          <div className="space-y-1.5 min-w-0">
            <span className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-2 select-none">
              <Map className="w-4 h-4 text-blue-500 stroke-[2.2]" />
              Catchment Operations Hub
            </span>

            <div className="flex flex-wrap gap-1.5 pt-0.5 max-w-full overflow-hidden">
              {impactMetrics.floodCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-100/70 shadow-xs animate-pulse shrink-0">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500 stroke-[2.2]" />
                  {impactMetrics.floodCount} Incidents Logged
                </span>
              )}
              {impactMetrics.criticalReservoirs > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100/70 shadow-xs shrink-0">
                  <Waves className="w-3.5 h-3.5 text-purple-500" />
                  {impactMetrics.criticalReservoirs} High Storage
                </span>
              )}
              {impactMetrics.floodCount === 0 &&
                impactMetrics.criticalReservoirs === 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100/70 shadow-xs shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Hydromet System Nominal
                  </span>
                )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto w-full sm:w-auto justify-end">
            <div className="flex bg-slate-100 border border-slate-200/40 rounded-xl p-1 gap-0.5 w-full sm:w-auto">
              {[
                ["hydro", "Hydrological Mode", Waves],
                ["meteo", "Meteorological Mode", CloudRain],
              ].map(([k, l, Icon]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setMapMode(k);
                    setLayerPanel(false);
                  }}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200 ${
                    mapMode === k
                      ? "bg-slate-900 text-white shadow-sm font-extrabold"
                      : "bg-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-200/40"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 stroke-[2.2]" />
                  <span className="hidden md:inline">{l}</span>
                  <span className="md:hidden">{String(l).split(" ")[0]}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLayerPanel((v) => !v)}
              className={`px-3 py-1.5 h-8 text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                showLayerPanel
                  ? "bg-blue-50 border-blue-200 text-blue-700 shadow-xs font-extrabold"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Layers className="w-3.5 h-3.5 stroke-[2.2]" />
              Layers
            </button>
          </div>
        </div>

        {/* Selected Layer Pills Tracker */}
        <div className="flex flex-wrap gap-1.5 px-5 py-2 bg-slate-50/30 border-b border-slate-100 max-w-full overflow-hidden select-none min-h-[33px]">
          {activeLayerList
            .filter((l) => l.active)
            .map((l) => (
              <span
                key={l.id}
                className="text-[11px] px-2.5 py-0.5 rounded-lg font-bold border border-slate-200/60 bg-white shadow-xs text-slate-500 flex items-center gap-1 leading-none"
              >
                <Activity className="w-3 h-3 text-slate-400" />
                {l.label}
              </span>
            ))}
        </div>

        {/* Map Rendering Container */}
        <div className="relative h-[440px] w-full max-w-full bg-slate-100 flex-1">
          <MapContainer
            center={SL_CENTER}
            zoom={7.5}
            minZoom={6}
            maxZoom={11}
            maxBounds={SL_BOUNDS}
            maxBoundsViscosity={0.8}
            zoomSnap={0.1}
            scrollWheelZoom={false}
            zoomControl={false}
            attributionControl={false}
            className="w-full h-full bg-gradient-to-br from-sky-50 via-sky-100 to-sky-50 z-0 overflow-hidden"
          >
            {/* Base admin boundary (meteo mode background) */}
            {mapMode === "meteo" && isActive(meteoLayers, "rainGauge") && (
              <GeoJSON
                key="srilanka-admin-layer"
                data={slmap}
                style={() => ({
                  color: impactMetrics.floodCount > 0 ? "#f43f5e" : "#10b981",
                  weight: 2,
                  fillColor: impactMetrics.floodCount > 0 ? "#fecdd3" : "#d1fae5",
                  fillOpacity: 0.45,
                })}
              />
            )}

            {/* River basin boundaries */}
            {mapMode === "hydro" && isActive(hydroLayers, "basins") && (
              <GeoJSON
                key="river-basins-layer"
                data={riverBasins}
                style={() => ({
                  color: "#0284c7",
                  weight: 1.5,
                  dashArray: "3, 3",
                  fillColor: "#38bdf8",
                  fillOpacity: 0.15,
                  interactive: false,
                })}
              />
            )}

            {/* Sub-basin boundaries (dummy circles as centroid proxies) */}
            {/* {mapMode === "hydro" && isActive(hydroLayers, "subbasins") &&
              SUBBASIN_DATA.map((sb) => (
                <CircleMarker
                  key={sb.id}
                  center={[sb.lat, sb.lng]}
                  radius={Math.sqrt(sb.areaKm2) / 3}
                  pathOptions={{
                    color: "#06b6d4",
                    weight: 1.5,
                    dashArray: "4, 4",
                    fillColor: "#06b6d4",
                    fillOpacity: 0.08,
                  }}
                >
                  <LeafletTooltip direction="top">
                    <span className="text-xs font-bold">
                      {sb.name} · {sb.areaKm2} km²
                    </span>
                  </LeafletTooltip>
                </CircleMarker>
              ))}

            {mapMode === "hydro" && isActive(hydroLayers, "flood") &&
              FLOOD_EXTENT_DATA.map((fe) => {
                const c = ALERT_STATUS[fe.severity] || ALERT_STATUS.NORMAL;
                return (
                  <Circle
                    key={fe.id}
                    center={[fe.lat, fe.lng]}
                    radius={fe.radiusKm * 1000}
                    pathOptions={{
                      color: c.dot,
                      weight: 1.5,
                      fillColor: c.dot,
                      fillOpacity: 0.22,
                    }}
                  >
                    <LeafletTooltip direction="top">
                      <span className="text-xs font-bold">
                        {fe.name} · {c.label}
                      </span>
                    </LeafletTooltip>
                  </Circle>
                );
              })} */}

              {/* Base map: Sri Lanka admin boundary — always shown in Meteo mode, for every meteo category */}
              {mapMode === "meteo" && (
                <GeoJSON
                  key="srilanka-admin-layer"
                  data={slmap}
                  style={() => ({
                    color: impactMetrics.floodCount > 0 ? "#f43f5e" : "#10b981",
                    weight: 2,
                    fillColor: impactMetrics.floodCount > 0 ? "#fecdd3" : "#d1fae5",
                    fillOpacity: 0.45,
                    interactive: false,
                  })}
                />
              )}

              {/* Base map: River basin boundaries — always shown in Hydro mode, for every hydro category */}
              {mapMode === "hydro" && (
                <GeoJSON
                  key="river-basins-layer"
                  data={riverBasins}
                  style={() => ({
                    color: "#0284c7",
                    weight: 1.5,
                    dashArray: "3, 3",
                    fillColor: "#38bdf8",
                    fillOpacity: 0.15,
                    interactive: false,
                  })}
                />
              )}

            {/* Weather radar cells */}
            {mapMode === "meteo" && isActive(meteoLayers, "radar") &&
              RADAR_DATA.map((r) => (
                <CircleMarker
                  key={r.id}
                  center={[r.lat, r.lng]}
                  radius={8 + r.dbz / 5}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 1,
                    fillColor: radarColor(r.dbz),
                    fillOpacity: 0.55,
                  }}
                >
                  <LeafletTooltip direction="top">
                    <span className="text-xs font-bold">
                      {r.label} · {r.dbz} dBZ
                    </span>
                  </LeafletTooltip>
                </CircleMarker>
              ))}

            {/* Wind vectors */}
            {mapMode === "meteo" && isActive(meteoLayers, "wind") &&
              WIND_DATA.map((w) => (
                <Marker
                  key={w.id}
                  position={[w.lat, w.lng]}
                  icon={windIcon(w.dirDeg, windColor(w.speed))}
                >
                  <LeafletTooltip direction="top">
                    <span className="text-xs font-bold">
                      {w.speed} km/h · {w.dirDeg}°
                    </span>
                  </LeafletTooltip>
                </Marker>
              ))}

            {/* Temperature readings */}
            {mapMode === "meteo" && isActive(meteoLayers, "temp") &&
              TEMP_DATA.map((t) => (
                <CircleMarker
                  key={t.id}
                  center={[t.lat, t.lng]}
                  radius={7}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 1.5,
                    fillColor: tempColor(t.tempC),
                    fillOpacity: 0.9,
                  }}
                >
                  <LeafletTooltip direction="top">
                    <span className="text-xs font-bold">{t.tempC}°C</span>
                  </LeafletTooltip>
                </CircleMarker>
              ))}

            {/* Humidity readings */}
            {mapMode === "meteo" && isActive(meteoLayers, "humidity") &&
              HUMIDITY_DATA.map((h) => (
                <CircleMarker
                  key={h.id}
                  center={[h.lat, h.lng]}
                  radius={7}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 1.5,
                    fillColor: humidityColor(h.pct),
                    fillOpacity: 0.9,
                  }}
                >
                  <LeafletTooltip direction="top">
                    <span className="text-xs font-bold">{h.pct}%</span>
                  </LeafletTooltip>
                </CircleMarker>
              ))}

            {/* Cyclone track */}
            {mapMode === "meteo" && isActive(meteoLayers, "cyclone") && (
              <>
                <Polyline
                  positions={CYCLONE_TRACK.map((c) => [c.lat, c.lng])}
                  pathOptions={{ color: "#ef4444", weight: 2, dashArray: "6, 4" }}
                />
                {CYCLONE_TRACK.map((c) => (
                  <CircleMarker
                    key={c.id}
                    center={[c.lat, c.lng]}
                    radius={6}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 1.5,
                      fillColor: CYCLONE_COLORS[c.category] || "#64748b",
                      fillOpacity: 1,
                    }}
                  >
                    <LeafletTooltip direction="top">
                      <span className="text-xs font-bold">{c.category}</span>
                    </LeafletTooltip>
                  </CircleMarker>
                ))}
              </>
            )}

            {/* Gauges / reservoirs / rain stations */}
            {visibleMarkers.map((g) => {
              const coords = resolveCoords(g);
              if (!coords) return null;
              const d = ALERT_STATUS[g.status] || ALERT_STATUS.NORMAL;
              const isSelected = g.id === selGauge;
              const isRain = g.type === "rain";
              const isRes = g.type === "reservoir";

              return (
                <Fragment key={g.id}>
                  <CircleMarker
                    center={coords}
                    radius={isSelected ? 15 : 11}
                    pathOptions={{ stroke: false, fillColor: d.dot, fillOpacity: 0.2 }}
                    eventHandlers={{ click: () => !isRain && !isRes && setSelGauge(g.id) }}
                  />
                  <CircleMarker
                    center={coords}
                    radius={isRes ? 7.5 : isRain ? 5.5 : isSelected ? 6.5 : 4.5}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 2,
                      fillColor: isRes ? "#8b5cf6" : isRain ? "#06b6d4" : d.dot,
                      fillOpacity: 1,
                    }}
                    eventHandlers={{ click: () => !isRain && !isRes && setSelGauge(g.id) }}
                  >
                    <LeafletTooltip direction="top" offset={[0, -6]}>
                      <span className="text-xs font-bold text-slate-900 tracking-tight block">
                        {g.name?.split(" – ")[0]}
                        {isRain && ` · ${g.rain24h} mm/24h`}
                        {!isRain && !isRes && ` · ${g.level?.toFixed(2)} m`}
                        {isRes && ` · ${g.level}% full`}
                      </span>
                    </LeafletTooltip>

                    <Popup>
                      <div className="text-xs w-[200px] p-1 font-sans max-w-full overflow-hidden select-none">
                        <div className="font-black text-sm text-slate-950 mb-2 leading-tight tracking-tight border-b border-slate-100 pb-1.5 flex items-center justify-between">
                          {g.name?.split(" – ")[0]}
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </div>

                        {!isRain && !isRes && (
                          <div className="space-y-1 text-slate-500 font-medium">
                            <div className="flex justify-between">
                              <span>Current Level:</span>
                              <strong className="text-slate-950 font-black font-mono">
                                {g.level?.toFixed(2)} m
                              </strong>
                            </div>
                            <div className="flex justify-between">
                              <span>Alert Limit:</span>
                              <span className="text-slate-700 font-mono font-bold">
                                {g.threshold?.toFixed(1)} m
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Vector Trend:</span>
                              <span className="text-slate-700 font-bold">{g.trend}</span>
                            </div>
                          </div>
                        )}

                        {isRain && (
                          <div className="text-slate-500 font-medium flex justify-between">
                            <span>Rainfall 24h:</span>
                            <strong className="text-slate-950 font-black font-mono">
                              {g.rain24h} mm
                            </strong>
                          </div>
                        )}

                        {isRes && (
                          <div className="text-slate-500 font-medium flex justify-between">
                            <span>Total Storage:</span>
                            <strong className="text-slate-950 font-black font-mono">
                              {g.level}% Full
                            </strong>
                          </div>
                        )}

                        <div className="mt-3 pt-1">
                          <span
                            className={`text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md border shadow-xs inline-block ${getStatusClasses(g.status)}`}
                          >
                            {d.label}
                          </span>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                </Fragment>
              );
            })}

            <MapControls />

            {showLayerPanel && (
              <LayerPanel
                mapMode={mapMode}
                hydroLayers={hydroLayers}
                setHydroLayers={setHydroLayers}
                meteoLayers={meteoLayers}
                setMeteoLayers={setMeteoLayers}
              />
            )}
          </MapContainer>

          {/* Dynamic legend — built from whichever layers are active */}
          <div className="absolute bottom-4 right-4 z-[1000] bg-white/95 backdrop-blur-md rounded-xl p-3.5 text-[11px] font-bold shadow-xl shadow-slate-950/10 border border-slate-100 select-none pointer-events-auto min-w-[150px] max-h-[380px] overflow-y-auto space-y-3">
            <div className="text-slate-400 text-[10px] font-black uppercase tracking-wider font-mono flex items-center gap-1">
              <Info className="w-3 h-3 text-slate-400" />
              Legend Matrix
            </div>

            {activeLegendKeys.length === 0 && (
              <div className="text-slate-400 font-semibold italic text-[11px]">
                No layers active
              </div>
            )}

            {activeLegendKeys.map((key) => (
              <div key={key} className="space-y-1.5">
                <div className="text-slate-500 text-[10px] font-black uppercase tracking-wide">
                  {LEGEND_CONFIG[key].title}
                </div>
                {LEGEND_CONFIG[key].items.map(([color, text]) => (
                  <div key={text} className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shadow-xs shrink-0"
                      style={{ background: color }}
                    />
                    <span className="text-slate-600 font-semibold">{text}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

BasinMapWidget.displayName = "BasinMapWidget";
export default BasinMapWidget;