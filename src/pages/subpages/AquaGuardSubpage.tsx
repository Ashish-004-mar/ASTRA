import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Droplet,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
  VolumeX,
  Layers,
  Gauge,
  PlusCircle,
  RotateCcw,
  Trash2,
  ShieldCheck,
  Info,
  Activity,
  Check,
  FileText,
  AlertOctagon,
  ChevronDown,
  ChevronUp,
  History,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import {
  getAquaGuardState,
  setAquaGuardScenario,
  addHydrationLog,
  addWaterSample,
  deleteSample,
  resetAquaGuardToDefaults,
  resetHydrationLogs,
  updateHydrationTarget,
  getWaterQualityHistory,
  getTodayHydrationTotal,
  NASA_WATER_LIMITS,
  type AquaGuardScenario,
  type MicrobialStatus,
  type WaterQualitySample,
} from "../../services/aquaguardService";
import { audioAlertService, type ActiveAlert } from "../../services/audioAlertService";

interface AquaGuardSubpageProps {
  onBack: () => void;
}

export default function AquaGuardSubpage({ onBack }: AquaGuardSubpageProps) {
  const [state, setState] = useState(() => getAquaGuardState());
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>(() =>
    audioAlertService.getActiveAlerts(),
  );
  const [isSirenSounding, setIsSirenSounding] = useState(() => audioAlertService.getIsSounding());
  const [isMuted, setIsMuted] = useState(() => audioAlertService.getIsMuted());

  // Show / Hide Secondary & Deep Technical Details
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [detailsTab, setDetailsTab] = useState<"checks" | "hardware" | "history" | "research">("checks");

  const handleResetHydration = () => {
    const updated = resetHydrationLogs();
    setState(updated);
  };

  const handlePlaySiren = () => {
    audioAlertService.unmute();
    audioAlertService.testSiren();
  };

  // Quick hydration input
  const [customMl, setCustomMl] = useState<number>(300);

  // Sample Form State
  const [sampleSource, setSampleSource] = useState<WaterQualitySample["source"]>("Galley PWD");
  const [sampleToc, setSampleToc] = useState<number>(245);
  const [sampleCond, setSampleCond] = useState<number>(1.3);
  const [sampleMicrobial, setSampleMicrobial] = useState<MicrobialStatus>("NEGATIVE");
  const [sampleNotes, setSampleNotes] = useState<string>("");
  const [formFeedback, setFormFeedback] = useState<{ msg: string; isError?: boolean } | null>(null);

  // Active Hotspot on Image
  const [activeHotspot, setActiveHotspot] = useState<string | null>("pwd");

  // Subscribe to Audio Alert Siren events
  useEffect(() => {
    const unsubscribe = audioAlertService.subscribe((alerts, sounding, muted) => {
      setActiveAlerts(alerts);
      setIsSirenSounding(sounding);
      setIsMuted(muted);
    });
    return () => unsubscribe();
  }, []);

  const historyData = getWaterQualityHistory();
  const latestSample = state.samples[0];
  const todayHydration = getTodayHydrationTotal(147);
  const hydrationPct = Math.min(100, Math.round((todayHydration / state.targetHydrationMl) * 100));

  const handleScenarioChange = (scenario: AquaGuardScenario) => {
    if (scenario !== "NOMINAL") {
      audioAlertService.unmute();
    }
    const updated = setAquaGuardScenario(scenario);
    setState(updated);
  };

  const handleLogHydration = (amount: number, sourceName = "Galley PWD") => {
    const updated = addHydrationLog(amount, sourceName);
    setState(updated);
  };

  const handleAddSampleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addWaterSample({
      source: sampleSource,
      tocPpb: Number(sampleToc),
      conductivityUscm: Number(sampleCond),
      microbialStatus: sampleMicrobial,
      notes: sampleNotes,
    });

    if (!res.success) {
      setFormFeedback({ msg: res.error || "Failed to submit test.", isError: true });
      return;
    }

    if (res.state) {
      setState(res.state);
    }
    setFormFeedback({ msg: "Water sample recorded and logged into ECLSS telemetry store." });
    setSampleNotes("");
    setTimeout(() => setFormFeedback(null), 4000);
  };

  const handleDeleteSample = (id: string) => {
    const updated = deleteSample(id);
    setState(updated);
  };

  const handleResetDefaults = () => {
    const updated = resetAquaGuardToDefaults();
    setState(updated);
  };

  const handleToggleSilence = () => {
    if (isSirenSounding || !isMuted) {
      audioAlertService.silenceAlarm();
    } else {
      audioAlertService.unmute();
    }
  };

  const handleTestSiren = () => {
    audioAlertService.testSiren();
  };

  const isDemoWarningActive = isSirenSounding || state.scenario !== "NOMINAL";

  return (
    <div className="subpage-container aquaguard-subpage">
      {/* 1. SINGLE UNIFIED HEADER & BACK BUTTON */}
      <div className="subpage-header" style={{ marginBottom: "22px" }}>
        <button className="back-btn" onClick={onBack} aria-label="Back to Health">
          <ArrowLeft size={16} /> Back to Health
        </button>
        <div className="subpage-title-box">
          <div className="eyebrow" style={{ color: "#00f0ff" }}>
            HEALTH <span>/</span> WATER
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <h1 style={{ margin: "4px 0", fontSize: "1.8rem", color: "#ffffff" }}>Water</h1>
            <span className="data-badge-simulated" style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px" }}>
              <Droplet size={12} /> AquaGuard Life Support
            </span>
          </div>
          <p className="subpage-subtitle" style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "0.95rem" }}>
            Track the water you drink and view water system information.
          </p>
        </div>
      </div>

      {/* 2. DEMO WARNING BANNER (SHOWN ONLY WHEN DEMO SCENARIO ACTIVE) */}
      {isDemoWarningActive && (
        <div
          className={`aquaguard-siren-banner ${
            state.scenario === "ELEVATED_TOC"
              ? "alert-amber"
              : state.scenario === "MICROBIAL_FLAG"
                ? "alert-red"
                : "alert-active"
          }`}
          style={{
            marginBottom: "24px",
            padding: "16px 20px",
            borderRadius: "10px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px", maxWidth: "700px" }}>
            <AlertOctagon size={24} style={{ color: state.scenario === "MICROBIAL_FLAG" ? "#f43f5e" : "#fbbf24", flexShrink: 0 }} />
            <div>
              <strong style={{ color: "#ffffff", fontSize: "0.98rem", display: "block" }}>
                Demo Warning — Water Test Needs Review
              </strong>
              <p style={{ margin: "3px 0 0 0", color: "#e2e8f0", fontSize: "0.88rem", lineHeight: 1.5 }}>
                {state.scenario === "ELEVATED_TOC"
                  ? "An example test showed organic carbon above 500 ppb. Check the details and follow your mission's approved water procedure."
                  : state.scenario === "MICROBIAL_FLAG"
                    ? "An example microbial culture test changed. Check the details and follow your mission's approved water procedure."
                    : "Water quality test has changed in this simulation demo."}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {isSirenSounding ? (
              <button
                type="button"
                className="button primary small-btn"
                onClick={handleToggleSilence}
                style={{ minHeight: "42px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                title="Silence siren sound"
              >
                <VolumeX size={15} /> Stop Sound
              </button>
            ) : (
              <button
                type="button"
                className="button primary small-btn"
                onClick={handlePlaySiren}
                style={{ minHeight: "42px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                title="Play emergency alert siren"
              >
                <Volume2 size={15} /> Play Siren Sound
              </button>
            )}
            <button
              type="button"
              className="button outline small-btn"
              onClick={() => handleScenarioChange("NOMINAL")}
              style={{ minHeight: "42px", display: "inline-flex", alignItems: "center", gap: "6px" }}
              title="Return to Normal Status"
            >
              <CheckCircle2 size={15} /> Return to Normal Status
            </button>
          </div>
        </div>
      )}

      {/* 3. SECTION A: TODAY'S WATER (QUESTION 1: HOW MUCH WATER HAVE I HAD TODAY?) */}
      <section
        className="panel text-panel"
        style={{
          padding: "24px",
          marginBottom: "24px",
          background: "rgba(10, 24, 34, 0.85)",
          border: "1px solid rgba(0, 240, 255, 0.25)",
          borderRadius: "12px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
          <div>
            <span className="eyebrow" style={{ color: "#00f0ff" }}>HYDRATION INTAKE</span>
            <h2 style={{ fontSize: "1.4rem", color: "#ffffff", margin: "4px 0", fontWeight: 700 }}>
              Today's Drinking Water
            </h2>
            <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.92rem" }}>
              How much drinking water you have had today.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="data-badge-live" style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px" }}>
              <Droplet size={12} /> PERSONAL INTAKE
            </span>
          </div>
        </div>

        {/* Big Hydration Progress Display */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "20px",
            alignItems: "center",
            padding: "18px 20px",
            background: "rgba(14, 25, 33, 0.7)",
            borderRadius: "10px",
            border: "1px solid rgba(151, 189, 196, 0.15)",
            marginBottom: "20px",
          }}
        >
          <div>
            <div style={{ fontSize: "0.82rem", color: "#8da4ae", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Total Water Recorded Today
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}>
              <span style={{ fontSize: "2.2rem", fontWeight: 800, color: "#ffffff" }}>
                {todayHydration}
              </span>
              <span style={{ fontSize: "1.1rem", color: "#38bdf8", fontWeight: 600 }}>
                mL ({((todayHydration || 0) / 1000).toFixed(1)} L)
              </span>
            </div>
            <div style={{ fontSize: "0.85rem", color: "#94a3b8", marginTop: "4px" }}>
              Daily Target: <strong style={{ color: "#ffffff" }}>{state.targetHydrationMl} mL</strong> ({hydrationPct}% completed)
            </div>
          </div>

          <div>
            {/* Simple Progress Bar */}
            <div style={{ height: "12px", width: "100%", background: "rgba(255, 255, 255, 0.08)", borderRadius: "6px", overflow: "hidden", marginBottom: "8px" }}>
              <div
                style={{
                  height: "100%",
                  width: `${hydrationPct}%`,
                  background: hydrationPct >= 100 ? "#10b981" : "linear-gradient(90deg, #0ea5e9, #38bdf8)",
                  borderRadius: "6px",
                  transition: "width 0.3s ease",
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "#8da4ae" }}>
              <span>{hydrationPct}% of goal</span>
              <span>{Math.max(0, state.targetHydrationMl - todayHydration)} mL remaining</span>
            </div>
          </div>
        </div>

        {/* Working Add Water Quick Buttons */}
        <div style={{ marginBottom: "18px" }}>
          <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#ffffff", marginBottom: "10px" }}>
            + Add Drinking Water:
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className="button primary"
              onClick={() => handleLogHydration(250, "Drink Pouch (250 mL)")}
              style={{ minHeight: "44px", padding: "0 18px" }}
            >
              <Droplet size={15} /> +250 mL Pouch
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => handleLogHydration(500, "Water Bottle (500 mL)")}
              style={{ minHeight: "44px", padding: "0 18px" }}
            >
              <Droplet size={15} /> +500 mL Bottle
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => handleLogHydration(750, "Exercise Bottle (750 mL)")}
              style={{ minHeight: "44px", padding: "0 18px" }}
            >
              <Droplet size={15} /> +750 mL Workout
            </button>

            {/* Custom Amount */}
            <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
              <input
                type="number"
                min="50"
                max="2000"
                step="50"
                value={customMl}
                onChange={(e) => setCustomMl(Number(e.target.value))}
                style={{
                  width: "100px",
                  height: "44px",
                  background: "#0c1b24",
                  border: "1px solid rgba(151, 189, 196, 0.3)",
                  borderRadius: "8px",
                  padding: "0 10px",
                  color: "#ffffff",
                  fontSize: "0.9rem",
                }}
              />
              <button
                type="button"
                className="button outline"
                onClick={() => {
                  if (customMl > 0) handleLogHydration(customMl, `Custom Entry (${customMl} mL)`);
                }}
                style={{ minHeight: "44px", padding: "0 14px" }}
              >
                + Add {customMl} mL
              </button>
            </div>
          </div>
        </div>

        {/* Water History Toggle */}
        <div style={{ paddingTop: "12px", borderTop: "1px solid rgba(151, 189, 196, 0.12)" }}>
          <button
            type="button"
            className="button outline small-btn"
            onClick={() => setShowHistoryModal((h) => !h)}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <History size={14} /> {showHistoryModal ? "Hide Today's Logs" : "View Water History"}
          </button>

          {showHistoryModal && (
            <div style={{ marginTop: "12px", padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px" }}>
              <strong style={{ fontSize: "0.85rem", color: "#8da4ae", display: "block", marginBottom: "8px" }}>
                Today's Water Entries ({state.consumptionLogs.length}):
              </strong>
              {state.consumptionLogs.length === 0 ? (
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>No water logged yet today.</span>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {state.consumptionLogs.map((l) => (
                    <span
                      key={l.id}
                      style={{
                        padding: "4px 10px",
                        background: "rgba(14, 165, 233, 0.12)",
                        border: "1px solid rgba(14, 165, 233, 0.3)",
                        borderRadius: "6px",
                        fontSize: "0.82rem",
                        color: "#c7d8dc",
                      }}
                    >
                      +{l.amountMl} mL ({l.timeFormatted} · {l.source})
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 4. SECTION B: WATER SYSTEM CHECK (QUESTION 2: WHAT DOES THE WATER SYSTEM INFORMATION SHOW?) */}
      <section
        className="panel text-panel"
        style={{
          padding: "24px",
          marginBottom: "24px",
          background: "rgba(10, 24, 34, 0.85)",
          border: "1px solid rgba(0, 240, 255, 0.25)",
          borderRadius: "12px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
          <div>
            <span className="eyebrow" style={{ color: "#00f0ff" }}>SPACECRAFT WATER SYSTEM</span>
            <h2 style={{ fontSize: "1.4rem", color: "#ffffff", margin: "4px 0", fontWeight: 700 }}>
              Water System Status
            </h2>
            <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.92rem" }}>
              Status of spacecraft water recycling and quality checks.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span className="data-badge-simulated" style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px" }}>
              <Info size={12} /> SIMULATED WATER SYSTEM DATA
            </span>
          </div>
        </div>

        {/* System Status Summary Box */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "16px 20px",
            borderRadius: "10px",
            background: state.scenario === "NOMINAL" ? "rgba(52, 211, 153, 0.1)" : "rgba(245, 158, 11, 0.12)",
            border: state.scenario === "NOMINAL" ? "1px solid rgba(52, 211, 153, 0.3)" : "1px solid rgba(245, 158, 11, 0.35)",
            marginBottom: "18px",
          }}
        >
          {state.scenario === "NOMINAL" ? (
            <ShieldCheck size={26} style={{ color: "#34d399", flexShrink: 0 }} />
          ) : (
            <AlertTriangle size={26} style={{ color: "#fbbf24", flexShrink: 0 }} />
          )}
          <div>
            <strong style={{ color: "#ffffff", fontSize: "1.05rem", display: "block" }}>
              {state.scenario === "NOMINAL" ? "System Status: Normal" : "System Status: Needs Review"}
            </strong>
            <p style={{ margin: "3px 0 0 0", color: "#c7d8dc", fontSize: "0.88rem", lineHeight: 1.5 }}>
              {state.scenario === "NOMINAL"
                ? "Spacecraft water recycling and filtration systems are operating within expected parameters. Closed-loop recovery rate is approximately 98%."
                : "A simulated water test parameter has changed. Review test details below and follow approved mission procedures."}
            </p>
          </div>
        </div>

        {/* Status Meta Row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", fontSize: "0.85rem", color: "#8da4ae", marginBottom: "16px" }}>
          <span>
            Last Sample Update: <strong style={{ color: "#ffffff" }}>{latestSample?.timeFormatted}</strong> (Mission Day {latestSample?.missionDay})
          </span>
          <span>
            Data Source: <strong style={{ color: "#00f0ff" }}>Simulated NASA ECLSS Model</strong>
          </span>
        </div>

        <small style={{ color: "#64748b", display: "block", marginBottom: "16px", lineHeight: 1.5 }}>
          Note: This educational prototype uses simulated test data and does not certify potable water safety. Follow your mission flight surgeon's operational instructions.
        </small>

        {/* View Details Button to Reveal Section C */}
        <button
          type="button"
          className="button outline"
          onClick={() => setShowMoreDetails((d) => !d)}
          style={{
            minHeight: "44px",
            padding: "0 20px",
            borderColor: showMoreDetails ? "#00f0ff" : "rgba(151, 189, 196, 0.3)",
            color: showMoreDetails ? "#00f0ff" : "#c7d8dc",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          {showMoreDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {showMoreDetails ? "Hide Water Details" : "View Water Details"}
        </button>
      </section>

      {/* 5. SECTION C: MORE DETAILS (EXPANDABLE ADVANCED TOOLS & DEMOS) */}
      {showMoreDetails && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                    {/* Details Tab Switcher */}
          <div className="water-tab-bar" style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "16px" }}>
            <button
              type="button"
              className={`water-tab-btn ${detailsTab === "checks" ? "active" : ""}`}
              onClick={() => setDetailsTab("checks")}
              style={{ minHeight: "44px" }}
            >
              <Gauge size={16} /> System Checks &amp; Demos
            </button>
            <button
              type="button"
              className={`water-tab-btn ${detailsTab === "hardware" ? "active" : ""}`}
              onClick={() => setDetailsTab("hardware")}
              style={{ minHeight: "44px" }}
            >
              <Layers size={16} /> ISS Hardware &amp; Pipeline
            </button>
            <button
              type="button"
              className={`water-tab-btn ${detailsTab === "history" ? "active" : ""}`}
              onClick={() => setDetailsTab("history")}
              style={{ minHeight: "44px" }}
            >
              <History size={16} /> Trends &amp; Sample Logs
            </button>
            <button
              type="button"
              className={`water-tab-btn ${detailsTab === "research" ? "active" : ""}`}
              onClick={() => setDetailsTab("research")}
              style={{ minHeight: "44px" }}
            >
              <Info size={16} /> NASA Research &amp; Guidelines
            </button>
          </div>

          {/* TAB 1: System Checks & Demos */}
          {detailsTab === "checks" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* C1. TRY A DEMO (DEMO SCENARIOS - SECTION 13) */}
          <section className="panel text-panel" style={{ padding: "20px 24px", borderRadius: "12px" }}>
            <div className="eyebrow" style={{ color: "#00f0ff", marginBottom: "8px" }}>TRY A DEMO</div>
            <h3 style={{ margin: "0 0 10px 0", color: "#ffffff", fontSize: "1.15rem" }}>
              Example Water Situations (Simulated)
            </h3>
            <p style={{ color: "#94a3b8", fontSize: "0.88rem", margin: "0 0 14px 0", lineHeight: 1.5 }}>
              Select an example to see how ASTRA detects changes in simulated water quality:
            </p>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "14px" }}>
              <button
                type="button"
                className={`button ${state.scenario === "NOMINAL" ? "primary" : "outline"}`}
                onClick={() => handleScenarioChange("NOMINAL")}
                style={{ minHeight: "42px" }}
              >
                <CheckCircle2 size={14} /> Normal Example
              </button>
              <button
                type="button"
                className={`button ${state.scenario === "ELEVATED_TOC" ? "primary" : "outline"}`}
                onClick={() => handleScenarioChange("ELEVATED_TOC")}
                style={{ minHeight: "42px" }}
              >
                <AlertTriangle size={14} /> Water Test Change
              </button>
              <button
                type="button"
                className={`button ${state.scenario === "MICROBIAL_FLAG" ? "primary" : "outline"}`}
                onClick={() => handleScenarioChange("MICROBIAL_FLAG")}
                style={{ minHeight: "42px" }}
              >
                <AlertOctagon size={14} /> Microbial Test Change
              </button>
              {isSirenSounding && (
                <button
                  type="button"
                  className="button primary"
                  onClick={handleToggleSilence}
                  style={{ minHeight: "42px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                  title="Silence active siren"
                >
                  <VolumeX size={14} /> Silence Active Siren
                </button>
              )}
            </div>

            <div style={{ padding: "12px 14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)", fontSize: "0.85rem", color: "#cbd5e1" }}>
              <span className="data-badge-simulated" style={{ marginRight: "8px" }}>SIMULATION ACTIVE</span>
              {state.scenario === "NOMINAL" && "Normal Example active: All simulated parameters within normal operational range."}
              {state.scenario === "ELEVATED_TOC" && "Water Test Change active: Simulated organic carbon level rose to 620 ppb (>500 ppb limit). Next step: Review the result and follow approved mission water-check procedures."}
              {state.scenario === "MICROBIAL_FLAG" && "Microbial Test Change active: Simulated microbial flag triggered. Next step: Review the result and follow approved mission water-check procedures."}
            </div>
          </section>

          {/* C2. 6 KEY WATER SYSTEM CHECKS (SECTION 12 REPLACED WORDS) */}
          <section className="panel text-panel" style={{ padding: "20px 24px", borderRadius: "12px" }}>
            <div className="eyebrow" style={{ marginBottom: "12px" }}>WATER SYSTEM CHECKS</div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "14px",
              }}
            >
              {/* Organic Carbon Test (TOC) */}
              <div style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                <span style={{ fontSize: "0.78rem", color: "#8da4ae", textTransform: "uppercase" }}>Organic Carbon Test (TOC)</span>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: latestSample?.tocPpb > NASA_WATER_LIMITS.TOC_MAX_PPB ? "#f43f5e" : "#38bdf8", marginTop: "4px" }}>
                  {latestSample?.tocPpb ?? 240} <span style={{ fontSize: "0.85rem" }}>ppb</span>
                </div>
                <small style={{ color: "#64748b" }}>Limit: &lt; 500 ppb</small>
              </div>

              {/* Conductivity Test */}
              <div style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                <span style={{ fontSize: "0.78rem", color: "#8da4ae", textTransform: "uppercase" }}>Conductivity Test</span>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: latestSample?.conductivityUscm > NASA_WATER_LIMITS.CONDUCTIVITY_MAX_USCM ? "#f59e0b" : "#34d399", marginTop: "4px" }}>
                  {latestSample?.conductivityUscm ?? 1.2} <span style={{ fontSize: "0.85rem" }}>µS/cm</span>
                </div>
                <small style={{ color: "#64748b" }}>Limit: &lt; 15.0 µS/cm</small>
              </div>

              {/* Water Recycling */}
              <div style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                <span style={{ fontSize: "0.78rem", color: "#8da4ae", textTransform: "uppercase" }}>Water Recycling</span>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#76dfcb", marginTop: "4px" }}>
                  {state.recoveryEfficiencyPercent}%
                </div>
                <small style={{ color: "#64748b" }}>Closed-loop efficiency</small>
              </div>

              {/* Microbial Test */}
              <div style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                <span style={{ fontSize: "0.78rem", color: "#8da4ae", textTransform: "uppercase" }}>Microbial Test</span>
                <div style={{ fontSize: "1.3rem", fontWeight: 700, color: latestSample?.microbialStatus === "FLAGGED" ? "#f43f5e" : "#6ee7b7", marginTop: "4px" }}>
                  {latestSample?.microbialStatus ?? "NEGATIVE"}
                </div>
                <small style={{ color: "#64748b" }}>Standard: &lt; 1 CFU / 100 mL</small>
              </div>

              {/* Water Treatment Information */}
              <div style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                <span style={{ fontSize: "0.78rem", color: "#8da4ae", textTransform: "uppercase" }}>Water Treatment Information</span>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#ffffff", marginTop: "4px" }}>
                  1.85 <span style={{ fontSize: "0.85rem" }}>mg/L</span>
                </div>
                <small style={{ color: "#64748b" }}>Residual biocide (Iodine)</small>
              </div>

              {/* System Overall Status */}
              <div style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                <span style={{ fontSize: "0.78rem", color: "#8da4ae", textTransform: "uppercase" }}>Test Verification</span>
                <div style={{ fontSize: "1.3rem", fontWeight: 700, color: latestSample?.status === "ATTENTION" ? "#f43f5e" : "#34d399", marginTop: "4px" }}>
                  {latestSample?.status === "ATTENTION" ? "NEEDS ATTENTION" : "NORMAL"}
                </div>
                <small style={{ color: "#64748b" }}>Mission Day {latestSample?.missionDay}</small>
              </div>
            </div>
          </section>
            </div>
          )}

          {/* TAB 2: ISS Hardware & Pipeline */}
          {detailsTab === "hardware" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* C3. HARDWARE TELEMETRY & IMAGE HUD */}
          <section className="panel aquaguard-image-telemetry-panel">
            <div className="section-head-row">
              <div>
                <span className="eyebrow">NASA ISS ECLSS HARDWARE</span>
                <h2>In-Flight Potable Water Sampling</h2>
              </div>
              <span className="badge-eclss-pill">
                <ShieldCheck size={14} /> 98.4% ECLSS RECOVERY MILESTONE
              </span>
            </div>

            <div className="image-telemetry-grid">
              <div className="holographic-image-card">
                <div className="image-viewport">
                  <img
                    src="/media/aquaguard_sampling.jpg"
                    alt="NASA Astronaut Nicole Mann sampling potable water on ISS ECLSS rack"
                    className="astronaut-hardware-img"
                  />
                  <div className="hud-scan-beam" />
                  <button
                    type="button"
                    className={`hardware-hotspot hotspot-pwd ${activeHotspot === "pwd" ? "active" : ""}`}
                    onClick={() => setActiveHotspot("pwd")}
                    title="Galley Potable Water Dispenser (PWD)"
                  >
                    <span className="hotspot-pulse" />
                    <span className="hotspot-label">1. PWD Port</span>
                  </button>
                  <button
                    type="button"
                    className={`hardware-hotspot hotspot-bioserve ${activeHotspot === "bioserve" ? "active" : ""}`}
                    onClick={() => setActiveHotspot("bioserve")}
                    title="BioServe Environmental & ECLSS Racks"
                  >
                    <span className="hotspot-pulse" />
                    <span className="hotspot-label">2. BioServe Rack</span>
                  </button>
                  <button
                    type="button"
                    className={`hardware-hotspot hotspot-sensor ${activeHotspot === "sensor" ? "active" : ""}`}
                    onClick={() => setActiveHotspot("sensor")}
                    title="In-Line TOC & Conductivity Optical Tap"
                  >
                    <span className="hotspot-pulse" />
                    <span className="hotspot-label">3. TOC Tap</span>
                  </button>
                  <button
                    type="button"
                    className={`hardware-hotspot hotspot-fluid ${activeHotspot === "fluid" ? "active" : ""}`}
                    onClick={() => setActiveHotspot("fluid")}
                    title="ECLSS Closed-Loop Fluid Quick-Disconnect"
                  >
                    <span className="hotspot-pulse" />
                    <span className="hotspot-label">4. ECLSS Line</span>
                  </button>
                </div>

                <div className="hotspot-caption-box">
                  {activeHotspot === "pwd" && (
                    <p>
                      <strong>[1] Potable Water Dispenser (PWD):</strong> Astronaut Nicole Mann rehydrating a beverage pouch on ISS. Delivers ambient (21°C) and hot (71°C) water treated with biocide.
                    </p>
                  )}
                  {activeHotspot === "bioserve" && (
                    <p>
                      <strong>[2] BioServe ECLSS Rack:</strong> Active life-support hardware controlling multi-filtration beds and microbial testing.
                    </p>
                  )}
                  {activeHotspot === "sensor" && (
                    <p>
                      <strong>[3] Optical Sensor Tap:</strong> Catalytic oxidation sensor checking organic compounds before line enters crew quarters.
                    </p>
                  )}
                  {activeHotspot === "fluid" && (
                    <p>
                      <strong>[4] Closed-Loop Lines:</strong> Titanium fluid lines routing humidity condensate through filtration beds.
                    </p>
                  )}
                </div>
              </div>

              {/* Explanatory Context Box */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", justifyContent: "center" }}>
                <div style={{ padding: "18px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "10px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                  <h4 style={{ color: "#38bdf8", margin: "0 0 6px 0" }}>Water System Architecture</h4>
                  <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.6 }}>
                    Spacecraft life support recycles up to 98% of all water onboard. The system cleans cabin humidity condensate and distilled fluids through catalytic oxidation, dual-bed filtration, and biocide treatment.
                  </p>
                </div>
                <div style={{ padding: "18px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "10px", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                  <h4 style={{ color: "#34d399", margin: "0 0 6px 0" }}>NASA Safety Rule</h4>
                  <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.6 }}>
                    "Never assume water is safe solely because one metric looks normal — combined chemical and microbial test checks verify water lines."
                  </p>
                </div>
              </div>
            </div>
          </section>
            </div>
          )}

          {/* TAB 3: Trends & Sample Logs */}
          {detailsTab === "history" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* C4. 7-DAY PAST WATER TESTS CHART */}
          <section className="panel aquaguard-trends-panel" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
            <div className="section-head-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px", marginBottom: "20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>PAST WATER TESTS</span>
                <h2 style={{ fontSize: "1.45rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>7-Day Water Quality Trends &amp; Baseline Envelope</h2>
              </div>
              <span className="sample-clock" style={{ fontSize: "0.9rem", color: "#94a3b8", letterSpacing: "0.04em", display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "6px", background: "rgba(14, 28, 38, 0.7)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
                <Clock size={14} className="accent-cyan" /> Last Sample: {latestSample?.timeFormatted}
              </span>
            </div>

            <div className="aquaguard-chart-wrapper" style={{ width: "100%", height: 300, marginTop: "1rem" }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={historyData} margin={{ top: 25, right: 35, left: 15, bottom: 15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.08)" />
                  <XAxis dataKey="dayLabel" stroke="#94a3b8" />
                  <YAxis
                    yAxisId="left"
                    stroke="#38bdf8"
                    domain={[0, 700]}
                    label={{ value: "TOC (ppb)", angle: -90, position: "insideLeft", fill: "#38bdf8" }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#34d399"
                    domain={[0, 20]}
                    label={{ value: "Conductivity (µS/cm)", angle: 90, position: "insideRight", fill: "#34d399" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(11, 26, 42, 0.95)",
                      borderColor: "rgba(80, 180, 210, 0.4)",
                      color: "#f8fafc",
                    }}
                  />
                  <Legend wrapperStyle={{ paddingTop: "16px", letterSpacing: "0.04em", fontSize: "0.9rem", color: "#cbd5e1" }} />
                  <ReferenceLine
                    yAxisId="left"
                    y={500}
                    label={{
                      value: "NASA Limit (500 ppb)",
                      fill: "#f43f5e",
                      position: "insideTopLeft",
                      fontSize: 11,
                      fontWeight: 700,
                      dy: -12,
                      dx: 15
                    }}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                  />
                  <ReferenceLine
                    yAxisId="right"
                    y={15}
                    label={{
                      value: "NASA Limit (15 µS/cm)",
                      fill: "#f59e0b",
                      position: "insideBottomRight",
                      fontSize: 11,
                      fontWeight: 700,
                      dy: 14,
                      dx: -15
                    }}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                  />
                  <Bar yAxisId="left" dataKey="tocPpb" name="Organic Carbon (TOC ppb)" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="conductivityUscm"
                    name="Conductivity (µS/cm)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#10b981" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* C5. IN-FLIGHT WATER QUALITY SAMPLE ENTRY FORM & ARCHIVE */}
          <section className="panel aquaguard-samples-panel" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
            <div className="section-head-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px", marginBottom: "22px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>LOCAL TEST ENTRY</span>
                <h2 style={{ fontSize: "1.45rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Log Water Quality Sample Test</h2>
              </div>
              <button className="button outline small-btn" onClick={handleResetDefaults} style={{ minHeight: "40px", padding: "8px 16px", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.88rem", letterSpacing: "0.04em" }}>
                <RotateCcw size={14} /> Reset Test Data
              </button>
            </div>

            {formFeedback && (
              <div className={`form-feedback-banner ${formFeedback.isError ? "feedback-err" : "feedback-ok"}`}>
                {formFeedback.isError ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                <span>{formFeedback.msg}</span>
              </div>
            )}

            <form onSubmit={handleAddSampleSubmit} className="sample-entry-form">
              <div className="form-fields-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px", marginTop: "18px" }}>
                <div className="form-field">
                  <label>Sample Source Port:</label>
                  <select
                    value={sampleSource}
                    onChange={(e) => setSampleSource(e.target.value as WaterQualitySample["source"])}
                  >
                    <option value="Galley PWD">Galley PWD (Potable Water Dispenser)</option>
                    <option value="WPA Effluent">WPA Effluent (Pre-Storage Tank)</option>
                    <option value="UPA Distillate">UPA Distillate (Urine Assembly)</option>
                    <option value="Reserve CWC-I">Reserve CWC-I (Contingency Pouch)</option>
                    <option value="Condensate Tank">Condensate Tank (Cabin Humidity)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Organic Carbon TOC (ppb):</label>
                  <input
                    type="number"
                    min="0"
                    max="5000"
                    value={sampleToc}
                    onChange={(e) => setSampleToc(Number(e.target.value))}
                    required
                  />
                  <span className="field-hint">NASA Limit: &lt; 500 ppb</span>
                </div>

                <div className="form-field">
                  <label>Conductivity (µS/cm @ 25°C):</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={sampleCond}
                    onChange={(e) => setSampleCond(Number(e.target.value))}
                    required
                  />
                  <span className="field-hint">NASA Limit: &lt; 15.0 µS/cm</span>
                </div>

                <div className="form-field">
                  <label>Microbial Test Status:</label>
                  <select
                    value={sampleMicrobial}
                    onChange={(e) => setSampleMicrobial(e.target.value as MicrobialStatus)}
                  >
                    <option value="NEGATIVE">NEGATIVE (&lt; 1 CFU/100 mL - Safe)</option>
                    <option value="PENDING">PENDING (Culture incubating in BioServe)</option>
                    <option value="TRACE">TRACE (&lt; 10 CFU/100 mL - Non-coliform)</option>
                    <option value="FLAGGED">FLAGGED (&gt; 1 CFU/100 mL Coliform Alert!)</option>
                  </select>
                </div>
              </div>

              <div className="form-field" style={{ marginTop: "12px" }}>
                <label>Crew Observations / Notes (Optional):</label>
                <input
                  type="text"
                  placeholder="e.g. In-line tap swabbed; flow rate normal."
                  value={sampleNotes}
                  onChange={(e) => setSampleNotes(e.target.value)}
                />
              </div>

              <div className="form-actions-row" style={{ marginTop: "16px" }}>
                <button type="submit" className="button primary" style={{ minHeight: "44px" }}>
                  <Check size={16} /> Submit Water Test
                </button>
              </div>
            </form>

            {/* Past Water Tests Table */}
            <div className="samples-archive-table-container" style={{ marginTop: "24px" }}>
              <h4>Past Water Tests ({state.samples.length})</h4>
              <table className="samples-table">
                <thead>
                  <tr>
                    <th>Day &amp; Time</th>
                    <th>Source</th>
                    <th>TOC (ppb)</th>
                    <th>Conductivity</th>
                    <th>Microbial</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {state.samples.map((s) => (
                    <tr key={s.id} className={s.status === "ATTENTION" ? "row-danger" : ""}>
                      <td>
                        <strong>Day {s.missionDay}</strong>
                        <div className="time-sub">{s.timeFormatted}</div>
                      </td>
                      <td>{s.source}</td>
                      <td className={s.tocPpb > NASA_WATER_LIMITS.TOC_MAX_PPB ? "text-danger" : ""}>
                        {s.tocPpb} ppb
                      </td>
                      <td
                        className={
                          s.conductivityUscm > NASA_WATER_LIMITS.CONDUCTIVITY_MAX_USCM
                            ? "text-warning"
                            : ""
                        }
                      >
                        {s.conductivityUscm} µS/cm
                      </td>
                      <td>
                        <span
                          className={`status-pill-badge ${
                            s.microbialStatus === "FLAGGED"
                              ? "badge-danger"
                              : s.microbialStatus === "PENDING"
                                ? "badge-warning"
                                : "badge-success"
                          }`}
                        >
                          {s.microbialStatus}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-pill-badge ${
                            s.status === "ATTENTION"
                              ? "badge-danger"
                              : s.status === "UNVERIFIED"
                                ? "badge-warning"
                                : "badge-success"
                          }`}
                        >
                          {s.status === "ATTENTION" ? "NEEDS ATTENTION" : s.status}
                        </span>
                      </td>
                      <td className="notes-col">{s.notes || "—"}</td>
                      <td>
                        <button
                          className="button outline small-btn del-btn"
                          onClick={() => handleDeleteSample(s.id)}
                          title="Delete sample"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
            </div>
          )}

          {/* TAB 4: NASA Research & Guidelines */}
          {detailsTab === "research" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* C6. NASA RESEARCH & CITATIONS */}
          <section className="panel aquaguard-citations-panel" style={{ padding: "20px 24px", borderRadius: "12px" }}>
            <div className="section-head-row">
              <div>
                <span className="eyebrow">NASA RESEARCH &amp; CITATIONS</span>
                <h3>NASA ECLSS Scientific Foundations</h3>
              </div>
              <Info size={18} className="accent-cyan" />
            </div>

            <div className="citations-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px", marginTop: "14px" }}>
              <div className="citation-card" style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px" }}>
                <h5 style={{ color: "#38bdf8", margin: "0 0 6px 0" }}>NASA Water Recovery System (WRS)</h5>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.5 }}>
                  The International Space Station recycles up to 98% of crew wastewater and humidity into certified potable drinking water.
                </p>
                <small style={{ color: "#64748b", display: "block", marginTop: "6px" }}>Source: NASA ECLSS Systems</small>
              </div>

              <div className="citation-card" style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px" }}>
                <h5 style={{ color: "#34d399", margin: "0 0 6px 0" }}>NASA 98% Water Recovery Milestone</h5>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.5 }}>
                  In June 2023, NASA ECLSS achieved 98% water recovery in low-Earth orbit using vacuum rotary distillation and brine processing.
                </p>
                <small style={{ color: "#64748b", display: "block", marginTop: "6px" }}>Source: NASA Space Station Research</small>
              </div>

              <div className="citation-card" style={{ padding: "14px", background: "rgba(14, 25, 33, 0.7)", borderRadius: "8px" }}>
                <h5 style={{ color: "#a78bfa", margin: "0 0 6px 0" }}>NASA Potable Standards (SMCL)</h5>
                <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.5 }}>
                  Spacecraft Maximum Contaminant Levels: Total Organic Carbon &lt; 500 ppb, Conductivity &lt; 15 µS/cm, and Coliform count &lt; 1 CFU/100 mL.
                </p>
                <small style={{ color: "#64748b", display: "block", marginTop: "6px" }}>Source: NASA Human Health Directorate</small>
              </div>
            </div>

            <div className="citation-disclaimer" style={{ marginTop: "14px", fontSize: "0.82rem", color: "#64748b" }}>
              <strong>Scientific Disclosure:</strong> ASTRA AquaGuard is an interactive educational health monitor developed for the NASA Space Apps Challenge 2026. All telemetry data is simulated based on published NASA ECLSS operating envelopes.
            </div>
          </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
