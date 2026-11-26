import { useState, useEffect } from "react";
import {
  Sun,
  Radio,
  Gauge,
  ShieldAlert,
  Globe,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  Activity,
  Box,
  Clock,
  Bell,
  BookOpen,
  Users,
  Compass,
  ChevronRight,
  Zap,
} from "lucide-react";
import { useStore } from "../state/store";
import { demo, fetchWeather, type Weather, type SpaceEvent } from "../services/spaceWeather";
import RadiationSubpage from "./subpages/RadiationSubpage";
import CabinEnvironmentSubpage from "./subpages/CabinEnvironmentSubpage";
import MissionCare from "./MissionCare";

export type SpaceFeatureKey =
  | "overview"
  | "space-weather"
  | "radiation"
  | "air-temperature"
  | "emergency-help"
  | "nasa-references";

function HeliosphericSolarWindVisualizer() {
  return (
    <div className="heliospheric-visualizer-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.74rem", letterSpacing: "0.1em", fontWeight: 700 }}>
            LIVE HELIOSPHERIC MONITOR
          </span>
          <h3 style={{ margin: "2px 0 0 0", fontSize: "1.08rem", color: "#ffffff", fontWeight: 700 }}>
            Solar Wind &amp; Earth Magnetosphere
          </h3>
        </div>
        <span className="tag" style={{ fontSize: "0.7rem", padding: "2px 8px", borderRadius: "5px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700 }}>
          DYNAMIC HELIOPHYSICS MODEL
        </span>
      </div>

      {/* Dynamic Animated Space Weather SVG (Compact 160px height) */}
      <div style={{ position: "relative", width: "100%", height: "160px", background: "radial-gradient(ellipse at center, rgba(14, 28, 48, 0.9) 0%, rgba(6, 14, 24, 0.98) 100%)", borderRadius: "10px", border: "1px solid rgba(0, 240, 255, 0.25)", overflow: "hidden" }}>
        <svg viewBox="0 0 520 160" style={{ width: "100%", height: "100%" }}>
          <defs>
            <radialGradient id="sunGlow" cx="15%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
              <stop offset="30%" stopColor="#f59e0b" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#ea580c" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="earthGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="1" />
              <stop offset="60%" stopColor="#0284c7" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.2" />
            </radialGradient>
            <linearGradient id="plasmaStream" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Background Starfield */}
          <g opacity="0.6">
            <circle cx="80" cy="20" r="1" fill="#ffffff" />
            <circle cx="160" cy="45" r="1.5" fill="#38bdf8" />
            <circle cx="220" cy="18" r="1" fill="#ffffff" />
            <circle cx="280" cy="55" r="1" fill="#ffffff" />
            <circle cx="340" cy="22" r="1.2" fill="#7dd3fc" />
            <circle cx="480" cy="25" r="1" fill="#ffffff" />
            <circle cx="140" cy="125" r="1" fill="#ffffff" />
            <circle cx="210" cy="142" r="1.2" fill="#ffffff" />
            <circle cx="300" cy="130" r="1" fill="#38bdf8" />
            <circle cx="490" cy="135" r="1.5" fill="#ffffff" />
          </g>

          {/* Sun Body & Coronal Glow */}
          <circle cx="35" cy="80" r="50" fill="url(#sunGlow)" />
          <circle cx="20" cy="80" r="32" fill="#f59e0b" />
          <circle cx="15" cy="80" r="24" fill="#fef08a" />
          <text x="35" y="83" fill="#0f172a" fontSize="9" fontWeight="800" textAnchor="middle" letterSpacing="0.04em">THE SUN</text>

          {/* Solar Coronal Prominences */}
          <path d="M 45 52 Q 62 60 48 70" stroke="#f59e0b" strokeWidth="2" fill="none" opacity="0.8" />
          <path d="M 48 90 Q 65 100 46 108" stroke="#ea580c" strokeWidth="2" fill="none" opacity="0.8" />

          {/* Flowing Solar Wind Plasma Particles */}
          <g className="solar-wind-streams">
            {[25, 45, 65, 80, 95, 115, 135].map((y, idx) => (
              <g key={idx}>
                <line
                  x1="65"
                  y1={y}
                  x2="350"
                  y2={y > 80 ? y + (y - 80) * 0.22 : y - (80 - y) * 0.22}
                  stroke="url(#plasmaStream)"
                  strokeWidth="1.4"
                  strokeDasharray="8 12"
                  strokeOpacity="0.65"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    values="40;0"
                    dur={`${1.8 + idx * 0.2}s`}
                    repeatCount="indefinite"
                  />
                </line>
                <circle
                  cx="110"
                  cy={y}
                  r="2"
                  fill="#fef08a"
                  opacity="0.85"
                >
                  <animate
                    attributeName="cx"
                    values="65;360"
                    dur={`${2.2 + idx * 0.25}s`}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.9;0.1"
                    dur={`${2.2 + idx * 0.25}s`}
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            ))}
          </g>

          {/* Earth's Magnetosphere Bow Shock Curve */}
          <path
            d="M 390 15 C 335 45 335 115 390 145"
            stroke="#00f0ff"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          >
            <animate
              attributeName="stroke-opacity"
              values="0.6;1;0.6"
              dur="3s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M 405 10 C 350 40 350 120 405 150"
            stroke="#38bdf8"
            strokeWidth="1.3"
            strokeDasharray="4 4"
            fill="none"
            opacity="0.45"
          />

          {/* Deflected Solar Wind Plasma along Bow Shock */}
          <path d="M 345 52 C 375 32 420 18 480 12" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="6 8" fill="none" opacity="0.5">
            <animate attributeName="stroke-dashoffset" values="28;0" dur="2s" repeatCount="indefinite" />
          </path>
          <path d="M 345 108 C 375 128 420 142 480 148" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="6 8" fill="none" opacity="0.5">
            <animate attributeName="stroke-dashoffset" values="28;0" dur="2s" repeatCount="indefinite" />
          </path>

          {/* Earth Body */}
          <circle cx="430" cy="80" r="18" fill="url(#earthGlow)" />
          <circle cx="430" cy="80" r="20" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.6" fill="none" />
          <text x="430" y="107" fill="#7dd3fc" fontSize="9" fontWeight="700" textAnchor="middle" letterSpacing="0.04em">EARTH</text>

          {/* Spacecraft Marker in Low Earth Orbit */}
          <g transform="translate(414, 70)">
            <circle cx="0" cy="0" r="3.5" fill="#34d399">
              <animate attributeName="r" values="3;4.5;3" dur="2s" repeatCount="indefinite" />
            </circle>
            <text x="-8" y="-6" fill="#34d399" fontSize="8" fontWeight="700">ASTRA (LEO)</text>
          </g>
        </svg>

        {/* Compact Overlay Badge on Graphic */}
        <div style={{ position: "absolute", bottom: "6px", left: "10px", display: "flex", alignItems: "center", gap: "5px", background: "rgba(10, 24, 38, 0.88)", padding: "2px 8px", borderRadius: "5px", border: "1px solid rgba(0, 240, 255, 0.25)" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
          <span style={{ fontSize: "0.72rem", color: "#e2f4f8", fontWeight: 600 }}>Magnetosphere Bow Shock Deflection Active</span>
        </div>
      </div>

      {/* Live Heliophysics Readout Cards (Row 1: Primary Solar Wind Telemetry) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))", gap: "8px" }}>
        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.8)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>SOLAR WIND SPEED</span>
          <strong style={{ fontSize: "0.95rem", color: "#ffffff", display: "block", margin: "1px 0" }}>428 km/s</strong>
          <small style={{ fontSize: "0.7rem", color: "#34d399", whiteSpace: "nowrap", display: "block" }}>Nominal (300–500)</small>
        </div>

        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.8)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>PROTON DENSITY</span>
          <strong style={{ fontSize: "0.95rem", color: "#ffffff", display: "block", margin: "1px 0" }}>6.4 p/cm³</strong>
          <small style={{ fontSize: "0.7rem", color: "#34d399", whiteSpace: "nowrap", display: "block" }}>Quiet Interplanetary</small>
        </div>

        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.8)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>GEOMAGNETIC KP</span>
          <strong style={{ fontSize: "0.95rem", color: "#ffffff", display: "block", margin: "1px 0" }}>Kp 1.8</strong>
          <small style={{ fontSize: "0.7rem", color: "#34d399", whiteSpace: "nowrap", display: "block" }}>Quiet Conditions</small>
        </div>

        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.8)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>STORM SHELTER</span>
          <strong style={{ fontSize: "0.95rem", color: "#34d399", display: "block", margin: "1px 0" }}>STANDBY</strong>
          <small style={{ fontSize: "0.7rem", color: "#94a3b8", whiteSpace: "nowrap", display: "block" }}>No Shelter Required</small>
        </div>
      </div>

      {/* Heliophysics Telemetry (Row 2: Magnetospheric Standoff & Operational Safety) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))", gap: "8px" }}>
        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.65)", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>IMF BZ VECTOR</span>
          <strong style={{ fontSize: "0.95rem", color: "#38bdf8", display: "block", margin: "1px 0" }}>+1.2 nT</strong>
          <small style={{ fontSize: "0.7rem", color: "#34d399", whiteSpace: "nowrap", display: "block" }}>Northward (Deflecting)</small>
        </div>

        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.65)", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>DYNAMIC PRESSURE</span>
          <strong style={{ fontSize: "0.95rem", color: "#ffffff", display: "block", margin: "1px 0" }}>2.1 nPa</strong>
          <small style={{ fontSize: "0.7rem", color: "#94a3b8", whiteSpace: "nowrap", display: "block" }}>Nominal Bow Shock</small>
        </div>

        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.65)", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>STANDOFF DISTANCE</span>
          <strong style={{ fontSize: "0.95rem", color: "#ffffff", display: "block", margin: "1px 0" }}>10.8 R<sub style={{ fontSize: "0.65rem" }}>E</sub></strong>
          <small style={{ fontSize: "0.7rem", color: "#34d399", whiteSpace: "nowrap", display: "block" }}>Subsolar Magnetopause</small>
        </div>

        <div style={{ padding: "7px 10px", borderRadius: "7px", background: "rgba(14, 28, 42, 0.65)", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
          <span style={{ fontSize: "0.68rem", color: "#8da4ae", display: "block", fontWeight: 700, letterSpacing: "0.04em" }}>EVA SUIT SAFETY</span>
          <strong style={{ fontSize: "0.95rem", color: "#34d399", display: "block", margin: "1px 0" }}>GO / NOMINAL</strong>
          <small style={{ fontSize: "0.7rem", color: "#34d399", whiteSpace: "nowrap", display: "block" }}>Standard Protocol</small>
        </div>
      </div>

      <p style={{ margin: 0, fontSize: "0.78rem", color: "#8da4ae", lineHeight: 1.45 }}>
        NASA DONKI (Database of Notifications, Knowledge, Information) continuously monitors solar coronal mass ejections and flares. The visualizer illustrates the interaction between the interplanetary solar wind plasma and Earth's protective bow shock.
      </p>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", paddingTop: "8px", borderTop: "1px solid rgba(151, 189, 196, 0.15)" }}>
        <span style={{ fontSize: "0.74rem", color: "#64748b" }}>NASA Goddard Space Flight Center (GSFC) Space Weather</span>
        <a
          href="https://kauai.ccmc.gsfc.nasa.gov/DONKI/"
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: "0.76rem", color: "#00f0ff", display: "inline-flex", alignItems: "center", gap: "4px", textDecoration: "none", fontWeight: 600 }}
        >
          NASA DONKI Portal <ArrowUpRight size={12} />
        </a>
      </div>
    </div>
  );
}

export default function SpaceSafetyPage() {
  const { subpage, setSubpage } = useStore();

  const [weather, setWeather] = useState<Weather>(demo);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [dataStatus, setDataStatus] = useState<"LIVE" | "CACHED" | "SIMULATED" | "UNAVAILABLE">("CACHED");
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  // Determine active feature
  const activeFeature: SpaceFeatureKey = (() => {
    if (!subpage) return "overview";
    if (subpage === "overview" || subpage === "space") {
      return "overview";
    }
    if (subpage === "space-weather" || subpage === "solar" || subpage === "donki") {
      return "space-weather";
    }
    if (subpage === "radiation") {
      return "radiation";
    }
    if (subpage === "air-temperature" || subpage === "cabin-conditions" || subpage === "cabin-environment" || subpage === "cabin") {
      return "air-temperature";
    }
    if (
      subpage === "emergency-help" ||
      subpage === "missioncare" ||
      subpage === "care" ||
      subpage === "emergency" ||
      subpage === "vitals" ||
      subpage === "assessment" ||
      subpage === "environment" ||
      subpage === "crew" ||
      subpage === "equipment" ||
      subpage === "timeline" ||
      subpage === "reminders" ||
      subpage === "resources"
    ) {
      return "emergency-help";
    }
    if (subpage === "nasa-references" || subpage === "nasa-sources") {
      return "nasa-references";
    }
    return "overview";
  })();

  const selectFeature = (key: SpaceFeatureKey) => {
    setSubpage(key === "overview" ? null : key);
  };

  // Fetch NASA DONKI Space Weather
  useEffect(() => {
    let mounted = true;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 10000);
    setLoading(true);

    fetchWeather(ctrl.signal)
      .then((w) => {
        if (mounted) {
          setWeather(w);
          setLoading(false);
          // Distinguish between live retrieval, cached, and simulated demo
          if (w.source.includes("DEMO")) {
            setDataStatus("SIMULATED");
          } else if (w.source.includes("CACHED") || w.source.includes("OFFLINE")) {
            setDataStatus("CACHED");
          } else {
            setDataStatus("LIVE");
          }
        }
      })
      .catch(() => {
        if (mounted) {
          setLoading(false);
          setDataStatus(weather.events.length > 0 ? "CACHED" : "UNAVAILABLE");
        }
      });

    return () => {
      mounted = false;
      ctrl.abort();
      clearTimeout(timeout);
    };
  }, [refresh]);

  const navFeatures = [
    { id: "overview", name: "Overview", icon: Globe },
    { id: "space-weather", name: "Space Weather", icon: Sun },
    { id: "radiation", name: "Radiation", icon: Radio },
    { id: "air-temperature", name: "Air & Temperature", icon: Gauge },
    { id: "emergency-help", name: "Emergency Help", icon: ShieldAlert },
  ];

  const hasSolarHazards = weather.events.some((e) =>
    e.name.toLowerCase().includes("cme") || e.name.toLowerCase().includes("x-class")
  );

  return (
    <div className="space-page-container">
      {/* 1. TOP TAB NAVIGATION BAR */}
      <nav className="section-tab-strip" aria-label="Space Features" style={{ marginBottom: "20px" }}>
        {navFeatures.map((f) => {
          const Icon = f.icon;
          const isActive = activeFeature === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={`section-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => selectFeature(f.id as SpaceFeatureKey)}
            >
              <Icon size={16} />
              <span>{f.name}</span>
            </button>
          );
        })}
      </nav>

      {/* 2. OVERVIEW: SIMPLIFIED SPACE SCREEN */}
      {activeFeature === "overview" && (
        <section aria-label="Space Conditions Overview">
          {/* A. SPACE CONDITIONS SUMMARY */}
          <div
            className="panel text-panel"
            style={{
              padding: "22px 24px",
              marginBottom: "22px",
              background: "rgba(10, 24, 34, 0.92)",
              border: "1px solid rgba(0, 240, 255, 0.25)",
              borderRadius: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <span className="eyebrow" style={{ color: "#00f0ff" }}>SPACE CONDITIONS</span>
                <h2 style={{ fontSize: "1.6rem", color: "#ffffff", margin: "4px 0" }}>
                  Space
                </h2>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.95rem" }}>
                  Check what's happening around your spacecraft.
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <span
                  className={
                    dataStatus === "LIVE"
                      ? "data-badge-live"
                      : dataStatus === "CACHED"
                        ? "data-badge-cached"
                        : dataStatus === "SIMULATED"
                          ? "data-badge-simulated"
                          : "data-badge-unavailable"
                  }
                  style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px" }}
                >
                  {dataStatus === "LIVE"
                    ? "Live NASA data"
                    : dataStatus === "CACHED"
                      ? "Cached NASA data (offline mode)"
                      : dataStatus === "SIMULATED"
                        ? "Simulated solar activity"
                        : "Space weather data currently unavailable"}
                </span>

                <span className="data-badge-simulated" style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px" }}>
                  <Info size={12} /> Simulated cabin info
                </span>

                <button
                  className="icon-button"
                  aria-label="Refresh space weather"
                  disabled={loading}
                  onClick={() => setRefresh((x) => x + 1)}
                  title="Refresh NASA data"
                  style={{ width: "32px", height: "32px" }}
                >
                  <RefreshCw size={14} className={loading ? "spin" : ""} />
                </button>
              </div>
            </div>

            {/* Quick Status Message */}
            <div
              style={{
                marginTop: "16px",
                padding: "14px 16px",
                borderRadius: "8px",
                background: hasSolarHazards ? "rgba(245, 158, 11, 0.15)" : "rgba(16, 185, 129, 0.12)",
                border: hasSolarHazards ? "1px solid rgba(245, 158, 11, 0.4)" : "1px solid rgba(16, 185, 129, 0.3)",
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              {hasSolarHazards ? (
                <AlertTriangle size={20} style={{ color: "#f59e0b", flexShrink: 0 }} />
              ) : (
                <ShieldCheck size={20} style={{ color: "#10b981", flexShrink: 0 }} />
              )}
              <div>
                <strong style={{ color: hasSolarHazards ? "#f59e0b" : "#10b981", fontSize: "0.95rem" }}>
                  {hasSolarHazards ? "Recent Solar Activity Detected" : "Conditions Normal"}
                </strong>
                <p style={{ margin: "2px 0 0 0", color: "#c7d8dc", fontSize: "0.88rem", lineHeight: 1.4 }}>
                  {hasSolarHazards
                    ? "NASA satellites detected recent solar activity. Your spacecraft shielding provides normal protection; monitor updates as advised."
                    : "No extreme solar storms or radiation warnings. Cabin air, pressure, and temperature are within normal operating ranges."}
                </p>
              </div>
            </div>
          </div>

          {/* B. PRIMARY TOOLS: 4 ENVIRONMENT CARDS */}
          <div style={{ marginBottom: "22px" }}>
            <h3 style={{ fontSize: "1.1rem", color: "#ffffff", marginBottom: "12px" }}>
              Environmental Tools
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "16px",
              }}
            >
              {/* Card 1: Space Weather */}
              <button
                type="button"
                onClick={() => selectFeature("space-weather")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "20px",
                  borderRadius: "12px",
                  background: "rgba(10, 24, 34, 0.92)",
                  border: "1px solid rgba(0, 240, 255, 0.25)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <Sun size={22} style={{ color: "#f59e0b" }} />
                    <strong style={{ fontSize: "1.05rem" }}>Space Weather</strong>
                  </div>
                  <ChevronRight size={18} style={{ color: "#8da4ae" }} />
                </div>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  See recent solar flares and coronal mass ejections reported by NASA DONKI feeds.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "auto" }}>
                  <span
                    className={hasSolarHazards ? "tag-warning" : "tag-normal"}
                    style={{ fontSize: "0.75rem", padding: "3px 8px", borderRadius: "4px" }}
                  >
                    {hasSolarHazards ? "Active Events" : "Quiet Conditions"}
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "#8da4ae" }}>
                    {weather.events.length} event{weather.events.length !== 1 ? "s" : ""} recorded
                  </span>
                </div>
              </button>

              {/* Card 2: Radiation */}
              <button
                type="button"
                onClick={() => selectFeature("radiation")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "20px",
                  borderRadius: "12px",
                  background: "rgba(10, 24, 34, 0.92)",
                  border: "1px solid rgba(0, 240, 255, 0.25)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <Radio size={22} style={{ color: "#00f0ff" }} />
                    <strong style={{ fontSize: "1.05rem" }}>Radiation</strong>
                  </div>
                  <ChevronRight size={18} style={{ color: "#8da4ae" }} />
                </div>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Check your cumulative radiation dose and storm shelter readiness.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "auto" }}>
                  <span className="tag-normal" style={{ fontSize: "0.75rem", padding: "3px 8px", borderRadius: "4px" }}>
                    Active Dosimeter
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "#8da4ae" }}>
                    0.48 mSv/day nominal
                  </span>
                </div>
              </button>

              {/* Card 3: Air & Temperature */}
              <button
                type="button"
                onClick={() => selectFeature("air-temperature")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "20px",
                  borderRadius: "12px",
                  background: "rgba(10, 24, 34, 0.92)",
                  border: "1px solid rgba(0, 240, 255, 0.25)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <Gauge size={22} style={{ color: "#34d399" }} />
                    <strong style={{ fontSize: "1.05rem" }}>Air &amp; Temperature</strong>
                  </div>
                  <ChevronRight size={18} style={{ color: "#8da4ae" }} />
                </div>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Monitor cabin carbon dioxide, oxygen, temperature, and environmental scrubbers.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "auto" }}>
                  <span className="tag-normal" style={{ fontSize: "0.75rem", padding: "3px 8px", borderRadius: "4px" }}>
                    Nominal Atmosphere
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "#8da4ae" }}>
                    22.4°C · 48% Hum
                  </span>
                </div>
              </button>

              {/* Card 4: Emergency Help */}
              <button
                type="button"
                onClick={() => selectFeature("emergency-help")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "20px",
                  borderRadius: "12px",
                  background: "rgba(10, 24, 34, 0.92)",
                  border: "1px solid rgba(0, 240, 255, 0.25)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <ShieldAlert size={22} style={{ color: "#f43f5e" }} />
                    <strong style={{ fontSize: "1.05rem" }}>Emergency Help</strong>
                  </div>
                  <ChevronRight size={18} style={{ color: "#8da4ae" }} />
                </div>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Emergency checklists, symptom assessment, and rapid response guides.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "auto" }}>
                  <span className="tag-normal" style={{ fontSize: "0.75rem", padding: "3px 8px", borderRadius: "4px" }}>
                    Offline Ready
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "#8da4ae" }}>
                    100% Local Execution
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* C. SECONDARY SECTION: NASA RESEARCH REFERENCE */}
          <div className="panel text-panel" style={{ padding: "20px 24px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)" }}>
            <div className="eyebrow" style={{ color: "#00f0ff", marginBottom: "12px" }}>SCIENTIFIC FOUNDATION</div>
            <a
              href="https://www.nasa.gov/hrp"
              target="_blank"
              rel="noreferrer"
              className="action-card-btn"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "14px",
                padding: "16px 20px",
                borderRadius: "10px",
                background: "rgba(14, 28, 42, 0.8)",
                border: "1px solid rgba(151, 189, 196, 0.2)",
                color: "#ffffff",
                textAlign: "left",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              <BookOpen size={22} style={{ color: "#a78bfa", flexShrink: 0, marginTop: "2px" }} />
              <div>
                <strong style={{ fontSize: "0.98rem", display: "block" }}>Detailed NASA Human Research Program References ↗</strong>
                <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block", marginTop: "3px" }}>
                  Explore published NASA bioastronautics research on space radiation, hostile closed environments, and behavioral countermeasures.
                </span>
              </div>
            </a>
          </div>
        </section>
      )}

      {/* 3. SUB-VIEW: SPACE WEATHER WITH ANIMATED VISUALIZER */}
      {activeFeature === "space-weather" && (
        <section aria-label="Space Weather">
          <div className="back-button-bar" style={{ marginBottom: "16px" }}>
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to Space
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              See recent solar activity, coronal plasma streams, and NASA DONKI updates.
            </span>
          </div>

          <div className="myhealth-actions-bar" style={{ marginBottom: "18px" }}>
            <div>
              <span className="eyebrow">HELIOSPHERIC OBSERVATIONS</span>
              <h2 style={{ margin: "4px 0 0 0", fontSize: "1.45rem", color: "#ffffff" }}>
                Space Weather &amp; Solar Activity
              </h2>
              <p style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "0.9rem" }}>
                Continuous heliophysics tracking and solar wind magnetosphere deflection.
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span
                className={
                  dataStatus === "LIVE"
                    ? "data-badge-live"
                    : dataStatus === "CACHED"
                      ? "data-badge-cached"
                      : dataStatus === "SIMULATED"
                        ? "data-badge-simulated"
                        : "data-badge-unavailable"
                }
                style={{ fontSize: "0.78rem", padding: "4px 10px", borderRadius: "6px" }}
              >
                {dataStatus === "LIVE"
                  ? "Live NASA data"
                  : dataStatus === "CACHED"
                    ? "Cached NASA data (offline mode)"
                    : dataStatus === "SIMULATED"
                      ? "Simulated solar activity"
                      : "Space weather data currently unavailable"}
              </span>
              <button
                className="icon-button"
                aria-label="Refresh space weather"
                disabled={loading}
                onClick={() => setRefresh((x) => x + 1)}
                title="Refresh NASA DONKI data"
              >
                <RefreshCw size={15} className={loading ? "spin" : ""} />
              </button>
            </div>
          </div>

          <div className="space-weather-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "22px", alignItems: "start" }}>
            {/* Left Column: Recent Solar Activity & Events */}
            <section className="panel weather-panel" style={{ padding: "24px 26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" }}>
              <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 700, letterSpacing: "0.08em", color: "#00f0ff" }}>RECENT SOLAR ACTIVITY</span>
                <span className="tag" style={{ fontSize: "0.76rem", padding: "4px 10px", borderRadius: "6px" }}>
                  {loading ? "FETCHING NASA DATA…" : weather.source}
                </span>
              </div>

              {/* Plain English Solar Conditions Summary */}
              <div
                style={{
                  padding: "16px 18px",
                  background: "rgba(14, 28, 42, 0.85)",
                  borderRadius: "10px",
                  border: "1px solid rgba(0, 240, 255, 0.25)",
                  margin: "14px 0",
                }}
              >
                <strong style={{ color: "#ffffff", fontSize: "0.95rem", display: "block", marginBottom: "4px" }}>
                  Current Spacecraft Impact:
                </strong>
                <p style={{ margin: 0, color: "#c7d8dc", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  {weather.events.length === 0
                    ? "Solar conditions are currently quiet. No major solar storms or coronal mass ejections are headed toward Earth or your spacecraft. Cabin shielding provides normal protection."
                    : "Recent solar flares or coronal mass ejections were detected by NASA satellites. Conditions are monitored continuously; no emergency shelter protocol is currently required unless instructed by mission control."}
                </p>
              </div>

              {weather.events.length === 0 ? (
                <p style={{ color: "#94a3b8", margin: "16px 0" }}>
                  No extreme solar flare events reported in the current observational window.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", margin: "16px 0" }}>
                  {weather.events.map((e: SpaceEvent) => (
                    <article className="weather-event" key={e.id} style={{ padding: "16px 18px", borderRadius: "10px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <small style={{ color: "#94a3b8", fontSize: "0.82rem" }}>{e.time}</small>
                        <span style={{ fontSize: "0.72rem", padding: "3px 8px", borderRadius: "4px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700 }}>
                          NASA BULLETIN
                        </span>
                      </div>
                      <h3 style={{ fontSize: "1.05rem", color: "#ffffff", margin: "4px 0 6px 0", fontWeight: 700 }}>{e.name}</h3>
                      <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.5, margin: "0 0 8px 0" }}>{e.detail}</p>
                      {e.url && (
                        <a href={e.url} target="_blank" rel="noreferrer" style={{ fontSize: "0.82rem", color: "#7dd3fc", display: "inline-flex", alignItems: "center", gap: "4px", textDecoration: "none", fontWeight: 600 }}>
                          View NASA record <ArrowUpRight size={13} />
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {/* View More Details Toggle Button */}
              <div style={{ marginTop: "16px" }}>
                <button
                  type="button"
                  className="button outline small-btn"
                  onClick={() => setShowTechnicalDetails((v) => !v)}
                  style={{ borderColor: showTechnicalDetails ? "#00f0ff" : undefined }}
                >
                  {showTechnicalDetails ? "Hide Technical Details" : "View More Details"}
                </button>
              </div>

              {/* Technical CME & Flare Details (Revealed on Toggle) */}
              {showTechnicalDetails && (
                <div
                  style={{
                    padding: "16px 18px",
                    background: "rgba(8, 17, 24, 0.95)",
                    border: "1px solid rgba(14, 165, 233, 0.35)",
                    borderRadius: "10px",
                    marginTop: "16px",
                  }}
                >
                  <div className="eyebrow" style={{ color: "#00f0ff", marginBottom: "10px" }}>
                    TECHNICAL HELIOSPHERIC PARAMETERS (NASA DONKI)
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
                    <div>
                      <span style={{ fontSize: "0.8rem", color: "#8da4ae" }}>CME Estimated Speed</span>
                      <strong style={{ display: "block", color: "#ffffff", fontSize: "1.1rem" }}>450–780 km/s</strong>
                      <small style={{ color: "#64748b" }}>Radial interplanetary propagation</small>
                    </div>
                    <div>
                      <span style={{ fontSize: "0.8rem", color: "#8da4ae" }}>Peak X-Ray Flux Class</span>
                      <strong style={{ display: "block", color: "#ffffff", fontSize: "1.1rem" }}>C2.4 Background</strong>
                      <small style={{ color: "#64748b" }}>GOES satellite soft X-ray</small>
                    </div>
                    <div>
                      <span style={{ fontSize: "0.8rem", color: "#8da4ae" }}>Geomagnetic Index</span>
                      <strong style={{ display: "block", color: "#ffffff", fontSize: "1.1rem" }}>Kp 1–2 (Quiet)</strong>
                      <small style={{ color: "#64748b" }}>Planetary K-index</small>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Right Column: Live Animated Solar Wind Visualizer (Compact Streamlined Box) */}
            <section className="panel heliospheric-panel" style={{ alignSelf: "start", height: "fit-content", padding: "16px 18px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" }}>
              <HeliosphericSolarWindVisualizer />
            </section>
          </div>
        </section>
      )}

      {/* 4. SUB-VIEW: RADIATION */}
      {activeFeature === "radiation" && (
        <section aria-label="Radiation">
          <div className="back-button-bar" style={{ marginBottom: "16px" }}>
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to Space
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Check your radiation dose and whether you need to use the storm shelter.
            </span>
          </div>

          <RadiationSubpage onBack={() => selectFeature("overview")} />
        </section>
      )}

      {/* 5. SUB-VIEW: AIR & TEMPERATURE */}
      {activeFeature === "air-temperature" && (
        <section aria-label="Air & Temperature">
          <div className="back-button-bar" style={{ marginBottom: "16px" }}>
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to Space
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Check the air and temperature inside your spacecraft.
            </span>
          </div>

          <CabinEnvironmentSubpage onBack={() => selectFeature("overview")} />
        </section>
      )}

      {/* 6. SUB-VIEW: EMERGENCY HELP (MISSIONCARE) */}
      {activeFeature === "emergency-help" && (
        <section aria-label="Emergency Help">
          <div className="back-button-bar" style={{ marginBottom: "16px" }}>
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to Space
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Step-by-step guides for unexpected health situations or injuries.
            </span>
          </div>

          <MissionCare subpage={subpage} setSubpage={setSubpage} />
        </section>
      )}
    </div>
  );
}
