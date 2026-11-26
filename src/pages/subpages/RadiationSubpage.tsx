import { useState, useEffect } from "react";
import {
  Sun,
  ShieldAlert,
  ArrowLeft,
  ArrowUpRight,
  RefreshCw,
  Info,
  Radio,
  Activity,
  ShieldCheck,
} from "lucide-react";
import { demo, fetchWeather, type Weather, type SpaceEvent } from "../../services/spaceWeather";
import { audioAlertService } from "../../services/audioAlertService";

interface RadiationSubpageProps {
  onBack: () => void;
}

export default function RadiationSubpage({ onBack }: RadiationSubpageProps) {
  const [weather, setWeather] = useState<Weather>(demo);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [activeTab, setActiveTab] = useState<"solar" | "dosimeter">("solar");
  const [isSpeSimulated, setIsSpeSimulated] = useState(false);

  useEffect(() => {
    return () => {
      audioAlertService.clearAlertsBySource("Radiation");
    };
  }, []);

  const toggleSpeSimulation = () => {
    if (!isSpeSimulated) {
      setIsSpeSimulated(true);
      audioAlertService.triggerAlert({
        id: "radiation-spe-hazard",
        source: "Radiation",
        title: "SPACE RADIATION HAZARD: SOLAR PARTICLE EVENT",
        reason: "DONKI satellite proton flux surge. Retreat to core habitat storm shelter.",
        severity: "CRITICAL",
        timestamp: new Date().toISOString(),
      });
    } else {
      setIsSpeSimulated(false);
      audioAlertService.clearAlertsBySource("Radiation");
    }
  };

  useEffect(() => {
    let mounted = true;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 10000);
    setLoading(true);
    fetchWeather(ctrl.signal).then((w) => {
      if (mounted) {
        setWeather(w);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
      ctrl.abort();
      clearTimeout(timeout);
    };
  }, [refresh]);

  return (
    <div className="subpage-container">
      {/* Header */}
      <div className="subpage-header">
        <button className="button outline back-button" onClick={onBack} aria-label="Go back to Space">
          <ArrowLeft size={16} /> Back to Space
        </button>
        <div className="subpage-title-box">
          <div className="eyebrow">
            SPACE <span>/</span> RADIATION
          </div>
          <h1>Radiation</h1>
          <p className="subpage-subtitle">
            See available information about radiation in space.
          </p>
        </div>
      </div>

      {/* NASA Context */}
      <section className="panel research-context-panel">
        <div className="context-head">
          <Info size={16} className="accent-cyan" />
          <strong>NASA SPACE RADIATION RESEARCH CONTEXT &amp; PROVENANCE</strong>
        </div>
        <p>
          Beyond Earth's magnetic shield, astronauts face Galactic Cosmic Rays (GCR) and Solar Particle Events (SPE). Solar events are tracked via <strong>NASA open APIs (DONKI)</strong>. Habitat dosimeter numbers shown below are <strong>simulated research values</strong> for educational exploration. ASTRA does not claim to measure an astronaut's personal radiation dose without real hardware dosimeters.
        </p>
        <a
          href="https://www.nasa.gov/hrp/hazards/radiation/"
          target="_blank"
          rel="noreferrer"
          className="research-link"
        >
          NASA HRP Space Radiation Bioastronautics ↗
        </a>
      </section>

      {/* Metrics Row */}
      <div className="metrics-summary-row">
        <div className="metric-box">
          <span className="metric-label">SOLAR STATUS (DONKI)</span>
          <div className="metric-value-row">
            <span className="big-val">
              {weather.events.length > 0 ? "ACTIVE EVENTS" : "QUIET"}
            </span>
          </div>
          <small className="metric-meta">Public NASA DONKI observations</small>
        </div>

        <div className="metric-box">
          <span className="metric-label">HABITAT DOSIMETER (DEMO)</span>
          <div className="metric-value-row">
            <span className="big-val">0.48</span>
            <span className="unit">mSv / day</span>
          </div>
          <small className="metric-meta">SIMULATED RADIATION SENSOR</small>
        </div>

        <div className="metric-box">
          <span className="metric-label">MISSION CUMULATIVE DOSE</span>
          <div className="metric-value-row">
            <span className="big-val">71.2</span>
            <span className="unit">mSv</span>
          </div>
          <small className="metric-meta">Day 147 estimated absorption</small>
        </div>

        <div className="metric-box">
          <span className="metric-label">STORM SHELTER STATUS</span>
          <div className="metric-value-row">
            <span className="big-val">NORMAL</span>
          </div>
          <small className="metric-meta">Water wall shielding active</small>
        </div>
      </div>

      {/* Action Pills */}
      <div className="subpage-action-pills">
        <button
          className={`button ${activeTab === "solar" ? "primary" : "outline"}`}
          onClick={() => setActiveTab("solar")}
        >
          VIEW SOLAR EVENTS
        </button>
        <button
          className={`button ${activeTab === "dosimeter" ? "primary" : "outline"}`}
          onClick={() => setActiveTab("dosimeter")}
        >
          VIEW RADIATION CONTEXT
        </button>
        <button
          className={`button ${isSpeSimulated ? "primary" : "outline"}`}
          onClick={toggleSpeSimulation}
          title={isSpeSimulated ? "Clear SPE Simulation" : "Simulate Solar Particle Event Hazard"}
        >
          <Radio size={14} /> {isSpeSimulated ? "CLEAR SPE ALERT" : "SIMULATE SOLAR PARTICLE EVENT"}
        </button>
      </div>

      {/* Scientific Distinction Warning Banner */}
      <div className="scientific-warning-card">
        <ShieldAlert size={20} className="accent-orange" />
        <div>
          <strong>Essential Scientific Distinction:</strong>
          <p>
            Public NASA DONKI solar flare and coronal mass ejection feeds report heliophysics observations. They do <strong>NOT</strong> directly measure an individual astronaut’s personal biological dose equivalent. A quiet space weather report does not imply zero radiation hazard.
          </p>
        </div>
      </div>

      {/* Tab: Solar Events from NASA DONKI */}
      {activeTab === "solar" && (
        <section className="panel weather-panel" style={{ padding: "24px 26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" }}>
          <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.85rem", letterSpacing: "0.1em", fontWeight: 700 }}>PUBLIC SPACE WEATHER REPOSITORY</span>
              <h2 style={{ fontSize: "1.45rem", color: "#ffffff", fontWeight: 700, margin: "4px 0" }}>NASA DONKI Heliophysics Observations</h2>
            </div>
            <button
              className="icon-button"
              aria-label="Refresh space weather"
              disabled={loading}
              onClick={() => setRefresh((x) => x + 1)}
            >
              <RefreshCw size={15} />
            </button>
          </div>

          <span className="tag" style={{ display: "inline-block", marginBottom: "16px", fontSize: "0.78rem", padding: "5px 12px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.12)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700 }}>
            {loading ? "FETCHING PUBLIC DATA…" : weather.source}
          </span>

          {weather.events.length === 0 && (
            <p className="no-events-text" style={{ fontSize: "0.95rem", color: "#94a3b8", margin: "16px 0" }}>No major solar particle events reported in this seven-day response.</p>
          )}

          <div className="events-grid" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {weather.events.map((e: SpaceEvent) => (
              <article className="weather-event-card" key={e.id} style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)" }}>
                <div className="event-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "10px", flexWrap: "wrap" }}>
                  <span className="event-time" style={{ fontSize: "0.86rem", color: "#94a3b8", letterSpacing: "0.04em", fontWeight: 600 }}>{e.time}</span>
                  <span className="event-type-badge" style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.4)", color: "#00f0ff", fontWeight: 700, letterSpacing: "0.05em" }}>PUBLIC NASA EVENT</span>
                </div>
                <h3 style={{ fontSize: "1.15rem", color: "#ffffff", fontWeight: 700, margin: "0 0 8px 0" }}>{e.name}</h3>
                <p style={{ fontSize: "0.92rem", color: "#cbd5e1", lineHeight: 1.55, margin: "0 0 10px 0" }}>{e.detail}</p>
                {e.url && (
                  <a href={e.url} target="_blank" rel="noreferrer" className="nasa-ext-link" style={{ fontSize: "0.85rem", color: "#7dd3fc", display: "inline-flex", alignItems: "center", gap: "4px", textDecoration: "none", fontWeight: 600 }}>
                    NASA DONKI Official Record <ArrowUpRight size={13} />
                  </a>
                )}
              </article>
            ))}
          </div>

          <div className="weather-footer" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "18px", paddingTop: "14px", borderTop: "1px solid rgba(151, 189, 196, 0.2)", flexWrap: "wrap", gap: "12px" }}>
            <small style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
              Last updated: {weather.updated ? new Date(weather.updated).toLocaleString() : "Cached verified demo data"}
            </small>
            <a href="https://api.nasa.gov/" target="_blank" rel="noreferrer" style={{ fontSize: "0.85rem", color: "#00f0ff", display: "inline-flex", alignItems: "center", gap: "5px", textDecoration: "none", fontWeight: 600 }}>
              Source: NASA DONKI API <ArrowUpRight size={13} />
            </a>
          </div>
        </section>
      )}

      {/* Tab: Radiation Context & Countermeasures */}
      {activeTab === "dosimeter" && (
        <section className="panel dosimeter-context-panel" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" }}>
          <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.85rem", letterSpacing: "0.1em", fontWeight: 700 }}>BIOASTRONAUTICS DEFENSE</span>
              <h2 style={{ fontSize: "1.45rem", color: "#ffffff", fontWeight: 700, margin: "4px 0" }}>Radiation Shielding &amp; Habitat Storm Shelter</h2>
            </div>
            <span className="tag" style={{ fontSize: "0.78rem", padding: "5px 12px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.12)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700 }}>SIMULATED HABITAT TELEMETRY</span>
          </div>

          <div className="dosimeter-details-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
            <div className="dosi-block" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.25)" }}>
              <h3 style={{ fontSize: "1.1rem", color: "#00f0ff", fontWeight: 700, margin: "0 0 10px 0", letterSpacing: "0.02em" }}>Galactic Cosmic Rays (GCR)</h3>
              <p style={{ fontSize: "0.92rem", color: "#cbd5e1", lineHeight: 1.6, margin: 0 }}>
                Omnidirectional, highly penetrating energetic atomic nuclei from outside the solar system. Secondary neutron generation inside aluminum hulls necessitates hydrogenous polyethylene and water shielding.
              </p>
            </div>
            <div className="dosi-block" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.25)" }}>
              <h3 style={{ fontSize: "1.1rem", color: "#00f0ff", fontWeight: 700, margin: "0 0 10px 0", letterSpacing: "0.02em" }}>Solar Particle Events (SPE)</h3>
              <p style={{ fontSize: "0.92rem", color: "#cbd5e1", lineHeight: 1.6, margin: 0 }}>
                Sporadic high-flux protons emitted during intense solar flares and CMEs. When detected by DONKI / GOES satellites, astronauts retreat to the core crew quarters storm shelter until flux subsides.
              </p>
            </div>
            <div className="dosi-block" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.25)" }}>
              <h3 style={{ fontSize: "1.1rem", color: "#00f0ff", fontWeight: 700, margin: "0 0 10px 0", letterSpacing: "0.02em" }}>Permissible Exposure Limits (PEL)</h3>
              <p style={{ fontSize: "0.92rem", color: "#cbd5e1", lineHeight: 1.6, margin: 0 }}>
                NASA standards restrict career exposure to prevent greater than 3% risk of exposure-induced death (REID) at 95% confidence intervals, adjusted for astronaut age and sex.
              </p>
            </div>
            <div className="dosi-block" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.25)" }}>
              <h3 style={{ fontSize: "1.1rem", color: "#00f0ff", fontWeight: 700, margin: "0 0 10px 0", letterSpacing: "0.02em" }}>Operational Countermeasures</h3>
              <p style={{ fontSize: "0.92rem", color: "#cbd5e1", lineHeight: 1.6, margin: 0 }}>
                Active dosimeter badges, habitat water-storage containment walls, pharmacological radioprotectant research, and dietary antioxidants.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
