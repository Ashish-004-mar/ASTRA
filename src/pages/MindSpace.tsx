import { useState, useEffect } from "react";
import {
  Brain,
  Wind,
  Users,
  Target,
  Compass,
  Activity,
  BookOpen,
  Sparkles,
  HeartHandshake,
  CheckCircle2,
  Calendar,
  Smile,
  Zap,
  ArrowRight,
  ShieldCheck,
  ClipboardCheck,
  ChevronRight,
  Info,
} from "lucide-react";
import { useStore } from "../state/store";
import {
  isDemoModeActive,
  setDemoModeActive,
  getActiveDemoScenario,
  setActiveDemoScenario,
  getMentalCheckins,
  getTodayCheckin,
  getRecoveryLogs,
  computePersonalBaseline,
  generateWellnessSuggestions,
  type MentalCheckinEntry,
  type DemoScenarioKey,
} from "../services/mindspaceService";

import MindSpaceOverview from "../components/mindspace/MindSpaceOverview";
import DailyCheckinModal from "../components/mindspace/DailyCheckinModal";
import StressRecoveryStudio from "../components/mindspace/StressRecoveryStudio";
import CrewHarmonySection from "../components/mindspace/CrewHarmonySection";
import FocusReadinessSection from "../components/mindspace/FocusReadinessSection";
import ReflectionJournalSection from "../components/mindspace/ReflectionJournalSection";
import WellnessTrendsSection from "../components/mindspace/WellnessTrendsSection";
import SupportSafetyModal from "../components/mindspace/SupportSafetyModal";
import NasaReferencesModal from "../components/mindspace/NasaReferencesModal";

interface MindSpaceProps {
  subpage?: string | null;
  setSubpage?: (sp: string | null) => void;
}

export type FeelBetterTab =
  | "today"
  | "calm-down"
  | "mood-history"
  | "focus-check"
  | "my-journal"
  | "crew-support"
  | "get-help"
  | "try-demo";

export default function MindSpace({ subpage, setSubpage }: MindSpaceProps) {
  const { setPage } = useStore();

  // Active Tab state synced with subpage
  const [activeTab, setActiveTab] = useState<FeelBetterTab>(() => {
    if (subpage === "recovery" || subpage === "calm-down") return "calm-down";
    if (subpage === "trends" || subpage === "mood-history") return "mood-history";
    if (subpage === "focus" || subpage === "focus-check") return "focus-check";
    if (subpage === "journal" || subpage === "my-journal") return "my-journal";
    if (subpage === "harmony" || subpage === "crew-support") return "crew-support";
    if (subpage === "support" || subpage === "get-help") return "get-help";
    if (subpage === "demo" || subpage === "try-demo") return "try-demo";
    return "today";
  });

  // Sync subpage changes from parent
  useEffect(() => {
    if (subpage) {
      if (subpage === "recovery" || subpage === "calm-down") setActiveTab("calm-down");
      else if (subpage === "trends" || subpage === "mood-history") setActiveTab("mood-history");
      else if (subpage === "focus" || subpage === "focus-check") setActiveTab("focus-check");
      else if (subpage === "journal" || subpage === "my-journal") setActiveTab("my-journal");
      else if (subpage === "harmony" || subpage === "crew-support") setActiveTab("crew-support");
      else if (subpage === "support" || subpage === "get-help") setActiveTab("get-help");
      else if (subpage === "demo" || subpage === "try-demo") setActiveTab("try-demo");
    }
  }, [subpage]);

  const handleTabChange = (tab: FeelBetterTab) => {
    setActiveTab(tab);
    if (setSubpage) {
      setSubpage(tab === "today" ? "feel-better" : tab);
    }
  };

  // Modals state
  const [isCheckinOpen, setIsCheckinOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isReferencesOpen, setIsReferencesOpen] = useState(false);

  // Demo Mode state
  const [isDemo, setIsDemo] = useState(() => isDemoModeActive());
  const [demoScenario, setDemoScenario] = useState<DemoScenarioKey>(() => getActiveDemoScenario());

  const handleScenarioSelect = (scenario: DemoScenarioKey) => {
    setActiveDemoScenario(scenario);
    setDemoScenario(scenario);
    setIsDemo(scenario !== "NONE");
  };

  // Data queries
  const todayCheckin = getTodayCheckin(147);
  const checkins = getMentalCheckins();
  const recoveryLogs = getRecoveryLogs();
  const baseline = computePersonalBaseline(checkins);
  const suggestions = generateWellnessSuggestions(todayCheckin, baseline);

  // Tabs definition with astronaut-friendly human titles and descriptions
  const tabs = [
    {
      id: "today" as FeelBetterTab,
      name: "Today",
      desc: "See how you have been feeling.",
      icon: Smile,
    },
    {
      id: "calm-down" as FeelBetterTab,
      name: "Calm Down",
      desc: "Try simple breathing exercises to feel more relaxed.",
      icon: Wind,
    },
    {
      id: "mood-history" as FeelBetterTab,
      name: "Mood History",
      desc: "See how your mood and stress changed over time.",
      icon: Activity,
    },
    {
      id: "focus-check" as FeelBetterTab,
      name: "Focus Check",
      desc: "Try short activities to check your attention.",
      icon: Target,
    },
    {
      id: "my-journal" as FeelBetterTab,
      name: "My Journal",
      desc: "Write down your thoughts and feelings privately.",
      icon: Compass,
    },
    {
      id: "crew-support" as FeelBetterTab,
      name: "Crew Support",
      desc: "Find ways to communicate and support your crew.",
      icon: Users,
    },
    {
      id: "get-help" as FeelBetterTab,
      name: "Get Help",
      desc: "Find support options when you need assistance.",
      icon: HeartHandshake,
    },
    {
      id: "try-demo" as FeelBetterTab,
      name: "Try a Demo",
      desc: "Explore example situations using simulated information.",
      icon: Sparkles,
    },
  ];

  return (
    <div className="mindspace-page-root">
      {/* 1. TOP HEADER */}
      <div className="mindspace-header-bar" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px", marginBottom: "18px" }}>
        <div className="mindspace-title-group">
          <div className="eyebrow">
            HEALTH <span>/</span> FEEL BETTER
          </div>
          <h1 style={{ margin: "4px 0", fontSize: "1.75rem", color: "#ffffff" }}>Feel Better</h1>
          <p className="mindspace-sub" style={{ margin: 0, color: "#94a3b8", fontSize: "0.95rem" }}>
            Check how you feel, manage stress, and take care of your mind.
          </p>
        </div>

        <div className="mindspace-header-actions" style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {/* Discrete NASA references link */}
          <button
            type="button"
            className="button outline small-btn"
            onClick={() => setIsReferencesOpen(true)}
            title="View NASA Human Research Program references"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <BookOpen size={14} /> Official NASA References
          </button>
        </div>
      </div>

      {/* 2. SUB-SECTION NAVIGATION STRIP */}
      <nav className="section-tab-strip" aria-label="Feel Better Features" style={{ marginBottom: "20px" }}>
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`section-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => handleTabChange(t.id)}
              title={t.desc}
            >
              <Icon size={16} />
              <span>{t.name}</span>
            </button>
          );
        })}
      </nav>

      {/* 3. TAB VIEWS */}
      {/* VIEW A: TODAY (REDESIGNED FEEL BETTER SCREEN) */}
      {activeTab === "today" && (
        <section aria-label="Today Wellness Overview">
          {/* A1. CURRENT WELLNESS SUMMARY CARD */}
          <div
            className="panel text-panel"
            style={{
              padding: "20px 24px",
              marginBottom: "20px",
              background: "rgba(10, 24, 34, 0.85)",
              border: "1px solid rgba(0, 240, 255, 0.25)",
              borderRadius: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
              <div className="eyebrow" style={{ color: "#00f0ff" }}>CURRENT WELLNESS SUMMARY</div>
              <span className="data-badge-simulated" style={{ fontSize: "0.75rem", padding: "4px 10px", borderRadius: "6px" }}>
                <Info size={12} /> SIMULATED WELLNESS DATA
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "14px",
                marginBottom: "20px",
              }}
            >
              {/* Mood */}
              <div style={{ padding: "14px", background: "rgba(14, 165, 233, 0.08)", borderRadius: "8px", border: "1px solid rgba(14, 165, 233, 0.2)" }}>
                <div style={{ fontSize: "0.8rem", color: "#8da4ae", textTransform: "uppercase", letterSpacing: "0.05em" }}>Mood</div>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#ffffff", marginTop: "4px", textTransform: "capitalize" }}>
                  {todayCheckin?.mood || "Good"}
                </div>
                <small style={{ color: "#64748b" }}>Self-reported feeling</small>
              </div>

              {/* Stress */}
              <div style={{ padding: "14px", background: "rgba(52, 211, 153, 0.08)", borderRadius: "8px", border: "1px solid rgba(52, 211, 153, 0.2)" }}>
                <div style={{ fontSize: "0.8rem", color: "#8da4ae", textTransform: "uppercase", letterSpacing: "0.05em" }}>Stress</div>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#34d399", marginTop: "4px" }}>
                  {todayCheckin ? (todayCheckin.stress <= 3 ? "Low" : todayCheckin.stress <= 6 ? "Medium" : "Elevated") : "Low"}
                </div>
                <small style={{ color: "#64748b" }}>{todayCheckin ? `${todayCheckin.stress}/10 perceived level` : "Relaxed baseline"}</small>
              </div>

              {/* Energy */}
              <div style={{ padding: "14px", background: "rgba(251, 146, 60, 0.08)", borderRadius: "8px", border: "1px solid rgba(251, 146, 60, 0.2)" }}>
                <div style={{ fontSize: "0.8rem", color: "#8da4ae", textTransform: "uppercase", letterSpacing: "0.05em" }}>Energy</div>
                <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#fb923c", marginTop: "4px", textTransform: "capitalize" }}>
                  {todayCheckin?.energy || "Normal"}
                </div>
                <small style={{ color: "#64748b" }}>Physical & mental readiness</small>
              </div>
            </div>

            {/* A2. TWO PROMINENT PRIMARY ACTION BUTTONS */}
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                className="button primary"
                onClick={() => setPage("HOW I FEEL")}
                style={{
                  minHeight: "48px",
                  padding: "0 22px",
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <ClipboardCheck size={18} /> Check How I Feel
              </button>

              <button
                type="button"
                className="button outline"
                onClick={() => handleTabChange("calm-down")}
                style={{
                  minHeight: "48px",
                  padding: "0 22px",
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  borderColor: "#00f0ff",
                  color: "#00f0ff",
                }}
              >
                <Wind size={18} /> Calm Down
              </button>
            </div>
          </div>

          {/* A3. CLEAN SECONDARY TOOLS SECTION */}
          <div className="panel text-panel" style={{ padding: "20px 24px", borderRadius: "12px" }}>
            <div className="eyebrow" style={{ marginBottom: "12px" }}>MORE WELLNESS TOOLS</div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "14px",
              }}
            >
              {/* Mood History */}
              <button
                type="button"
                onClick={() => handleTabChange("mood-history")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "16px",
                  borderRadius: "10px",
                  background: "rgba(14, 25, 33, 0.7)",
                  border: "1px solid rgba(151, 189, 196, 0.2)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <Activity size={22} style={{ color: "#00f0ff", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <strong style={{ fontSize: "1rem", display: "block" }}>Mood History</strong>
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block", marginTop: "3px" }}>
                    See how your mood and stress changed over time.
                  </span>
                </div>
              </button>

              {/* Focus Check */}
              <button
                type="button"
                onClick={() => handleTabChange("focus-check")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "16px",
                  borderRadius: "10px",
                  background: "rgba(14, 25, 33, 0.7)",
                  border: "1px solid rgba(151, 189, 196, 0.2)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <Target size={22} style={{ color: "#38bdf8", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <strong style={{ fontSize: "1rem", display: "block" }}>Focus Check</strong>
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block", marginTop: "3px" }}>
                    Try short activities to check your attention.
                  </span>
                </div>
              </button>

              {/* My Journal */}
              <button
                type="button"
                onClick={() => handleTabChange("my-journal")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "16px",
                  borderRadius: "10px",
                  background: "rgba(14, 25, 33, 0.7)",
                  border: "1px solid rgba(151, 189, 196, 0.2)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <Compass size={22} style={{ color: "#34d399", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <strong style={{ fontSize: "1rem", display: "block" }}>My Journal</strong>
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block", marginTop: "3px" }}>
                    Write down your thoughts and feelings privately.
                  </span>
                </div>
              </button>

              {/* Crew Support */}
              <button
                type="button"
                onClick={() => handleTabChange("crew-support")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "16px",
                  borderRadius: "10px",
                  background: "rgba(14, 25, 33, 0.7)",
                  border: "1px solid rgba(151, 189, 196, 0.2)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <Users size={22} style={{ color: "#a78bfa", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <strong style={{ fontSize: "1rem", display: "block" }}>Crew Support</strong>
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block", marginTop: "3px" }}>
                    Find ways to communicate and support your crew.
                  </span>
                </div>
              </button>

              {/* Get Help */}
              <button
                type="button"
                onClick={() => setIsSupportOpen(true)}
                className="action-card-btn"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "16px",
                  borderRadius: "10px",
                  background: "rgba(14, 25, 33, 0.7)",
                  border: "1px solid rgba(151, 189, 196, 0.2)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <HeartHandshake size={22} style={{ color: "#f472b6", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <strong style={{ fontSize: "1rem", display: "block" }}>Get Help</strong>
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block", marginTop: "3px" }}>
                    Find support options when you need assistance.
                  </span>
                </div>
              </button>

              {/* Try a Demo */}
              <button
                type="button"
                onClick={() => handleTabChange("try-demo")}
                className="action-card-btn"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  padding: "16px",
                  borderRadius: "10px",
                  background: "rgba(14, 25, 33, 0.7)",
                  border: "1px solid rgba(151, 189, 196, 0.2)",
                  color: "#ffffff",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <Sparkles size={22} style={{ color: "#fbbf24", flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <strong style={{ fontSize: "1rem", display: "block" }}>Try a Demo</strong>
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8", display: "block", marginTop: "3px" }}>
                    Explore example situations using simulated information.
                  </span>
                </div>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* VIEW B: CALM DOWN (STRESS RECOVERY STUDIO) */}
      {activeTab === "calm-down" && (
        <StressRecoveryStudio
          onSessionLogged={() => {
            // refresh
          }}
        />
      )}

      {/* VIEW C: MOOD HISTORY (WELLNESS TRENDS) */}
      {activeTab === "mood-history" && <WellnessTrendsSection isDemoMode={isDemo} />}

      {/* VIEW D: FOCUS CHECK */}
      {activeTab === "focus-check" && <FocusReadinessSection />}

      {/* VIEW E: MY JOURNAL */}
      {activeTab === "my-journal" && <ReflectionJournalSection />}

      {/* VIEW F: CREW SUPPORT */}
      {activeTab === "crew-support" && <CrewHarmonySection />}

      {/* VIEW G: GET HELP */}
      {activeTab === "get-help" && (
        <section aria-label="Get Help & Crew Support">
          <div className="panel text-panel" style={{ padding: "24px", borderRadius: "12px" }}>
            <div className="eyebrow">CONFIDENTIAL ASSISTANCE</div>
            <h2 style={{ fontSize: "1.4rem", color: "#ffffff", margin: "6px 0 10px 0" }}>Get Help</h2>
            <p style={{ color: "#94a3b8", lineHeight: 1.6, maxWidth: "700px" }}>
              Spaceflight can be demanding. When you need assistance, several confidential support options are available at any time.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginTop: "20px" }}>
              <div style={{ padding: "18px", background: "rgba(14, 25, 33, 0.7)", border: "1px solid rgba(0, 240, 255, 0.2)", borderRadius: "10px" }}>
                <h4 style={{ color: "#00f0ff", margin: "0 0 6px 0" }}>Flight Surgeon Consultation</h4>
                <p style={{ color: "#94a3b8", fontSize: "0.88rem", margin: "0 0 12px 0" }}>
                  Schedule a private, scheduled or unscheduled consultation with the mission flight surgeon via secure audio or text downlink.
                </p>
                <button type="button" className="button outline small-btn" onClick={() => setIsSupportOpen(true)}>
                  Open Protocol Details
                </button>
              </div>

              <div style={{ padding: "18px", background: "rgba(14, 25, 33, 0.7)", border: "1px solid rgba(52, 211, 153, 0.2)", borderRadius: "10px" }}>
                <h4 style={{ color: "#34d399", margin: "0 0 6px 0" }}>Crew Care &amp; Peer Support</h4>
                <p style={{ color: "#94a3b8", fontSize: "0.88rem", margin: "0 0 12px 0" }}>
                  Connect with your designated crew support lead or talk through mission challenges in a private 1-on-1 space.
                </p>
                <button type="button" className="button outline small-btn" onClick={() => handleTabChange("crew-support")}>
                  Open Crew Support
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* VIEW H: TRY A DEMO */}
      {activeTab === "try-demo" && (
        <section aria-label="Try a Demo Scenario">
          <div className="panel text-panel" style={{ padding: "24px", borderRadius: "12px" }}>
            <div className="eyebrow">SIMULATED DEMONSTRATION</div>
            <h2 style={{ fontSize: "1.4rem", color: "#ffffff", margin: "6px 0 10px 0" }}>Try a Demo</h2>
            <p style={{ color: "#94a3b8", lineHeight: 1.6, maxWidth: "700px" }}>
              Explore example mission situations using simulated data to see how ASTRA detects stress, changes in mood, and offers support.
            </p>

            <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "12px", maxWidth: "560px" }}>
              <label style={{ fontSize: "0.85rem", color: "#8da4ae", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Choose an Example Scenario:
              </label>
              <select
                value={demoScenario}
                onChange={(e) => handleScenarioSelect(e.target.value as DemoScenarioKey)}
                className="scenario-select-dropdown"
                style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: "#0c1b24",
                  border: "1px solid rgba(0, 240, 255, 0.3)",
                  color: "#ffffff",
                  fontSize: "0.95rem",
                }}
              >
                <option value="NONE">Realistic User Data (Local Default)</option>
                <option value="NORMAL">Scenario A: Normal Flight (Demo)</option>
                <option value="ELEVATED_STRESS">Scenario B: Elevated Stress (Demo)</option>
                <option value="CREW_CONFLICT">Scenario C: Crew Conflict (Demo)</option>
                <option value="FATIGUE">Scenario D: Fatigue & Focus (Demo)</option>
              </select>

              <div style={{ marginTop: "10px" }}>
                <button
                  type="button"
                  className="button primary small-btn"
                  onClick={() => handleTabChange("today")}
                >
                  Apply &amp; Return to Today
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Modals */}
      <DailyCheckinModal
        isOpen={isCheckinOpen}
        onClose={() => setIsCheckinOpen(false)}
        onComplete={() => {
          setIsCheckinOpen(false);
        }}
        initialEntry={todayCheckin}
        missionDay={147}
      />

      <SupportSafetyModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />

      <NasaReferencesModal
        isOpen={isReferencesOpen}
        onClose={() => setIsReferencesOpen(false)}
      />
    </div>
  );
}
