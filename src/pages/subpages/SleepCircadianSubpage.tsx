import { useState } from "react";
import {
  Moon,
  Clock,
  ArrowLeft,
  Orbit,
  ShieldCheck,
  TrendingDown,
  Info,
  Calendar,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { useStore } from "../../state/store";

interface SleepCircadianSubpageProps {
  onBack: () => void;
}

export default function SleepCircadianSubpage({ onBack }: SleepCircadianSubpageProps) {
  const { mission } = useStore();
  const [range, setRange] = useState<"7D" | "30D">("7D");
  const [activeTab, setActiveTab] = useState<"trend" | "circadian">("trend");

  // Personal baseline
  const baselineSleep = 7.8;
  const recentNight = mission.nights.at(-1) ?? {
    day: mission.day,
    sleep: 6.8,
    stress: 30,
    quality: "fair",
  };
  const currentSleep = recentNight.sleep;
  const diffHours = Math.round((currentSleep - baselineSleep) * 10) / 10;
  const isBelow = diffHours < -1.0;

  // Chart data from mission nights
  const chartData = mission.nights
    .slice(range === "7D" ? -7 : -30)
    .map((n) => ({
      name: `Day ${n.day}`,
      sleep: n.sleep,
      baseline: baselineSleep,
    }));

  // Circadian orbit position simulation (ISS orbits every 90 minutes; 16 sunrises/day)
  const orbitProgress = (mission.hour % 24) / 24;

  return (
    <div className="subpage-container">
      {/* Subpage Breadcrumb & Header */}
      <div className="subpage-header">
        <button className="back-btn" onClick={onBack} aria-label="Go back to Health">
          <ArrowLeft size={16} /> Back to Health
        </button>
        <div className="subpage-title-box">
          <div className="eyebrow">
            HEALTH <span>/</span> SLEEP
          </div>
          <h1>Sleep</h1>
          <p className="subpage-subtitle">
            Track your sleep and see how it changes.
          </p>
        </div>
      </div>

      {/* Sleep Overview Metrics Cards */}
      <div className="metrics-summary-row" style={{ marginTop: "8px" }}>
        <div className="metric-box">
          <span className="metric-label">Last Sleep</span>
          <div className="metric-value-row">
            <span className="big-val">
              {Math.floor(currentSleep)}h {Math.round((currentSleep % 1) * 60)}m
            </span>
          </div>
          <small className="metric-meta">Mission Day {recentNight.day} observation</small>
        </div>

        <div className="metric-box">
          <span className="metric-label">Your Usual Sleep</span>
          <div className="metric-value-row">
            <span className="big-val">{baselineSleep}</span>
            <span className="unit">hours</span>
          </div>
          <small className="metric-meta">Configured personal standard</small>
        </div>

        <div className={`metric-box ${isBelow ? "warning-box" : ""}`}>
          <span className="metric-label">Difference</span>
          <div className="metric-value-row">
            <span className="big-val">{diffHours > 0 ? `+${diffHours}` : `${diffHours}`}</span>
            <span className="unit">hours</span>
          </div>
          <small className="metric-meta">
            {isBelow ? "Below baseline pattern" : "Within normal pattern"}
          </small>
        </div>

        <div className="metric-box">
          <span className="metric-label">Current Light Schedule</span>
          <div className="metric-value-row">
            <span className="big-val">
              {mission.hour >= 21 || mission.hour < 6 ? "MELATONIC / WARM" : "HIGH-CRI BLUE"}
            </span>
          </div>
          <small className="metric-meta">Habitat scheduled lighting mode</small>
        </div>
      </div>

      {/* Action Buttons to toggle view */}
      <div className="subpage-action-pills" style={{ marginTop: "18px", marginBottom: "18px" }}>
        <button
          className={`button ${activeTab === "trend" ? "primary" : "outline"}`}
          onClick={() => setActiveTab("trend")}
        >
          View Sleep Trend
        </button>
        <button
          className={`button ${activeTab === "circadian" ? "primary" : "outline"}`}
          onClick={() => setActiveTab("circadian")}
        >
          View Sleep Schedule
        </button>
      </div>

      {/* Tab: Trend Chart */}
      {activeTab === "trend" && (
        <section className="panel chart-panel">
          <div className="chart-header">
            <div>
              <span className="eyebrow">LONGITUDINAL MONITORING</span>
              <h2>Sleep Duration History vs. Personal Baseline</h2>
            </div>
            <div className="chart-filter-pills">
              {(["7D", "30D"] as const).map((r) => (
                <button
                  key={r}
                  className={`filter-pill ${range === r ? "active" : ""}`}
                  onClick={() => setRange(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 15, left: 5, bottom: 0 }}>
                <defs>
                  <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#4b6171" tick={{ fill: "#82949e", fontSize: 11 }} />
                <YAxis stroke="#4b6171" tick={{ fill: "#82949e", fontSize: 11 }} width={36} domain={[4, 10]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(8, 23, 38, 0.95)",
                    borderColor: "rgba(129, 140, 248, 0.4)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  formatter={(val: any) => [`${val} hrs`, "Sleep"]}
                />
                <ReferenceLine
                  y={baselineSleep}
                  stroke="#76dfcb"
                  strokeDasharray="3 3"
                  label={{
                    value: `Baseline ${baselineSleep}h`,
                    fill: "#76dfcb",
                    fontSize: 10,
                    position: "insideTopRight",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sleep"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#sleepGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-caption">
            * Recorded sleep duration updates once per virtual mission day at circadian cycle boundary.
          </p>
        </section>
      )}

      {/* Tab: Circadian Timeline Visualization */}
      {activeTab === "circadian" && (
        <section className="panel circadian-viz-panel" style={{ padding: "24px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.85)", border: "1px solid rgba(0, 240, 255, 0.25)" }}>
          <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
            <div>
              <span className="eyebrow" style={{ color: "#00f0ff" }}>ASTRONOMICAL &amp; SCHEDULED TIMING</span>
              <h2 style={{ fontSize: "1.35rem", color: "#ffffff", margin: "4px 0 0 0" }}>Simulated 24-Hour Earth Orbit Circadian Cycle</h2>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              <span className="tag" style={{ background: "rgba(0, 240, 255, 0.12)", color: "#00f0ff", border: "1px solid rgba(0, 240, 255, 0.35)", padding: "6px 12px", fontSize: "0.82rem", fontWeight: 700 }}>
                <Orbit size={14} style={{ marginRight: "4px" }} /> 16 SUNRISES / 24H
              </span>
              <span className="tag" style={{ background: "rgba(16, 185, 129, 0.12)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.35)", padding: "6px 12px", fontSize: "0.82rem", fontWeight: 700 }}>
                ISS / ASTRA
              </span>
            </div>
          </div>

          <div className="circadian-schedule-details" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ padding: "12px 16px", borderRadius: "8px", background: "rgba(0, 240, 255, 0.08)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "0.95rem", color: "#a5f3fc", fontWeight: 600 }}>
                Current Circadian Phase: <strong style={{ color: "#ffffff" }}>{String(mission.hour % 24).padStart(2, "0")}:00 Virtual UTC</strong>
              </span>
              <span style={{ fontSize: "0.82rem", color: "#8da4ae" }}>Orbit cycle: ~90 min per orbit</span>
            </div>

            <div className="phase-block" style={{ padding: "16px 20px", borderRadius: "10px", background: "rgba(14, 28, 38, 0.75)", border: "1px solid rgba(56, 189, 248, 0.3)" }}>
              <strong style={{ display: "block", fontSize: "1rem", color: "#38bdf8", marginBottom: "6px" }}>
                06:00 - 08:00 UTC · Morning Crew Wake &amp; Photopic Lighting
              </strong>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "#c7d8dc", lineHeight: 1.55 }}>
                High intensity 480nm blue-enriched lighting suppress melatonin and reinforces alertness.
              </p>
            </div>

            <div className="phase-block" style={{ padding: "16px 20px", borderRadius: "10px", background: "rgba(14, 28, 38, 0.75)", border: "1px solid rgba(16, 185, 129, 0.3)" }}>
              <strong style={{ display: "block", fontSize: "1rem", color: "#34d399", marginBottom: "6px" }}>
                08:00 - 19:00 UTC · Mission Work, Science &amp; 2h Exercise Session
              </strong>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "#c7d8dc", lineHeight: 1.55 }}>
                Operational workload period with scheduled resistive and aerobic countermeasures.
              </p>
            </div>

            <div className="phase-block" style={{ padding: "16px 20px", borderRadius: "10px", background: "rgba(14, 28, 38, 0.75)", border: "1px solid rgba(251, 191, 36, 0.3)" }}>
              <strong style={{ display: "block", fontSize: "1rem", color: "#fbbf24", marginBottom: "6px" }}>
                19:00 - 21:30 UTC · Evening Wind-Down &amp; Melatonin Preservation
              </strong>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "#c7d8dc", lineHeight: 1.55 }}>
                Low-irradiance warm light (2700K) to facilitate natural sleep preparation.
              </p>
            </div>

            <div className="phase-block" style={{ padding: "16px 20px", borderRadius: "10px", background: "rgba(14, 28, 38, 0.75)", border: "1px solid rgba(167, 139, 250, 0.3)" }}>
              <strong style={{ display: "block", fontSize: "1rem", color: "#a78bfa", marginBottom: "6px" }}>
                21:30 - 06:00 UTC · Protected Sleep Rest Period (8.5 Hours)
              </strong>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "#c7d8dc", lineHeight: 1.55 }}>
                Bunk darkness, sound mitigation earplugs, and carbon dioxide monitoring.
              </p>
            </div>
          </div>

          <p className="disclaimer-note" style={{ marginTop: "18px", color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.55, margin: "18px 0 0 0" }}>
            Accelerated orbital illustration is an educational visualization of ISS lighting cycles, not a prescription of individual sleep.
          </p>
        </section>
      )}

      {/* Transparent Explainable Rules Section */}
      <section className="panel text-panel" style={{ marginTop: "24px" }}>
        <div className="eyebrow">TRANSPARENT DETECTION LOGIC</div>
        <h2>What Changed &amp; Recommended Countermeasure</h2>
        <div className="explain-rule-box">
          <p>
            <strong>Current Status:</strong>{" "}
            <span className={isBelow ? "attention-text" : "nominal-text"}>
              {isBelow ? "NEEDS ATTENTION" : "NORMAL"}
            </span>
          </p>
          <p>
            <strong>Observation:</strong>{" "}
            {isBelow
              ? `Your recent sleep duration (${currentSleep}h) is ${Math.abs(diffHours)} hours below your personal baseline (${baselineSleep}h).`
              : `Your sleep duration is within normal variability of your personal baseline (${baselineSleep}h).`}
          </p>
          <p>
            <strong>Recommended General Action:</strong>{" "}
            {isBelow
              ? "Review your scheduled rest period in the mission timeline. Avoid screen glare within 45 minutes of scheduled sleep onset and continue monitoring."
              : "Maintain your scheduled sleep and active exercise regimen."}
          </p>
          <small>ASTRA monitoring is an informational prototype. It does not diagnose sleep disorders.</small>
        </div>
      </section>

      {/* Why Sleep Matters in Space (NASA Research Context) */}
      <section className="panel research-context-panel" style={{ marginTop: "24px" }}>
        <div className="context-head">
          <Info size={16} className="accent-cyan" />
          <strong>Why Sleep Matters in Space</strong>
        </div>
        <p>
          The International Space Station orbits Earth approximately every 90 minutes, exposing crew to 16 sunrises and sunsets every 24 hours. Without natural 24-hour solar cues, astronauts experience disrupted circadian alignment, delayed sleep onset, and shortened slow-wave sleep. Controlled sleep schedules and dynamic blue-enriched lighting protocols are operational countermeasures.
        </p>
        <a
          href="https://www.nasa.gov/hrp/hazards/isolation-and-confinement/"
          target="_blank"
          rel="noreferrer"
          className="research-link"
        >
          NASA HRP Sleep &amp; Circadian Reference ↗
        </a>
      </section>
    </div>
  );
}
