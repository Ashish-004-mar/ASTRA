import { useState, useEffect, useRef } from "react";
import {
  Target,
  Clock,
  Zap,
  ListPlus,
  Play,
  Pause,
  Square,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  HelpCircle,
  Plus,
  Trash2,
  Gauge,
  Compass,
  Crosshair,
} from "lucide-react";
import {
  playSoothingChime,
  getReactionRecords,
  saveReactionRecord,
  type ReactionRecord,
} from "../../services/mindspaceService";

type FocusTab = "eva_scan" | "docking" | "reaction" | "timer" | "breakdown" | "workload";

export default function FocusReadinessSection() {
  const [activeTab, setActiveTab] = useState<FocusTab>("eva_scan");

  // ----------------------------------------------------
  // 1. PRE-EVA TELEMETRY SCANNING SPRINT
  // ----------------------------------------------------
  interface TelemetryItem {
    id: string;
    label: string;
    value: string;
    nominalRange: string;
    isAnomaly: boolean;
    anomalyNote?: string;
  }

  const BASE_TELEMETRY: Omit<TelemetryItem, "isAnomaly" | "anomalyNote">[] = [
    { id: "suit_press", label: "EMU Suit Pressure", value: "4.3 psi", nominalRange: "4.1 – 4.5 psi" },
    { id: "o2_flow", label: "Primary O₂ Flow", value: "0.12 kg/h", nominalRange: "0.10 – 0.14 kg/h" },
    { id: "batt_volt", label: "Suit Battery Bus", value: "31.8 V", nominalRange: "28.0 – 34.0 V" },
    { id: "co2_scrub", label: "LiOH CO₂ Partial Pressure", value: "2.1 mmHg", nominalRange: "< 3.0 mmHg" },
    { id: "comm_carrier", label: "UHF Downlink Margin", value: "11.4 dB", nominalRange: "> 8.0 dB" },
    { id: "thermal_loop", label: "Water Sublimator Temp", value: "4.2 °C", nominalRange: "3.5 – 6.0 °C" },
  ];

  const ANOMALY_VARIANTS = [
    { targetId: "suit_press", badValue: "3.2 psi", note: "Suit Pressure Under-Limit (Leaking Seal)" },
    { targetId: "co2_scrub", badValue: "5.4 mmHg", note: "CO₂ Scrubbing Over-Limit (Canister Saturated)" },
    { targetId: "batt_volt", badValue: "24.1 V", note: "Battery Voltage Dropped (Cell Degradation)" },
    { targetId: "thermal_loop", badValue: "8.9 °C", note: "Sublimator Over-Temp (Cooling Insufficient)" },
    { targetId: "o2_flow", badValue: "0.04 kg/h", note: "O₂ Flow Restricted (Regulator Valve Sticking)" },
  ];

  function generateEvaRound(): TelemetryItem[] {
    const anomaly = ANOMALY_VARIANTS[Math.floor(Math.random() * ANOMALY_VARIANTS.length)];
    return BASE_TELEMETRY.map((item) => {
      if (item.id === anomaly.targetId) {
        return {
          ...item,
          value: anomaly.badValue,
          isAnomaly: true,
          anomalyNote: anomaly.note,
        };
      }
      return { ...item, isAnomaly: false };
    });
  }

  const [evaRound, setEvaRound] = useState(1);
  const [evaScore, setEvaScore] = useState(0);
  const [evaFeedback, setEvaFeedback] = useState<string | null>(null);
  const [evaTelemetryItems, setEvaTelemetryItems] = useState<TelemetryItem[]>(() => generateEvaRound());
  const [evaRoundStartTime, setEvaRoundStartTime] = useState<number>(() => (typeof performance !== "undefined" ? performance.now() : Date.now()));
  const [evaReactionTimes, setEvaReactionTimes] = useState<number[]>([]);

  const handleEvaCardClick = (item: TelemetryItem) => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const elapsedMs = Math.round(now - evaRoundStartTime);
    if (item.isAnomaly) {
      playSoothingChime(587.33, 0.6);
      setEvaScore((s) => s + 1);
      setEvaReactionTimes((r) => [...r, elapsedMs]);
      setEvaFeedback(`✓ Anomaly Detected in ${elapsedMs}ms: ${item.anomalyNote}`);
      setTimeout(() => {
        setEvaRound((r) => r + 1);
        setEvaTelemetryItems(generateEvaRound());
        setEvaRoundStartTime(typeof performance !== "undefined" ? performance.now() : Date.now());
        setEvaFeedback(null);
      }, 1200);
    } else {
      setEvaFeedback(`✕ Parameter within nominal tolerance (${item.value}). Find the out-of-spec metric.`);
    }
  };

  // ----------------------------------------------------
  // 2. SPATIAL DOCKING ORIENTATION CHECK
  // ----------------------------------------------------
  const [dockingTargetAngle, setDockingTargetAngle] = useState(90);
  const [dockingCurrentAngle, setDockingCurrentAngle] = useState(0);
  const [dockingSuccess, setDockingSuccess] = useState(false);
  const [dockingScore, setDockingScore] = useState(0);

  const startNewDockingRound = () => {
    const angles = [45, 90, 135, 180, 225, 270, 315];
    const nextTarget = angles[Math.floor(Math.random() * angles.length)];
    setDockingTargetAngle(nextTarget);
    setDockingCurrentAngle(0);
    setDockingSuccess(false);
  };

  const handleRotateDocking = (delta: number) => {
    let next = (dockingCurrentAngle + delta) % 360;
    if (next < 0) next += 360;
    setDockingCurrentAngle(next);
    if (Math.abs(next - dockingTargetAngle) <= 5 || Math.abs(next - dockingTargetAngle) >= 355) {
      setDockingSuccess(true);
      setDockingScore((s) => s + 1);
      playSoothingChime(659.25, 0.9);
    } else {
      setDockingSuccess(false);
    }
  };

  // ----------------------------------------------------
  // 1. FOCUS TIMER STATE
  // ----------------------------------------------------
  const [timerMinutes, setTimerMinutes] = useState<number>(10);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(600);
  const [timerStatus, setTimerStatus] = useState<"idle" | "running" | "paused" | "completed">("idle");
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (timerStatus === "idle") {
      setTimerSecondsLeft(timerMinutes * 60);
    }
  }, [timerMinutes, timerStatus]);

  useEffect(() => {
    if (timerStatus !== "running") {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          setTimerStatus("completed");
          playSoothingChime(750, 2.0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerStatus]);

  const handleStartTimer = () => setTimerStatus("running");
  const handlePauseTimer = () => setTimerStatus("paused");
  const handleResetTimer = () => {
    setTimerStatus("idle");
    setTimerSecondsLeft(timerMinutes * 60);
  };

  // ----------------------------------------------------
  // 2. REACTION-TIME PRACTICE STATE (5 Trials)
  // ----------------------------------------------------
  type ReactionState = "IDLE" | "WAITING" | "READY" | "EARLY" | "TRIAL_COMPLETE" | "ALL_DONE";

  const [rxState, setRxState] = useState<ReactionState>("IDLE");
  const [currentTrialIdx, setCurrentTrialIdx] = useState<number>(0);
  const [trialTimes, setTrialTimes] = useState<number[]>([]);
  const [earlyClicksCount, setEarlyClicksCount] = useState<number>(0);
  const [lastTrialMs, setLastTrialMs] = useState<number | null>(null);
  const [rxHistory, setRxHistory] = useState<ReactionRecord[]>(() => getReactionRecords());

  const stimulusStartTimeRef = useRef<number>(0);
  const stimulusTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (stimulusTimeoutRef.current) clearTimeout(stimulusTimeoutRef.current);
    };
  }, []);

  const startNextTrial = () => {
    setRxState("WAITING");
    setLastTrialMs(null);

    // Random delay between 1.5s and 4.0s
    const delay = Math.floor(Math.random() * 2500) + 1500;
    if (stimulusTimeoutRef.current) clearTimeout(stimulusTimeoutRef.current);

    stimulusTimeoutRef.current = setTimeout(() => {
      setRxState("READY");
      stimulusStartTimeRef.current = performance.now();
    }, delay);
  };

  const handleReactionClick = () => {
    if (rxState === "WAITING") {
      // Clicked too early!
      if (stimulusTimeoutRef.current) clearTimeout(stimulusTimeoutRef.current);
      setRxState("EARLY");
      setEarlyClicksCount((prev) => prev + 1);
      return;
    }

    if (rxState === "READY") {
      const elapsed = Math.round(performance.now() - stimulusStartTimeRef.current);
      setLastTrialMs(elapsed);
      const updatedTrials = [...trialTimes, elapsed];
      setTrialTimes(updatedTrials);

      if (updatedTrials.length >= 5) {
        // Completed 5 trials
        setRxState("ALL_DONE");
        const sum = updatedTrials.reduce((a, b) => a + b, 0);
        const avg = Math.round(sum / updatedTrials.length);
        const sorted = [...updatedTrials].sort((a, b) => a - b);
        const med = sorted[Math.floor(sorted.length / 2)];

        const record = saveReactionRecord({
          trials: updatedTrials,
          averageMs: avg,
          medianMs: med,
          earlyClicks: earlyClicksCount,
        });
        setRxHistory([record, ...rxHistory]);
      } else {
        setRxState("TRIAL_COMPLETE");
        setCurrentTrialIdx((prev) => prev + 1);
      }
    }
  };

  const resetReactionSession = () => {
    setRxState("IDLE");
    setCurrentTrialIdx(0);
    setTrialTimes([]);
    setEarlyClicksCount(0);
    setLastTrialMs(null);
  };

  // ----------------------------------------------------
  // 3. TASK BREAKDOWN ASSISTANT STATE
  // ----------------------------------------------------
  const [taskInput, setTaskInput] = useState("");
  const [breakdownSteps, setBreakdownSteps] = useState<{ id: string; text: string; done: boolean }[]>([
    { id: "s-1", text: "Verify procedure flight rule prerequisites", done: true },
    { id: "s-2", text: "Stage tools and tether assembly at work site", done: false },
    { id: "s-3", text: "Execute component inspection checklist", done: false },
    { id: "s-4", text: "Conduct post-install leak check and downlink log", done: false },
  ]);

  const handleGenerateBreakdown = () => {
    if (!taskInput.trim()) return;
    const taskName = taskInput.trim();
    setBreakdownSteps([
      { id: `b-${Date.now()}-1`, text: `Review flight data file for: ${taskName}`, done: false },
      { id: `b-${Date.now()}-2`, text: "Verify power and telemetry inhibits with Ground Control", done: false },
      { id: `b-${Date.now()}-3`, text: `Execute physical procedure steps for ${taskName}`, done: false },
      { id: `b-${Date.now()}-4`, text: "Perform post-maintenance functional checkout", done: false },
      { id: `b-${Date.now()}-5`, text: "Clean and stow all tools in designated module locker", done: false },
    ]);
    setTaskInput("");
  };

  const toggleStepDone = (stepId: string) => {
    setBreakdownSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
    );
  };

  // ----------------------------------------------------
  // 4. WORKLOAD REFLECTION STATE
  // ----------------------------------------------------
  const [workloadManageable, setWorkloadManageable] = useState<"yes" | "moderate" | "overwhelmed" | null>(null);

  return (
    <div className="focus-readiness-container">
      {/* Sub-navigation tabs */}
      <div className="focus-tabs-bar" style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px", borderBottom: "1px solid rgba(151, 189, 196, 0.18)", paddingBottom: "12px" }}>
        <button
          type="button"
          className={`focus-tab-btn ${activeTab === "eva_scan" ? "active" : ""}`}
          onClick={() => setActiveTab("eva_scan")}
        >
          <Gauge size={16} /> Pre-EVA Scanning Sprint
        </button>
        <button
          type="button"
          className={`focus-tab-btn ${activeTab === "docking" ? "active" : ""}`}
          onClick={() => setActiveTab("docking")}
        >
          <Compass size={16} /> Spatial Docking Alignment
        </button>
        <button
          type="button"
          className={`focus-tab-btn ${activeTab === "reaction" ? "active" : ""}`}
          onClick={() => setActiveTab("reaction")}
        >
          <Zap size={16} /> Reaction-Time (PVT)
        </button>
        <button
          type="button"
          className={`focus-tab-btn ${activeTab === "timer" ? "active" : ""}`}
          onClick={() => setActiveTab("timer")}
        >
          <Clock size={16} /> Timed Focus Session
        </button>
        <button
          type="button"
          className={`focus-tab-btn ${activeTab === "breakdown" ? "active" : ""}`}
          onClick={() => setActiveTab("breakdown")}
        >
          <ListPlus size={16} /> Task Breakdown
        </button>
      </div>

      {/* ========================================================
          TAB 0: PRE-EVA TELEMETRY SCANNING SPRINT
          ======================================================== */}
      {activeTab === "eva_scan" && (
        <div className="focus-card eva-scan-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.28)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" }}>
          <div className="card-top-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "16px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.85rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase" }}>MISSION VIGILANCE COGNITIVE DRILL</span>
              <h2 style={{ fontSize: "1.45rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Pre-EVA Telemetry Scanning Sprint</h2>
              <p style={{ margin: "2px 0 0 0", color: "#94a3b8", fontSize: "0.92rem" }}>
                Scan the 6 life-support telemetry gauges below. <strong>Tap the parameter that is out of nominal flight limits</strong> as rapidly as possible.
              </p>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <span className="tag" style={{ background: "rgba(0, 240, 255, 0.15)", border: "1px solid #00f0ff", color: "#00f0ff", padding: "6px 14px", borderRadius: "8px", fontWeight: 700, fontSize: "0.85rem" }}>
                ROUND {evaRound} · SCORE: {evaScore}
              </span>
            </div>
          </div>

          {evaFeedback && (
            <div
              style={{
                padding: "12px 18px",
                borderRadius: "8px",
                marginBottom: "16px",
                background: evaFeedback.startsWith("✓") ? "rgba(16, 185, 129, 0.2)" : "rgba(244, 63, 94, 0.2)",
                border: evaFeedback.startsWith("✓") ? "1px solid #10b981" : "1px solid #f43f5e",
                color: evaFeedback.startsWith("✓") ? "#86efac" : "#fca5a5",
                fontWeight: 700,
                fontSize: "0.92rem",
              }}
            >
              {evaFeedback}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px", margin: "16px 0 20px 0" }}>
            {evaTelemetryItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleEvaCardClick(item)}
                style={{
                  cursor: "pointer",
                  textAlign: "left",
                  padding: "16px 18px",
                  borderRadius: "12px",
                  background: item.isAnomaly && evaFeedback?.startsWith("✓")
                    ? "rgba(16, 185, 129, 0.25)"
                    : "rgba(14, 28, 42, 0.88)",
                  border: item.isAnomaly && evaFeedback?.startsWith("✓")
                    ? "1px solid #10b981"
                    : "1px solid rgba(151, 189, 196, 0.25)",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  transition: "all 0.15s ease",
                }}
              >
                <span style={{ fontSize: "0.78rem", color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {item.label}
                </span>
                <span style={{ fontSize: "1.4rem", fontWeight: 800, color: item.isAnomaly ? "#f43f5e" : "#00f0ff", letterSpacing: "0.02em" }}>
                  {item.value}
                </span>
                <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                  Nominal: {item.nominalRange}
                </span>
              </button>
            ))}
          </div>

          {evaReactionTimes.length > 0 && (
            <div style={{ padding: "12px 16px", borderRadius: "8px", background: "rgba(14, 28, 38, 0.7)", border: "1px solid rgba(151, 189, 196, 0.2)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
                Average Detection Latency:{" "}
                <strong style={{ color: "#ffffff" }}>
                  {Math.round(evaReactionTimes.reduce((a, b) => a + b, 0) / evaReactionTimes.length)}ms
                </strong>
              </span>
              <span style={{ fontSize: "0.85rem", color: "#86efac" }}>
                Vigilance Tier: Nominal Pre-EVA Readiness
              </span>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 0B: SPATIAL DOCKING ALIGNMENT CHECK
          ======================================================== */}
      {activeTab === "docking" && (
        <div className="focus-card docking-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.28)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" }}>
          <div className="card-top-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "16px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.85rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase" }}>MICROGRAVITY SPATIAL AWARENESS</span>
              <h2 style={{ fontSize: "1.45rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Spatial Docking Alignment Check</h2>
              <p style={{ margin: "2px 0 0 0", color: "#94a3b8", fontSize: "0.92rem" }}>
                Mental rotation test to calibrate visual-spatial judgment without gravity cues. Rotate the alignment crosshair to match the docking target angle.
              </p>
            </div>
            <span className="tag" style={{ background: "rgba(0, 240, 255, 0.15)", border: "1px solid #00f0ff", color: "#00f0ff", padding: "6px 14px", borderRadius: "8px", fontWeight: 700, fontSize: "0.85rem" }}>
              SCORE: {dockingScore}
            </span>
          </div>

          {/* Interactive Docking HUD Stage */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "28px 20px", background: "radial-gradient(circle at center, rgba(14, 36, 56, 0.9) 0%, rgba(4, 12, 22, 0.95) 100%)", borderRadius: "14px", border: "1px solid rgba(0, 240, 255, 0.3)", margin: "16px 0" }}>
            <div style={{ position: "relative", width: "220px", height: "220px", borderRadius: "50%", border: "2px solid rgba(0, 240, 255, 0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Target Hatch Guide Ring */}
              <div
                style={{
                  position: "absolute",
                  inset: "10px",
                  borderRadius: "50%",
                  border: "2px dashed rgba(245, 158, 11, 0.6)",
                  transform: `rotate(${dockingTargetAngle}deg)`,
                  transition: "transform 0.4s ease",
                }}
              >
                <div style={{ position: "absolute", top: "-8px", left: "50%", transform: "translateX(-50%)", width: "16px", height: "16px", borderRadius: "50%", background: "#f59e0b", border: "2px solid #ffffff" }} />
              </div>

              {/* Rotatable Crosshair Reticle */}
              <div
                style={{
                  position: "absolute",
                  inset: "26px",
                  borderRadius: "50%",
                  border: `2px solid ${dockingSuccess ? "#10b981" : "#00f0ff"}`,
                  transform: `rotate(${dockingCurrentAngle}deg)`,
                  transition: "transform 0.15s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div style={{ position: "absolute", top: "-10px", left: "50%", transform: "translateX(-50%)", width: "14px", height: "14px", borderRadius: "50%", background: dockingSuccess ? "#10b981" : "#00f0ff", border: "2px solid #ffffff" }} />
                <div style={{ width: "100%", height: "2px", background: dockingSuccess ? "rgba(16, 185, 129, 0.6)" : "rgba(0, 240, 255, 0.4)" }} />
                <div style={{ position: "absolute", width: "2px", height: "100%", background: dockingSuccess ? "rgba(16, 185, 129, 0.6)" : "rgba(0, 240, 255, 0.4)" }} />
              </div>

              <div style={{ position: "absolute", bottom: "8px", background: "rgba(10, 20, 30, 0.8)", padding: "2px 8px", borderRadius: "4px", fontSize: "0.75rem", color: "#cbd5e1" }}>
                Target: {dockingTargetAngle}° · Current: {dockingCurrentAngle}°
              </div>
            </div>

            {/* Rotation Controls */}
            <div style={{ display: "flex", gap: "10px", marginTop: "22px", flexWrap: "wrap", justifyContent: "center" }}>
              <button
                type="button"
                className="button outline small-btn"
                onClick={() => handleRotateDocking(-45)}
                style={{ minHeight: "42px", padding: "8px 16px", fontWeight: 700 }}
              >
                ↺ -45°
              </button>
              <button
                type="button"
                className="button outline small-btn"
                onClick={() => handleRotateDocking(-15)}
                style={{ minHeight: "42px", padding: "8px 16px", fontWeight: 700 }}
              >
                ↺ -15°
              </button>
              <button
                type="button"
                className="button outline small-btn"
                onClick={() => handleRotateDocking(15)}
                style={{ minHeight: "42px", padding: "8px 16px", fontWeight: 700 }}
              >
                +15° ↻
              </button>
              <button
                type="button"
                className="button outline small-btn"
                onClick={() => handleRotateDocking(45)}
                style={{ minHeight: "42px", padding: "8px 16px", fontWeight: 700 }}
              >
                +45° ↻
              </button>
            </div>

            {dockingSuccess ? (
              <div style={{ marginTop: "18px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "#86efac", fontWeight: 700, fontSize: "1rem" }}>
                  🎉 DOCKING INTERFACE CAPTURED &amp; LOCKED!
                </span>
                <button
                  type="button"
                  className="button primary small-btn"
                  onClick={startNewDockingRound}
                  style={{ minHeight: "40px", padding: "8px 20px", fontWeight: 700 }}
                >
                  Next Docking Target ➔
                </button>
              </div>
            ) : (
              <span style={{ marginTop: "16px", fontSize: "0.85rem", color: "#94a3b8" }}>
                Align the cyan reticle to match the orange target dot at {dockingTargetAngle}°.
              </span>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 1: TIMED FOCUS SESSION
          ======================================================== */}
      {activeTab === "timer" && (
        <div className="focus-card timer-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
          <div className="card-top-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "18px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>COGNITIVE FOCUS SPRINT</span>
              <h2 style={{ fontSize: "1.5rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Timed Operational Focus Window</h2>
            </div>
            <span className="tag" style={{ display: "inline-flex", alignItems: "center", padding: "6px 14px", borderRadius: "6px", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.08em", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff" }}>ATTENTION TRAINING</span>
          </div>

          <p className="timer-intro" style={{ fontSize: "0.98rem", color: "#cbd5e1", lineHeight: 1.6, letterSpacing: "0.02em", margin: "16px 0 24px 0" }}>
            Short, uninterrupted focus windows prevent cognitive multitasking overload when reviewing complex flight checklists.
          </p>

          <div className="duration-presets-row" style={{ display: "flex", gap: "12px", flexWrap: "wrap", margin: "18px 0 22px 0" }}>
            {[5, 10, 25].map((m) => (
              <button
                key={m}
                type="button"
                className={`button ${timerMinutes === m ? "primary" : "outline"} small-btn`} style={{ minHeight: "42px", padding: "8px 18px", fontSize: "0.92rem", fontWeight: 600 }}
                disabled={timerStatus === "running"}
                onClick={() => setTimerMinutes(m)}
              >
                {m} Minutes {m === 25 ? "(Pomodoro)" : ""}
              </button>
            ))}
          </div>

          <div className="timer-display-box" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", margin: "24px 0", padding: "28px 24px", background: "rgba(10, 24, 38, 0.75)", borderRadius: "14px", border: "1px solid rgba(151, 189, 196, 0.25)" }}>
            <span className="timer-big-digits" style={{ fontSize: "3.5rem", fontWeight: 800, fontFamily: "monospace", color: "#00f0ff", textShadow: "0 0 20px rgba(0, 240, 255, 0.4)", letterSpacing: "0.05em" }}>
              {String(Math.floor(timerSecondsLeft / 60)).padStart(2, "0")}:
              {String(timerSecondsLeft % 60).padStart(2, "0")}
            </span>
            <span className="timer-status-badge" style={{ display: "inline-block", padding: "5px 14px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.08em" }}>
              STATUS: {timerStatus.toUpperCase()}
            </span>
          </div>

          <div className="timer-controls-row" style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap", marginTop: "20px" }}>
            {timerStatus === "idle" && (
              <button
                type="button"
                className="button primary"
                onClick={handleStartTimer}
              >
                <Play size={16} /> Start Focus Sprint
              </button>
            )}

            {timerStatus === "running" && (
              <>
                <button
                  type="button"
                  className="button outline"
                  onClick={handlePauseTimer}
                >
                  <Pause size={16} /> Pause Sprint
                </button>
                <button
                  type="button"
                  className="button outline alert-btn"
                  onClick={handleResetTimer}
                >
                  <Square size={16} /> Reset
                </button>
              </>
            )}

            {timerStatus === "paused" && (
              <>
                <button
                  type="button"
                  className="button primary"
                  onClick={handleStartTimer}
                >
                  <Play size={16} /> Resume
                </button>
                <button
                  type="button"
                  className="button outline"
                  onClick={handleResetTimer}
                >
                  <RotateCcw size={16} /> Reset
                </button>
              </>
            )}

            {timerStatus === "completed" && (
              <div className="timer-done-box">
                <CheckCircle2 size={24} className="accent-mint" />
                <strong>Focus Sprint Complete! Take 3 minutes to rest your eyes.</strong>
                <button
                  type="button"
                  className="button outline small-btn"
                  onClick={handleResetTimer}
                >
                  Reset Timer
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: REACTION-TIME PRACTICE (5 TRIALS)
          ======================================================== */}
      {activeTab === "reaction" && (
        <div className="focus-card reaction-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
          <div className="card-top-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "20px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>MONOTONIC PERFORMANCE TASK</span>
              <h2 style={{ fontSize: "1.5rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Psychomotor Reaction Practice (5 Trials)</h2>
            </div>
            <span className="tag" style={{ display: "inline-flex", alignItems: "center", padding: "6px 14px", borderRadius: "6px", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.08em", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff" }}>
              TRIAL {trialTimes.length} / 5
            </span>
          </div>

          <div className="reaction-disclaimer-card" style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "14px 18px", borderRadius: "10px", background: "rgba(0, 240, 255, 0.08)", border: "1px solid rgba(0, 240, 255, 0.25)", margin: "16px 0 20px 0" }}>
            <Info size={15} className="accent-cyan" />
            <p>
              <strong>Practice Activity Notice:</strong> This reaction task is designed for personal alertness practice. It does <strong>NOT</strong> constitute a validated operational cognitive assessment or clinical psychiatric screening.
            </p>
          </div>

          {/* Interactive Stimulus Arena */}
          <div
            className={`reaction-arena arena-${rxState.toLowerCase()}`}
            onClick={rxState === "WAITING" || rxState === "READY" ? handleReactionClick : undefined}
            role="button"
            tabIndex={0}
            aria-label="Reaction stimulus area"
          >
            {rxState === "IDLE" && (
              <div className="arena-prompt">
                <Zap size={32} className="accent-cyan" />
                <h3>Ready to Practice?</h3>
                <p>Click below to begin. When the arena turns GREEN, click as fast as possible.</p>
                <button
                  type="button"
                  className="button primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    startNextTrial();
                  }}
                >
                  <Play size={16} /> Begin Trial 1
                </button>
              </div>
            )}

            {rxState === "WAITING" && (
              <div className="arena-prompt">
                <div className="pulse-stimulus-dot" />
                <h3>Wait for Green...</h3>
                <span>Hold steady... Don’t click yet.</span>
              </div>
            )}

            {rxState === "READY" && (
              <div className="arena-prompt">
                <Zap size={48} className="zap-flash" />
                <h2 className="click-now-text">CLICK NOW!</h2>
              </div>
            )}

            {rxState === "EARLY" && (
              <div className="arena-prompt">
                <AlertTriangle size={32} className="accent-orange" />
                <h3>Too Early!</h3>
                <p>You clicked before the green stimulus appeared.</p>
                <button
                  type="button"
                  className="button outline small-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    startNextTrial();
                  }}
                >
                  Retry This Trial
                </button>
              </div>
            )}

            {rxState === "TRIAL_COMPLETE" && (
              <div className="arena-prompt">
                <CheckCircle2 size={32} className="accent-mint" />
                <h3>{lastTrialMs} ms</h3>
                <p>Trial {trialTimes.length} recorded.</p>
                <button
                  type="button"
                  className="button primary small-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    startNextTrial();
                  }}
                >
                  Next Trial ({trialTimes.length + 1} of 5)
                </button>
              </div>
            )}

            {rxState === "ALL_DONE" && (
              <div className="arena-prompt">
                <CheckCircle2 size={40} className="accent-mint" />
                <h3>5-Trial Session Complete!</h3>
                <div className="session-stats-row">
                  <div>
                    <span>AVERAGE:</span>
                    <strong>
                      {Math.round(trialTimes.reduce((a, b) => a + b, 0) / trialTimes.length)} ms
                    </strong>
                  </div>
                  <div>
                    <span>MEDIAN:</span>
                    <strong>
                      {[...trialTimes].sort((a, b) => a - b)[Math.floor(trialTimes.length / 2)]} ms
                    </strong>
                  </div>
                  <div>
                    <span>EARLY CLICKS:</span>
                    <strong>{earlyClicksCount}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="button outline small-btn"
                  onClick={resetReactionSession}
                >
                  Start New Session
                </button>
              </div>
            )}
          </div>

          {/* Past History */}
          {rxHistory.length > 0 && (
            <div className="reaction-history-tray">
              <h4>Recent Practice Sessions</h4>
              <div className="rx-history-chips">
                {rxHistory.slice(0, 4).map((rec) => (
                  <div key={rec.id} className="rx-chip">
                    <span>Avg: <strong>{rec.averageMs} ms</strong></span>
                    <small>Med: {rec.medianMs} ms</small>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 3: TASK BREAKDOWN ASSISTANT
          ======================================================== */}
      {activeTab === "breakdown" && (
        <div className="focus-card breakdown-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
          <div className="card-top-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "18px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>COGNITIVE LOAD REDUCTION</span>
              <h2 style={{ fontSize: "1.5rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Operational Task Breakdown Assistant</h2>
            </div>
            <span className="tag" style={{ display: "inline-flex", alignItems: "center", padding: "6px 14px", borderRadius: "6px", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.08em", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff" }}>DE-ESCALATE COMPLEXITY</span>
          </div>

          <p className="breakdown-intro" style={{ fontSize: "0.98rem", color: "#cbd5e1", lineHeight: 1.6, letterSpacing: "0.02em", margin: "16px 0 24px 0" }}>
            High-tempo operational schedules induce decision fatigue. Enter a complex orbital procedure to break it into small, verifiable check steps.
          </p>

          <div className="breakdown-input-row" style={{ display: "flex", gap: "12px", flexWrap: "wrap", margin: "18px 0 24px 0" }}>
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="e.g. Inspect Node 3 Urine Processor centrifuge and replace filter bed..."
              className="task-input-field" style={{ flex: 1, minWidth: "260px", minHeight: "44px", padding: "10px 14px", borderRadius: "8px", background: "rgba(7, 18, 28, 0.8)", border: "1px solid rgba(151, 189, 196, 0.3)", color: "#ffffff", fontSize: "0.92rem" }}
            />
            <button
              type="button"
              className="button primary"
              onClick={handleGenerateBreakdown}
              disabled={!taskInput.trim()}
            >
              <Plus size={15} /> Decompose Task
            </button>
          </div>

          <div className="steps-checklist-box" style={{ background: "rgba(10, 24, 34, 0.75)", border: "1px solid rgba(151, 189, 196, 0.2)", borderRadius: "12px", padding: "20px", marginTop: "16px" }}>
            <h4>Procedural Subtasks ({breakdownSteps.filter((s) => s.done).length} / {breakdownSteps.length} complete)</h4>
            <div className="steps-list">
              {breakdownSteps.map((step, idx) => (
                <div key={step.id} className={`step-item ${step.done ? "step-completed" : ""}`} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 14px", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)", background: "rgba(14, 28, 38, 0.6)", marginBottom: "8px" }}>
                  <input
                    type="checkbox"
                    checked={step.done}
                    onChange={() => toggleStepDone(step.id)}
                    className="step-check"
                  />
                  <span className="step-number" style={{ fontWeight: 700, color: "#00f0ff", fontSize: "0.95rem", minWidth: "28px", marginRight: "6px" }}>{idx + 1}.</span>
                  <span className="step-text" style={{ fontSize: "0.95rem", color: "#e2f4f8", flex: 1 }}>{step.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: WORKLOAD REFLECTION
          ======================================================== */}
      {activeTab === "workload" && (
        <div className="focus-card workload-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
          <div className="card-top-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "18px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>SUBJECTIVE CAPACITY CHECK</span>
              <h2 style={{ fontSize: "1.5rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Shift Workload Reflection</h2>
            </div>
            <span className="tag" style={{ display: "inline-flex", alignItems: "center", padding: "6px 14px", borderRadius: "6px", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.08em", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff" }}>SELF-AWARENESS</span>
          </div>

          <p className="workload-intro" style={{ fontSize: "0.98rem", color: "#cbd5e1", lineHeight: 1.6, letterSpacing: "0.02em", margin: "16px 0 24px 0" }}>
            Honest appraisal of shift tempo helps prevent burnout and keeps errors from multiplying under fatigue.
          </p>

          <div className="workload-question-box" style={{ marginTop: "18px" }}>
            <h3 style={{ fontSize: "1.2rem", color: "#ffffff", fontWeight: 700, letterSpacing: "0.02em", marginBottom: "16px" }}>Does your assigned timeline feel manageable for the remainder of this shift?</h3>
            <div className="workload-choices-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", margin: "18px 0" }}>
              <button
                type="button"
                className={`workload-btn ${workloadManageable === "yes" ? "selected" : ""}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px", padding: "16px 18px", borderRadius: "12px", background: workloadManageable === "yes" ? "rgba(0, 240, 255, 0.15)" : "rgba(14, 28, 38, 0.75)", border: workloadManageable === "yes" ? "1px solid #00f0ff" : "1px solid rgba(151, 189, 196, 0.25)", textAlign: "left", cursor: "pointer", transition: "all 0.2s" }}
                onClick={() => setWorkloadManageable("yes")}
              >
                <strong>Comfortably Manageable</strong>
                <span>Work tempo matches capacity; timeline realistic.</span>
              </button>
              <button
                type="button"
                className={`workload-btn ${workloadManageable === "moderate" ? "selected" : ""}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px", padding: "16px 18px", borderRadius: "12px", background: workloadManageable === "moderate" ? "rgba(251, 146, 60, 0.15)" : "rgba(14, 28, 38, 0.75)", border: workloadManageable === "moderate" ? "1px solid #fb923c" : "1px solid rgba(151, 189, 196, 0.25)", textAlign: "left", cursor: "pointer", transition: "all 0.2s" }}
                onClick={() => setWorkloadManageable("moderate")}
              >
                <strong>Tight but Achievable</strong>
                <span>Requires steady focus; little room for delays.</span>
              </button>
              <button
                type="button"
                className={`workload-btn ${workloadManageable === "overwhelmed" ? "selected" : ""}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px", padding: "16px 18px", borderRadius: "12px", background: workloadManageable === "overwhelmed" ? "rgba(244, 63, 94, 0.15)" : "rgba(14, 28, 38, 0.75)", border: workloadManageable === "overwhelmed" ? "1px solid #f43f5e" : "1px solid rgba(151, 189, 196, 0.25)", textAlign: "left", cursor: "pointer", transition: "all 0.2s" }}
                onClick={() => setWorkloadManageable("overwhelmed")}
              >
                <strong>Overloaded / Drained</strong>
                <span>High likelihood of schedule slips or cognitive fatigue.</span>
              </button>
            </div>
          </div>

          {workloadManageable && (
            <div className="workload-advice-box" style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "18px 20px", borderRadius: "10px", background: "rgba(0, 240, 255, 0.08)", border: "1px solid rgba(0, 240, 255, 0.25)", marginTop: "22px" }}>
              <Info size={16} className="accent-cyan" />
              <div>
                <strong>OPERATIONAL COUNTERMEASURE GUIDANCE:</strong>
                {workloadManageable === "yes" && (
                  <p>
                    Maintain steady pacing. Remember to log your hydration and take scheduled 5-minute eye-rest intervals every 90 minutes.
                  </p>
                )}
                {workloadManageable === "moderate" && (
                  <p>
                    Prioritize primary mission objectives over non-critical housekeeping. Communicate expected completion times to Commander before timeline crunches occur.
                  </p>
                )}
                {workloadManageable === "overwhelmed" && (
                  <p>
                    <strong>High Workload Alert:</strong> Do not compromise safety margins. Speak with the Mission Commander to deconflict lower-priority payload runs. Taking a 3-minute breathing reset now will improve procedural accuracy.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
