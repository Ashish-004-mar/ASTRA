import { lazy, Suspense, useState, useMemo } from "react";
import {
  Heart,
  Wind,
  Moon,
  Activity,
  Zap,
  ArrowUpRight,
  RotateCcw,
  Move,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Play,
  Pause,
  X,
  ChevronRight,
  Sparkles,
  Info,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  User,
  Sliders,
  Square,
} from "lucide-react";
import { useStore } from "../state/store";
import { evaluate } from "../engine/healthEngine";
import { baseline, metrics, type Metric, type Region } from "../types";
import ReportModal from "../components/ReportModal";
import Simulation from "../components/Simulation";
import type { NASAhazardId } from "../types/hazards";
import HazardDetailSubpage from "./subpages/HazardDetailSubpage";

const Astronaut = lazy(() => import("../three/Scene"));

export default function Overview() {
  const {
    mission,
    region,
    select,
    trend,
    subpage,
    setSubpage,
    setPage,
    run,
    reset: resetMission,
  } = useStore();

  const r = mission.history.at(-1)!;
  const health = evaluate(mission);
  const [reset, setReset] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [simulationModalOpen, setSimulationModalOpen] = useState(false);

  // Backward compatibility: If a hazard subpage was navigated to directly
  if (subpage?.startsWith("hazard-")) {
    const hazardId = subpage.replace("hazard-", "") as NASAhazardId;
    return (
      <HazardDetailSubpage
        hazardId={hazardId}
        onBack={() => setSubpage(null)}
        onOpenSubfeature={(id) => {
          if (id === "radiation") {
            setPage("SPACE");
            setSubpage("radiation");
          } else if (id === "isolation") {
            setPage("HEALTH");
            setSubpage("feel-better");
          } else if (id === "gravity") {
            setPage("HEALTH");
            setSubpage("exercise");
          } else if (id === "environment") {
            setPage("SPACE");
            setSubpage("air-temperature");
          } else if (id === "distance") {
            setPage("SPACE");
            setSubpage("mission-readiness");
          }
        }}
      />
    );
  }

  // Section 4: Human Health Status Labels & Descriptions
  // NOMINAL -> NORMAL (Green)
  // ATTENTION -> NEEDS ATTENTION (Yellow)
  // CRITICAL -> GET HELP NOW (Red)
  const statusConfig = useMemo(() => {
    if (health.status === "NOMINAL") {
      return {
        label: "NORMAL",
        badgeClass: "status-badge-allgood",
        cardClass: "nominal",
        explanation: "Your heart rate, oxygen level, sleep, stress, and activity are close to your usual levels.",
      };
    }
    if (health.status === "ATTENTION") {
      return {
        label: "NEEDS ATTENTION",
        badgeClass: "status-badge-attention",
        cardClass: "attention",
        explanation: "Something has changed in your health signals. Check what changed.",
      };
    }
    return {
      label: "GET HELP NOW",
      badgeClass: "status-badge-critical",
      cardClass: "critical",
      explanation: "A serious warning needs attention. Alert your crew and follow approved mission procedures.",
    };
  }, [health.status]);

  // Section 5: WHAT CHANGED? (Meaningful differences from usual levels)
  const meaningfulChanges = useMemo(() => {
    const list: string[] = [];

    // Heart rate variance
    const hrDiff = r.hr - baseline.hr;
    if (Math.abs(hrDiff) >= 4) {
      const dir = hrDiff > 0 ? "above" : "below";
      list.push(
        `Resting heart rate is ${Math.abs(hrDiff)} BPM ${dir} your usual level (${baseline.hr} BPM).`
      );
    }

    // Oxygen level variance
    if (r.spo2 < baseline.spo2) {
      list.push(
        `Oxygen level is ${baseline.spo2 - r.spo2}% below your usual level (${baseline.spo2}%).`
      );
    }

    // Sleep variance
    const sleepDiff = Number((baseline.sleep - r.sleep).toFixed(1));
    if (sleepDiff >= 0.5) {
      list.push(
        `Sleep was ${sleepDiff} hours shorter than your usual 7.8-hour recovery level.`
      );
    }

    // Stress variance
    if (r.stress > 45) {
      list.push(
        `Stress score is elevated at ${r.stress}/100 compared with your calm baseline.`
      );
    }

    if (list.length === 0) {
      list.push("Your heart rate, oxygen level, sleep, stress, and activity are close to your usual levels.");
    }

    return list;
  }, [r]);

  // Section 5: WHAT SHOULD I DO? (Simple, safe next step based on existing logic)
  const nextAction = useMemo(() => {
    if (health.status === "NOMINAL") {
      return {
        heading: "Continue your planned daily routine",
        step: "Your heart rate, oxygen level, sleep, stress, and activity are close to your usual levels. Follow your planned water, meals, and exercise routine.",
      };
    }
    return {
      heading: health.reasons?.[0] || "Review your rest and hydration routine",
      step: health.action || "Review your recovery routine, drink adequate water, and record tonight's sleep.",
    };
  }, [health]);

  const regionDetails: Record<
    Region,
    { title: string; metrics: { name: string; val: string; usual: string }[] }
  > = {
    Chest: {
      title: "Chest & Heart",
      metrics: [
        { name: "Heart Rate", val: `${r.hr} BPM`, usual: `Usual: ${baseline.hr} BPM` },
        { name: "Oxygen Level", val: `${r.spo2}%`, usual: `Usual: ${baseline.spo2}%` },
      ],
    },
    Head: {
      title: "Head & Sleep",
      metrics: [
        {
          name: "Last Sleep",
          val: `${Math.floor(r.sleep)}h ${Math.round((r.sleep % 1) * 60)}m`,
          usual: `Usual: 7.8 hours`,
        },
        {
          name: "Stress Score",
          val: `${r.stress}/100`,
          usual: r.stress < 40 ? "Low" : r.stress < 65 ? "Moderate" : "Elevated",
        },
      ],
    },
    Muscles: {
      title: "Body Movement & Activity",
      metrics: [
        {
          name: "Daily Activity",
          val: `${r.activity}/100`,
          usual: r.activity >= 70 ? "Good" : "Needs Movement",
        },
      ],
    },
  };

  return (
    <div className="overview-clean-layout">
      {/* 1. TOP METADATA STRIP */}
      <div className="overview-top-meta">
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <strong style={{ color: "#ffffff", letterSpacing: "0.05em", paddingLeft: "5px" }}>ASTRA</strong>
          <span>·</span>
          <span>ASTRONAUT HEALTH MONITOR</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="data-badge-simulated">
            <Info size={12} /> SIMULATED HEALTH DATA
          </span>
          <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
            MISSION DAY <strong style={{ color: "#ffffff" }}>{mission.day}</strong>
          </span>
          <button
            type="button"
            className="report-action-pill"
            onClick={() => setReportOpen(true)}
            title="Download daily health report as PDF"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "4px 10px",
              borderRadius: "6px",
              background: "rgba(0, 240, 255, 0.1)",
              border: "1px solid rgba(0, 240, 255, 0.3)",
              color: "#00f0ff",
              fontSize: "0.75rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <FileText size={12} /> REPORT PDF
          </button>
        </div>
      </div>

      {/* PERSISTENT SIMULATION CONTROL BAR */}
      {(mission.running || mission.hour > 0) && (
        <div className="sim-control-banner" role="region" aria-label="Simulation Controls">
          <div className="sim-banner-status">
            <span className={`sim-status-dot ${mission.running ? "running" : "paused"}`} />
            <span className="sim-status-text">
              {mission.running ? "SIMULATION RUNNING" : "SIMULATION PAUSED"}
            </span>
            <span className="sim-divider">|</span>
            <span className="sim-info-item">
              <strong>Scenario:</strong> {mission.scenario}
            </span>
            <span className="sim-divider">|</span>
            <span className="sim-info-item">
              <strong>Virtual Mission Day:</strong> {mission.day} (Hour {((mission.hour % 24) + 24) % 24}:00)
            </span>
          </div>
          <div className="sim-banner-actions">
            <button
              type="button"
              className="sim-action-btn pause-resume-btn"
              onClick={() => run(!mission.running)}
              title={mission.running ? "Pause simulation" : "Resume simulation"}
            >
              {mission.running ? <Pause size={13} /> : <Play size={13} />}
              <span>{mission.running ? "Pause" : "Resume"}</span>
            </button>
            <button
              type="button"
              className="sim-action-btn stop-btn"
              onClick={() => {
                run(false);
                resetMission();
              }}
              title="Stop simulation and restore usual baseline"
            >
              <Square size={13} />
              <span>Stop</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. MAIN STATUS HERO: HOW AM I DOING? */}
      <section className={`main-status-hero ${statusConfig.cardClass}`}>
        <div className="status-hero-left">
          <div className="status-question-eyebrow">YOUR HEALTH TODAY</div>
          <div className="status-title-row">
            <span className={statusConfig.badgeClass}>
              <i className="dot" /> {statusConfig.label}
            </span>
          </div>
          <p className="status-plain-explanation">{statusConfig.explanation}</p>
          <small style={{ color: "#64748b", marginTop: "4px", display: "block" }}>
            Illustrative operational status · Does not guarantee medical safety
          </small>
        </div>

        <div className="status-hero-right">
          <button
            className="btn-emergency-quick"
            onClick={() => {
              setPage("SPACE");
              setSubpage("emergency-help");
            }}
            title="Jump directly to emergency guidance and crew help"
          >
            <ShieldAlert size={16} />
            <span>EMERGENCY HELP</span>
          </button>
        </div>
      </section>

      {/* 3. YOUR HEALTH (VITALS OVERVIEW) */}
      <section aria-label="Your Health">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <span className="status-question-eyebrow">YOUR HEALTH</span>
          <span className="data-badge-simulated">SIMULATED</span>
        </div>
        <div className="overview-vitals-strip">
          {/* Heart Rate */}
          <button
            type="button"
            className="vital-card-simple"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("heart-oxygen");
            }}
            title="Check Heart Rate in Health"
          >
            <div className="vital-card-head">
              <span className="vital-label">Heart Rate</span>
              <Heart size={16} style={{ color: "#ef4444" }} />
            </div>
            <div className="vital-reading-row">
              <span className="vital-number">{r.hr}</span>
              <span className="vital-unit">BPM</span>
            </div>
            <p className="vital-baseline-sub">Your usual: {baseline.hr} BPM</p>
          </button>

          {/* Oxygen Level */}
          <button
            type="button"
            className="vital-card-simple"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("heart-oxygen");
            }}
            title="Check Oxygen Level in Health"
          >
            <div className="vital-card-head">
              <span className="vital-label">Oxygen</span>
              <Wind size={16} style={{ color: "#00f0ff" }} />
            </div>
            <div className="vital-reading-row">
              <span className="vital-number">{r.spo2}</span>
              <span className="vital-unit">%</span>
            </div>
            <p className="vital-baseline-sub">Usual: {baseline.spo2}%</p>
          </button>

          {/* Sleep */}
          <button
            type="button"
            className="vital-card-simple"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("sleep");
            }}
            title="Check Sleep in Health"
          >
            <div className="vital-card-head">
              <span className="vital-label">Sleep</span>
              <Moon size={16} style={{ color: "#a855f7" }} />
            </div>
            <div className="vital-reading-row">
              <span className="vital-number">
                {Math.floor(r.sleep)}h {Math.round((r.sleep % 1) * 60)}m
              </span>
            </div>
            <p className="vital-baseline-sub">Target: 7.8 hours</p>
          </button>

          {/* Stress */}
          <button
            type="button"
            className="vital-card-simple"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("feel-better");
            }}
            title="Check Stress in Health"
          >
            <div className="vital-card-head">
              <span className="vital-label">Stress</span>
              <Zap size={16} style={{ color: "#f59e0b" }} />
            </div>
            <div className="vital-reading-row">
              <span className="vital-number">
                {r.stress < 40 ? "LOW" : r.stress < 65 ? "MOD" : "HIGH"}
              </span>
              <span className="vital-unit">{r.stress}/100</span>
            </div>
            <p className="vital-baseline-sub">Calm indicator</p>
          </button>

          {/* Activity */}
          <button
            type="button"
            className="vital-card-simple"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("exercise");
            }}
            title="Check Activity in Health"
          >
            <div className="vital-card-head">
              <span className="vital-label">Activity</span>
              <Activity size={16} style={{ color: "#10b981" }} />
            </div>
            <div className="vital-reading-row">
              <span className="vital-number">
                {r.activity >= 70 ? "GOOD" : "LOW"}
              </span>
              <span className="vital-unit">{r.activity}/100</span>
            </div>
            <p className="vital-baseline-sub">Movement score</p>
          </button>
        </div>
      </section>

      {/* 4. 3D BODY + WHAT CHANGED & WHAT SHOULD I DO */}
      <div className="overview-middle-split">
        {/* Left: 3D Body (Interactive Astronaut Model) */}
        <section className="astronaut-compact-stage" aria-label="3D Body Astronaut Model">
          <div className="stage-head-row">
            <div>
              <span className="status-question-eyebrow">3D BODY</span>
              <h3>Interactive Astronaut Model</h3>
            </div>
            <button
              className="icon-button"
              aria-label="Reset astronaut 3D camera"
              onClick={() => setReset((x) => x + 1)}
              title="Reset 3D camera angle"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <div className="scene-wrapper-compact">
            <Suspense
              fallback={
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#8da4ae",
                  }}
                >
                  Loading 3D body model…
                </div>
              }
            >
              <Astronaut resetKey={reset} />
            </Suspense>
          </div>

          <div className="stage-region-bar">
            <div className="region-buttons-compact">
              <span style={{ fontSize: "0.76rem", color: "#64748b", marginRight: "4px" }}>
                AREA:
              </span>
              {(["Head", "Chest", "Muscles"] as Region[]).map((reg) => (
                <button
                  key={reg}
                  className={region === reg ? "active" : ""}
                  onClick={() => select(reg)}
                >
                  {reg === "Chest" ? "Chest & Heart" : reg === "Head" ? "Head & Sleep" : "Body & Movement"}
                </button>
              ))}
            </div>
            <small style={{ color: "#64748b", display: "flex", alignItems: "center", gap: "4px" }}>
              <Move size={11} /> Drag to rotate · Scroll to zoom
            </small>
          </div>
        </section>

        {/* Right: What Changed + What Should I Do + Selected Area Details */}
        <div className="overview-insights-column">
          {/* Selected Body Area Details */}
          <div className="card-body-focus">
            <div className="insight-card-eyebrow">
              <Sparkles size={12} />
              <span>SELECTED BODY AREA: {region.toUpperCase()}</span>
            </div>
            <h4 style={{ margin: "0 0 6px 0", color: "#ffffff", fontSize: "1rem" }}>
              {regionDetails[region].title}
            </h4>
            <div className="focus-metrics-row">
              {regionDetails[region].metrics.map((m) => (
                <div className="focus-metric-pill" key={m.name}>
                  <span>{m.name}</span>
                  <strong>{m.val}</strong>
                  <div style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "2px" }}>
                    {m.usual}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* WHAT CHANGED? */}
          <section className="card-what-changed">
            <div className="insight-card-eyebrow">
              <Info size={12} />
              <span>WHAT CHANGED?</span>
            </div>
            <h3>Differences from Your Usual Levels</h3>
            <ul className="changes-list">
              {meaningfulChanges.map((change, idx) => (
                <li key={idx} className="change-item">
                  <span className="change-dot" />
                  <span>{change}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* WHAT SHOULD I DO? */}
          <section className="card-today-action">
            <div>
              <div className="insight-card-eyebrow">
                <ShieldCheck size={12} />
                <span>WHAT SHOULD I DO?</span>
              </div>
              <div className="action-highlight-box">
                <p>
                  <strong>{nextAction.heading}</strong>
                </p>
                <p style={{ marginTop: "6px", color: "#a5f3fc" }}>
                  {nextAction.step}
                </p>
              </div>
            </div>
            <p className="action-meta-sub">
              Simple interface advice based on existing logic · Not medical diagnosis
            </p>
          </section>
        </div>
      </div>

      {/* 5. HOME FEATURES (SECTION 6 CARDS WITH SIMPLE NAMES & EXACT DESCRIPTIONS) */}
      <section aria-label="Home Features">
        <div className="status-question-eyebrow" style={{ marginBottom: "6px" }}>
          QUICK HEALTH ACTIONS
        </div>
        <div className="feature-cards-grid">
          {/* Today's Health */}
          <div
            className="feature-card"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("heart-oxygen");
            }}
          >
            <div>
              <div className="feature-card-top">
                <div className="feature-card-icon">
                  <Heart size={20} />
                </div>
                <h4 className="feature-card-name">Today's Health</h4>
              </div>
              <p className="feature-card-desc">
                See your current health status and vitals quickly.
              </p>
            </div>
            <span className="feature-card-action">
              Open <ArrowRight size={14} />
            </span>
          </div>

          {/* 3D Body */}
          <div
            className="feature-card"
            onClick={() => {
              window.scrollTo({ top: 300, behavior: "smooth" });
            }}
          >
            <div>
              <div className="feature-card-top">
                <div className="feature-card-icon">
                  <User size={20} />
                </div>
                <h4 className="feature-card-name">3D Body</h4>
              </div>
              <p className="feature-card-desc">
                Explore an interactive astronaut model and select different body areas.
              </p>
            </div>
            <span className="feature-card-action">
              Explore <ArrowRight size={14} />
            </span>
          </div>

          {/* Try a Simulation */}
          <div
            className="feature-card"
            onClick={() => setSimulationModalOpen(true)}
          >
            <div>
              <div className="feature-card-top">
                <div className="feature-card-icon">
                  <Sliders size={20} />
                </div>
                <h4 className="feature-card-name">Try a Simulation</h4>
              </div>
              <p className="feature-card-desc">
                See how simulated health data changes during different mission situations.
              </p>
            </div>
            <span className="feature-card-action">
              Try <ArrowRight size={14} />
            </span>
          </div>

          {/* Your Usual Level */}
          <div
            className="feature-card"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("heart-oxygen");
            }}
          >
            <div>
              <div className="feature-card-top">
                <div className="feature-card-icon">
                  <ShieldCheck size={20} />
                </div>
                <h4 className="feature-card-name">Your Usual Level</h4>
              </div>
              <p className="feature-card-desc">
                Compare today's health with your usual personal baseline.
              </p>
            </div>
            <span className="feature-card-action">
              Compare <ArrowRight size={14} />
            </span>
          </div>

          {/* Health Trends */}
          <div
            className="feature-card"
            onClick={() => {
              setPage("HEALTH");
              setSubpage("heart-oxygen");
            }}
          >
            <div>
              <div className="feature-card-top">
                <div className="feature-card-icon">
                  <TrendingUp size={20} />
                </div>
                <h4 className="feature-card-name">Health Trends</h4>
              </div>
              <p className="feature-card-desc">
                See how your health has changed over recent days.
              </p>
            </div>
            <span className="feature-card-action">
              View <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </section>

      {/* 6. PRIMARY BOTTOM BUTTONS (SECTION 5) */}
      <footer className="overview-bottom-bar">
        <div className="bottom-actions-group">
          <button
            className="btn-bottom-primary"
            onClick={() => setPage("HEALTH")}
          >
            <span>View My Health</span>
            <ChevronRight size={16} />
          </button>

          <button
            className="btn-bottom-outline"
            onClick={() => setSimulationModalOpen(true)}
          >
            {mission.running ? <Pause size={15} /> : <Play size={15} />}
            <span>Try a Simulation</span>
          </button>
        </div>

        <button
          className="btn-bottom-emergency"
          onClick={() => {
            setPage("SPACE");
            setSubpage("emergency-help");
          }}
        >
          <ShieldAlert size={16} />
          <span>Emergency Help</span>
        </button>
      </footer>

      {/* Simulation Modal */}
      {simulationModalOpen && (
        <div
          className="simulation-modal-backdrop"
          onClick={() => setSimulationModalOpen(false)}
        >
          <div
            className="simulation-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="simulation-modal-head">
              <h2>Try a Simulation</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setSimulationModalOpen(false)}
                aria-label="Close simulation"
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ color: "#94a3b8", fontSize: "0.88rem", marginTop: 0 }}>
              See how simulated health data changes during different mission situations.
            </p>
            <Simulation onStart={() => setSimulationModalOpen(false)} />
          </div>
        </div>
      )}

      {/* Daily PDF Report Modal */}
      <ReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
