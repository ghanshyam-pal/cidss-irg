// src/modules/m3-community/index.jsx
// M3 — Affected Community Portal
// Public-facing flood information page in EN / SI / TA

import { useState, useEffect, useRef } from 'react'
import {
  LineChart, Line, ResponsiveContainer, Tooltip,
} from 'recharts'

// ─── Translations ─────────────────────────────────────────────────────────────
const T = {
  en: {
    title: 'Flood Early Warning Portal',
    sub: 'Irrigation Department of Sri Lanka · Community Information Service',
    lastUpdated: 'Last updated',
    myLocation: 'My Location',
    selectProvince: 'Select Province',
    selectDistrict: 'Select District',
    activeWarnings: 'Active Warnings',
    noAlerts: 'No active warnings for your area',
    noAlertsSub: 'Conditions are currently normal. Stay informed during monsoon season.',
    whatToDo: 'What To Do Right Now',
    emergencyContacts: 'Emergency Contacts',
    reportTitle: 'Report What You See',
    reportSubmit: 'Submit Report',
    reportSuccess: 'Thank you. Your report has been sent to the District Irrigation Office and DMC.',
    recentReports: 'Recent Reports From This Area',
    floodRiskMap: 'Flood Risk Map — Your Area',
    awarenessTitle: 'Flood Safety & Awareness',
    historyTitle: 'Flood History — This District',
    historyLink: 'View full historical archive →',
    rising: 'Rising', stable: 'Stable', falling: 'Falling',
    riverLevel: 'River Level',
    change1h: 'Change last 1h',
    change6h: 'Change last 6h',
    trend: 'Trend',
    currentLevel: 'Current Level',
    share: 'Share Alert',
    acknowledge: 'I have received this alert',
    acknowledged: '✓ Acknowledged',
    shelter: 'Nearest Shelter',
    open: 'OPEN', closed: 'CLOSED',
    capacity: 'Capacity', occupancy: 'Occupancy',
    rainfall24h: '24h Rainfall',
  },
  si: {
    title: 'ගංවතුර පූර්ව අනතුරු ඇඟවීමේ ද්වාරය',
    sub: 'ශ්‍රී ලංකා වාරිමාර්ග දෙපාර්තමේන්තුව · ප්‍රජා තොරතුරු සේවාව',
    lastUpdated: 'අවසාන යාවත්කාලීන',
    myLocation: 'මගේ ස්ථානය',
    selectProvince: 'පළාත තෝරන්න',
    selectDistrict: 'දිස්ත්‍රික්කය තෝරන්න',
    activeWarnings: 'ක්‍රියාකාරී අනතුරු ඇඟවීම්',
    noAlerts: 'ඔබේ ප්‍රදේශයේ ක්‍රියාකාරී අනතුරු ඇඟවීම් නොමැත',
    noAlertsSub: 'වර්තමාන තත්ත්වය සාමාන්‍ය වේ.',
    whatToDo: 'දැන් කළ යුත්තේ කුමක්ද',
    emergencyContacts: 'හදිසි සම්බන්ධතා',
    reportTitle: 'ඔබ දකින දේ වාර්තා කරන්න',
    reportSubmit: 'වාර්තාව ඉදිරිපත් කරන්න',
    reportSuccess: 'ස්තූතියි. ඔබේ වාර්තාව දිස්ත්‍රික් කාර්යාලයට යවා ඇත.',
    recentReports: 'මෑත කාලීන වාර්තා',
    floodRiskMap: 'ගංවතුර අවදානම් සිතියම',
    awarenessTitle: 'ගංවතුර ආරක්ෂාව',
    historyTitle: 'ගංවතුර ඉතිහාසය',
    historyLink: 'සම්පූර්ණ ඉතිහාසය →',
    rising: 'ඉහළ යමින්', stable: 'ස්ථාවර', falling: 'පහළ යමින්',
    riverLevel: 'ගං මට්ටම',
    change1h: 'පැය 1 වෙනස',
    change6h: 'පැය 6 වෙනස',
    trend: 'ප්‍රවණතාව',
    currentLevel: 'වත්මන් මට්ටම',
    share: 'බෙදාගන්න',
    acknowledge: 'මෙම අනතුරු ඇඟවීම ලැබුණි',
    acknowledged: '✓ ලැබුණි',
    shelter: 'ළඟම ආශ්‍රය',
    open: 'විවෘත', closed: 'වසා ඇත',
    capacity: 'ධාරිතාව', occupancy: 'වත්මන් ගණන',
    rainfall24h: 'පැය 24 වර්ෂාව',
  },
  ta: {
    title: 'வெள்ள முன்னறிவிப்பு நுழைவாயில்',
    sub: 'இலங்கை நீர்ப்பாசன திணைக்களம் · சமுதாய தகவல் சேவை',
    lastUpdated: 'கடைசியாக புதுப்பிக்கப்பட்டது',
    myLocation: 'என் இடம்',
    selectProvince: 'மாகாணம் தேர்ந்தெடுக்கவும்',
    selectDistrict: 'மாவட்டம் தேர்ந்தெடுக்கவும்',
    activeWarnings: 'செயலில் உள்ள எச்சரிக்கைகள்',
    noAlerts: 'உங்கள் பகுதியில் எச்சரிக்கைகள் இல்லை',
    noAlertsSub: 'நிலைமைகள் இயல்பானவை.',
    whatToDo: 'இப்போது என்ன செய்ய வேண்டும்',
    emergencyContacts: 'அவசர தொலைபேசி',
    reportTitle: 'நீங்கள் பார்ப்பதை தெரிவிக்கவும்',
    reportSubmit: 'அறிக்கை சமர்ப்பிக்கவும்',
    reportSuccess: 'நன்றி. உங்கள் அறிக்கை மாவட்ட அலுவலகத்திற்கு அனுப்பப்பட்டது.',
    recentReports: 'சமீபத்திய அறிக்கைகள்',
    floodRiskMap: 'வெள்ள அபாய வரைபடம்',
    awarenessTitle: 'வெள்ள பாதுகாப்பு',
    historyTitle: 'வெள்ள வரலாறு',
    historyLink: 'முழு வரலாற்றை காண்க →',
    rising: 'உயர்கிறது', stable: 'நிலையானது', falling: 'குறைகிறது',
    riverLevel: 'நீர் மட்டம்',
    change1h: '1 மணி மாற்றம்',
    change6h: '6 மணி மாற்றம்',
    trend: 'போக்கு',
    currentLevel: 'தற்போதைய மட்டம்',
    share: 'பகிரவும்',
    acknowledge: 'இந்த எச்சரிக்கையை பெற்றேன்',
    acknowledged: '✓ பெறப்பட்டது',
    shelter: 'அருகிலுள்ள தங்குமிடம்',
    open: 'திறந்த', closed: 'மூடப்பட்டது',
    capacity: 'கொள்ளளவு', occupancy: 'தற்போதைய',
    rainfall24h: '24 மணி மழை',
  },
}

// ─── Dummy data ────────────────────────────────────────────────────────────────
const PROVINCES = ['Western', 'Southern', 'Central', 'North Western', 'Sabaragamuwa', 'North Central', 'Eastern', 'Northern', 'Uva']

const DISTRICTS = {
  Western:       ['Colombo', 'Gampaha', 'Kalutara'],
  Southern:      ['Galle', 'Matara', 'Hambantota'],
  Central:       ['Kandy', 'Matale', 'Nuwara Eliya'],
  'North Western':['Kurunegala', 'Puttalam'],
  Sabaragamuwa:  ['Ratnapura', 'Kegalle'],
  'North Central':['Anuradhapura', 'Polonnaruwa'],
  Eastern:       ['Ampara', 'Batticaloa', 'Trincomalee'],
  Northern:      ['Jaffna', 'Vavuniya', 'Mannar'],
  Uva:           ['Badulla', 'Monaragala'],
}

const DISTRICT_DATA = {
  Ratnapura: {
    status: 'MAJOR_FLOOD',
    gauge: { name: 'Kalu Ganga – Millakanda', level: 4.82, thresholds: { alert: 4.0, minor: 4.3, major: 4.7, critical: 5.3 }, change1h: +0.18, change6h: +0.64, trend: 'rising' },
    rainfall24h: 88, rainfallLabel: 'Extreme',
    shelter: { name: 'Ratnapura Maha Vidyalaya', distance: '2.4 km', capacity: 500, occupancy: 312, open: true, phone: '045-2222-100' },
    history: 'Ratnapura town centre has flooded 6 times in the past 10 years. The most recent major flood was in 2017. Low-lying areas near the Kalu Ganga are most at risk.',
    floodEvents: [
      { year: 2024, name: 'Southwest Monsoon', peak: 5.10, desc: 'Widespread flooding in low-lying areas, 3,200 persons displaced.', duration: '4 days' },
      { year: 2022, name: 'Northeast Monsoon', peak: 4.85, desc: 'Major flood caused closure of Colombo–Ratnapura highway.', duration: '3 days' },
      { year: 2019, name: 'Southwest Monsoon', peak: 4.62, desc: 'Minor flood, agricultural damage in Kuruwita area.', duration: '2 days' },
      { year: 2017, name: 'Cyclone Mora', peak: 5.68, desc: 'Catastrophic flooding, 14 fatalities, 45,000 persons affected.', duration: '6 days' },
      { year: 2016, name: 'Southwest Monsoon', peak: 5.21, desc: 'Severe flooding, bridges damaged, 8,000 displaced.', duration: '5 days' },
    ],
  },
  Kalutara: {
    status: 'MINOR_FLOOD',
    gauge: { name: 'Kalu Ganga – Hanwella', level: 3.78, thresholds: { alert: 3.0, minor: 3.5, major: 4.0, critical: 4.5 }, change1h: +0.08, change6h: +0.32, trend: 'rising' },
    rainfall24h: 55, rainfallLabel: 'Heavy',
    shelter: { name: 'Kalutara North Pradeshiya Sabha Hall', distance: '1.8 km', capacity: 300, occupancy: 45, open: true, phone: '034-2222-200' },
    history: 'Kalutara district experiences seasonal flooding primarily along the Kalu Ganga during the southwest monsoon. Coastal areas also face risk during storm surges.',
    floodEvents: [
      { year: 2024, name: 'SW Monsoon', peak: 4.10, desc: 'Flooding in low-lying areas, roads blocked.', duration: '2 days' },
      { year: 2021, name: 'SW Monsoon', peak: 3.92, desc: 'Minor agricultural damage near riverbanks.', duration: '1 day' },
      { year: 2018, name: 'NE Monsoon', peak: 4.30, desc: 'Significant flooding, 1,200 displaced.', duration: '3 days' },
    ],
  },
  Colombo: {
    status: 'ALERT',
    gauge: { name: 'Kelani River – Hanwella', level: 3.21, thresholds: { alert: 3.0, minor: 3.5, major: 3.8, critical: 4.2 }, change1h: +0.04, change6h: +0.18, trend: 'rising' },
    rainfall24h: 38, rainfallLabel: 'Moderate',
    shelter: { name: 'Kelaniya Urban Council Hall', distance: '3.1 km', capacity: 800, occupancy: 0, open: false, phone: '011-2222-300' },
    history: 'Colombo faces flood risk primarily from the Kelani River during monsoon seasons and from urban drainage failures during intense rainfall events.',
    floodEvents: [
      { year: 2023, name: 'SW Monsoon', peak: 3.45, desc: 'Urban flooding in Kelaniya and Kolonnawa areas.', duration: '1 day' },
      { year: 2020, name: 'NE Monsoon', peak: 3.88, desc: 'Major urban flooding, thousands displaced.', duration: '2 days' },
    ],
  },
}

const DEFAULT_DISTRICT_DATA = DISTRICT_DATA.Ratnapura

const ACTIVE_ALERTS_DATA = [
  {
    id: 'A1', level: 'MAJOR_FLOOD', levelLabel: 'Major Flood Warning',
    color: '#dc2626', bg: '#fef2f2', border: '#fecaca',
    area: 'Ratnapura District — Kuruwita, Elapatha, Kalawana GN Divisions',
    issuedBy: 'Irrigation Department of Sri Lanka',
    issuedAt: '17 Jun 2026 · 14:00 LKT',
    meaning: 'The Kalu Ganga at Millakanda has exceeded the Major Flood level (4.7m) and is still rising. Low-lying areas within 500m of the riverbank are at immediate risk of inundation. Water levels may continue to rise for the next 6–12 hours.',
    actions: ['Move to upper floors or higher ground immediately', 'Do not attempt to cross flooded roads or streams', 'Keep children and elderly away from the riverbank', 'Call 1987 (DMC Emergency) if you need help to evacuate'],
    districts: ['Ratnapura'],
  },
  {
    id: 'A2', level: 'MINOR_FLOOD', levelLabel: 'Minor Flood Warning',
    color: '#f97316', bg: '#fff7ed', border: '#fed7aa',
    area: 'Kalutara District — Agalawatta, Palindanuwara GN Divisions',
    issuedBy: 'Irrigation Department of Sri Lanka',
    issuedAt: '17 Jun 2026 · 13:30 LKT',
    meaning: 'The Kalu Ganga has exceeded the Minor Flood level at Hanwella. Low-lying agricultural lands and homes in flood-prone areas may begin to flood. The situation is being closely monitored.',
    actions: ['Move valuables and livestock to higher ground', 'Prepare an emergency bag with essential documents', 'Know your nearest evacuation route', 'Monitor updates every 2 hours'],
    districts: ['Kalutara'],
  },
  {
    id: 'A3', level: 'ALERT', levelLabel: 'Flood Watch',
    color: '#ca8a04', bg: '#fef9c3', border: '#fde68a',
    area: 'Colombo District — Kelaniya, Kolonnawa areas',
    issuedBy: 'Disaster Management Centre',
    issuedAt: '17 Jun 2026 · 12:00 LKT',
    meaning: 'The Kelani River is above Alert level at Hanwella. While there is no immediate flood threat, conditions could change rapidly if rainfall continues. Residents in low-lying areas should remain vigilant.',
    actions: ['Stay informed — check updates every hour', 'Charge your phone and power bank', 'Identify your nearest emergency shelter', 'Keep important documents in a waterproof bag'],
    districts: ['Colombo'],
  },
]

const COMMUNITY_REPORTS = [
  { id: 'R001', time: '14:22', type: 'Flooded road', location: 'Kuruwita, Ratnapura', status: 'Under Review', color: '#f59e0b' },
  { id: 'R002', time: '13:55', type: 'River rising fast', location: 'Elapatha, Ratnapura', status: 'Actioned', color: '#16a34a' },
  { id: 'R003', time: '13:30', type: 'People needing help', location: 'Kalawana, Ratnapura', status: 'Actioned', color: '#16a34a' },
  { id: 'R004', time: '12:45', type: 'Flooded house', location: 'Ratnapura town', status: 'Received', color: '#64748b' },
  { id: 'R005', time: '11:20', type: 'Blocked drain/canal', location: 'Pelmadulla, Ratnapura', status: 'Under Review', color: '#f59e0b' },
]

const SPARKLINE_DATA = Array.from({ length: 24 }, (_, i) => ({
  h: i, v: +(3.8 + Math.sin(i * 0.35) * 0.6 + i * 0.038 + (Math.random() - 0.5) * 0.1).toFixed(2),
}))

const FLOOD_SAFETY_RULES = [
  { icon: '🚫', rule: 'Never cross a flooded road or bridge — even shallow water can sweep you away' },
  { icon: '📱', rule: 'Keep your phone charged and signed up for official alerts' },
  { icon: '🎒', rule: 'Keep an emergency bag ready with documents, medicine, and 3 days of food' },
  { icon: '🏠', rule: 'Know your nearest emergency shelter before a flood happens' },
  { icon: '🔌', rule: 'Turn off electricity at the mains if water enters your home' },
  { icon: '🚗', rule: 'Do not drive into floodwater — cars can be swept away in 30cm of fast water' },
  { icon: '🌊', rule: 'Move to upper floors if evacuation is not possible' },
  { icon: '📻', rule: 'Listen to official radio broadcasts for updates during power outages' },
]

const WHAT_TO_DO = {
  NORMAL: {
    color: '#16a34a', bg: '#f0fdf4', title: 'No Action Needed',
    text: 'Conditions are currently normal. Use this time to prepare for the monsoon season.',
    items: ['Check your emergency bag is ready', 'Know your nearest shelter location', 'Save emergency numbers in your phone', 'Clear drains and gutters around your home'],
    emergency: false,
  },
  ALERT: {
    color: '#ca8a04', bg: '#fefce8', title: 'Be Prepared',
    text: 'The river is above alert level. While flooding is not occurring yet, conditions can change rapidly.',
    items: ['Charge your phone now', 'Pack essential documents in a waterproof bag', 'Know your evacuation route', 'Keep listening to official updates'],
    emergency: false,
  },
  MINOR_FLOOD: {
    color: '#ea580c', bg: '#fff7ed', title: 'Prepare to Evacuate',
    text: 'Minor flooding is occurring or imminent. Take action now — do not wait for water to enter your home.',
    items: ['Move valuables and livestock to higher ground immediately', 'Contact your GN Officer or neighbour', 'Do not let children near the river or drains', 'Be ready to leave within 30 minutes if the situation worsens'],
    emergency: true,
  },
  MAJOR_FLOOD: {
    color: '#dc2626', bg: '#fef2f2', title: '⚠ EVACUATE NOW',
    text: 'Major flooding is occurring. If you are near the riverbank or in a low-lying area — leave NOW. Do not wait.',
    items: ['LEAVE IMMEDIATELY if you are near the riverbank', 'Call 1987 (DMC Emergency) if you cannot evacuate', 'Do NOT attempt to cross any flooded road', 'Go to the nearest designated shelter'],
    emergency: true,
  },
  CRITICAL: {
    color: '#7f1d1d', bg: '#fecaca', title: '🆘 CRITICAL — EVACUATE IMMEDIATELY',
    text: 'Catastrophic flooding. This is a life-threatening emergency. Leave immediately.',
    items: ['EVACUATE NOW — do not return for possessions', 'Call 1987 immediately', 'Stay on high ground', 'Wait for official all-clear before returning home'],
    emergency: true,
  },
}

const EMERGENCY_CONTACTS = [
  { label: 'DMC Emergency', number: '1987', color: '#dc2626' },
  { label: 'Irrigation Department', number: '+94 11 269 4000', color: '#2563eb' },
  { label: 'Police Emergency', number: '119', color: '#2563eb' },
  { label: 'Fire & Rescue', number: '110', color: '#f97316' },
  { label: 'Ambulance', number: '1990', color: '#16a34a' },
]

// ─── Small components ─────────────────────────────────────────────────────────
const Card = ({ children, style = {} }) => (
  <div style={{
    background: '#fff', borderRadius: 12,
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    overflow: 'hidden', ...style,
  }}>{children}</div>
)

const SectionTitle = ({ children, sub }) => (
  <div style={{ marginBottom: 16 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: 0 }}>{children}</h2>
    {sub && <p style={{ fontSize: 13, color: '#64748b', marginTop: 3, margin: 0 }}>{sub}</p>}
  </div>
)

// ─── Visual gauge bar ─────────────────────────────────────────────────────────
function GaugeBar({ level, thresholds }) {
  const max = thresholds.critical * 1.15
  const pct = (l) => Math.min(100, (l / max) * 100)
  const currentPct = pct(level)

  const zones = [
    { label: 'Normal', from: 0, to: pct(thresholds.alert), color: '#3b82f6' },
    { label: 'Alert', from: pct(thresholds.alert), to: pct(thresholds.minor), color: '#eab308' },
    { label: 'Minor', from: pct(thresholds.minor), to: pct(thresholds.major), color: '#f97316' },
    { label: 'Major', from: pct(thresholds.major), to: pct(thresholds.critical), color: '#ef4444' },
    { label: 'Critical', from: pct(thresholds.critical), to: 100, color: '#7f1d1d' },
  ]

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
      {/* Bar */}
      <div style={{ width: 48, height: 260, position: 'relative', flexShrink: 0 }}>
        {/* Background zones bottom to top */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: 8, overflow: 'hidden', display: 'flex', flexDirection: 'column-reverse' }}>
          {zones.map((z, i) => (
            <div key={i} style={{
              height: `${z.to - z.from}%`,
              background: currentPct >= z.from ? z.color : z.color + '30',
              transition: 'all 0.5s',
            }} />
          ))}
        </div>

        {/* Current level indicator */}
        <div style={{
          position: 'absolute',
          bottom: `${currentPct}%`,
          left: -4, right: -4,
          height: 3,
          background: '#fff',
          boxShadow: '0 0 6px rgba(0,0,0,0.5)',
          transform: 'translateY(50%)',
          zIndex: 2,
        }} />

        {/* Level label */}
        <div style={{
          position: 'absolute',
          bottom: `${currentPct}%`,
          left: 52,
          transform: 'translateY(50%)',
          fontSize: 13,
          fontWeight: 800,
          color: '#0f172a',
          whiteSpace: 'nowrap',
          zIndex: 3,
        }}>
          {level.toFixed(2)} m ←
        </div>
      </div>

      {/* Labels column */}
      <div style={{ flex: 1, height: 260, position: 'relative' }}>
        {[
          { label: `Critical: ${thresholds.critical}m`, pct: pct(thresholds.critical), color: '#7f1d1d' },
          { label: `Major: ${thresholds.major}m`, pct: pct(thresholds.major), color: '#ef4444' },
          { label: `Minor: ${thresholds.minor}m`, pct: pct(thresholds.minor), color: '#f97316' },
          { label: `Alert: ${thresholds.alert}m`, pct: pct(thresholds.alert), color: '#eab308' },
          { label: 'Gauge Zero: 0m', pct: 1, color: '#94a3b8' },
        ].map((t, i) => (
          <div key={i} style={{
            position: 'absolute',
            bottom: `${t.pct}%`,
            transform: 'translateY(50%)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <div style={{ width: 16, height: 1, background: t.color + '80' }} />
            <span style={{ fontSize: 10, color: t.color, fontWeight: 600, whiteSpace: 'nowrap' }}>{t.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function M3CommunityPage() {
  const [lang, setLang]         = useState(() => localStorage.getItem('cidss_community_lang') || 'en')
  const [province, setProvince] = useState('Sabaragamuwa')
  const [district, setDistrict] = useState('Ratnapura')
  const [acknowledged, setAcknowledged] = useState({})
  const [expandedAccordion, setExpandedAccordion] = useState(null)
  const [showContacts, setShowContacts] = useState(false)
  const [reportForm, setReportForm]   = useState({ type: '', desc: '', depth: '', houses: '', name: '', phone: '', gnDiv: '' })
  const [reportSent, setReportSent]   = useState(false)
  const [reportRef, setReportRef]     = useState('')

  const t   = T[lang]
  const dd  = DISTRICT_DATA[district] || DEFAULT_DISTRICT_DATA
  const wdt = WHAT_TO_DO[dd.status] || WHAT_TO_DO.NORMAL
  const districtAlerts = ACTIVE_ALERTS_DATA.filter(a => a.districts.includes(district))

  const changeLang = (l) => { setLang(l); localStorage.setItem('cidss_community_lang', l) }

  const setMyLocation = () => {
    setProvince('Sabaragamuwa'); setDistrict('Ratnapura')
    localStorage.setItem('cidss_community_province', 'Sabaragamuwa')
    localStorage.setItem('cidss_community_district', 'Ratnapura')
  }

  const submitReport = () => {
    const ref = `#COM-${Date.now().toString().slice(-6)}`
    setReportRef(ref); setReportSent(true)
    setTimeout(() => setReportSent(false), 6000)
    setReportForm({ type:'', desc:'', depth:'', houses:'', name:'', phone:'', gnDiv:'' })
  }

  const shareAlert = (a) => {
    const text = `🚨 ${a.levelLabel}\n📍 ${a.area}\n⏱ ${a.issuedAt}\n\n${a.meaning}\n\nWhat to do:\n${a.actions.map((x,i)=>`${i+1}. ${x}`).join('\n')}\n\nSource: Irrigation Department of Sri Lanka`
    navigator.clipboard?.writeText(text).then(() => alert('Alert text copied to clipboard. You can now paste it into WhatsApp.'))
  }

  const statusConfig = {
    NORMAL:      { label: 'Normal',      color: '#16a34a', bg: '#dcfce7' },
    ALERT:       { label: 'Flood Watch', color: '#ca8a04', bg: '#fef9c3' },
    MINOR_FLOOD: { label: 'Minor Flood Warning', color: '#ea580c', bg: '#ffedd5' },
    MAJOR_FLOOD: { label: 'Major Flood Warning', color: '#dc2626', bg: '#fee2e2' },
    CRITICAL:    { label: 'Critical',    color: '#7f1d1d', bg: '#fecaca' },
  }

  const sc = statusConfig[dd.status] || statusConfig.NORMAL

  return (
    <div style={{ background: '#f0f4f8', minHeight: '100%', fontFamily: 'inherit' }}>

      {/* ── Header ── */}
      <div style={{ background: '#0d2a4a', color: '#fff', padding: '16px 20px' }}>
        {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: '#fff' }}>{t.title}</h1>
            <p style={{ fontSize: 12, color: '#7da5c7', marginTop: 3, margin: 0 }}>{t.sub}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Lang toggle *
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.1)', borderRadius: 8, padding: 3, gap: 2 }}>
              {['en','si','ta'].map(l => (
                <button key={l} onClick={() => changeLang(l)} style={{
                  padding: '4px 10px', fontSize: 11, fontWeight: 700, borderRadius: 5,
                  border: 'none', cursor: 'pointer',
                  background: lang === l ? '#fff' : 'transparent',
                  color: lang === l ? '#0d2a4a' : '#7da5c7',
                }}>{l.toUpperCase()}</button>
              ))}
            </div>
            {districtAlerts.length > 0 && (
              <div style={{
                background: '#dc2626', color: '#fff', borderRadius: 20,
                padding: '4px 12px', fontSize: 12, fontWeight: 700,
                animation: 'none',
              }}>
                🔔 {districtAlerts.length} {t.activeWarnings}
              </div>
            )}
          </div>
        </div> */}

        {/* Location + time row */}
        <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#7da5c7' }}>
            🗓 Tue, 17 Jun 2026 · 14:45 LKT
          </span>
          <span style={{ fontSize: 12, color: '#7da5c7' }}>
            {t.lastUpdated}: 14:45 LKT
          </span>
          <button onClick={setMyLocation} style={{
            padding: '4px 12px', fontSize: 12, fontWeight: 600, borderRadius: 6,
            background: '#1d6fd4', color: '#fff', border: 'none', cursor: 'pointer',
          }}>📍 {t.myLocation}</button>
          <select value={province} onChange={e => { setProvince(e.target.value); setDistrict(DISTRICTS[e.target.value]?.[0] || '') }}
            style={{ padding: '4px 8px', fontSize: 12, borderRadius: 6, border: '1px solid #2d5a84', background: '#0a1f3c', color: '#e2e8f0' }}>
            <option value="">{t.selectProvince}</option>
            {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={district} onChange={e => setDistrict(e.target.value)}
            style={{ padding: '4px 8px', fontSize: 12, borderRadius: 6, border: '1px solid #2d5a84', background: '#0a1f3c', color: '#e2e8f0' }}>
            <option value="">{t.selectDistrict}</option>
            {(DISTRICTS[province] || []).map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div style={{ padding: 16 }}>

        {/* ── Status strip ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 16 }}>

          {/* District status */}
          <div style={{ background: sc.bg, border: `2px solid ${sc.color}`, borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: sc.color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
              {district || 'Your District'} Status
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: sc.color }}>{sc.label}</div>
            <div style={{ fontSize: 12, color: sc.color, marginTop: 4, opacity: 0.8 }}>
              {dd.gauge.trend === 'rising' ? '↑ Situation worsening' : dd.gauge.trend === 'falling' ? '↓ Situation improving' : '→ Stable'}
            </div>
          </div>

          {/* Nearest river */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
              Nearest River
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>{dd.gauge.name}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: sc.color }}>{dd.gauge.level.toFixed(2)} m</div>
            <div style={{ fontSize: 12, color: dd.gauge.trend === 'rising' ? '#dc2626' : '#16a34a', marginTop: 4, fontWeight: 600 }}>
              {dd.gauge.trend === 'rising' ? '↑ Rising' : dd.gauge.trend === 'falling' ? '↓ Falling' : '→ Stable'}
            </div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>
              {dd.status === 'MAJOR_FLOOD'
                ? 'ABOVE major flood level and rising. Residents near the riverbank should evacuate.'
                : dd.status === 'MINOR_FLOOD'
                ? 'Above minor flood level. Low-lying areas may be affected.'
                : dd.status === 'ALERT'
                ? 'Above alert level. Monitor closely.'
                : 'Within normal range. No immediate threat.'}
            </div>
          </div>

          {/* Rainfall */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
              {t.rainfall24h}
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: dd.rainfall24h > 64 ? '#dc2626' : dd.rainfall24h > 35 ? '#f97316' : '#16a34a' }}>
              {dd.rainfall24h} mm
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4,
              color: dd.rainfall24h > 64 ? '#dc2626' : dd.rainfall24h > 35 ? '#f97316' : '#16a34a' }}>
              {dd.rainfallLabel}
            </div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
              {dd.rainfall24h > 64 ? 'Extreme rainfall. Flooding very likely.'
                : dd.rainfall24h > 35 ? 'Heavy rainfall. Risk of localised flooding.'
                : 'Moderate rainfall. Monitor for changes.'}
            </div>
          </div>

          {/* Nearest shelter */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
              {t.shelter}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', flex: 1, paddingRight: 8 }}>
                {dd.shelter.name}
              </div>
              <span style={{
                fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 4,
                background: dd.shelter.open ? '#dcfce7' : '#fee2e2',
                color: dd.shelter.open ? '#16a34a' : '#dc2626',
                flexShrink: 0,
              }}>{dd.shelter.open ? t.open : t.closed}</span>
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>📍 {dd.shelter.distance} away</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
              {t.capacity}: {dd.shelter.capacity} · {t.occupancy}: {dd.shelter.occupancy}
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#2563eb', marginTop: 6 }}>
              📞 {dd.shelter.phone}
            </div>
          </div>
        </div>

        {/* ── Active alerts ── */}
        <div style={{ marginBottom: 16 }}>
          <SectionTitle>{t.activeWarnings} — {district || 'Your Area'}</SectionTitle>

          {districtAlerts.length === 0 ? (
            <div style={{
              background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: 12,
              padding: '20px 24px', textAlign: 'center',
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#16a34a' }}>{t.noAlerts}</div>
              <div style={{ fontSize: 13, color: '#4ade80', marginTop: 4 }}>{t.noAlertsSub}</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {districtAlerts.map(a => (
                <div key={a.id} style={{
                  background: a.bg, border: `2px solid ${a.border}`,
                  borderRadius: 12, padding: '16px 18px',
                  borderLeft: `6px solid ${a.color}`,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                    <div style={{
                      background: a.color, color: '#fff', fontSize: 13,
                      fontWeight: 800, padding: '4px 12px', borderRadius: 6,
                    }}>{a.levelLabel}</div>
                    <span style={{ fontSize: 11, color: '#64748b' }}>Issued: {a.issuedAt}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>📍 {a.area}</div>
                  <div style={{ fontSize: 12, color: '#374151', marginBottom: 10, lineHeight: 1.6 }}>{a.meaning}</div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: a.color, marginBottom: 6 }}>What you should do now:</div>
                    {a.actions.map((ac, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#374151', marginBottom: 4 }}>
                        <span style={{ color: a.color, fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                        <span>{ac}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button onClick={() => shareAlert(a)} style={{
                      padding: '7px 14px', fontSize: 12, fontWeight: 600,
                      background: '#fff', color: a.color, border: `1px solid ${a.color}`,
                      borderRadius: 7, cursor: 'pointer',
                    }}>📤 {t.share}</button>
                    <button onClick={() => setAcknowledged(p => ({ ...p, [a.id]: true }))} style={{
                      padding: '7px 14px', fontSize: 12, fontWeight: 600,
                      background: acknowledged[a.id] ? '#dcfce7' : a.color,
                      color: acknowledged[a.id] ? '#16a34a' : '#fff',
                      border: 'none', borderRadius: 7, cursor: 'pointer',
                    }}>
                      {acknowledged[a.id] ? t.acknowledged : t.acknowledge}
                    </button>
                    <div style={{ fontSize: 11, color: '#64748b', alignSelf: 'center' }}>
                      Issued by: {a.issuedBy}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Three columns ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 16 }}>

          {/* River gauge visual */}
          <Card>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{t.riverLevel}</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>{dd.gauge.name}</div>
            </div>
            <div style={{ padding: '16px' }}>
              <GaugeBar level={dd.gauge.level} thresholds={dd.gauge.thresholds} />

              <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: t.currentLevel, val: `${dd.gauge.level.toFixed(2)} m`, color: sc.color },
                  { label: t.change1h, val: `${dd.gauge.change1h > 0 ? '+' : ''}${dd.gauge.change1h.toFixed(2)} m`, color: dd.gauge.change1h > 0 ? '#dc2626' : '#16a34a' },
                  { label: t.change6h, val: `${dd.gauge.change6h > 0 ? '+' : ''}${dd.gauge.change6h.toFixed(2)} m`, color: dd.gauge.change6h > 0 ? '#dc2626' : '#16a34a' },
                  { label: t.trend, val: dd.gauge.trend === 'rising' ? '↑ Rising' : dd.gauge.trend === 'falling' ? '↓ Falling' : '→ Stable', color: dd.gauge.trend === 'rising' ? '#dc2626' : '#16a34a' },
                ].map(item => (
                  <div key={item.label} style={{ background: '#f8fafc', borderRadius: 8, padding: '8px 10px' }}>
                    <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>{item.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: item.color, marginTop: 2 }}>{item.val}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 12, padding: '10px 12px', background: sc.bg, borderRadius: 8, border: `1px solid ${sc.color}33` }}>
                <div style={{ fontSize: 12, color: sc.color, fontWeight: 600, lineHeight: 1.5 }}>
                  {dd.status === 'MAJOR_FLOOD'
                    ? 'The river is ABOVE major flood level and still rising. This is dangerous. If you live near the riverbank, you should leave now.'
                    : dd.status === 'MINOR_FLOOD'
                    ? 'The river is above minor flood level. Low-lying areas are at risk. Be prepared to move.'
                    : dd.status === 'ALERT'
                    ? 'The river is above alert level. Monitor updates closely and prepare.'
                    : 'The river is within normal range. No immediate action needed.'}
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 4 }}>24h trend</div>
                <ResponsiveContainer width="100%" height={50}>
                  <LineChart data={SPARKLINE_DATA}>
                    <Line type="monotone" dataKey="v" stroke={sc.color} strokeWidth={2} dot={false} />
                    <Tooltip contentStyle={{ fontSize: 11 }} formatter={v => [`${v} m`]} labelFormatter={() => ''} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>

          {/* What to do */}
          <Card>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', background: wdt.bg }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: wdt.color }}>{t.whatToDo}</div>
            </div>
            <div style={{ padding: '14px 16px' }}>
              <div style={{
                background: wdt.bg, border: `2px solid ${wdt.color}44`,
                borderRadius: 10, padding: '12px 14px', marginBottom: 14,
              }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: wdt.color, marginBottom: 6 }}>{wdt.title}</div>
                <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>{wdt.text}</div>
              </div>

              <div style={{ marginBottom: 14 }}>
                {wdt.items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'flex-start' }}>
                    <span style={{
                      width: 22, height: 22, borderRadius: '50%', background: wdt.color,
                      color: '#fff', fontSize: 11, fontWeight: 800, display: 'flex',
                      alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>{i + 1}</span>
                    <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>

              {wdt.emergency && (
                <a href="tel:1987" style={{ display: 'block', textDecoration: 'none' }}>
                  <div style={{
                    background: '#dc2626', color: '#fff', borderRadius: 10,
                    padding: '14px', textAlign: 'center', marginBottom: 12,
                  }}>
                    <div style={{ fontSize: 22, fontWeight: 900 }}>📞 1987</div>
                    <div style={{ fontSize: 12, marginTop: 2, opacity: 0.9 }}>DMC Emergency Hotline — Call Now</div>
                  </div>
                </a>
              )}

              {/* Emergency contacts accordion */}
              <button onClick={() => setShowContacts(v => !v)} style={{
                width: '100%', padding: '10px 12px', background: '#f8fafc',
                border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                fontSize: 13, fontWeight: 600, color: '#374151',
              }}>
                {t.emergencyContacts}
                <span>{showContacts ? '▲' : '▼'}</span>
              </button>
              {showContacts && (
                <div style={{ border: '1px solid #e2e8f0', borderTop: 'none', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
                  {EMERGENCY_CONTACTS.map((c, i) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '9px 12px', borderBottom: i < EMERGENCY_CONTACTS.length - 1 ? '1px solid #f1f5f9' : 'none',
                    }}>
                      <span style={{ fontSize: 12, color: '#374151' }}>{c.label}</span>
                      <a href={`tel:${c.number}`} style={{ fontSize: 14, fontWeight: 800, color: c.color, textDecoration: 'none' }}>
                        {c.number}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Community report */}
          <Card>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{t.reportTitle}</div>
            </div>
            <div style={{ padding: '14px 16px' }}>
              {reportSent ? (
                <div style={{ background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: 10, padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#16a34a', marginBottom: 4 }}>{t.reportSuccess}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Reference: {reportRef}</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'Type of report', key: 'type', type: 'select', options: ['', 'Flooded road', 'Flooded house', 'Blocked drain/canal', 'Landslide risk', 'Water supply disrupted', 'People needing help', 'River rising fast', 'Other'] },
                    { label: 'Your GN Division', key: 'gnDiv', type: 'text', placeholder: 'e.g. Kuruwita' },
                    { label: 'Description', key: 'desc', type: 'textarea', placeholder: 'Describe what you see in plain language…' },
                    { label: 'Estimated water depth (optional)', key: 'depth', type: 'select', options: ['', 'Ankle deep', 'Knee deep', 'Waist deep', 'Above waist', 'Road submerged'] },
                    { label: 'Households affected (optional)', key: 'houses', type: 'number', placeholder: '0' },
                    { label: 'Your name (optional)', key: 'name', type: 'text', placeholder: 'Anonymous' },
                    { label: 'Phone number (optional)', key: 'phone', type: 'tel', placeholder: '+94 7X XXX XXXX' },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ fontSize: 11, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 3 }}>{f.label}</label>
                      {f.type === 'select' ? (
                        <select value={reportForm[f.key]} onChange={e => setReportForm(p => ({ ...p, [f.key]: e.target.value }))}
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 7, color: '#374151', background: '#fff' }}>
                          {f.options.map(o => <option key={o} value={o}>{o || '-- Select --'}</option>)}
                        </select>
                      ) : f.type === 'textarea' ? (
                        <textarea value={reportForm[f.key]} onChange={e => setReportForm(p => ({ ...p, [f.key]: e.target.value }))}
                          placeholder={f.placeholder} rows={3}
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 7, color: '#374151', resize: 'vertical', boxSizing: 'border-box' }} />
                      ) : (
                        <input type={f.type} value={reportForm[f.key]} onChange={e => setReportForm(p => ({ ...p, [f.key]: e.target.value }))}
                          placeholder={f.placeholder}
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 7, color: '#374151', boxSizing: 'border-box' }} />
                      )}
                    </div>
                  ))}
                  <button onClick={submitReport} disabled={!reportForm.type} style={{
                    padding: '10px', background: reportForm.type ? '#2563eb' : '#94a3b8',
                    color: '#fff', border: 'none', borderRadius: 8, cursor: reportForm.type ? 'pointer' : 'not-allowed',
                    fontSize: 13, fontWeight: 700, marginTop: 4,
                  }}>{t.reportSubmit}</button>
                </div>
              )}

              {/* Recent reports */}
              <div style={{ marginTop: 16, borderTop: '1px solid #f1f5f9', paddingTop: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>{t.recentReports}</div>
                {COMMUNITY_REPORTS.map(r => (
                  <div key={r.id} style={{
                    display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'flex-start',
                    padding: '7px 0', borderBottom: '1px solid #f8fafc',
                  }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b' }}>{r.type}</div>
                      <div style={{ fontSize: 10, color: '#94a3b8' }}>{r.location} · {r.time}</div>
                    </div>
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 4, flexShrink: 0,
                      background: r.color + '15', color: r.color,
                    }}>{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* ── Flood risk map (simplified SVG) ── */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{t.floodRiskMap} — {district}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 0 }}>
            <div style={{ position: 'relative', height: 280, background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)' }}>
              <svg width="100%" height="100%" viewBox="0 0 600 280">
                {/* District outline */}
                <path d="M80,40 L520,40 L540,240 L60,240 Z" fill="#a7f3d0" stroke="#059669" strokeWidth="2" />
                {/* Flood-prone zone */}
                <ellipse cx="300" cy="160" rx="120" ry="55" fill="#ef4444" opacity="0.25" />
                <ellipse cx="200" cy="190" rx="70" ry="35" fill="#f97316" opacity="0.2" />
                {/* River */}
                <path d="M80,180 Q200,140 300,160 Q400,180 520,150" stroke="#1d4ed8" strokeWidth="4" fill="none" opacity="0.7" />
                {/* Gauge marker */}
                <circle cx="300" cy="160" r="14" fill={sc.color} opacity="0.3" />
                <circle cx="300" cy="160" r="7" fill={sc.color} />
                <text x="316" y="155" fontSize="11" fill="#1e293b" fontWeight="700">{dd.gauge.level.toFixed(2)}m</text>
                {/* Shelter */}
                <text x="380" y="105" fontSize="18">⛺</text>
                <text x="400" y="112" fontSize="10" fill="#374151" fontWeight="600">Shelter</text>
                {/* Hospital */}
                <text x="150" y="90" fontSize="18">🏥</text>
                <text x="170" y="97" fontSize="10" fill="#374151" fontWeight="600">Hospital</text>
                {/* Roads */}
                <line x1="80" y1="160" x2="520" y2="160" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 3" />
                <line x1="300" y1="40" x2="300" y2="240" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 3" />
                {/* Labels */}
                <text x="290" y="35" fontSize="12" fill="#1e293b" fontWeight="700" textAnchor="middle">{district} District</text>
              </svg>
              {/* Legend */}
              <div style={{
                position: 'absolute', bottom: 10, left: 10,
                background: 'rgba(255,255,255,0.95)', borderRadius: 8, padding: '8px 12px',
                fontSize: 11,
              }}>
                {[['#ef4444','High flood risk'],['#f97316','Moderate risk'],['#1d4ed8','River'],['#94a3b8','Roads']].map(([c,l]) => (
                  <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'inline-block' }} />
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ width: 220, padding: '14px 16px', background: '#f8fafc', borderLeft: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>Area Flood Risk</div>
              <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.6 }}>{dd.history}</div>
              <div style={{ marginTop: 12, padding: '8px 10px', background: sc.bg, borderRadius: 7 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: sc.color }}>Current: {sc.label}</div>
              </div>
            </div>
          </div>
        </Card>

        {/* ── Awareness accordion ── */}
        <div style={{ marginBottom: 16 }}>
          <SectionTitle>{t.awarenessTitle}</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              {
                id: 'safety', title: '🛡 Flood Safety Rules',
                content: (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                    {FLOOD_SAFETY_RULES.map((r, i) => (
                      <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <span style={{ fontSize: 20, flexShrink: 0 }}>{r.icon}</span>
                        <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>{r.rule}</span>
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                id: 'calendar', title: '📅 Monsoon Season Calendar',
                content: (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 4, marginBottom: 12 }}>
                      {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => {
                        const isSW = i >= 4 && i <= 8
                        const isNE = i >= 9 || i <= 0
                        const isCurrent = i === 5
                        return (
                          <div key={m} style={{
                            textAlign: 'center', padding: '8px 4px', borderRadius: 6,
                            background: isCurrent ? '#2563eb' : isSW ? '#06b6d4' : isNE ? '#8b5cf6' : '#f1f5f9',
                            color: isCurrent ? '#fff' : isSW ? '#fff' : isNE ? '#fff' : '#64748b',
                            fontSize: 10, fontWeight: isCurrent ? 800 : 600,
                          }}>
                            {m}
                          </div>
                        )
                      })}
                    </div>
                    <div style={{ display: 'flex', gap: 16 }}>
                      {[['#06b6d4','SW Monsoon (May–Sep)'],['#8b5cf6','NE Monsoon (Oct–Jan)'],['#2563eb','Current Month']].map(([c,l]) => (
                        <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                          <span style={{ width: 12, height: 12, borderRadius: 3, background: c, display: 'inline-block' }} />
                          <span style={{ color: '#374151' }}>{l}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 12, padding: '10px 12px', background: '#eff6ff', borderRadius: 8, fontSize: 12, color: '#1d4ed8' }}>
                      📍 June is peak Southwest Monsoon season. Rainfall is heaviest in the Wet Zone (Ratnapura, Kalutara, Galle). Expect frequent heavy showers and elevated river levels.
                    </div>
                  </div>
                ),
              },
              {
                id: 'levels', title: '💧 What Flood Levels Mean',
                content: (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                    {[
                      { level: 'Alert', color: '#ca8a04', bg: '#fef9c3', desc: 'The river is higher than normal but not yet flooding. Stay informed and be ready to act.' },
                      { level: 'Minor Flood', color: '#ea580c', bg: '#ffedd5', desc: 'Water may enter low-lying agricultural land and homes. Move valuables and prepare to evacuate.' },
                      { level: 'Major Flood', color: '#dc2626', bg: '#fee2e2', desc: 'Significant flooding is occurring. Evacuate now if you are in a flood-prone area. Do not wait.' },
                      { level: 'Critical', color: '#7f1d1d', bg: '#fecaca', desc: 'Extreme flooding. Life-threatening. Evacuate immediately and call 1987 for emergency assistance.' },
                    ].map(l => (
                      <div key={l.level} style={{ background: l.bg, border: `1px solid ${l.color}44`, borderRadius: 8, padding: '12px 14px' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: l.color, marginBottom: 6 }}>{l.level}</div>
                        <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.5 }}>{l.desc}</div>
                      </div>
                    ))}
                  </div>
                ),
              },
            ].map(section => (
              <div key={section.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
                <button onClick={() => setExpandedAccordion(expandedAccordion === section.id ? null : section.id)}
                  style={{
                    width: '100%', padding: '14px 16px', display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 14, fontWeight: 700, color: '#1e293b', textAlign: 'left',
                  }}>
                  {section.title}
                  <span style={{ color: '#94a3b8' }}>{expandedAccordion === section.id ? '▲' : '▼'}</span>
                </button>
                {expandedAccordion === section.id && (
                  <div style={{ padding: '0 16px 16px', borderTop: '1px solid #f1f5f9' }}>
                    {section.content}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Historical events timeline ── */}
        <Card>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{t.historyTitle} — {district}</div>
            <span style={{ fontSize: 12, color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}>{t.historyLink}</span>
          </div>
          <div style={{ padding: '16px' }}>
            {(dd.floodEvents || []).map((ev, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, marginBottom: 16, paddingBottom: 16,
                borderBottom: i < dd.floodEvents.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <div style={{ width: 56, flexShrink: 0, textAlign: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#2563eb' }}>{ev.year}</div>
                  <div style={{
                    width: 12, height: 12, borderRadius: '50%', background: ev.peak > 5 ? '#dc2626' : ev.peak > 4.5 ? '#f97316' : '#eab308',
                    margin: '6px auto 0',
                  }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{ev.name}</span>
                    <span style={{ fontSize: 11, color: '#dc2626', fontWeight: 700, fontFamily: 'monospace' }}>
                      Peak: {ev.peak.toFixed(2)} m
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#374151' }}>{ev.desc}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>Duration: {ev.duration}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}