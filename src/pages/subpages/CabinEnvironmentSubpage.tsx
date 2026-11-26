import { useState, useEffect } from "react";
import {
  Gauge,
  Thermometer,
  Droplet,
  Wind,
  ArrowLeft,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle2,
  Info,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import {
  getCabinScenario,
  setCabinScenario,
  getCabinReadings,
} from "../../services/hazardService";
import { audioAlertService } from "../../services/audioAlertService";
import type { CabinScenario } from "../../types/hazards";

interface CabinEnvironmentSubpageProps {
  onBack: () => void;
}

export default function CabinEnvironmentSubpage({ onBack }: CabinEnvironmentSubpageProps) {
  const [scenario, setScenarioState] = useState<CabinScenario>(() => getCabinScenario());
  const [timeRange, setTimeRange] = useState<"6H" | "24H" | "7D">("24H");
  const [readings, setReadings] = useState(() => getCabinReadings(scenario));
  const [activeMetric, setActiveMetric] = useState<"co2" | "temp" | "humidity">("co2");

  useEffect(() => {
    setReadings(getCabinReadings(scenario));
  }, [scenario]);

  useEffect(() => {
    return () => {
      audioAlertService.clearAlertsBySource("CabinEnvironment");
    };
  }, []);

  const handleScenarioChange = (s: CabinScenario) => {
    setCabinScenario(s);
    setScenarioState(s);
    if (s === "ELEVATED_CO2") {
      audioAlertService.triggerAlert({
        id: "cabin-elevated-co2",
        source: "CabinEnvironment",
        title: "ECLSS ATMOSPHERIC HAZARD: ELEVATED CO2 (4200 PPM)",
        reason: "Carbon dioxide exceeds NASA 3.0 mmHg limit. Air scrubbers boosted.",
        severity: "CRITICAL",
        timestamp: new Date().toISOString(),
      });
    } else {
      audioAlertService.clearAlertsBySource("CabinEnvironment");
    }
  };

  const currentReading = readings[readings.length - 1];
  const isElevated = scenario === "ELEVATED_CO2";

  return (
    <div className="subpage-container">
      {/* Header */}
      <div className="subpage-header">
        <button className="button outline back-button" onClick={onBack} aria-label="Go back to Space">
          <ArrowLeft size={16} /> Back to Space
        </button>
        <div className="subpage-title-box">
          <div className="eyebrow">
            SPACE <span>/</span> AIR &amp; TEMPERATURE
          </div>
          <h1>Air &amp; Temperature</h1>
          <p className="subpage-subtitle">
            Check the air and temperature inside your spacecraft.
          </p>
        </div>
      </div>

      {/* NASA Context */}
      <section className="panel research-context-panel" style={{ padding: "20px 24px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", marginBottom: "20px" }}>
        <div className="context-head" style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", letterSpacing: "0.08em", color: "#00f0ff", fontWeight: 700, marginBottom: "8px" }}>
          <Info size={16} className="accent-cyan" />
          <strong>NASA CABIN ENVIRONMENT &amp; LIFE SUPPORT CONTEXT</strong>
        </div>
        <p style={{ fontSize: "0.92rem", color: "#cbd5e1", lineHeight: 1.6, margin: "0 0 10px 0" }}>
          In a closed spacecraft habitat, without natural gravity convection, exhaled carbon dioxide can form pockets around sleeping crew. Elevated CO₂ concentrations (above ~3.0 mmHg / 3800 ppm) can cause headaches, fatigue, or cognitive slowing. Automated air scrubbers (CDRA) clean the air continuously.
        </p>
        <a
          href="https://www.nasa.gov/hrp/hazards/hostile-closed-environments/"
          target="_blank"
          rel="noreferrer"
          className="research-link"
          style={{ fontSize: "0.85rem", color: "#7dd3fc", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px", textDecoration: "none" }}
        >
          NASA HRP Hostile &amp; Closed Environments Research ↗
        </a>
      </section>

      {/* Key Metrics Row */}
      <div className="metrics-summary-row" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "22px" }}>
        <div className={`metric-box ${isElevated ? "warning-box" : ""}`} style={{ padding: "18px 20px", borderRadius: "12px", background: isElevated ? "rgba(45, 25, 10, 0.85)" : "rgba(10, 24, 34, 0.92)", border: isElevated ? "1px solid #f59e0b" : "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
          <span className="metric-label" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>CARBON DIOXIDE (CO₂)</span>
          <div className="metric-value-row" style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
            <span className="big-val" style={{ fontSize: "2rem", fontWeight: 800, color: isElevated ? "#fbbf24" : "#ffffff" }}>{currentReading.co2Ppm}</span>
            <span className="unit" style={{ fontSize: "0.95rem", color: "#7dd3fc", fontWeight: 600 }}>ppm</span>
          </div>
          <small className="metric-meta" style={{ fontSize: "0.84rem", color: "#cbd5e1", lineHeight: 1.45 }}>
            {isElevated
              ? "Elevated level: Air scrubbers are working to reduce CO₂."
              : "Normal fresh air in your spacecraft. Keeps your head clear."}
          </small>
        </div>

        <div className="metric-box" style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
          <span className="metric-label" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>CABIN TEMPERATURE</span>
          <div className="metric-value-row" style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
            <span className="big-val" style={{ fontSize: "2rem", fontWeight: 800, color: "#ffffff" }}>{currentReading.temperatureC}</span>
            <span className="unit" style={{ fontSize: "0.95rem", color: "#7dd3fc", fontWeight: 600 }}>°C ({Math.round((currentReading.temperatureC * 9) / 5 + 32)}°F)</span>
          </div>
          <small className="metric-meta" style={{ fontSize: "0.84rem", color: "#cbd5e1", lineHeight: 1.45 }}>Comfortable temperature (Normal range: 21–24°C / 70–75°F).</small>
        </div>

        <div className="metric-box" style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
          <span className="metric-label" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>CABIN HUMIDITY</span>
          <div className="metric-value-row" style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
            <span className="big-val" style={{ fontSize: "2rem", fontWeight: 800, color: "#ffffff" }}>{currentReading.humidityPct}</span>
            <span className="unit" style={{ fontSize: "0.95rem", color: "#7dd3fc", fontWeight: 600 }}>%</span>
          </div>
          <small className="metric-meta" style={{ fontSize: "0.84rem", color: "#cbd5e1", lineHeight: 1.45 }}>Healthy moisture level (Normal range: 40–55%).</small>
        </div>

        <div className="metric-box" style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
          <span className="metric-label" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>AIR SCRUBBER STATUS</span>
          <div className="metric-value-row" style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
            <span className="big-val" style={{ fontSize: "1.55rem", fontWeight: 800, color: isElevated ? "#fbbf24" : "#34d399" }}>
              {isElevated ? "CYCLE 2 BOOST" : "ACTIVE NORMAL"}
            </span>
          </div>
          <small className="metric-meta" style={{ fontSize: "0.84rem", color: "#cbd5e1", lineHeight: 1.45 }}>Simulated cabin life support data</small>
        </div>
      </div>

      {/* Scenario Simulation Controls */}
      <section className="panel scenario-selector-panel" style={{ padding: "20px 24px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", marginBottom: "22px" }}>
        <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.85rem", letterSpacing: "0.1em", fontWeight: 700 }}>DETERMINISTIC CABIN SIMULATION</span>
            <h2 style={{ fontSize: "1.35rem", color: "#ffffff", fontWeight: 700, margin: "4px 0" }}>Select Cabin Environmental Scenario</h2>
          </div>
          <span className="tag" style={{ fontSize: "0.78rem", padding: "5px 12px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.12)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700 }}>SIMULATED DEMO</span>
        </div>

        <div className="scenario-buttons-row" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            className={`button ${scenario === "NORMAL" ? "primary" : "outline"}`}
            onClick={() => handleScenarioChange("NORMAL")}
          >
            NORMAL CABIN
          </button>
          <button
            className={`button ${scenario === "ELEVATED_CO2" ? "primary" : "outline"}`}
            onClick={() => handleScenarioChange("ELEVATED_CO2")}
          >
            <AlertTriangle size={14} /> ELEVATED CO₂ DEMO
          </button>
          <button
            className={`button ${scenario === "RECOVERY" ? "primary" : "outline"}`}
            onClick={() => handleScenarioChange("RECOVERY")}
          >
            <RotateCcw size={14} /> ENVIRONMENT RECOVERY
          </button>
        </div>
      </section>

      {/* Elevated Alert Banner when scenario triggers */}
      {isElevated && (
        <div className="scientific-warning-card attention-alert">
          <AlertTriangle size={24} className="accent-orange" />
          <div>
            <strong>ATTENTION — DEMO: Elevated Cabin CO₂ Detected</strong>
            <p>
              Simulated cabin CO₂ has reached <strong>{currentReading.co2Ppm} ppm (3.38 mmHg)</strong>, exceeding the demonstration reference guideline of 3800 ppm. In microgravity, crew members may experience mild headache or cognitive slowing.
            </p>
            <p className="action-hint">
              <strong>Recommended Action:</strong> Inspect cabin ventilation duct diffusers, confirm CDRA scrubbing bed cycles, and notify mission support.
            </p>
          </div>
        </div>
      )}

      {/* Trend Graph */}
      <section className="panel chart-panel">
        <div className="chart-header">
          <div>
            <span className="eyebrow">ENVIRONMENTAL SENSOR TIME SERIES</span>
            <h2>
              {activeMetric === "co2"
                ? "Carbon Dioxide Concentration (PPM)"
                : activeMetric === "temp"
                  ? "Habitat Temperature (°C)"
                  : "Relative Humidity (%)"}
            </h2>
          </div>

          <div className="chart-filter-pills">
            <button
              className={`filter-pill ${activeMetric === "co2" ? "active" : ""}`}
              onClick={() => setActiveMetric("co2")}
            >
              CO₂
            </button>
            <button
              className={`filter-pill ${activeMetric === "temp" ? "active" : ""}`}
              onClick={() => setActiveMetric("temp")}
            >
              TEMP
            </button>
            <button
              className={`filter-pill ${activeMetric === "humidity" ? "active" : ""}`}
              onClick={() => setActiveMetric("humidity")}
            >
              HUMIDITY
            </button>
          </div>
        </div>

        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={readings} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
              <XAxis dataKey="timeStr" stroke="#4b6171" tick={{ fill: "#82949e", fontSize: 11 }} />
              <YAxis
                stroke="#4b6171"
                tick={{ fill: "#82949e", fontSize: 11 }}
                width={42}
                domain={
                  activeMetric === "co2"
                    ? [2000, 5000]
                    : activeMetric === "temp"
                      ? [18, 28]
                      : [30, 70]
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(8, 23, 38, 0.95)",
                  borderColor: "rgba(14, 165, 233, 0.4)",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              {activeMetric === "co2" && (
                <ReferenceLine
                  y={3800}
                  stroke="#f59e0b"
                  strokeDasharray="3 3"
                  label={{
                    value: "Ref Limit 3800 PPM",
                    fill: "#f59e0b",
                    fontSize: 10,
                    position: "insideTopRight",
                  }}
                />
              )}
              <Line
                type="monotone"
                dataKey={
                  activeMetric === "co2"
                    ? "co2Ppm"
                    : activeMetric === "temp"
                      ? "temperatureC"
                      : "humidityPct"
                }
                stroke={activeMetric === "co2" ? "#0ea5e9" : activeMetric === "temp" ? "#f59e0b" : "#76dfcb"}
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="chart-caption">
          Illustrative bioastronautics simulation rules · not operational spacecraft flight rules.
        </p>
      </section>
    </div>
  );
}
