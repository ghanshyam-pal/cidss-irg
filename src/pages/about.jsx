import React, { useState } from 'react';

// ─── Inline Style Design Tokens (Matching Dashboard System) ─────────────────
const styles = {
  container: {
    background: '#f0f4f8',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif',
    color: '#1e293b',
    padding: '24px 16px',
  },
  wrapper: {
    maxWidth: 1200,
    margin: '0 auto',
  },
  card: {
    background: '#ffffff',
    borderRadius: 12,
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    overflow: 'hidden',
    marginBottom: 20,
  },
  heroBanner: {
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #1e40af 100%)',
    color: '#ffffff',
    padding: '48px 32px',
    borderRadius: 16,
    marginBottom: 24,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.15)',
    position: 'relative',
    overflow: 'hidden',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: 'rgba(59, 130, 246, 0.2)',
    border: '1px solid rgba(147, 197, 253, 0.3)',
    color: '#93c5fd',
    padding: '4px 12px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 800,
    margin: '0 0 12px 0',
    lineHeight: 1.25,
    letterSpacing: '-0.02em',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#94a3b8',
    margin: 0,
    maxWidth: 780,
    lineHeight: 1.6,
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: 20,
    marginBottom: 20,
  },
  gridThree: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    padding: '14px 20px',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#ffffff',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: '#0f172a',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  cardBody: {
    padding: 20,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 800,
    color: '#2563eb',
    margin: '0 0 4px 0',
    fontFamily: 'monospace',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: 600,
  },
  pillarIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    background: '#eff6ff',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 20,
    marginBottom: 14,
  },
  techTag: {
    display: 'inline-block',
    padding: '4px 10px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 600,
    color: '#475569',
    marginRight: 6,
    marginBottom: 6,
  },
  accordionHeader: {
    padding: '14px 16px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    cursor: 'pointer',
    marginBottom: 8,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontWeight: 600,
    fontSize: 13,
  }
};

export default function AboutCIDSS() {
  const [activeFaq, setActiveFaq] = useState(null);

  const pillars = [
    {
      icon: '🌊',
      title: 'Hydrological Optimization',
      desc: 'Real-time telemetry and hydraulic modeling to balance reservoir releases, main channel diversions, and tertiary canal allocations dynamically.'
    },
    {
      icon: '🌦️',
      title: 'Climate-Smart Forecasting',
      desc: 'Integrates high-resolution numerical weather models and seasonal precipitation projections to mitigate drought vulnerabilities.'
    },
    {
      icon: '📡',
      title: 'Automated Telemetry',
      desc: 'IoT-enabled automated water level sensors, rain gauges, and barrage gate status monitoring spanning all major river basins.'
    },
    {
      icon: '⚠️',
      title: 'Early Warning & Flood Risk',
      desc: 'Automated flood routing alerts, warning threshold indicators, and emergency spillway notification protocols for low-lying communities.'
    }
  ];

  const systemStats = [
    { label: 'River Basins Integrated', value: '103+', sub: 'Comprehensive spatial coverage' },
    { label: 'Hydrologic Telemetry Nodes', value: '450+', sub: 'Real-time 15-min interval logging' },
    { label: 'Command Reservoirs Managed', value: '74', sub: 'Total capacity > 4,200 MCM' },
    { label: 'Agricultural Command Area', value: '550k Ha', sub: 'Irrigated paddy & seasonal crops' },
  ];

  const techStack = [
    'React GIS (Leaflet / GeoJSON)', 'HEC-HMS Hydrologic Modeling', 'HEC-RAS Hydraulic Routing',
    'IDW Spatial Interpolation', 'Python GeoPandas Pipeline', 'Recharts Visualizations',
    'PostgreSQL / PostGIS Engine', 'RESTful Telemetry API'
  ];

  const faqs = [
    {
      q: 'What is the primary objective of the CIDSS Project?',
      a: 'The Co-Integration of Decision Support System (CIDSS) enhances agricultural resilience by providing water resource managers real-time data on river levels, reservoir storage, and weather forecasts for optimized irrigation allocation.'
    },
    {
      q: 'How frequently is telemetry data updated on the platform?',
      a: 'Automated rain gauges and water level monitoring stations send telemetry data every 15 minutes. Numerical weather prediction layers refresh on a 6-hour cycle.'
    },
    {
      q: 'How are flood warnings and downstream spill alerts calculated?',
      a: 'Warnings trigger dynamically when sensor readings cross pre-calibrated alert thresholds (Minor Flood, Major Flood, Critical Capacity) combined with 48-hour upstream rainfall runoff simulations.'
    }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>

        {/* ── Hero Banner Section ── */}
        <div style={styles.heroBanner}>
          <div style={styles.heroBadge}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#60a5fa' }} />
            National Irrigation & Water Management System
          </div>
          <h1 style={styles.heroTitle}>
            Co-Integration of Decision Support System (CIDSS)
          </h1>
          <p style={styles.heroSubtitle}>
            An enterprise spatial analytics and hydro-meteorological decision support platform empowering sustainable water resource allocation, reservoir management, and climate-resilient agriculture across Sri Lanka’s river basins.
          </p>
        </div>

        {/* ── Key System Metrics Row ── */}
        <div style={styles.gridThree}>
          {systemStats.map((stat, i) => (
            <div key={i} style={styles.card}>
              <div style={styles.cardBody}>
                <div style={styles.statValue}>{stat.value}</div>
                <div style={styles.statLabel}>{stat.label}</div>
                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>{stat.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Mission & Vision ── */}
        <div style={styles.gridTwo}>
          <div style={styles.card}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>🎯 Project Mission</h3>
            </div>
            <div style={{ ...styles.cardBody, fontSize: 13, color: '#475569', lineHeight: 1.6 }}>
              To transform traditional irrigation scheduling into a data-driven, climate-adaptive operation. CIDSS bridges real-time telemetry with predictive hydrological modeling to maximize agricultural yield, prevent crop water stress during dry spells, and protect downstream catchments from flood events.
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>👁️ Strategic Vision</h3>
            </div>
            <div style={{ ...styles.cardBody, fontSize: 13, color: '#475569', lineHeight: 1.6 }}>
              To establish a unified digital twin for national water infrastructure, enabling institutional stakeholders—including the Department of Irrigation and Agrarian Services—to collaboratively respond to climate variability and extreme weather events with precision.
            </div>
          </div>
        </div>

        {/* ── Core System Pillars ── */}
        <div style={styles.card}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>🏛️ Core System Architecture & Operational Pillars</h3>
          </div>
          <div style={styles.cardBody}>
            <div style={styles.gridTwo}>
              {pillars.map((p, i) => (
                <div key={i} style={{ padding: 12, border: '1px solid #f1f5f9', borderRadius: 8, background: '#f8fafc' }}>
                  <div style={styles.pillarIcon}>{p.icon}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>{p.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Technologies & Governance Row ── */}
        <div style={styles.gridTwo}>
          
          {/* Stack Specifications */}
          <div style={styles.card}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>💻 Technical Framework</h3>
            </div>
            <div style={styles.cardBody}>
              <p style={{ fontSize: 12, color: '#64748b', marginTop: 0, marginBottom: 12 }}>
                Built on open spatial standards and scalable telemetry microservices:
              </p>
              <div>
                {techStack.map((tech, i) => (
                  <span key={i} style={styles.techTag}>{tech}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Institutional Partners */}
          <div style={styles.card}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>🤝 Institutional Governance</h3>
            </div>
            <div style={styles.cardBody}>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#475569', lineHeight: 1.8 }}>
                <li><strong>Irrigation Department:</strong> Hydraulic operations & barrage control</li>
                <li><strong>Department of Meteorology:</strong> Numerical weather input feeds</li>
                <li><strong>Mahaweli Authority:</strong> Multi-purpose reservoir scheduling</li>
                <li><strong>Disaster Management Centre (DMC):</strong> Early warning dissemination</li>
              </ul>
            </div>
          </div>

        </div>

        {/* ── Frequently Asked Questions ── */}
        <div style={styles.card}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>❓ Frequently Asked Questions</h3>
          </div>
          <div style={styles.cardBody}>
            {faqs.map((faq, i) => (
              <div key={i}>
                <div 
                  style={styles.accordionHeader} 
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                >
                  <span style={{ color: '#0f172a' }}>{faq.q}</span>
                  <span style={{ color: '#94a3b8' }}>{activeFaq === i ? '−' : '+'}</span>
                </div>
                {activeFaq === i && (
                  <div style={{ padding: '8px 16px 16px 16px', fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Footer / Meta ── */}
        <div style={{ textAlign: 'center', padding: '16px 0', fontSize: 11, color: '#94a3b8' }}>
          CIDSS Irrigation Project System Version 3.4.0 · Developed for National Water Management & Climate Adaptation
        </div>

      </div>
    </div>
  );
}