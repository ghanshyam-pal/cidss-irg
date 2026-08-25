import { useState, useEffect, useRef } from "react";
import { Droplets, CloudRain, Waves, ShieldCheck, User, Lock, Eye, EyeOff, Activity, Gauge } from "lucide-react";
import { useNavigate } from "react-router-dom";
/**
 * DESIGN TOKENS
 * Color   — void #081C22 (monsoon night), deep #0E3B43 (basin teal), cyan #6EE7DD (telemetry glow),
 *           amber #F2B138 (alert / status), alert #E5484D (spill / critical), mist #BFD9D6 (muted copy on dark), paper #F7FAF8 (form panel)
 * Type    — Fraunces (display serif, gravitas of a ministry document) / IBM Plex Sans (UI) / IBM Plex Mono (telemetry digits)
 * Layout  — split panel: left = live instrument reading of the river network + reservoir watch, right = control-room login card
 * Signature — an animated river course with three live gauge stations, plus a scrolling reservoir-watch ticker with live capacity bars
 */

const RIVER_D =
  "M40,0 C110,40 10,90 80,130 C150,170 20,220 70,260 C120,300 160,340 100,380 C80,395 60,405 90,420";

const STATIONS = [
  { name: "Mahaweli Ganga", top: "31%", left: "33%", rain: 14.2, level: 2.6, flow: 118 },
  { name: "Kalu Ganga", top: "62%", left: "29%", rain: 21.6, level: 3.4, flow: 246 },
  { name: "Nilwala Ganga", top: "90%", left: "42%", rain: 9.8, level: 1.9, flow: 87 },
];

const RESERVOIRS = [
  { name: "Victoria", river: "Mahaweli Ganga", capacity: 82 },
  { name: "Randenigala", river: "Mahaweli Ganga", capacity: 91 },
  { name: "Kotmale", river: "Kotmale Oya", capacity: 76 },
  { name: "Moragahakanda", river: "Amban Ganga", capacity: 68 },
  { name: "Senanayake Samudra", river: "Gal Oya", capacity: 96 },
  { name: "Uda Walawe", river: "Walawe Ganga", capacity: 88 },
  { name: "Castlereigh", river: "Kehelgamu Oya", capacity: 72 },
];

function useTelemetry(base) {
  const [val, setVal] = useState(base);
  useEffect(() => {
    const id = setInterval(() => {
      setVal((v) => {
        const drift = (Math.random() - 0.5) * base * 0.06;
        return Math.max(0, v + drift);
      });
    }, 2200 + Math.random() * 900);
    return () => clearInterval(id);
  }, [base]);
  return val;
}


function useLivePercent(base) {
  const [val, setVal] = useState(base);
  useEffect(() => {
    const id = setInterval(() => {
      setVal((v) => {
        const drift = (Math.random() - 0.5) * 1.4;
        return Math.min(100, Math.max(0, v + drift));
      });
    }, 2600 + Math.random() * 1400);
    return () => clearInterval(id);
  }, []);
  return val;
}

function useSyncClock() {
  const [syncedAt, setSyncedAt] = useState(() => Date.now());
  const [, forceTick] = useState(0);
  useEffect(() => {
    const tick = setInterval(() => forceTick((n) => n + 1), 1000);
    const resync = setInterval(() => setSyncedAt(Date.now()), 15000 + Math.random() * 4000);
    return () => {
      clearInterval(tick);
      clearInterval(resync);
    };
  }, []);
  return Math.max(0, Math.floor((Date.now() - syncedAt) / 1000));
}

function statusFor(pct) {
  if (pct >= 95) return { label: "Spilling", tone: "alert" };
  if (pct >= 85) return { label: "Near full", tone: "warn" };
  return { label: "Normal", tone: "ok" };
}

function GaugeStation({ station, delay }) {
  const rain = useTelemetry(station.rain);
  const level = useTelemetry(station.level);
  const flow = useTelemetry(station.flow);

  return (
    <div
      className="gauge-station"
      style={{ top: station.top, left: station.left, animationDelay: `${delay}s` }}
    >
      <span className="gauge-dot" />
      <div className="gauge-card">
        <div className="gauge-name">
          <Activity size={11} strokeWidth={2.5} />
          {station.name}
        </div>
        <div className="gauge-row">
          <span>Rainfall</span>
          <b>{rain.toFixed(1)} mm</b>
        </div>
        <div className="gauge-row">
          <span>Level</span>
          <b>{level.toFixed(2)} m</b>
        </div>
        <div className="gauge-row">
          <span>Flow</span>
          <b>{flow.toFixed(0)} m&sup3;/s</b>
        </div>
      </div>
    </div>
  );
}

function ReservoirCard({ res }) {
  const pct = useLivePercent(res.capacity);
  const status = statusFor(pct);
  return (
    <div className={`res-card tone-${status.tone}`}>
      <div className="res-head">
        <span className="res-name">{res.name}</span>
        <span className="res-badge">
          {status.tone === "alert" && <span className="res-badge-dot" />}
          {status.label}
        </span>
      </div>
      <div className="res-river">{res.river}</div>
      <div className="res-bar-track">
        <div className="res-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="res-pct">
        {pct.toFixed(1)}
        <span>% full</span>
      </div>
    </div>
  );
}

function ReservoirWatch() {
  const secondsAgo = useSyncClock();
  const track = [...RESERVOIRS, ...RESERVOIRS];

  return (
    <div className="res-watch">
      <div className="res-watch-head">
        <div className="res-watch-title">
          <Gauge size={13} strokeWidth={2.5} />
          Reservoir watch
        </div>
        <div className="res-watch-sync">
          <span className="sync-dot" />
          Synced {secondsAgo}s ago
        </div>
      </div>
      <div className="res-track-wrap">
        <div className="res-track">
          {track.map((res, i) => (
            <ReservoirCard key={`${res.name}-${i}`} res={res} />
          ))}
        </div>
      </div>
      <div className="res-watch-foot">Illustrative feed — connect to live SCADA/telemetry for production values</div>
    </div>
  );
}

export default function LoginPage() {
      const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [focusField, setFocusField] = useState(null);

   const handleLogin = (e) => {
    e.preventDefault();

    // Your login/authentication logic here

    // Redirect to home page
    navigate("/");
  };

  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  return (
    <div className={`cidss-login ${mounted ? "is-mounted" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .cidss-login * { box-sizing: border-box; }
        .cidss-login {
          --void: #081C22;
          --deep: #0E3B43;
          --deep-2: #0A2B32;
          --cyan: #6EE7DD;
          --amber: #F2B138;
          --alert: #E5484D;
          --mist: #BFD9D6;
          --paper: #F7FAF8;
          --ink: #0B2027;

          display: flex;
          min-height: 100vh;
          width: 100%;
          font-family: 'IBM Plex Sans', sans-serif;
          background: var(--paper);
          overflow: hidden;
        }

        /* ================= HERO / INSTRUMENT PANEL ================= */
        .hero {
          position: relative;
          flex: 1.15;
          min-width: 0;
          background:
            radial-gradient(circle at 15% 8%, rgba(110,231,221,0.10), transparent 45%),
            linear-gradient(160deg, var(--void) 0%, var(--deep-2) 55%, var(--deep) 100%);
          color: var(--paper);
          padding: 52px 56px 34px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .contours {
          position: absolute;
          inset: -10%;
          opacity: 0.16;
          pointer-events: none;
          animation: drift 26s ease-in-out infinite alternate;
        }
        @keyframes drift {
          from { transform: translate(-1%, -1%) scale(1); }
          to { transform: translate(1.5%, 1%) scale(1.03); }
        }

        .mist-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.35;
          pointer-events: none;
        }
        .mist-blob.b1 { width: 320px; height: 320px; background: #1a5a63; top: -80px; left: 60%; animation: float1 14s ease-in-out infinite; }
        .mist-blob.b2 { width: 240px; height: 240px; background: #0f4a52; bottom: 10%; left: -60px; animation: float2 18s ease-in-out infinite; }
        @keyframes float1 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-30px, 25px); } }
        @keyframes float2 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(25px, -20px); } }

        .hero-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; }

        .emblem {
          display: flex;
          align-items: center;
          gap: 12px;
          opacity: 0;
          transform: translateY(-10px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .is-mounted .emblem { opacity: 1; transform: translateY(0); }
        .emblem-mark {
          width: 44px; height: 44px; border-radius: 50%;
          border: 1.5px solid rgba(110,231,221,0.5);
          display: flex; align-items: center; justify-content: center;
          background: radial-gradient(circle, rgba(110,231,221,0.15), transparent 70%);
          flex-shrink: 0;
        }
        .emblem-text { line-height: 1.15; }
        .emblem-text .line1 { font-size: 11px; letter-spacing: 0.14em; color: var(--cyan); text-transform: uppercase; }
        .emblem-text .line2 { font-size: 12.5px; color: var(--mist); }

        .status-pill {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px solid rgba(110,231,221,0.25);
          background: rgba(255,255,255,0.03);
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.06em;
          color: var(--mist);
          opacity: 0;
          transform: translateY(-10px);
          transition: opacity 0.7s ease 0.15s, transform 0.7s ease 0.15s;
        }
        .is-mounted .status-pill { opacity: 1; transform: translateY(0); }
        .led { width: 7px; height: 7px; border-radius: 50%; background: var(--amber); box-shadow: 0 0 8px var(--amber); animation: blink 2.4s ease-in-out infinite; }
        @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }

        .hero-mid { position: relative; z-index: 2; margin-top: 24px; }

        .hero h1 {
          font-family: 'Fraunces', serif;
          font-weight: 500;
          font-size: clamp(2rem, 3vw, 2.7rem);
          line-height: 1.16;
          letter-spacing: -0.01em;
          max-width: 560px;
          overflow: hidden;
        }
        .hero h1 .reveal-line {
          display: block;
          transform: translateY(110%);
          opacity: 0;
          transition: transform 0.85s cubic-bezier(.16,1,.3,1), opacity 0.7s ease;
        }
        .is-mounted .hero h1 .reveal-line { transform: translateY(0); opacity: 1; }
        .hero h1 .reveal-line:nth-child(1) { transition-delay: 0.25s; }
        .hero h1 .reveal-line:nth-child(2) { transition-delay: 0.38s; color: var(--cyan); }

        .hero > p.lede,
        .hero-mid > p.lede {
          max-width: 480px;
          margin-top: 14px;
          color: var(--mist);
          font-size: 14px;
          line-height: 1.55;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.7s ease 0.55s, transform 0.7s ease 0.55s;
        }
        .is-mounted .hero-mid > p.lede { opacity: 1; transform: translateY(0); }

        /* ---- river telemetry widget ---- */
        .river-wrap {
          position: relative;
          z-index: 2;
          margin-top: 24px;
          display: flex;
          gap: 26px;
          align-items: flex-start;
        }

        .river-svg-box {
          position: relative;
          width: 138px;
          height: 258px;
          flex-shrink: 0;
        }
        .river-svg-box svg { width: 100%; height: 100%; overflow: visible; }

        .river-bed { stroke: rgba(191,217,214,0.14); stroke-width: 3; fill: none; }
        .river-path {
          stroke: url(#riverGrad);
          stroke-width: 2.5;
          fill: none;
          stroke-linecap: round;
          stroke-dasharray: 1600;
          stroke-dashoffset: 1600;
        }
        .is-mounted .river-path { animation: draw-river 2.2s 0.7s cubic-bezier(.4,0,.2,1) forwards; }
        @keyframes draw-river { to { stroke-dashoffset: 0; } }

        .flow-dot {
          position: absolute;
          width: 6px; height: 6px;
          top: 0; left: 0;
          border-radius: 50%;
          background: var(--cyan);
          box-shadow: 0 0 10px 2px rgba(110,231,221,0.8);
          offset-path: path("${RIVER_D}");
          offset-rotate: 0deg;
          opacity: 0;
        }
        .is-mounted .flow-dot { animation: flow 3.6s linear infinite 2.9s; }
        @keyframes flow { 0% { offset-distance: 0%; opacity: 0; } 6% { opacity: 1; } 92% { opacity: 1; } 100% { offset-distance: 100%; opacity: 0; } }

        .gauge-station {
          position: absolute;
          transform: translate(-50%, -50%);
          opacity: 0;
          animation: none;
        }
        .is-mounted .gauge-station { animation: pop-in 0.6s ease forwards; }
        @keyframes pop-in { from { opacity: 0; transform: translate(-50%,-50%) scale(0.6); } to { opacity: 1; transform: translate(-50%,-50%) scale(1); } }

        .gauge-dot {
          display: block;
          width: 9px; height: 9px;
          margin: 0 auto;
          border-radius: 50%;
          background: var(--amber);
          box-shadow: 0 0 0 0 rgba(242,177,56,0.6);
          animation: ping 2.6s ease-out infinite;
        }
        @keyframes ping {
          0% { box-shadow: 0 0 0 0 rgba(242,177,56,0.55); }
          70% { box-shadow: 0 0 0 9px rgba(242,177,56,0); }
          100% { box-shadow: 0 0 0 0 rgba(242,177,56,0); }
        }

        .gauge-card {
          position: absolute;
          top: 14px; left: 50%;
          transform: translateX(-50%);
          width: 138px;
          padding: 8px 10px;
          border-radius: 10px;
          background: rgba(8,28,34,0.85);
          border: 1px solid rgba(110,231,221,0.2);
          backdrop-filter: blur(6px);
          font-family: 'IBM Plex Mono', monospace;
          opacity: 0;
          transition: opacity 0.25s ease, transform 0.25s ease;
          pointer-events: none;
        }
        .gauge-station:hover .gauge-card { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(-2px); }
        .gauge-name { display: flex; align-items: center; gap: 5px; font-size: 10px; color: var(--cyan); margin-bottom: 5px; letter-spacing: 0.03em; }
        .gauge-row { display: flex; justify-content: space-between; font-size: 10.5px; color: var(--mist); padding: 1px 0; }
        .gauge-row b { color: var(--paper); font-weight: 500; }

        .river-caption {
          padding-top: 4px;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.7s ease 1s, transform 0.7s ease 1s;
        }
        .is-mounted .river-caption { opacity: 1; transform: translateY(0); }
        .river-caption .eyebrow { display: flex; align-items: center; gap: 6px; font-family: 'IBM Plex Mono', monospace; font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--cyan); }
        .river-caption .eyebrow .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--cyan); animation: blink 1.8s ease-in-out infinite; }
        .river-caption p { font-size: 12.5px; color: var(--mist); margin-top: 8px; max-width: 220px; line-height: 1.55; }

        /* ---- reservoir watch ticker ---- */
        .res-watch {
          position: relative;
          z-index: 2;
          margin-top: 26px;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.7s ease 1.15s, transform 0.7s ease 1.15s;
        }
        .is-mounted .res-watch { opacity: 1; transform: translateY(0); }

        .res-watch-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .res-watch-title {
          display: flex; align-items: center; gap: 6px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--cyan);
        }
        .res-watch-sync {
          display: flex; align-items: center; gap: 6px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10px; letter-spacing: 0.02em;
          color: var(--mist);
        }
        .sync-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--cyan); box-shadow: 0 0 6px var(--cyan); animation: blink 2.2s ease-in-out infinite; }

        .res-track-wrap {
          overflow: hidden;
          -webkit-mask-image: linear-gradient(90deg, transparent, black 5%, black 95%, transparent);
          mask-image: linear-gradient(90deg, transparent, black 5%, black 95%, transparent);
        }
        .res-track {
          display: flex;
          gap: 12px;
          width: max-content;
          animation: marquee 38s linear infinite;
        }
        .res-track:hover { animation-play-state: paused; }
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        .res-card {
          flex: 0 0 156px;
          padding: 11px 13px;
          border-radius: 13px;
          background: rgba(255,255,255,0.035);
          border: 1px solid rgba(255,255,255,0.08);
        }
        .res-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .res-name { font-size: 12px; font-weight: 500; color: var(--paper); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .res-badge {
          display: flex; align-items: center; gap: 4px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 9px; letter-spacing: 0.03em; text-transform: uppercase;
          padding: 2px 6px; border-radius: 999px;
          white-space: nowrap;
        }
        .res-badge-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--alert); animation: ping 1.6s ease-out infinite; flex-shrink: 0; }
        .tone-ok .res-badge { color: var(--cyan); background: rgba(110,231,221,0.12); }
        .tone-warn .res-badge { color: var(--amber); background: rgba(242,177,56,0.14); }
        .tone-alert .res-badge { color: var(--alert); background: rgba(229,72,77,0.14); }

        .res-river { font-size: 10.5px; color: var(--mist); margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .res-bar-track { margin-top: 9px; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.09); overflow: hidden; }
        .res-bar-fill { height: 100%; border-radius: 999px; transition: width 1.1s cubic-bezier(.4,0,.2,1); }
        .tone-ok .res-bar-fill { background: var(--cyan); }
        .tone-warn .res-bar-fill { background: var(--amber); }
        .tone-alert .res-bar-fill { background: var(--alert); }

        .res-pct { margin-top: 6px; font-family: 'IBM Plex Mono', monospace; font-size: 12.5px; color: var(--paper); }
        .res-pct span { font-size: 9.5px; color: var(--mist); margin-left: 2px; }

        .res-watch-foot { margin-top: 9px; font-size: 10px; color: rgba(191,217,214,0.55); letter-spacing: 0.01em; }

        .hero-bottom { position: relative; z-index: 2; display: flex; gap: 14px; margin-top: 22px; }
        .mini-stat {
          display: flex; align-items: center; gap: 9px;
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          font-size: 12px;
          color: var(--mist);
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .is-mounted .mini-stat { opacity: 1; transform: translateY(0); }
        .is-mounted .mini-stat:nth-child(1) { transition-delay: 1.3s; }
        .is-mounted .mini-stat:nth-child(2) { transition-delay: 1.4s; }
        .is-mounted .mini-stat:nth-child(3) { transition-delay: 1.5s; }
        .mini-stat svg { color: var(--cyan); flex-shrink: 0; }
        .mini-stat b { display: block; color: var(--paper); font-size: 12.5px; font-weight: 500; }

        /* ================= LOGIN PANEL ================= */
        .login-panel {
          flex: 0.85;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
          position: relative;
          background:
            radial-gradient(circle at 80% 10%, rgba(14,59,67,0.05), transparent 45%),
            var(--paper);
        }

        .login-card {
          width: 100%;
          max-width: 400px;
          padding: 40px 36px 32px;
          background: #ffffff;
          border-radius: 20px;
          border: 1px solid rgba(11,32,39,0.06);
          box-shadow: 0 30px 60px -20px rgba(8,28,34,0.18);
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateX(28px);
          transition: opacity 0.8s cubic-bezier(.16,1,.3,1) 0.3s, transform 0.8s cubic-bezier(.16,1,.3,1) 0.3s;
        }
        .is-mounted .login-card { opacity: 1; transform: translateX(0); }
        .login-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, var(--deep), var(--cyan), var(--amber));
          background-size: 200% 100%;
          animation: sweep 5s linear infinite;
        }
        @keyframes sweep { to { background-position: -200% 0; } }

        .login-icon-badge {
          width: 52px; height: 52px;
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, var(--deep), var(--void));
          color: var(--cyan);
          margin-bottom: 18px;
        }

        .login-card h2 {
          font-family: 'Fraunces', serif;
          font-weight: 500;
          font-size: 1.7rem;
          color: var(--ink);
          margin: 0 0 6px;
        }
        .login-card > p {
          color: #66807f;
          font-size: 13.5px;
          margin: 0 0 26px;
          line-height: 1.5;
        }

        .field { margin-bottom: 16px; }
        .field label {
          display: block;
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          color: #567;
          margin-bottom: 7px;
          transition: color 0.2s ease;
        }
        .field.focused label { color: var(--deep); }

        .input-shell {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1.5px solid #e2e9e8;
          border-radius: 12px;
          padding: 0 13px;
          background: #fbfdfd;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        }
        .input-shell svg { color: #9db3b1; flex-shrink: 0; transition: color 0.2s ease; }
        .input-shell.focused {
          border-color: var(--deep);
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(110,231,221,0.18);
        }
        .input-shell.focused svg { color: var(--deep); }
        .input-shell input {
          border: none; outline: none; background: transparent;
          padding: 12px 0;
          width: 100%;
          font-size: 14px;
          font-family: 'IBM Plex Sans', sans-serif;
          color: var(--ink);
        }
        .input-shell input::placeholder { color: #a9bcbb; }
        .eye-btn { background: none; border: none; cursor: pointer; padding: 4px; display: flex; color: #9db3b1; }
        .eye-btn:hover { color: var(--deep); }

        .options { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 22px; font-size: 13px; }

        .check-wrap { display: flex; align-items: center; gap: 8px; cursor: pointer; color: #567; user-select: none; }
        .check-box {
          width: 17px; height: 17px;
          border-radius: 5px;
          border: 1.5px solid #cdd9d8;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s ease, border-color 0.2s ease;
        }
        .check-box.checked { background: var(--deep); border-color: var(--deep); }
        .check-box svg { stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset 0.25s ease 0.05s; }
        .check-box.checked svg { stroke-dashoffset: 0; }

        .forgot-link { color: var(--deep); text-decoration: none; position: relative; }
        .forgot-link::after {
          content: ''; position: absolute; left: 0; bottom: -2px; width: 100%; height: 1px;
          background: var(--deep); transform: scaleX(0); transform-origin: right; transition: transform 0.25s ease;
        }
        .forgot-link:hover::after { transform: scaleX(1); transform-origin: left; }

        .submit-btn {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 12px;
          font-size: 14.5px;
          font-weight: 600;
          letter-spacing: 0.01em;
          color: #ffffff;
          background: linear-gradient(135deg, var(--deep) 0%, var(--void) 100%);
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: transform 0.15s ease, box-shadow 0.25s ease;
          box-shadow: 0 10px 22px -8px rgba(14,59,67,0.55);
        }
        .submit-btn:hover { transform: translateY(-1px); box-shadow: 0 14px 28px -8px rgba(14,59,67,0.65); }
        .submit-btn:active { transform: translateY(0px) scale(0.99); }
        .submit-btn::after {
          content: '';
          position: absolute; top: 0; left: -60%;
          width: 40%; height: 100%;
          background: linear-gradient(120deg, transparent, rgba(255,255,255,0.35), transparent);
          transform: skewX(-20deg);
          transition: left 0.6s ease;
        }
        .submit-btn:hover::after { left: 130%; }

        .footer-text {
          margin-top: 22px;
          text-align: center;
          font-size: 11.5px;
          color: #93a8a6;
          letter-spacing: 0.02em;
        }

        /* ================= RESPONSIVE ================= */
        @media (max-width: 940px) {
          .hero { display: none; }
          .login-panel { flex: 1; }
        }
        @media (max-width: 480px) {
          .login-card { padding: 32px 22px 26px; border-radius: 16px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .cidss-login * { animation: none !important; transition: none !important; }
          .login-card, .hero h1 .reveal-line, .hero-mid > p.lede, .emblem, .status-pill,
          .mini-stat, .river-caption, .gauge-station, .res-watch, .res-track { opacity: 1 !important; transform: none !important; }
          .river-path { stroke-dashoffset: 0 !important; }
        }
      `}</style>

      {/* ================= HERO ================= */}
      <div className="hero">
        <svg className="contours" viewBox="0 0 800 800" preserveAspectRatio="none">
          <path d="M0,120 C200,60 400,180 800,90" stroke="#6EE7DD" strokeWidth="1" fill="none" />
          <path d="M0,260 C220,340 420,180 800,260" stroke="#6EE7DD" strokeWidth="1" fill="none" />
          <path d="M0,420 C240,360 480,500 800,410" stroke="#6EE7DD" strokeWidth="1" fill="none" />
          <path d="M0,560 C220,640 460,480 800,580" stroke="#6EE7DD" strokeWidth="1" fill="none" />
          <path d="M0,700 C260,640 500,760 800,690" stroke="#6EE7DD" strokeWidth="1" fill="none" />
        </svg>
        <div className="mist-blob b1" />
        <div className="mist-blob b2" />

        <div className="hero-top">
          <div className="emblem">
            <div className="emblem-mark">
              <Droplets size={20} color="#6EE7DD" />
            </div>
            <div className="emblem-text">
              <div className="line1">Government of Sri Lanka</div>
              <div className="line2">Department of Irrigation</div>
            </div>
          </div>
          <div className="status-pill">
            <span className="led" />
            NETWORK ONLINE
          </div>
        </div>

        <div className="hero-mid">
          <h1>
            <span className="reveal-line">Co-Integration of </span>
            <span className="reveal-line">Decision Support System</span>
          </h1>
          <p className="lede">
            Coordinated hydro-meteorological monitoring for the Irrigation Department of Sri Lanka —
            reservoirs, river gauges and rainfall telemetry in one operational picture.
          </p>

          <div className="river-wrap">
            <div className="river-svg-box">
              <svg viewBox="0 0 240 420">
                <defs>
                  <linearGradient id="riverGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6EE7DD" />
                    <stop offset="100%" stopColor="#F2B138" />
                  </linearGradient>
                </defs>
                <path className="river-bed" d={RIVER_D} />
                <path className="river-path" d={RIVER_D} />
              </svg>
              <span className="flow-dot" />
              {STATIONS.map((s, i) => (
                <GaugeStation key={s.name} station={s} delay={1.4 + i * 0.15} />
              ))}
            </div>

            <div className="river-caption">
              <div className="eyebrow">
                <span className="dot" />
                Live gauge network
              </div>
              <p>Hover a station marker to read current rainfall, water level and flow readings.</p>
            </div>
          </div>

          <ReservoirWatch />
        </div>

        <div className="hero-bottom">
          <div className="mini-stat">
            <Droplets size={17} />
            <div><b>Reservoirs</b>Live monitoring</div>
          </div>
          <div className="mini-stat">
            <CloudRain size={17} />
            <div><b>Rainfall</b>Real-time data</div>
          </div>
          <div className="mini-stat">
            <Waves size={17} />
            <div><b>River flow</b>Analytics</div>
          </div>
        </div>
      </div>

      {/* ================= LOGIN ================= */}
      <div className="login-panel">
        <div className="login-card">
          <div className="login-icon-badge">
            <ShieldCheck size={26} />
          </div>

          <h2>Welcome back</h2>
          <p>Sign in to access hydrological monitoring services</p>

          <form onSubmit={handleLogin}>
            <div className={`field ${focusField === "user" ? "focused" : ""}`}>
              <label>Username</label>
              <div className={`input-shell ${focusField === "user" ? "focused" : ""}`}>
                <User size={16} />
                <input
                  type="text"
                  placeholder="Enter username"
                  onFocus={() => setFocusField("user")}
                  onBlur={() => setFocusField(null)}
                />
              </div>
            </div>

            <div className={`field ${focusField === "pass" ? "focused" : ""}`}>
              <label>Password</label>
              <div className={`input-shell ${focusField === "pass" ? "focused" : ""}`}>
                <Lock size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  onFocus={() => setFocusField("pass")}
                  onBlur={() => setFocusField(null)}
                />
                <button type="button" className="eye-btn" onClick={() => setShowPassword((v) => !v)} aria-label="Toggle password visibility">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="options">
              <label className="check-wrap" onClick={() => setRemember((v) => !v)}>
                <span className={`check-box ${remember ? "checked" : ""}`}>
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                Remember me
              </label>
              <a href="#" className="forgot-link" onClick={(e) => e.preventDefault()}>Forgot password?</a>
            </div>

            <button type="submit" className="submit-btn">Login</button>
          </form>

          <div className="footer-text">Department of Irrigation • Sri Lanka</div>
        </div>
      </div>
    </div>
  );
}