import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import {
  Activity,
  Calendar,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Info,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  getMentalCheckins,
  getRecoveryLogs,
  computePersonalBaseline,
  type MentalCheckinEntry,
  type RecoverySessionRecord,
} from "../../services/mindspaceService";

interface WellnessTrendsSectionProps {
  isDemoMode: boolean;
}

export default function WellnessTrendsSection({ isDemoMode }: WellnessTrendsSectionProps) {
  const [timeRange, setTimeRange] = useState<"7D" | "14D" | "30D">("7D");
  const [showDetails, setShowDetails] = useState(false);

  const checkins = getMentalCheckins();
  const recoveryLogs = getRecoveryLogs();
  const baseline = computePersonalBaseline(checkins);

  // Numerical mapping for ordinal scales
  const energyScale: Record<string, number> = { exhausted: 1, low: 2, moderate: 3, high: 4 };
  const sleepScale: Record<string, number> = { insufficient: 1, delayed: 2, fragmented: 3, restful: 4 };
  const focusScale: Record<string, number> = { difficult: 1, scattered: 2, manageable: 3, sharp: 4 };
  const moodScale: Record<string, number> = { stressed: 1, low: 2, neutral: 3, good: 4, great: 5 };

  // Prepare trend data dynamically based on selected timeframe
  const chartData = useMemo(() => {
    const limit = timeRange === "7D" ? 7 : timeRange === "14D" ? 14 : 30;
    // Sort all checkins by missionDay descending (newest first)
    const sorted = [...checkins].sort((a, b) => b.missionDay - a.missionDay);
    const slice = sorted.slice(0, limit).reverse();

    return slice.map((c) => ({
      date: c.dateFormatted,
      missionDay: c.missionDay,
      stress: c.stress,
      energy: energyScale[c.energy] || 3,
      sleep: sleepScale[c.sleep] || 3,
      focus: focusScale[c.focus] || 3,
      mood: moodScale[c.mood] || 4,
      provenance: c.provenance,
    }));
  }, [checkins, timeRange]);

  // Dynamic summary stats for the active range
  const rangeStats = useMemo(() => {
    if (!chartData.length) return null;
    const avgMood = (chartData.reduce((acc, c) => acc + c.mood, 0) / chartData.length).toFixed(1);
    const avgStress = (chartData.reduce((acc, c) => acc + c.stress, 0) / chartData.length).toFixed(1);
    const restfulPct = Math.round((chartData.filter((c) => c.sleep >= 3).length / chartData.length) * 100);
    const sharpFocusPct = Math.round((chartData.filter((c) => c.focus >= 3).length / chartData.length) * 100);
    const startDay = chartData[0]?.missionDay;
    const endDay = chartData[chartData.length - 1]?.missionDay;

    return {
      avgMood,
      avgStress,
      restfulPct,
      sharpFocusPct,
      count: chartData.length,
      startDay,
      endDay,
    };
  }, [chartData]);

  // Aggregate recovery sessions by activity type
  const recoveryAggregates = useMemo(() => {
    const counts: Record<string, number> = {
      breathing: 0,
      grounding: 0,
      reset: 0,
      earth: 0,
    };

    recoveryLogs.forEach((rec) => {
      if (rec.activityType === "guided_breathing") counts.breathing++;
      else if (rec.activityType === "grounding_54321") counts.grounding++;
      else if (rec.activityType === "mental_reset") counts.reset++;
      else if (rec.activityType === "earth_connection") counts.earth++;
    });

    return [
      { name: "Breathing", sessions: counts.breathing, color: "#38bdf8" },
      { name: "Grounding", sessions: counts.grounding, color: "#34d399" },
      { name: "Mental Reset", sessions: counts.reset, color: "#a78bfa" },
      { name: "Earth Focus", sessions: counts.earth, color: "#fb923c" },
    ];
  }, [recoveryLogs]);

  return (
    <div className="wellness-trends-container">
      {/* Header & Controls */}
      <div className="trends-header-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
        <div>
          <span className="eyebrow">MOOD &amp; STRESS OVER TIME</span>
          <h2 style={{ fontSize: "1.4rem", margin: "4px 0", color: "#ffffff" }}>Mood History</h2>
          <p className="trends-sub" style={{ margin: 0, color: "#94a3b8", fontSize: "0.9rem" }}>
            See how your mood and stress changed over time.
          </p>
        </div>

        <div className="trends-controls-group" style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span className="data-badge-simulated" style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px" }}>
            <Info size={12} /> SIMULATED HISTORICAL DATA
          </span>

          <div className="time-pills-row" style={{ display: "flex", gap: "6px" }}>
            {(["7D", "14D", "30D"] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`button ${timeRange === r ? "primary" : "outline"} small-btn`}
                onClick={() => setTimeRange(r)}
              >
                {r === "7D" ? "7 Days" : r === "14D" ? "14 Days" : "30 Days"}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="button outline small-btn"
            onClick={() => setShowDetails((d) => !d)}
            style={{ borderColor: showDetails ? "#00f0ff" : undefined }}
          >
            {showDetails ? "Hide Details" : "View Details"}
          </button>
        </div>
      </div>

      {/* Dynamic Timeframe Summary HUD Banner */}
      {rangeStats && (
        <div
          className="timeframe-summary-banner"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
            padding: "16px 20px",
            borderRadius: "12px",
            background: "rgba(10, 24, 38, 0.88)",
            border: "1px solid rgba(0, 240, 255, 0.25)",
            marginBottom: "20px",
          }}
        >
          <div>
            <span style={{ fontSize: "0.74rem", color: "#94a3b8", display: "block", letterSpacing: "0.06em", textTransform: "uppercase" }}>WINDOW &amp; SPAN</span>
            <strong style={{ fontSize: "1.1rem", color: "#ffffff" }}>
              Day {rangeStats.startDay} – {rangeStats.endDay}
            </strong>
            <small style={{ display: "block", color: "#00f0ff", fontSize: "0.78rem" }}>{rangeStats.count} Recorded Check-ins</small>
          </div>
          <div>
            <span style={{ fontSize: "0.74rem", color: "#94a3b8", display: "block", letterSpacing: "0.06em", textTransform: "uppercase" }}>AVERAGE MOOD</span>
            <strong style={{ fontSize: "1.1rem", color: Number(rangeStats.avgMood) >= 4 ? "#86efac" : "#7dd3fc" }}>
              {rangeStats.avgMood} / 5.0
            </strong>
            <small style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem" }}>
              {Number(rangeStats.avgMood) >= 4 ? "Optimistic &amp; Resilient" : "Nominal Stability"}
            </small>
          </div>
          <div>
            <span style={{ fontSize: "0.74rem", color: "#94a3b8", display: "block", letterSpacing: "0.06em", textTransform: "uppercase" }}>AVERAGE STRESS</span>
            <strong style={{ fontSize: "1.1rem", color: Number(rangeStats.avgStress) <= 3.5 ? "#86efac" : "#fde68a" }}>
              {rangeStats.avgStress} / 10
            </strong>
            <small style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem" }}>
              {Number(rangeStats.avgStress) <= 3.5 ? "Low Baseline Load" : "Moderate Workload"}
            </small>
          </div>
          <div>
            <span style={{ fontSize: "0.74rem", color: "#94a3b8", display: "block", letterSpacing: "0.06em", textTransform: "uppercase" }}>RESTFUL SLEEP %</span>
            <strong style={{ fontSize: "1.1rem", color: "#86efac" }}>{rangeStats.restfulPct}%</strong>
            <small style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem" }}>{rangeStats.sharpFocusPct}% Sharp Focus</small>
          </div>
        </div>
      )}

      {/* Main Trends Charts Grid */}
      <div className="trends-charts-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "18px" }}>
        {/* Chart 1: Your Mood Over Time */}
        <section className="panel chart-panel">
          <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <div>
              <span className="eyebrow">OVERALL MOOD</span>
              <h3 style={{ margin: "2px 0 0 0", color: "#ffffff", fontSize: "1.1rem" }}>Your Mood Over Time</h3>
            </div>
            <span className="tag">1–5 SCALE</span>
          </div>

          {chartData.length < 2 ? (
            <div className="chart-empty-state" style={{ padding: "30px", textAlign: "center", color: "#94a3b8" }}>
              <Activity size={32} className="accent-cyan" style={{ margin: "0 auto 8px" }} />
              <p>No mood records yet. Complete at least 2 daily check-ins to see your mood over time.</p>
            </div>
          ) : (
            <div className="chart-container-box">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 189, 196, 0.1)" />
                  <XAxis dataKey="date" stroke="#6b8a95" fontSize={11} tickLine={false} />
                  <YAxis
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tickFormatter={(v) => (v === 5 ? "Great" : v === 4 ? "Good" : v === 3 ? "Okay" : v === 2 ? "Low" : "Stressed")}
                    stroke="#6b8a95"
                    fontSize={10}
                    tickLine={false}
                    width={52}
                  />
                  <Tooltip
                    formatter={(val: any) => {
                      const num = Number(val);
                      const label = num === 5 ? "Great (5/5)" : num === 4 ? "Good (4/5)" : num === 3 ? "Neutral (3/5)" : num === 2 ? "Low (2/5)" : "Stressed (1/5)";
                      return [label, "Mood"];
                    }}
                    contentStyle={{
                      background: "rgba(10, 22, 28, 0.95)",
                      border: "1px solid rgba(56, 189, 248, 0.3)",
                      borderRadius: "6px",
                      fontSize: "11px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    name="Mood"
                    stroke="#00f0ff"
                    strokeWidth={2.4}
                    dot={{ r: 4, fill: "#00f0ff" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Chart 2: Stress Over Time */}
        <section className="panel chart-panel">
          <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <div>
              <span className="eyebrow">STRESS LEVEL</span>
              <h3 style={{ margin: "2px 0 0 0", color: "#ffffff", fontSize: "1.1rem" }}>Stress Over Time</h3>
            </div>
            <span className="tag">0–10 SCALE</span>
          </div>

          {chartData.length < 2 ? (
            <div className="chart-empty-state" style={{ padding: "30px", textAlign: "center", color: "#94a3b8" }}>
              <Activity size={32} className="accent-cyan" style={{ margin: "0 auto 8px" }} />
              <p>No stress records yet. Complete at least 2 daily check-ins to see your stress level change.</p>
            </div>
          ) : (
            <div className="chart-container-box">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 189, 196, 0.1)" />
                  <XAxis dataKey="date" stroke="#6b8a95" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} stroke="#6b8a95" fontSize={10} tickLine={false} width={28} />
                  <Tooltip
                    formatter={(val: any) => [`${val} / 10`, "Stress Level"]}
                    contentStyle={{
                      background: "rgba(10, 22, 28, 0.95)",
                      border: "1px solid rgba(56, 189, 248, 0.3)",
                      borderRadius: "6px",
                      fontSize: "11px",
                    }}
                  />
                  {baseline.avgStress !== null && (
                    <ReferenceLine
                      y={baseline.avgStress}
                      stroke="#38bdf8"
                      strokeDasharray="4 4"
                      label={{ value: "Usual Level", fill: "#38bdf8", fontSize: 10, position: "right" }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="stress"
                    name="Stress (0-10)"
                    stroke="#f472b6"
                    strokeWidth={2.4}
                    dot={{ r: 4, fill: "#f472b6" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Chart 3: How You Feel */}
        <section className="panel chart-panel">
          <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <div>
              <span className="eyebrow">DAILY FEELINGS</span>
              <h3 style={{ margin: "2px 0 0 0", color: "#ffffff", fontSize: "1.1rem" }}>How You Feel</h3>
            </div>
            <span className="tag">1–4 SCALE</span>
          </div>

          {chartData.length < 2 ? (
            <div className="chart-empty-state" style={{ padding: "30px", textAlign: "center", color: "#94a3b8" }}>
              <Activity size={32} className="accent-mint" style={{ margin: "0 auto 8px" }} />
              <p>No daily feelings records yet. Complete at least 2 check-ins.</p>
            </div>
          ) : (
            <div className="chart-container-box">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 189, 196, 0.1)" />
                  <XAxis dataKey="date" stroke="#6b8a95" fontSize={11} tickLine={false} />
                  <YAxis
                    domain={[1, 4]}
                    ticks={[1, 2, 3, 4]}
                    tickFormatter={(v) => (v === 4 ? "High" : v === 3 ? "Good" : v === 2 ? "Low" : "Poor")}
                    stroke="#6b8a95"
                    fontSize={10}
                    tickLine={false}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10, 22, 28, 0.95)",
                      border: "1px solid rgba(56, 189, 248, 0.3)",
                      borderRadius: "6px",
                      fontSize: "11px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="energy"
                    name="Energy"
                    stroke="#34d399"
                    strokeWidth={2.2}
                    dot={{ r: 3, fill: "#34d399" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="focus"
                    name="Focus"
                    stroke="#38bdf8"
                    strokeWidth={2.2}
                    dot={{ r: 3, fill: "#38bdf8" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sleep"
                    name="Sleep"
                    stroke="#a78bfa"
                    strokeWidth={2.2}
                    dot={{ r: 3, fill: "#a78bfa" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Optional Details Panel (Toggled via "View Details") */}
      {showDetails && (
        <div style={{ marginTop: "20px" }}>
          {/* Baseline Summary Metrics */}
          <div className="baseline-metrics-strip" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "20px" }}>
            <div className="strip-item" style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="strip-lbl" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>DATA PROVENANCE</span>
              <strong className="strip-val" style={{ fontSize: "1.35rem", fontWeight: 800, color: "#ffffff" }}>{isDemoMode ? "SYNTHETIC DEMO" : "SELF-REPORTED"}</strong>
              <small style={{ fontSize: "0.84rem", color: "#94a3b8" }}>{baseline.observationCount} Observations Recorded</small>
            </div>

            <div className="strip-item" style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="strip-lbl" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>USUAL STRESS LEVEL</span>
              <strong className="strip-val" style={{ fontSize: "1.45rem", fontWeight: 800, color: "#f472b6" }}>
                {baseline.avgStress !== null ? `${baseline.avgStress} / 10` : "Need >= 3 entries"}
              </strong>
              <small style={{ fontSize: "0.84rem", color: "#94a3b8" }}>Personal 14-Day Baseline</small>
            </div>

            <div className="strip-item" style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="strip-lbl" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>USUAL FOCUS LEVEL</span>
              <strong className="strip-val" style={{ fontSize: "1.45rem", fontWeight: 800, color: "#38bdf8" }}>
                {baseline.avgFocusScore !== null ? `${baseline.avgFocusScore} / 4.0` : "Need >= 3 entries"}
              </strong>
              <small style={{ fontSize: "0.84rem", color: "#94a3b8" }}>Procedural Attention Readiness</small>
            </div>

            <div className="strip-item" style={{ padding: "18px 20px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="strip-lbl" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em" }}>CALM DOWN SESSIONS</span>
              <strong className="strip-val" style={{ fontSize: "1.45rem", fontWeight: 800, color: "#34d399" }}>{recoveryLogs.length} Completed</strong>
              <small style={{ fontSize: "0.84rem", color: "#94a3b8" }}>Breathing &amp; Relaxation Exercises</small>
            </div>
          </div>

          {/* Chart: Recovery Activities Bar Breakdown */}
          <section className="panel chart-panel recovery-bar-panel" style={{ marginTop: "16px", padding: "20px 22px", borderRadius: "12px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)" }}>
            <div className="panel-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <div>
                <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.82rem", letterSpacing: "0.08em", fontWeight: 700 }}>RELAXATION ACTIVITIES</span>
                <h3 style={{ margin: "4px 0 0 0", color: "#ffffff", fontSize: "1.15rem" }}>Calm Down Sessions by Activity</h3>
              </div>
              <span className="tag" style={{ fontSize: "0.76rem", padding: "4px 10px", borderRadius: "6px" }}>ALL TIME</span>
            </div>

            <div className="chart-container-box">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={recoveryAggregates} margin={{ top: 15, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(151, 189, 196, 0.1)" />
                  <XAxis dataKey="name" stroke="#6b8a95" fontSize={11} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#6b8a95" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10, 22, 28, 0.95)",
                      border: "1px solid rgba(56, 189, 248, 0.3)",
                      borderRadius: "6px",
                      fontSize: "11px",
                    }}
                  />
                  <Bar dataKey="sessions" name="Sessions" fill="#76dfcb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {/* Scientific Limitation & Non-Diagnostic Notice */}
      <div className="trends-scientific-footer" style={{ marginTop: "18px", padding: "16px 20px", borderRadius: "10px", background: "rgba(10, 24, 34, 0.9)", border: "1px solid rgba(151, 189, 196, 0.2)", display: "flex", alignItems: "flex-start", gap: "12px" }}>
        <Info size={16} className="accent-cyan" style={{ color: "#00f0ff", flexShrink: 0, marginTop: "2px" }} />
        <p style={{ margin: 0, fontSize: "0.86rem", color: "#cbd5e1", lineHeight: 1.55 }}>
          <strong style={{ color: "#ffffff" }}>Scientific Methodology Disclaimer:</strong> All trends are generated solely from voluntary self-reported answers and logged exercise durations. ASTRA does not compute psychiatric vulnerability scores, assign diagnostic classifications (such as clinical depression or generalized anxiety), or calculate operational fitness for duty solely from software logs.
        </p>
      </div>
    </div>
  );
}
