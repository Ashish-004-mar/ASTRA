import { useState, useEffect, useRef } from "react";
import {
  Siren,
  Heart,
  UserX,
  Wind,
  Zap,
  Activity,
  CheckCircle2,
  FileText,
  Volume2,
  VolumeX,
  RotateCcw,
  ShieldAlert,
  ChevronRight,
  Radio,
} from "lucide-react";
import {
  type MissionEnvironmentId,
  type EmergencyEquipmentItem,
  MISSION_ENVIRONMENTS,
  addTimelineEntry,
} from "../../services/missionCareService";
import { audioAlertService } from "../../services/audioAlertService";

interface EmergencyAssistViewProps {
  environment: MissionEnvironmentId;
  equipment: EmergencyEquipmentItem[];
  rapidTriggerCount?: number;
  onNavigateTab: (tab: string) => void;
  onOpenTimeline: () => void;
}

type ScenarioType = "chest_pain_collapse" | "unresponsiveness" | "breathing_difficulty" | "trauma";
type TriageStep = "triage" | "resuscitation" | "stabilization";

export default function EmergencyAssistView({
  environment,
  equipment,
  rapidTriggerCount = 0,
  onNavigateTab,
  onOpenTimeline,
}: EmergencyAssistViewProps) {
  const [activeScenario, setActiveScenario] = useState<ScenarioType>("chest_pain_collapse");
  const [assessmentStep, setAssessmentStep] = useState<TriageStep>("triage");
  const [avpuChoice, setAvpuChoice] = useState<"Alert" | "Verbal" | "Unresponsive" | null>(null);
  const [breathingChoice, setBreathingChoice] = useState<"normal" | "gasping" | "absent" | null>(null);
  const [alertActive, setAlertActive] = useState(false);
  const [alertBroadcastTime, setAlertBroadcastTime] = useState<string | null>(null);
  const [isSirenSilenced, setIsSirenSilenced] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const lastLoggedAlertRef = useRef<number>(0);

  const envInfo = MISSION_ENVIRONMENTS[environment];

  const playReliableAlertTone = () => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      // 3 rapid authentic spacecraft emergency klaxon pulses (880Hz down to 550Hz)
      for (let i = 0; i < 3; i++) {
        const start = now + i * 0.28;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(880, start);
        osc.frequency.exponentialRampToValueAtTime(550, start + 0.22);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.22, start + 0.04);
        gain.gain.linearRampToValueAtTime(0.001, start + 0.24);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      }
    } catch {
      // fallback
    }
  };

  const handleBroadcastAlert = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")} UTC`;
    setAlertActive(true);
    setAlertBroadcastTime(timeStr);
    setIsSirenSilenced(false);

    // Guaranteed audible alert tone every time
    playReliableAlertTone();

    try {
      audioAlertService.unmute();
      audioAlertService.stopSirenSound();
      audioAlertService.triggerAlert({
        id: "emergency-broadcast-alarm",
        source: "EmergencyAssist",
        title: "EMERGENCY CREW BROADCAST",
        reason: "Chest Pain & Sudden Collapse resuscitation protocol initiated",
        severity: "CRITICAL",
        timestamp: new Date().toISOString(),
      }, true);
    } catch {
      // Audio fallback
    }

    // Debounce timeline entries: prevent duplicate spamming within 30 seconds
    const nowMs = Date.now();
    if (nowMs - lastLoggedAlertRef.current > 30000) {
      lastLoggedAlertRef.current = nowMs;
      addTimelineEntry({
        category: "ALERT",
        title: `EMERGENCY ALERT: ${activeScenario.toUpperCase().replace(/_/g, " ")}`,
        details: `General crew emergency broadcasted in ${envInfo.name}. Environment latency: ${envInfo.commLatencyMinutes} min.`,
        provenance: "MANUAL_ENTRY",
        author: "Crew First-Responder",
        missionDay: 147,
      });
    }
  };

  const handleSilenceSiren = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      audioAlertService.silenceAlarm();
    } catch {
      // ignore
    }
    setIsSirenSilenced(true);
  };

  const handleResetAlert = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setAlertActive(false);
    setAlertBroadcastTime(null);
    setIsSirenSilenced(false);
    setAssessmentStep("triage");
    try {
      audioAlertService.silenceAlarm();
      audioAlertService.clearAlert("emergency-broadcast-alarm");
      audioAlertService.stopSirenSound();
      audioAlertService.unmute();
    } catch {
      // ignore
    }
  };

  // React to parent RAPID EMERGENCY ASSIST button click
  useEffect(() => {
    if (rapidTriggerCount > 0) {
      setAssessmentStep("resuscitation");
      handleBroadcastAlert();
    }
  }, [rapidTriggerCount]);

  const toggleChecklist = (id: string) => {
    setCompletedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Critical equipment check
  const aed = equipment.find((e) => e.name.toLowerCase().includes("defibrillator"));
  const bvm = equipment.find((e) => e.name.toLowerCase().includes("bag valve"));
  const o2 = equipment.find((e) => e.name.toLowerCase().includes("oxygen"));

  const isCardiacArrest =
    avpuChoice === "Unresponsive" ||
    breathingChoice === "absent" ||
    breathingChoice === "gasping";

  return (
    <div className="emergency-assist-console">
      {/* 1. Clear Emergency Alert Banner */}
      <div
        className={`tactical-hero-card ${alertActive ? "alarm-active" : ""}`}
        style={{
          borderRadius: "12px",
          background: alertActive
            ? "linear-gradient(135deg, rgba(75, 15, 25, 0.96) 0%, rgba(30, 10, 18, 0.96) 100%)"
            : "linear-gradient(135deg, rgba(14, 26, 40, 0.95) 0%, rgba(8, 16, 28, 0.95) 100%)",
          border: alertActive ? "1px solid #ef4444" : "1px solid rgba(0, 240, 255, 0.28)",
          padding: "18px 22px",
          boxShadow: alertActive ? "0 0 30px rgba(239, 68, 68, 0.35)" : "none",
        }}
      >
        <div className="hero-status-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div className="status-indicator-group" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <span
              className={`pulse-badge ${alertActive ? "pulse-red" : "pulse-green"}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "6px",
                fontWeight: 700,
                fontSize: "0.85rem",
                background: alertActive ? "rgba(239, 68, 68, 0.25)" : "rgba(16, 185, 129, 0.2)",
                color: alertActive ? "#fca5a5" : "#86efac",
                border: alertActive ? "1px solid #ef4444" : "1px solid #10b981",
              }}
            >
              {alertActive ? "🚨 ACTIVE CREW ALARM" : "● SYSTEM READY"}
            </span>
            <span className="env-meta-pill" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.84rem", color: "#94a3b8" }}>
              <Radio size={14} style={{ color: "#00f0ff" }} /> {envInfo.name} · {envInfo.commLatencyMinutes}m 1-Way Delay
            </span>
          </div>

          <div className="hero-actions-group" style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {!alertActive ? (
              <button
                type="button"
                className="tactical-btn alert-trigger-btn"
                onClick={handleBroadcastAlert}
                style={{
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 18px",
                  borderRadius: "8px",
                  background: "#dc2626",
                  color: "#ffffff",
                  border: "1px solid #ef4444",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  boxShadow: "0 0 16px rgba(220, 38, 38, 0.4)",
                }}
              >
                <Siren size={16} /> BROADCAST CREW ALARM
              </button>
            ) : (
              <div className="alert-live-wrap" style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <span className="alarm-time" style={{ fontSize: "0.84rem", color: "#fca5a5", fontWeight: 700 }}>
                  BROADCASTED AT {alertBroadcastTime}
                </span>
                {!isSirenSilenced ? (
                  <button
                    type="button"
                    onClick={handleSilenceSiren}
                    style={{
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 14px",
                      borderRadius: "8px",
                      background: "rgba(245, 158, 11, 0.25)",
                      color: "#fde68a",
                      border: "1px solid #f59e0b",
                      fontWeight: 700,
                      fontSize: "0.82rem",
                    }}
                    title="Silence siren sound while keeping alert active"
                  >
                    <VolumeX size={14} /> Silence Siren
                  </button>
                ) : (
                  <span style={{ fontSize: "0.8rem", color: "#fde68a", fontWeight: 600, padding: "4px 8px", borderRadius: "4px", background: "rgba(245, 158, 11, 0.15)" }}>
                    Siren Silenced
                  </span>
                )}
                <button
                  type="button"
                  className="tactical-btn stand-down-btn"
                  onClick={handleResetAlert}
                  style={{
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 14px",
                    borderRadius: "8px",
                    background: "rgba(100, 116, 139, 0.4)",
                    color: "#ffffff",
                    border: "1px solid rgba(151, 189, 196, 0.3)",
                    fontWeight: 600,
                    fontSize: "0.82rem",
                  }}
                >
                  <RotateCcw size={14} /> Stand Down Alarm
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="hero-advice-row" style={{ marginTop: "14px", paddingTop: "12px", borderTop: "1px solid rgba(151, 189, 196, 0.18)" }}>
          <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.55, color: "#cbd5e1" }}>
            Autonomous medical support for non-medical astronauts. If your crewmate dropped or is not breathing normally,{" "}
            <strong style={{ color: "#ffffff" }}>start CPR and attach the defibrillator immediately</strong>. Do not wait for Earth to respond.
          </p>
        </div>
      </div>

      {/* 2. Rapid Scenario Picker (4 Clear Everyday English Cards in Grid) */}
      <div
        className="emergency-scenarios-strip"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "16px",
          margin: "18px 0 24px 0",
          width: "100%",
        }}
      >
        <button
          type="button"
          className={`scenario-pill-card ${activeScenario === "chest_pain_collapse" ? "selected" : ""}`}
          onClick={() => {
            setActiveScenario("chest_pain_collapse");
            setAssessmentStep("triage");
          }}
          style={{
            cursor: "pointer",
            textAlign: "left",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            gap: "8px",
            padding: "18px 20px",
            borderRadius: "12px",
            background: activeScenario === "chest_pain_collapse" ? "rgba(244, 63, 94, 0.22)" : "rgba(14, 28, 42, 0.85)",
            border: activeScenario === "chest_pain_collapse" ? "1px solid #f43f5e" : "1px solid rgba(151, 189, 196, 0.25)",
            boxShadow: activeScenario === "chest_pain_collapse" ? "0 0 20px rgba(244, 63, 94, 0.35)" : "none",
            width: "100%",
            boxSizing: "border-box",
            minHeight: "125px",
            transition: "all 0.2s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", marginBottom: "2px" }}>
            <Heart size={16} style={{ color: "#f43f5e", flexShrink: 0 }} />
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#f43f5e", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              NASA PRIMARY
            </span>
          </div>
          <h4 style={{ margin: "2px 0 4px 0", color: "#ffffff", fontSize: "1.08rem", fontWeight: 700, letterSpacing: "0.02em", lineHeight: 1.35, width: "100%" }}>
            Heart / Chest Pain &amp; Collapse
          </h4>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "#94a3b8", lineHeight: 1.5, width: "100%" }}>
            Sudden chest tightness or dropped unconscious
          </p>
        </button>

        <button
          type="button"
          className={`scenario-pill-card ${activeScenario === "unresponsiveness" ? "selected" : ""}`}
          onClick={() => {
            setActiveScenario("unresponsiveness");
            setAssessmentStep("triage");
          }}
          style={{
            cursor: "pointer",
            textAlign: "left",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            gap: "8px",
            padding: "18px 20px",
            borderRadius: "12px",
            background: activeScenario === "unresponsiveness" ? "rgba(239, 68, 68, 0.22)" : "rgba(14, 28, 42, 0.85)",
            border: activeScenario === "unresponsiveness" ? "1px solid #ef4444" : "1px solid rgba(151, 189, 196, 0.25)",
            boxShadow: activeScenario === "unresponsiveness" ? "0 0 20px rgba(239, 68, 68, 0.35)" : "none",
            width: "100%",
            boxSizing: "border-box",
            minHeight: "125px",
            transition: "all 0.2s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", marginBottom: "2px" }}>
            <UserX size={16} style={{ color: "#ef4444", flexShrink: 0 }} />
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#ef4444", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              CRITICAL
            </span>
          </div>
          <h4 style={{ margin: "2px 0 4px 0", color: "#ffffff", fontSize: "1.08rem", fontWeight: 700, letterSpacing: "0.02em", lineHeight: 1.35, width: "100%" }}>
            Unresponsive / Passed Out
          </h4>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "#94a3b8", lineHeight: 1.5, width: "100%" }}>
            Not waking up or answering questions
          </p>
        </button>

        <button
          type="button"
          className={`scenario-pill-card ${activeScenario === "breathing_difficulty" ? "selected" : ""}`}
          onClick={() => {
            setActiveScenario("breathing_difficulty");
            setAssessmentStep("triage");
          }}
          style={{
            cursor: "pointer",
            textAlign: "left",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            gap: "8px",
            padding: "18px 20px",
            borderRadius: "12px",
            background: activeScenario === "breathing_difficulty" ? "rgba(245, 158, 11, 0.22)" : "rgba(14, 28, 42, 0.85)",
            border: activeScenario === "breathing_difficulty" ? "1px solid #f59e0b" : "1px solid rgba(151, 189, 196, 0.25)",
            boxShadow: activeScenario === "breathing_difficulty" ? "0 0 20px rgba(245, 158, 11, 0.35)" : "none",
            width: "100%",
            boxSizing: "border-box",
            minHeight: "125px",
            transition: "all 0.2s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", marginBottom: "2px" }}>
            <Wind size={16} style={{ color: "#f59e0b", flexShrink: 0 }} />
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#f59e0b", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              URGENT
            </span>
          </div>
          <h4 style={{ margin: "2px 0 4px 0", color: "#ffffff", fontSize: "1.08rem", fontWeight: 700, letterSpacing: "0.02em", lineHeight: 1.35, width: "100%" }}>
            Trouble Breathing
          </h4>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "#94a3b8", lineHeight: 1.5, width: "100%" }}>
            Short of breath, wheezing, or struggling
          </p>
        </button>

        <button
          type="button"
          className={`scenario-pill-card ${activeScenario === "trauma" ? "selected" : ""}`}
          onClick={() => {
            setActiveScenario("trauma");
            setAssessmentStep("triage");
          }}
          style={{
            cursor: "pointer",
            textAlign: "left",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            gap: "8px",
            padding: "18px 20px",
            borderRadius: "12px",
            background: activeScenario === "trauma" ? "rgba(56, 189, 248, 0.22)" : "rgba(14, 28, 42, 0.85)",
            border: activeScenario === "trauma" ? "1px solid #38bdf8" : "1px solid rgba(151, 189, 196, 0.25)",
            boxShadow: activeScenario === "trauma" ? "0 0 20px rgba(56, 189, 248, 0.35)" : "none",
            width: "100%",
            boxSizing: "border-box",
            minHeight: "125px",
            transition: "all 0.2s ease",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", marginBottom: "2px" }}>
            <Zap size={16} style={{ color: "#38bdf8", flexShrink: 0 }} />
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#38bdf8", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              INJURY
            </span>
          </div>
          <h4 style={{ margin: "2px 0 4px 0", color: "#ffffff", fontSize: "1.08rem", fontWeight: 700, letterSpacing: "0.02em", lineHeight: 1.35, width: "100%" }}>
            Cabin Impact &amp; Injury
          </h4>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "#94a3b8", lineHeight: 1.5, width: "100%" }}>
            Hit by floating object, cut, or bump
          </p>
        </button>
      </div>

      {/* 3. Three-Step Process Navigator */}
      <div className="triage-stepper-bar" style={{ display: "flex", gap: "10px", flexWrap: "wrap", margin: "4px 0" }}>
        <button
          type="button"
          className={`stepper-tab ${assessmentStep === "triage" ? "active" : ""}`}
          onClick={() => setAssessmentStep("triage")}
          style={{
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 18px",
            borderRadius: "8px",
            background: assessmentStep === "triage" ? "rgba(0, 240, 255, 0.2)" : "rgba(14, 28, 42, 0.7)",
            border: assessmentStep === "triage" ? "1px solid #00f0ff" : "1px solid rgba(151, 189, 196, 0.2)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "0.9rem",
          }}
        >
          <span
            className="step-num"
            style={{
              minWidth: "22px",
              height: "22px",
              borderRadius: "50%",
              background: assessmentStep === "triage" ? "#00f0ff" : "rgba(151, 189, 196, 0.2)",
              color: assessmentStep === "triage" ? "#081420" : "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.8rem",
              fontWeight: 800,
            }}
          >
            1
          </span>
          <span>1. Check Crewmate</span>
        </button>

        <button
          type="button"
          className={`stepper-tab ${assessmentStep === "resuscitation" ? "active" : ""}`}
          onClick={() => setAssessmentStep("resuscitation")}
          style={{
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 18px",
            borderRadius: "8px",
            background: assessmentStep === "resuscitation" ? "rgba(0, 240, 255, 0.2)" : "rgba(14, 28, 42, 0.7)",
            border: assessmentStep === "resuscitation" ? "1px solid #00f0ff" : "1px solid rgba(151, 189, 196, 0.2)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "0.9rem",
          }}
        >
          <span
            className="step-num"
            style={{
              minWidth: "22px",
              height: "22px",
              borderRadius: "50%",
              background: assessmentStep === "resuscitation" ? "#00f0ff" : "rgba(151, 189, 196, 0.2)",
              color: assessmentStep === "resuscitation" ? "#081420" : "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.8rem",
              fontWeight: 800,
            }}
          >
            2
          </span>
          <span>2. CPR &amp; Defibrillator (AED)</span>
        </button>

        <button
          type="button"
          className={`stepper-tab ${assessmentStep === "stabilization" ? "active" : ""}`}
          onClick={() => setAssessmentStep("stabilization")}
          style={{
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 18px",
            borderRadius: "8px",
            background: assessmentStep === "stabilization" ? "rgba(0, 240, 255, 0.2)" : "rgba(14, 28, 42, 0.7)",
            border: assessmentStep === "stabilization" ? "1px solid #00f0ff" : "1px solid rgba(151, 189, 196, 0.2)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "0.9rem",
          }}
        >
          <span
            className="step-num"
            style={{
              minWidth: "22px",
              height: "22px",
              borderRadius: "50%",
              background: assessmentStep === "stabilization" ? "#00f0ff" : "rgba(151, 189, 196, 0.2)",
              color: assessmentStep === "stabilization" ? "#081420" : "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.8rem",
              fontWeight: 800,
            }}
          >
            3
          </span>
          <span>3. Keep Stable &amp; Alert Earth</span>
        </button>
      </div>

      {/* 4. Active Step Content */}
      <div className="triage-step-container">
        {/* STEP 1: CHECK CREWMATE */}
        {assessmentStep === "triage" && (
          <div className="step-view-card" style={{ padding: "24px", borderRadius: "12px", background: "rgba(10, 24, 38, 0.94)", border: "1px solid rgba(0, 240, 255, 0.28)" }}>
            <div className="step-card-header" style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
              <ShieldAlert size={22} style={{ color: "#f43f5e", flexShrink: 0 }} />
              <div>
                <h3 style={{ margin: "0 0 4px 0", color: "#ffffff", fontSize: "1.2rem", fontWeight: 700 }}>Step 1: Check Crewmate (Under 15 Seconds)</h3>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.9rem" }}>Check if the crewmate is awake and breathing normally before getting gear or taking vitals.</p>
              </div>
            </div>

            <div className="triage-questions-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
              {/* Question 1: Consciousness */}
              <div className="tactical-question-box" style={{ padding: "18px", borderRadius: "10px", background: "rgba(14, 28, 42, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)" }}>
                <span className="q-tag" style={{ fontSize: "0.78rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.08em" }}>CHECK 1: IS CREWMATE AWAKE?</span>
                <h4 style={{ margin: "8px 0 14px 0", color: "#ffffff", fontSize: "0.98rem", lineHeight: 1.45 }}>Tap shoulder firmly and ask loudly: &quot;Can you hear me? Are you okay?&quot;</h4>
                <div className="choice-buttons-stack" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <button
                    type="button"
                    className={`q-choice-btn ${avpuChoice === "Alert" ? "selected" : ""}`}
                    onClick={() => setAvpuChoice("Alert")}
                    style={{
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      background: avpuChoice === "Alert" ? "rgba(16, 185, 129, 0.2)" : "rgba(10, 20, 30, 0.6)",
                      border: avpuChoice === "Alert" ? "1px solid #10b981" : "1px solid rgba(151, 189, 196, 0.2)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", flexShrink: 0 }} />
                      <strong style={{ color: "#ffffff", fontSize: "0.92rem" }}>Awake &amp; Responding</strong>
                    </div>
                    <span style={{ fontSize: "0.82rem", color: "#94a3b8", display: "block", marginTop: "4px", paddingLeft: "16px" }}>Speaks normally and tracks you with their eyes</span>
                  </button>

                  <button
                    type="button"
                    className={`q-choice-btn ${avpuChoice === "Verbal" ? "selected" : ""}`}
                    onClick={() => setAvpuChoice("Verbal")}
                    style={{
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      background: avpuChoice === "Verbal" ? "rgba(245, 158, 11, 0.2)" : "rgba(10, 20, 30, 0.6)",
                      border: avpuChoice === "Verbal" ? "1px solid #f59e0b" : "1px solid rgba(151, 189, 196, 0.2)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b", flexShrink: 0 }} />
                      <strong style={{ color: "#ffffff", fontSize: "0.92rem" }}>Drowsy / Sluggish</strong>
                    </div>
                    <span style={{ fontSize: "0.82rem", color: "#94a3b8", display: "block", marginTop: "4px", paddingLeft: "16px" }}>Only groans or opens eyes when you shout</span>
                  </button>

                  <button
                    type="button"
                    className={`q-choice-btn critical-choice ${avpuChoice === "Unresponsive" ? "selected" : ""}`}
                    onClick={() => setAvpuChoice("Unresponsive")}
                    style={{
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      background: avpuChoice === "Unresponsive" ? "rgba(239, 68, 68, 0.25)" : "rgba(10, 20, 30, 0.6)",
                      border: avpuChoice === "Unresponsive" ? "1px solid #ef4444" : "1px solid rgba(151, 189, 196, 0.2)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ef4444", flexShrink: 0 }} />
                      <strong style={{ color: "#ffffff", fontSize: "0.92rem" }}>Unresponsive / Knocked Out</strong>
                    </div>
                    <span style={{ fontSize: "0.82rem", color: "#fca5a5", display: "block", marginTop: "4px", paddingLeft: "16px" }}>No reaction to loud voice or shoulder tap</span>
                  </button>
                </div>
              </div>

              {/* Question 2: Breathing */}
              <div className="tactical-question-box" style={{ padding: "18px", borderRadius: "10px", background: "rgba(14, 28, 42, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)" }}>
                <span className="q-tag" style={{ fontSize: "0.78rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.08em" }}>CHECK 2: ARE THEY BREATHING?</span>
                <h4 style={{ margin: "8px 0 14px 0", color: "#ffffff", fontSize: "0.98rem", lineHeight: 1.45 }}>Watch their chest for 5 to 10 seconds. Is breathing normal?</h4>
                <div className="choice-buttons-stack" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <button
                    type="button"
                    className={`q-choice-btn ${breathingChoice === "normal" ? "selected" : ""}`}
                    onClick={() => setBreathingChoice("normal")}
                    style={{
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      background: breathingChoice === "normal" ? "rgba(16, 185, 129, 0.2)" : "rgba(10, 20, 30, 0.6)",
                      border: breathingChoice === "normal" ? "1px solid #10b981" : "1px solid rgba(151, 189, 196, 0.2)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", flexShrink: 0 }} />
                      <strong style={{ color: "#ffffff", fontSize: "0.92rem" }}>Normal Regular Breathing</strong>
                    </div>
                    <span style={{ fontSize: "0.82rem", color: "#94a3b8", display: "block", marginTop: "4px", paddingLeft: "16px" }}>Chest rises and falls steadily (12 to 20 breaths/min)</span>
                  </button>

                  <button
                    type="button"
                    className={`q-choice-btn critical-choice ${breathingChoice === "gasping" ? "selected" : ""}`}
                    onClick={() => setBreathingChoice("gasping")}
                    style={{
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      background: breathingChoice === "gasping" ? "rgba(245, 158, 11, 0.25)" : "rgba(10, 20, 30, 0.6)",
                      border: breathingChoice === "gasping" ? "1px solid #f59e0b" : "1px solid rgba(151, 189, 196, 0.2)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b", flexShrink: 0 }} />
                      <strong style={{ color: "#ffffff", fontSize: "0.92rem" }}>Gasping / Struggling for Air</strong>
                    </div>
                    <span style={{ fontSize: "0.82rem", color: "#fde68a", display: "block", marginTop: "4px", paddingLeft: "16px" }}>Infrequent, noisy, or labored gasps</span>
                  </button>

                  <button
                    type="button"
                    className={`q-choice-btn critical-choice ${breathingChoice === "absent" ? "selected" : ""}`}
                    onClick={() => setBreathingChoice("absent")}
                    style={{
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "12px 14px",
                      borderRadius: "8px",
                      background: breathingChoice === "absent" ? "rgba(239, 68, 68, 0.25)" : "rgba(10, 20, 30, 0.6)",
                      border: breathingChoice === "absent" ? "1px solid #ef4444" : "1px solid rgba(151, 189, 196, 0.2)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ef4444", flexShrink: 0 }} />
                      <strong style={{ color: "#ffffff", fontSize: "0.92rem" }}>No Breathing Detected</strong>
                    </div>
                    <span style={{ fontSize: "0.82rem", color: "#fca5a5", display: "block", marginTop: "4px", paddingLeft: "16px" }}>No chest movement and no breath sounds</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Action Callout if Cardiac Arrest Pattern */}
            {isCardiacArrest && (
              <div className="cardiac-arrest-warning-callout" style={{ marginTop: "20px", padding: "18px 20px", borderRadius: "10px", background: "rgba(239, 68, 68, 0.16)", border: "1px solid #ef4444", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Siren size={18} style={{ color: "#ef4444" }} />
                    <strong style={{ color: "#fca5a5", fontSize: "1rem" }}>EMERGENCY: CARDIAC ARREST SUSPECTED</strong>
                  </div>
                  <p style={{ margin: "4px 0 0 0", color: "#cbd5e1", fontSize: "0.88rem" }}>Crewmate is unresponsive or not breathing normally. Immediate chest compressions and AED required.</p>
                </div>
                <button
                  type="button"
                  className="tactical-btn primary-drill-btn"
                  onClick={() => {
                    setAssessmentStep("resuscitation");
                    handleBroadcastAlert();
                  }}
                  style={{
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 22px",
                    borderRadius: "8px",
                    background: "#ef4444",
                    color: "#ffffff",
                    border: "none",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    boxShadow: "0 0 20px rgba(239, 68, 68, 0.4)",
                  }}
                >
                  <Heart size={16} /> Start CPR &amp; AED Now â†’
                </button>
              </div>
            )}

            <div className="step-footer-row" style={{ display: "flex", justifyContent: "flex-end", marginTop: "22px" }}>
              <button
                type="button"
                className="tactical-btn primary-drill-btn"
                onClick={() => setAssessmentStep("resuscitation")}
                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "8px", background: "#00f0ff", color: "#081420", border: "none", fontWeight: 700, fontSize: "0.95rem" }}
              >
                Continue to Step 2: CPR &amp; AED <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: APPROVED MICROGRAVITY RESUSCITATION */}
        {assessmentStep === "resuscitation" && (
          <div className="step-view-card" style={{ padding: "24px", borderRadius: "12px", background: "rgba(10, 24, 38, 0.94)", border: "1px solid rgba(0, 240, 255, 0.28)" }}>
            <div className="step-card-header" style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
              <Heart size={22} style={{ color: "#f43f5e", flexShrink: 0 }} />
              <div>
                <h3 style={{ margin: "0 0 4px 0", color: "#ffffff", fontSize: "1.2rem", fontWeight: 700 }}>Step 2: Microgravity CPR &amp; Defibrillator (AED)</h3>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.9rem" }}>Follow these 4 simple steps in zero gravity. Tap each card as you finish.</p>
              </div>
            </div>

            <div className="resuscitation-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
              {/* Resus Step 1 */}
              <div
                className={`resus-card ${completedSteps["r1"] ? "done" : ""}`}
                onClick={() => toggleChecklist("r1")}
                style={{
                  cursor: "pointer",
                  padding: "18px",
                  borderRadius: "10px",
                  background: completedSteps["r1"] ? "rgba(16, 185, 129, 0.16)" : "rgba(14, 28, 42, 0.85)",
                  border: completedSteps["r1"] ? "1px solid #10b981" : "1px solid rgba(151, 189, 196, 0.22)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#00f0ff", color: "#081420", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.85rem" }}>
                      1
                    </span>
                    <h4 style={{ margin: 0, color: "#ffffff", fontSize: "0.98rem", fontWeight: 700 }}>STRAP CREWMATE DOWN</h4>
                  </div>
                  <CheckCircle2 size={18} style={{ color: completedSteps["r1"] ? "#10b981" : "#64748b" }} />
                </div>
                <p style={{ margin: "0 0 10px 0", color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Lock crewmate to the medical restraint board or wall strap so they do not float away while you push on their chest.
                </p>
                <span style={{ fontSize: "0.8rem", color: completedSteps["r1"] ? "#10b981" : "#00f0ff", fontWeight: 600 }}>
                  {completedSteps["r1"] ? "âœ“ Completed" : "Tap to mark done"}
                </span>
              </div>

              {/* Resus Step 2 */}
              <div
                className={`resus-card ${completedSteps["r2"] ? "done" : ""}`}
                onClick={() => toggleChecklist("r2")}
                style={{
                  cursor: "pointer",
                  padding: "18px",
                  borderRadius: "10px",
                  background: completedSteps["r2"] ? "rgba(16, 185, 129, 0.16)" : "rgba(14, 28, 42, 0.85)",
                  border: completedSteps["r2"] ? "1px solid #10b981" : "1px solid rgba(151, 189, 196, 0.22)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#00f0ff", color: "#081420", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.85rem" }}>
                      2
                    </span>
                    <h4 style={{ margin: 0, color: "#ffffff", fontSize: "0.98rem", fontWeight: 700 }}>TURN ON AED &amp; STICK PADS</h4>
                  </div>
                  <CheckCircle2 size={18} style={{ color: completedSteps["r2"] ? "#10b981" : "#64748b" }} />
                </div>
                <p style={{ margin: "0 0 10px 0", color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Wipe bare chest dry. Stick one pad on upper right chest and one on lower left ribcage. Listen to voice instructions.
                </p>
                <span style={{ fontSize: "0.8rem", color: completedSteps["r2"] ? "#10b981" : "#00f0ff", fontWeight: 600 }}>
                  {completedSteps["r2"] ? "âœ“ Completed" : "Tap to mark done"}
                </span>
              </div>

              {/* Resus Step 3 */}
              <div
                className={`resus-card ${completedSteps["r3"] ? "done" : ""}`}
                onClick={() => toggleChecklist("r3")}
                style={{
                  cursor: "pointer",
                  padding: "18px",
                  borderRadius: "10px",
                  background: completedSteps["r3"] ? "rgba(16, 185, 129, 0.16)" : "rgba(14, 28, 42, 0.85)",
                  border: completedSteps["r3"] ? "1px solid #10b981" : "1px solid rgba(151, 189, 196, 0.22)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#00f0ff", color: "#081420", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.85rem" }}>
                      3
                    </span>
                    <h4 style={{ margin: 0, color: "#ffffff", fontSize: "0.98rem", fontWeight: 700 }}>PUSH HARD &amp; FAST (30 PUSHES)</h4>
                  </div>
                  <CheckCircle2 size={18} style={{ color: completedSteps["r3"] ? "#10b981" : "#64748b" }} />
                </div>
                <p style={{ margin: "0 0 10px 0", color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Place hands in center of chest. Push 2 inches deep, 100 to 120 times a minute. Brace feet in wall loops for leverage in 0g.
                </p>
                <span style={{ fontSize: "0.8rem", color: completedSteps["r3"] ? "#10b981" : "#00f0ff", fontWeight: 600 }}>
                  {completedSteps["r3"] ? "âœ“ Completed" : "Tap to mark done"}
                </span>
              </div>

              {/* Resus Step 4 */}
              <div
                className={`resus-card ${completedSteps["r4"] ? "done" : ""}`}
                onClick={() => toggleChecklist("r4")}
                style={{
                  cursor: "pointer",
                  padding: "18px",
                  borderRadius: "10px",
                  background: completedSteps["r4"] ? "rgba(16, 185, 129, 0.16)" : "rgba(14, 28, 42, 0.85)",
                  border: completedSteps["r4"] ? "1px solid #10b981" : "1px solid rgba(151, 189, 196, 0.22)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#00f0ff", color: "#081420", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.85rem" }}>
                      4
                    </span>
                    <h4 style={{ margin: 0, color: "#ffffff", fontSize: "0.98rem", fontWeight: 700 }}>GIVE 2 GENTLE BREATHS</h4>
                  </div>
                  <CheckCircle2 size={18} style={{ color: completedSteps["r4"] ? "#10b981" : "#64748b" }} />
                </div>
                <p style={{ margin: "0 0 10px 0", color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Place oxygen mask firmly over nose and mouth. Squeeze the bag gently twice after every 30 chest pushes until help arrives.
                </p>
                <span style={{ fontSize: "0.8rem", color: completedSteps["r4"] ? "#10b981" : "#00f0ff", fontWeight: 600 }}>
                  {completedSteps["r4"] ? "âœ“ Completed" : "Tap to mark done"}
                </span>
              </div>
            </div>

            <div className="step-footer-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px", flexWrap: "wrap", gap: "12px" }}>
              <button
                type="button"
                className="tactical-btn ghost-drill-btn"
                onClick={() => setAssessmentStep("triage")}
                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", padding: "10px 18px", borderRadius: "8px", background: "transparent", color: "#94a3b8", border: "1px solid rgba(151, 189, 196, 0.25)", fontSize: "0.9rem" }}
              >
                â†  Back to Check Crewmate
              </button>
              <button
                type="button"
                className="tactical-btn primary-drill-btn"
                onClick={() => setAssessmentStep("stabilization")}
                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 22px", borderRadius: "8px", background: "#00f0ff", color: "#081420", border: "none", fontWeight: 700, fontSize: "0.95rem" }}
              >
                Continue to Step 3: Keep Stable â†’
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: STABILIZATION & COMMS */}
        {assessmentStep === "stabilization" && (
          <div className="step-view-card" style={{ padding: "24px", borderRadius: "12px", background: "rgba(10, 24, 38, 0.94)", border: "1px solid rgba(0, 240, 255, 0.28)" }}>
            <div className="step-card-header" style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
              <Activity size={22} style={{ color: "#00f0ff", flexShrink: 0 }} />
              <div>
                <h3 style={{ margin: "0 0 4px 0", color: "#ffffff", fontSize: "1.2rem", fontWeight: 700 }}>Step 3: Keep Crewmate Stable &amp; Alert Earth</h3>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.9rem" }}>Keep vital sensors attached and notify Earth flight surgeons.</p>
              </div>
            </div>

            <div className="stabilization-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
              <div className="action-box" style={{ padding: "18px", borderRadius: "10px", background: "rgba(14, 28, 42, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)" }}>
                <h4 style={{ margin: "0 0 8px 0", color: "#ffffff", fontSize: "1.05rem", fontWeight: 700 }}>1. Continuous Vital Signs Check</h4>
                <p style={{ margin: "0 0 14px 0", color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Keep the pulse oximeter on finger, oxygen mask secure, and blood pressure monitor active.
                </p>
                <button
                  type="button"
                  className="button outline small-btn"
                  onClick={() => onNavigateTab("vitals")}
                  style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.12)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontSize: "0.85rem", fontWeight: 600 }}
                >
                  <Activity size={14} /> Open Vitals Guide
                </button>
              </div>

              <div className="action-box" style={{ padding: "18px", borderRadius: "10px", background: "rgba(14, 28, 42, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)" }}>
                <h4 style={{ margin: "0 0 8px 0", color: "#ffffff", fontSize: "1.05rem", fontWeight: 700 }}>2. Notify Flight Medicine</h4>
                <p style={{ margin: "0 0 14px 0", color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.5 }}>
                  Voice-record patient status and attach structured event log during next high-gain pass.
                </p>
                <button
                  type="button"
                  className="button outline small-btn"
                  onClick={onOpenTimeline}
                  style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.12)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontSize: "0.85rem", fontWeight: 600 }}
                >
                  <FileText size={14} /> View Timeline &amp; Export Report
                </button>
              </div>
            </div>

            <div className="step-footer-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px", flexWrap: "wrap", gap: "12px" }}>
              <button
                type="button"
                className="tactical-btn ghost-drill-btn"
                onClick={() => setAssessmentStep("resuscitation")}
                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", padding: "10px 18px", borderRadius: "8px", background: "transparent", color: "#94a3b8", border: "1px solid rgba(151, 189, 196, 0.25)", fontSize: "0.9rem" }}
              >
                â†  Back to CPR &amp; AED
              </button>
              <button
                type="button"
                className="tactical-btn primary-drill-btn"
                onClick={handleResetAlert}
                style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 22px", borderRadius: "8px", background: "#10b981", color: "#081420", border: "none", fontWeight: 700, fontSize: "0.95rem" }}
              >
                Finish Emergency Drill
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Quick Gear Status Strip */}
      <div className="emergency-gear-strip" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px", padding: "16px 22px", borderRadius: "12px", background: "rgba(10, 24, 38, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#00f0ff", letterSpacing: "0.06em" }}>CRITICAL GEAR STATUS:</span>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.82rem", padding: "5px 12px", borderRadius: "6px", background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.4)", color: "#86efac", fontWeight: 700 }}>
              AED: {aed?.status || "READY"}
            </span>
            <span style={{ fontSize: "0.82rem", padding: "5px 12px", borderRadius: "6px", background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.4)", color: "#86efac", fontWeight: 700 }}>
              Oxygen Resuscitator: {bvm?.status || "READY"}
            </span>
            <span style={{ fontSize: "0.82rem", padding: "5px 12px", borderRadius: "6px", background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.4)", color: "#86efac", fontWeight: 700 }}>
              Emergency Oâ‚‚: {o2?.status || "2000 PSI"}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="gear-link-btn"
          onClick={() => onNavigateTab("equipment")}
          style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", background: "transparent", border: "none", color: "#00f0ff", fontSize: "0.88rem", fontWeight: 700 }}
        >
          Manage All Gear <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
