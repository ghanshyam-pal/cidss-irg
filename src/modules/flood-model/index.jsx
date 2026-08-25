import React, { useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  CircleMarker,
  Popup,
  Polyline,
} from "react-leaflet";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import "leaflet/dist/leaflet.css";

/* ================================================================== */
/* DUMMY DATA — Gin River, Galle District, Sri Lanka                   */
/* Swap every block below for real converted GeoJSON / DSS extracts    */
/* ================================================================== */

const BASINS = [
  { id: "gin", name: "Gin River", enabled: true },
  { id: "nilwala", name: "Nilwala River", enabled: false },
  { id: "kalu", name: "Kalu River", enabled: false },
];

const DESIGN_PERIODS = ["2yr", "5yr", "10yr", "25yr", "50yr", "100yr"];
const DESIGN_LABELS = {
  "2yr": "2-Year Return",
  "5yr": "5-Year Return",
  "10yr": "10-Year Return",
  "25yr": "25-Year Return",
  "50yr": "50-Year Return",
  "100yr": "100-Year Return",
};
const DESIGN_MAGNITUDE = {
  "2yr": 0.20, "5yr": 0.35, "10yr": 0.50, "25yr": 0.68, "50yr": 0.85, "100yr": 1.0,
};

const HISTORICAL_EVENTS = ["2017_May", "2018_May", "2019_Sep", "2023_Oct", "2024_Oct", "2026_May"];
const HISTORICAL_LABELS = {
  "2017_May": "May 2017", "2018_May": "May 2018", "2019_Sep": "Sep 2019",
  "2023_Oct": "Oct 2023", "2024_Oct": "Oct 2024", "2026_May": "May 2026",
};
const HISTORICAL_MAGNITUDE = {
  "2017_May": 0.42, "2018_May": 0.55, "2019_Sep": 0.30,
  "2023_Oct": 0.63, "2024_Oct": 0.78, "2026_May": 0.58,
};

const magnitudeOf = (key) => DESIGN_MAGNITUDE[key] ?? HISTORICAL_MAGNITUDE[key] ?? 0.5;
const labelOf = (key) => DESIGN_LABELS[key] ?? HISTORICAL_LABELS[key] ?? key;

const depthColors = { "0-0.5m": "#BFE3F2", "0.5-1m": "#6FB6D9", "1-2m": "#2D7EA8", ">2m": "#063B57" };
const classify = (excess) =>
  excess < 0.15 ? "0-0.5m" : excess < 0.30 ? "0.5-1m" : excess < 0.50 ? "1-2m" : ">2m";

const FLOOD_CELLS = [
  { threshold: 0.10, coords: [[80.222,6.040],[80.230,6.055],[80.226,6.058],[80.216,6.045]] },
  { threshold: 0.20, coords: [[80.248,6.080],[80.256,6.090],[80.250,6.094],[80.242,6.085]] },
  { threshold: 0.35, coords: [[80.263,6.106],[80.272,6.116],[80.266,6.120],[80.257,6.111]] },
  { threshold: 0.45, coords: [[80.281,6.142],[80.291,6.152],[80.284,6.157],[80.275,6.147]] },
  { threshold: 0.55, coords: [[80.208,6.030],[80.216,6.038],[80.211,6.043],[80.203,6.035]] },
  { threshold: 0.65, coords: [[80.297,6.168],[80.306,6.178],[80.299,6.183],[80.290,6.173]] },
  { threshold: 0.75, coords: [[80.234,6.062],[80.241,6.070],[80.236,6.074],[80.229,6.066]] },
  { threshold: 0.85, coords: [[80.312,6.196],[80.320,6.205],[80.313,6.210],[80.305,6.201]] },
];

function buildFloodFeatureCollection(magnitude) {
  const features = [];
  FLOOD_CELLS.forEach((cell, i) => {
    if (magnitude >= cell.threshold) {
      const depth_class = classify(magnitude - cell.threshold);
      features.push({
        type: "Feature",
        properties: { depth_class, id: i },
        geometry: { type: "Polygon", coordinates: [[...cell.coords, cell.coords[0]]] },
      });
    }
  });
  return { type: "FeatureCollection", features };
}

const EXTENT_SMALL = [[80.20,6.02],[80.26,6.02],[80.29,6.09],[80.27,6.13],[80.20,6.11],[80.18,6.05]];
const EXTENT_LARGE = [[80.16,5.99],[80.32,5.99],[80.38,6.16],[80.33,6.24],[80.16,6.21],[80.12,6.08]];
function buildExtentOutline(magnitude) {
  const coords = EXTENT_SMALL.map(([lng, lat], i) => {
    const [lng2, lat2] = EXTENT_LARGE[i];
    return [lng + (lng2 - lng) * magnitude, lat + (lat2 - lat) * magnitude];
  });
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [[...coords, coords[0]]] },
  };
}

const basinBoundary = {
  type: "Feature",
  properties: { name: "Gin River Basin (Lower)" },
  geometry: {
    type: "Polygon",
    coordinates: [[[80.15,6.02],[80.30,6.02],[80.42,6.10],[80.46,6.22],[80.40,6.32],[80.28,6.34],[80.16,6.26],[80.10,6.14],[80.15,6.02]]],
  },
};

const riverCenterline = {
  type: "Feature",
  properties: { name: "Gin Ganga" },
  geometry: {
    type: "LineString",
    coordinates: [[80.2170,6.0350],[80.2280,6.0520],[80.2450,6.0780],[80.2600,6.1050],[80.2820,6.1400],[80.3050,6.1750],[80.3300,6.2100],[80.3600,6.2450],[80.3900,6.2800]],
  },
};

const CROSS_SECTIONS = [
  { id: "XS-01", chainage: "0+400", coords: [[80.212,6.037],[80.224,6.043]] },
  { id: "XS-02", chainage: "2+150", coords: [[80.238,6.076],[80.250,6.082]] },
  { id: "XS-03", chainage: "4+800", coords: [[80.259,6.104],[80.271,6.110]] },
  { id: "XS-04", chainage: "7+300", coords: [[80.278,6.140],[80.290,6.147]] },
];
function buildCrossSectionProfile(magnitude) {
  const stage = 1.0 + magnitude * 5.5;
  const pts = Array.from({ length: 21 }, (_, i) => {
    const x = i * 2;
    const bed = 4.5 - 4.2 * Math.exp(-Math.pow((x - 20) / 9, 2));
    return { dist: x, bed: +bed.toFixed(2) };
  });
  return { pts, stage: +stage.toFixed(2) };
}

const gaugePoints = [
  { name: "Baddegama Gauge", lat: 6.1650, lng: 80.2000, stage: 3.8, status: "watch" },
  { name: "Thelikada Gauge", lat: 6.0850, lng: 80.2450, stage: 4.6, status: "alert" },
  { name: "Wakwella Gauge", lat: 6.0450, lng: 80.2250, stage: 2.1, status: "normal" },
];
const statusColor = { normal: "#3FBF7F", watch: "#E8A33D", alert: "#E05B4F" };

function buildHydrograph(magnitude) {
  const peak = 1.0 + magnitude * 5.5;
  return Array.from({ length: 25 }, (_, h) => {
    const t = h / 24;
    const rise = Math.exp(-Math.pow((t - 0.4) / 0.15, 2));
    const stage = 1.0 + peak * rise * 0.8 + 0.25 * Math.sin(h / 3);
    return { hour: h, stage: +stage.toFixed(2) };
  });
}
const peakStageOf = (m) => 1.0 + m * 5.5;
const peakDischargeOf = (m) => Math.round(150 + m * 950);
const floodedAreaOf = (m) => +(2 + m * 22).toFixed(1);
const timeToPeakOf = (m) => {
  const hrs = 10 - m * 1.5;
  const h = Math.floor(hrs);
  const min = Math.round((hrs - h) * 60);
  return `${h}h ${min}m`;
};

/* ================================================================== */
/* UI atoms                                                            */
/* ================================================================== */

const mono = "'JetBrains Mono', monospace";

function RailButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%", textAlign: "left", padding: "9px 12px",
        marginBottom: 5, borderRadius: 6,
        border: active ? "1px solid #2DA8D8" : "1px solid #1B323D",
        background: active ? "rgba(45,168,216,0.12)" : "transparent",
        color: active ? "#BFE3F2" : "#9FB4BD",
        fontFamily: mono, fontSize: 12.5, letterSpacing: 0.3,
        cursor: "pointer", transition: "all 0.15s ease",
      }}
    >
      {children}
    </button>
  );
}

function ModeSwitch({ mode, setMode }) {
  return (
    <div style={{ display: "flex", border: "1px solid #1B323D", borderRadius: 7, overflow: "hidden", marginBottom: 14 }}>
      {["design", "historical"].map((m) => (
        <button
          key={m}
          onClick={() => setMode(m)}
          style={{
            flex: 1, padding: "8px 4px", border: "none", cursor: "pointer",
            background: mode === m ? "#2DA8D8" : "transparent",
            color: mode === m ? "#08161C" : "#9FB4BD",
            fontFamily: mono, fontSize: 11, fontWeight: 600, letterSpacing: 0.4,
          }}
        >
          {m === "design" ? "DESIGN STORM" : "HISTORICAL"}
        </button>
      ))}
    </div>
  );
}

function ToggleRow({ label, checked, onChange, swatch }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 2px", cursor: "pointer", fontSize: 12.5, color: "#B9CCD4", fontFamily: mono }}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ accentColor: "#2DA8D8" }} />
      {swatch && <span style={{ width: 10, height: 10, borderRadius: swatch.round ? "50%" : 2, background: swatch.color, display: "inline-block", flexShrink: 0, border: swatch.dashed ? "1px dashed #E8A33D" : "none" }} />}
      {label}
    </label>
  );
}

function SectionLabel({ children, style }) {
  return (
    <div style={{ fontSize: 10.5, letterSpacing: 1.4, textTransform: "uppercase", color: "#5E7A85", fontFamily: mono, marginBottom: 8, marginTop: 18, ...style }}>
      {children}
    </div>
  );
}

function StageGauge({ value, max, unit = "m", size = 140 }) {
  const pct = Math.min(value / max, 1);
  const angle = -120 + pct * 240;
  const r = 54, cx = 70, cy = 70;
  const toXY = (deg) => {
    const rad = (deg - 90) * (Math.PI / 180);
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const arcPath = (a0, a1) => {
    const [x0, y0] = toXY(a0), [x1, y1] = toXY(a1);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
  };
  const needleXY = toXY(angle);
  return (
    <svg viewBox="0 0 140 100" width={size} height={size * 0.7}>
      <path d={arcPath(-120, 120)} stroke="#1B323D" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d={arcPath(-120, angle)} stroke="#2DA8D8" strokeWidth="8" fill="none" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={needleXY[0]} y2={needleXY[1]} stroke="#E7EEF2" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="3.5" fill="#E7EEF2" />
      <text x={cx} y={cy + 26} textAnchor="middle" fill="#E7EEF2" fontSize="15" fontFamily={mono} fontWeight="600">
        {value.toFixed(2)}{unit}
      </text>
    </svg>
  );
}

function StatGrid({ magnitude, scenarioLabel }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      {[
        ["Peak discharge", `${peakDischargeOf(magnitude)} m³/s`],
        ["Time to peak", timeToPeakOf(magnitude)],
        ["Flooded area", `${floodedAreaOf(magnitude)} km²`],
        ["Scenario", scenarioLabel],
      ].map(([label, val]) => (
        <div key={label} style={{ background: "#0F232C", border: "1px solid #16262E", borderRadius: 6, padding: "8px 10px" }}>
          <div style={{ fontSize: 9.5, color: "#5E7A85", textTransform: "uppercase", letterSpacing: 0.6 }}>{label}</div>
          <div style={{ fontSize: 12.5, fontFamily: mono, marginTop: 3, color: "#E7EEF2" }}>{val}</div>
        </div>
      ))}
    </div>
  );
}

/* ================================================================== */
/* Single scenario map pane (reused for normal + compare mode)         */
/* ================================================================== */
function ScenarioMap({ magnitude, layers, onXsClick, height = "100%" }) {
  const floodFC = useMemo(() => buildFloodFeatureCollection(magnitude), [magnitude]);
  const extentOutline = useMemo(() => buildExtentOutline(magnitude), [magnitude]);
  const tileUrl = layers.terrain
    ? "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
    : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  return (
    <MapContainer center={[6.13, 80.28]} zoom={11} style={{ height, width: "100%", background: "#0B1A22" }}>
      <TileLayer url={tileUrl} attribution="&copy; OpenStreetMap contributors" />

      {layers.basin && (
        <GeoJSON data={basinBoundary} style={{ color: "#E8A33D", weight: 1.5, fillOpacity: 0.03, dashArray: "4 3" }} />
      )}

      {layers.depthGrid && (
        <GeoJSON
          key={"depth-" + magnitude}
          data={floodFC}
          style={(f) => ({ color: depthColors[f.properties.depth_class], weight: 1, fillColor: depthColors[f.properties.depth_class], fillOpacity: 0.55 })}
          onEachFeature={(f, layer) => layer.bindPopup(`Depth class: ${f.properties.depth_class}`)}
        />
      )}

      {layers.floodExtent && (
        <GeoJSON key={"extent-" + magnitude} data={extentOutline} style={{ color: "#2DA8D8", weight: 1.5, fill: false, dashArray: "5 4" }} />
      )}

      {layers.river && <GeoJSON data={riverCenterline} style={{ color: "#2DA8D8", weight: 2.5 }} />}

      {layers.crossSections &&
        CROSS_SECTIONS.map((xs) => (
          <Polyline
            key={xs.id}
            positions={xs.coords.map(([lng, lat]) => [lat, lng])}
            pathOptions={{ color: "#E7EEF2", weight: 2, dashArray: "2 3" }}
            eventHandlers={{ click: () => onXsClick && onXsClick(xs) }}
          >
            <Popup>
              <div style={{ fontFamily: "sans-serif", fontSize: 12 }}>
                <b>{xs.id}</b><br />Chainage: {xs.chainage}<br />
                <span style={{ color: "#2DA8D8" }}>Click line to load profile →</span>
              </div>
            </Popup>
          </Polyline>
        ))}

      {layers.gauges &&
        gaugePoints.map((g) => (
          <CircleMarker key={g.name} center={[g.lat, g.lng]} radius={7} pathOptions={{ color: statusColor[g.status], fillColor: statusColor[g.status], fillOpacity: 0.9, weight: 1.5 }}>
            <Popup>
              <div style={{ fontFamily: "sans-serif", fontSize: 12 }}>
                <b>{g.name}</b><br />Stage: {g.stage} m<br />Status: {g.status}
              </div>
            </Popup>
          </CircleMarker>
        ))}
    </MapContainer>
  );
}

/* ================================================================== */
/* Main page                                                            */
/* ================================================================== */

export default function FloodModelPage() {
  const [basin, setBasin] = useState("gin");
  const [mode, setMode] = useState("design");
  const [designPeriod, setDesignPeriod] = useState("100yr");
  const [historicalEvent, setHistoricalEvent] = useState("2024_Oct");
  const [compareMode, setCompareMode] = useState(false);
  const [compareA, setCompareA] = useState("50yr");
  const [compareB, setCompareB] = useState("100yr");
  const [selectedXs, setSelectedXs] = useState(null);

  const [layers, setLayers] = useState({
    depthGrid: true, floodExtent: true, terrain: false,
    river: true, basin: true, gauges: true, crossSections: true,
  });

  const activeKey = mode === "design" ? designPeriod : historicalEvent;
  const magnitude = magnitudeOf(activeKey);
  const scenarioLabel = labelOf(activeKey);

  const hydro = useMemo(() => buildHydrograph(magnitude), [magnitude]);
  const peakStage = peakStageOf(magnitude);

  const magA = magnitudeOf(compareA);
  const magB = magnitudeOf(compareB);
  const hydroCompare = useMemo(() => {
    const a = buildHydrograph(magA), b = buildHydrograph(magB);
    return a.map((row, i) => ({ hour: row.hour, A: row.stage, B: b[i].stage }));
  }, [magA, magB]);

  const xsProfile = useMemo(
    () => (selectedXs ? buildCrossSectionProfile(magnitude) : null),
    [selectedXs, magnitude]
  );

  const toggleLayer = (key) => (e) => setLayers((l) => ({ ...l, [key]: e.target.checked }));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "228px 1fr 300px", height: "100vh", background: "#0B1A22", color: "#E7EEF2", fontFamily: "Inter, system-ui, sans-serif" }}>

      {/* ------------------ LEFT CONTROL RAIL ------------------ */}
      <div style={{ borderRight: "1px solid #16262E", padding: "18px 14px", overflowY: "auto", background: "#0D1E26" }}>
        <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 0.2 }}>Flood Inundation Models</div>
        <div style={{ fontSize: 11, color: "#5E7A85", marginTop: 2, marginBottom: 14 }}>Gin River · Galle Basin</div>

        <SectionLabel style={{ marginTop: 0 }}>Basin / River</SectionLabel>
        <select
          value={basin}
          onChange={(e) => setBasin(e.target.value)}
          style={{ width: "100%", background: "#0F232C", border: "1px solid #1B323D", color: "#E7EEF2", borderRadius: 6, padding: "7px 8px", fontFamily: mono, fontSize: 12, marginBottom: 4 }}
        >
          {BASINS.map((b) => (
            <option key={b.id} value={b.id} disabled={!b.enabled}>
              {b.name}{!b.enabled ? " (coming soon)" : ""}
            </option>
          ))}
        </select>

        <SectionLabel>Scenario Mode</SectionLabel>
        <ModeSwitch mode={mode} setMode={setMode} />

        {mode === "design"
          ? DESIGN_PERIODS.map((key) => (
              <RailButton key={key} active={designPeriod === key} onClick={() => setDesignPeriod(key)}>
                {DESIGN_LABELS[key]}
              </RailButton>
            ))
          : HISTORICAL_EVENTS.map((key) => (
              <RailButton key={key} active={historicalEvent === key} onClick={() => setHistoricalEvent(key)}>
                {HISTORICAL_LABELS[key]}
              </RailButton>
            ))}

        <button
          onClick={() => setCompareMode((c) => !c)}
          style={{
            width: "100%", marginTop: 14, padding: "9px 10px", borderRadius: 6,
            border: compareMode ? "1px solid #E8A33D" : "1px solid #1B323D",
            background: compareMode ? "rgba(232,163,61,0.12)" : "transparent",
            color: compareMode ? "#E8A33D" : "#9FB4BD",
            fontFamily: mono, fontSize: 12, letterSpacing: 0.3, cursor: "pointer",
          }}
        >
          {compareMode ? "✕ Exit Compare Mode" : "⇄ Compare Scenarios"}
        </button>

        <SectionLabel>Layers</SectionLabel>
        <ToggleRow label="Flood extent" checked={layers.floodExtent} onChange={toggleLayer("floodExtent")} swatch={{ color: "transparent", dashed: true }} />
        <ToggleRow label="Depth grid" checked={layers.depthGrid} onChange={toggleLayer("depthGrid")} swatch={{ color: "#2D7EA8" }} />
        <ToggleRow label="Terrain / hillshade" checked={layers.terrain} onChange={toggleLayer("terrain")} swatch={{ color: "#8A9A6B" }} />
        <ToggleRow label="Cross-sections" checked={layers.crossSections} onChange={toggleLayer("crossSections")} swatch={{ color: "#E7EEF2" }} />
        <ToggleRow label="River centerline" checked={layers.river} onChange={toggleLayer("river")} swatch={{ color: "#2DA8D8" }} />
        <ToggleRow label="Basin boundary" checked={layers.basin} onChange={toggleLayer("basin")} swatch={{ color: "#E8A33D" }} />
        <ToggleRow label="Gauge stations" checked={layers.gauges} onChange={toggleLayer("gauges")} swatch={{ color: "#E05B4F", round: true }} />

        <SectionLabel>Depth Legend</SectionLabel>
        {Object.entries(depthColors).map(([label, color]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#B9CCD4", padding: "4px 2px", fontFamily: mono }}>
            <span style={{ width: 12, height: 12, background: color, display: "inline-block", borderRadius: 2 }} />
            {label}
          </div>
        ))}
      </div>

      {/* ------------------ CENTER MAP ------------------ */}
      <div style={{ position: "relative" }}>
        {!compareMode ? (
          <ScenarioMap magnitude={magnitude} layers={layers} onXsClick={setSelectedXs} />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", height: "100%" }}>
            {[
              { val: compareA, set: setCompareA, tag: "A" },
              { val: compareB, set: setCompareB, tag: "B" },
            ].map(({ val, set, tag }, idx) => (
              <div key={tag} style={{ position: "relative", borderLeft: idx === 1 ? "1px solid #16262E" : "none" }}>
                <select
                  value={val}
                  onChange={(e) => set(e.target.value)}
                  style={{
                    position: "absolute", top: 10, left: 10, zIndex: 1000,
                    background: "rgba(13,30,38,0.92)", border: "1px solid #1B323D",
                    color: "#E7EEF2", borderRadius: 6, padding: "6px 8px", fontFamily: mono, fontSize: 11.5,
                  }}
                >
                  <optgroup label="Design Storm">
                    {DESIGN_PERIODS.map((k) => <option key={k} value={k}>{DESIGN_LABELS[k]}</option>)}
                  </optgroup>
                  <optgroup label="Historical Event">
                    {HISTORICAL_EVENTS.map((k) => <option key={k} value={k}>{HISTORICAL_LABELS[k]}</option>)}
                  </optgroup>
                </select>
                <div style={{ position: "absolute", top: 10, right: 10, zIndex: 1000, background: tag === "A" ? "#2DA8D8" : "#E8A33D", color: "#08161C", fontFamily: mono, fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 5 }}>
                  {tag}
                </div>
                <ScenarioMap magnitude={magnitudeOf(val)} layers={layers} />
              </div>
            ))}
          </div>
        )}

        <div style={{ position: "absolute", bottom: 14, left: 14, background: "rgba(13,30,38,0.85)", border: "1px solid #1B323D", borderRadius: 6, padding: "8px 12px", fontSize: 11, fontFamily: mono, color: "#9FB4BD", backdropFilter: "blur(4px)" }}>
          Dummy data — Gin Ganga, Sri Lanka {!compareMode && `· ${scenarioLabel}`}
        </div>
      </div>

      {/* ------------------ RIGHT DATA RAIL ------------------ */}
      <div style={{ borderLeft: "1px solid #16262E", padding: "18px 16px", overflowY: "auto", background: "#0D1E26" }}>
        {!compareMode ? (
          <>
            <SectionLabel style={{ marginTop: 0 }}>Peak Stage</SectionLabel>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <StageGauge value={peakStage} max={6.5} />
            </div>

            <SectionLabel>Run Summary</SectionLabel>
            <StatGrid magnitude={magnitude} scenarioLabel={scenarioLabel} />

            <SectionLabel>Hydrograph — Stage (m)</SectionLabel>
            <div style={{ height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hydro} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#16262E" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#5E7A85" }} axisLine={{ stroke: "#1B323D" }} tickLine={false} label={{ value: "hrs", position: "insideBottomRight", fontSize: 9, fill: "#5E7A85" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#5E7A85" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0F232C", border: "1px solid #1B323D", fontSize: 11 }} labelStyle={{ color: "#9FB4BD" }} />
                  <ReferenceLine y={peakStage} stroke="#E8A33D" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="stage" stroke="#2DA8D8" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {selectedXs && xsProfile && (
              <>
                <SectionLabel>Cross-Section — {selectedXs.id} ({selectedXs.chainage})</SectionLabel>
                <div style={{ height: 140 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={xsProfile.pts} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid stroke="#16262E" vertical={false} />
                      <XAxis dataKey="dist" tick={{ fontSize: 9, fill: "#5E7A85" }} axisLine={{ stroke: "#1B323D" }} tickLine={false} label={{ value: "m across channel", position: "insideBottomRight", fontSize: 8, fill: "#5E7A85" }} />
                      <YAxis tick={{ fontSize: 9, fill: "#5E7A85" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#0F232C", border: "1px solid #1B323D", fontSize: 11 }} />
                      <ReferenceLine y={xsProfile.stage} stroke="#2DA8D8" strokeDasharray="3 3" label={{ value: "flood stage", fontSize: 9, fill: "#2DA8D8", position: "insideTopRight" }} />
                      <Line type="monotone" dataKey="bed" stroke="#8A9A6B" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            <SectionLabel>Gauge Status</SectionLabel>
            {gaugePoints.map((g) => (
              <div key={g.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 2px", fontSize: 12, borderBottom: "1px solid #16262E" }}>
                <span style={{ color: "#B9CCD4" }}>{g.name}</span>
                <span style={{ fontFamily: mono, color: statusColor[g.status], fontSize: 11.5 }}>{g.stage.toFixed(1)}m</span>
              </div>
            ))}
          </>
        ) : (
          <>
            <SectionLabel style={{ marginTop: 0 }}>Comparison</SectionLabel>
            <div style={{ display: "flex", justifyContent: "space-around", marginBottom: 6 }}>
              <div style={{ textAlign: "center" }}>
                <StageGauge value={peakStageOf(magA)} max={6.5} size={110} />
                <div style={{ fontFamily: mono, fontSize: 10.5, color: "#2DA8D8" }}>A · {labelOf(compareA)}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <StageGauge value={peakStageOf(magB)} max={6.5} size={110} />
                <div style={{ fontFamily: mono, fontSize: 10.5, color: "#E8A33D" }}>B · {labelOf(compareB)}</div>
              </div>
            </div>

            <SectionLabel>Run Summary</SectionLabel>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: mono, fontSize: 11.5 }}>
              <thead>
                <tr style={{ color: "#5E7A85", textAlign: "left" }}>
                  <th style={{ padding: "4px 2px", fontWeight: 500 }}>Metric</th>
                  <th style={{ padding: "4px 2px", color: "#2DA8D8" }}>A</th>
                  <th style={{ padding: "4px 2px", color: "#E8A33D" }}>B</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Peak stage", `${peakStageOf(magA).toFixed(2)}m`, `${peakStageOf(magB).toFixed(2)}m`],
                  ["Peak discharge", `${peakDischargeOf(magA)} m³/s`, `${peakDischargeOf(magB)} m³/s`],
                  ["Time to peak", timeToPeakOf(magA), timeToPeakOf(magB)],
                  ["Flooded area", `${floodedAreaOf(magA)} km²`, `${floodedAreaOf(magB)} km²`],
                ].map(([label, a, b]) => (
                  <tr key={label} style={{ borderTop: "1px solid #16262E" }}>
                    <td style={{ padding: "6px 2px", color: "#B9CCD4" }}>{label}</td>
                    <td style={{ padding: "6px 2px", color: "#E7EEF2" }}>{a}</td>
                    <td style={{ padding: "6px 2px", color: "#E7EEF2" }}>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <SectionLabel>Hydrograph Overlay</SectionLabel>
            <div style={{ height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hydroCompare} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#16262E" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#5E7A85" }} axisLine={{ stroke: "#1B323D" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#5E7A85" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0F232C", border: "1px solid #1B323D", fontSize: 11 }} />
                  <Legend wrapperStyle={{ fontSize: 11, fontFamily: mono }} />
                  <Line type="monotone" dataKey="A" name={labelOf(compareA)} stroke="#2DA8D8" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="B" name={labelOf(compareB)} stroke="#E8A33D" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}