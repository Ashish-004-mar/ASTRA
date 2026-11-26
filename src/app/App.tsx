import { lazy, Suspense, useEffect, useState } from "react";
import {
  Home,
  Heart,
  Orbit,
  Smile,
  Settings as SettingsIcon,
  ArrowUpRight,
  Radio,
  ChevronRight,
  VolumeX,
  BookOpen,
  Github,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useStore } from "../state/store";
import Overview from "../pages/Overview";
import MyHealthPage from "../pages/MyHealthPage";
import SpaceSafetyPage from "../pages/SpaceSafetyPage";
import DailyCheckinPage from "../pages/DailyCheckinPage";
import SettingsPage from "../pages/SettingsPage";
import CinematicLanding from "../components/landing/CinematicLanding";
import NasaSourcesPage from "../pages/NasaSourcesPage";
import AstraVoicePanel from "../voice/AstraVoicePanel";
import { audioAlertService, type ActiveAlert } from "../services/audioAlertService";

const Background = lazy(() =>
  import("../three/Scene").then((m) => ({ default: m.SpaceBackground })),
);

// Sleek 5 Primary Navigation Items
const nav = [
  { name: "HOME", icon: Home },
  { name: "HEALTH", icon: Heart },
  { name: "SPACE", icon: Orbit },
  { name: "HOW I FEEL", icon: Smile },
  { name: "SETTINGS", icon: SettingsIcon },
];

const pageDescriptions: Record<
  string,
  { eyebrow: string; title: string; subtitle: string }
> = {
  HOME: {
    eyebrow: "YOUR HEALTH TODAY",
    title: "See your health today.",
    subtitle: "A clear view of your health. A little more peace of mind.",
  },
  HEALTH: {
    eyebrow: "BODY & HEALTH SIGNALS",
    title: "Check your health.",
    subtitle: "Check your heart rate, sleep hours, exercise, food, water, and body scans.",
  },
  SPACE: {
    eyebrow: "SURROUNDINGS & SAFETY",
    title: "Check conditions around you.",
    subtitle: "Check space weather, radiation, cabin air, emergency guidance, and offline tools.",
  },
  "HOW I FEEL": {
    eyebrow: "DAILY WELLNESS CHECK",
    title: "Tell ASTRA how you feel.",
    subtitle: "Take a minute. Record how you feel today and download health reports.",
  },
  SETTINGS: {
    eyebrow: "APP PREFERENCES",
    title: "Change your app settings.",
    subtitle: "Configure display preferences, explore NASA research references, and manage saved data.",
  },
};

export default function App() {
  const { entered, enter, page, setPage, subpage, setSubpage, mission, tick, reduced } =
    useStore();

  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const [isSirenSounding, setIsSirenSounding] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [viewNasaSources, setViewNasaSources] = useState(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase();
      return (
        hash.startsWith("nasa-sources") ||
        hash.startsWith("nasa") ||
        hash.startsWith("sources")
      );
    }
    return false;
  });

  useEffect(() => {
    return audioAlertService.subscribe((alerts, sounding) => {
      setActiveAlerts(alerts);
      setIsSirenSounding(sounding);
    });
  }, []);

  // Sync hash routing for backward compatibility, direct links, and browser navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase();
      if (!hash) {
        setViewNasaSources(false);
        return;
      }

      if (
        hash.startsWith("nasa-sources") ||
        hash.startsWith("nasa") ||
        hash.startsWith("sources")
      ) {
        setViewNasaSources(true);
        return;
      }
      setViewNasaSources(false);

      if (hash.startsWith("home") || hash.startsWith("overview")) {
        setPage("HOME");
        const parts = hash.split("/");
        if (parts[1]) setSubpage(parts[1]);
      } else if (
        hash.startsWith("health") ||
        hash.startsWith("my-health") ||
        hash.startsWith("myhealth")
      ) {
        setPage("HEALTH");
        const parts = hash.split("/");
        if (parts[1]) setSubpage(parts[1]);
      } else if (hash.startsWith("nutrition")) {
        // Legacy Nutrition -> HEALTH / food
        setPage("HEALTH");
        setSubpage("food");
      } else if (
        hash.startsWith("camera-tracking") ||
        hash.startsWith("camera") ||
        hash.startsWith("tracking")
      ) {
        // Legacy Camera Tracking -> HEALTH / body-scan
        setPage("HEALTH");
        setSubpage("body-scan");
      } else if (hash.startsWith("mindspace") || hash.startsWith("mind")) {
        // Legacy MindSpace -> HEALTH / feel-better
        setPage("HEALTH");
        setSubpage("feel-better");
      } else if (
        hash.startsWith("space") ||
        hash.startsWith("space-safety")
      ) {
        setPage("SPACE");
        const parts = hash.split("/");
        if (parts[1]) setSubpage(parts[1]);
      } else if (
        hash.startsWith("missioncare") ||
        hash.startsWith("care") ||
        hash.startsWith("emergency")
      ) {
        // Legacy MissionCare -> SPACE / emergency-help
        setPage("SPACE");
        setSubpage("emergency-help");
      } else if (
        hash.startsWith("how-i-feel") ||
        hash.startsWith("howifeel") ||
        hash.startsWith("daily-check-in") ||
        hash.startsWith("check-in") ||
        hash.startsWith("checkin")
      ) {
        setPage("HOW I FEEL");
        const parts = hash.split("/");
        if (parts[1]) setSubpage(parts[1]);
      } else if (hash.startsWith("settings")) {
        setPage("SETTINGS");
        const parts = hash.split("/");
        if (parts[1]) setSubpage(parts[1]);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    if (window.location.hash) {
      handleHashChange();
    }
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [setPage, setSubpage]);

  // Keep URL hash updated when page/subpage changes
  useEffect(() => {
    if (!entered || viewNasaSources) return;
    const pageSlug = page.toLowerCase().replace(/\s+/g, "-");
    const targetHash = subpage ? `#/${pageSlug}/${subpage}` : `#/${pageSlug}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash);
    }
  }, [page, subpage, entered, viewNasaSources]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setMobileNavOpen(false);
  }, [page, subpage, entered, viewNasaSources]);

  useEffect(() => {
    if (entered)
      document
        .querySelector<HTMLElement>("main.main")
        ?.focus({ preventScroll: true });
  }, [entered]);

  useEffect(() => {
    if (!mission.running) return;
    const id = setInterval(() => tick(), 2000);
    return () => clearInterval(id);
  }, [mission.running, tick]);

  // Normalized active page name across legacy and new values
  const activeNormalizedPage = (() => {
    if (page === "HOME" || page === "Overview") return "HOME";
    if (
      page === "HEALTH" ||
      page === "My Health" ||
      page === "Nutrition" ||
      page === "Camera Tracking" ||
      page === "MindSpace"
    ) {
      return "HEALTH";
    }
    if (page === "SPACE" || page === "Space & Safety" || page === "Space" || page === "MissionCare") {
      return "SPACE";
    }
    if (page === "HOW I FEEL" || page === "Daily Check-in" || page === "Check-in") {
      return "HOW I FEEL";
    }
    if (page === "SETTINGS" || page === "Settings") {
      return "SETTINGS";
    }
    return "HOME";
  })();

  const headerInfo = pageDescriptions[activeNormalizedPage] || pageDescriptions["HOME"];

  return (
    <div
      className={`app ${reduced ? "reduced" : ""} ${entered ? "mission-arrival" : ""}`}
    >
      {entered && !viewNasaSources && (
        <Suspense fallback={null}>
          <Background large={activeNormalizedPage === "SPACE"} />
        </Suspense>
      )}

      {viewNasaSources ? (
        <NasaSourcesPage
          onBack={() => {
            setViewNasaSources(false);
            if (window.location.hash.includes("nasa") || window.location.hash.includes("sources")) {
              window.location.hash = entered ? "#/home" : "";
            }
          }}
          onEnterApp={() => {
            setViewNasaSources(false);
            enter();
            setPage("HOME");
            window.location.hash = "#/home";
          }}
        />
      ) : !entered ? (
        <CinematicLanding
          onEnter={enter}
          reducedMotion={false}
          onExploreNasaSources={() => {
            setViewNasaSources(true);
            window.location.hash = "#/nasa-sources";
          }}
        />
      ) : (
        <>
          {/* MOBILE TOP BAR (VIEWPORT < 768px) */}
          <header className="mobile-top-bar" aria-label="Mobile navigation header">
            <button
              type="button"
              className="mobile-hamburger-btn"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <button
              type="button"
              className="mobile-brand-btn"
              onClick={() => {
                setPage("HOME");
                setMobileNavOpen(false);
              }}
              aria-label="ASTRA home"
            >
              <span className="brand-symbol">✳</span>
              <span className="brand-name">ASTRA</span>
              <span className="mobile-page-pill">{activeNormalizedPage}</span>
            </button>

            <div className="mobile-top-status">
              <span className="mobile-status-dot" title="100% Offline Active" />
              <span className="mobile-day-label">D{mission.day}</span>
            </div>
          </header>

          {/* MOBILE DRAWER MODAL OVERLAY (< 768px) */}
          {mobileNavOpen && (
            <>
              <div
                className="mobile-drawer-overlay"
                onClick={() => setMobileNavOpen(false)}
                aria-hidden="true"
              />
              <aside className="mobile-drawer-sheet" aria-label="Mobile navigation menu">
                <div className="mobile-drawer-header">
                  <div className="brand">
                    ✳ <span>ASTRA</span>
                  </div>
                  <button
                    type="button"
                    className="mobile-drawer-close"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close menu"
                  >
                    <X size={20} />
                  </button>
                </div>
                <span className="sidebar-label">ASTRONAUT HEALTH MONITOR</span>

                <nav className="mobile-drawer-nav" aria-label="Mobile main navigation">
                  {nav.map(({ name, icon: Icon }) => {
                    const isCurrent = activeNormalizedPage === name;
                    return (
                      <button
                        key={name}
                        className={`mobile-drawer-link ${isCurrent ? "active" : ""}`}
                        onClick={() => {
                          setPage(name);
                          setMobileNavOpen(false);
                        }}
                        aria-current={isCurrent ? "page" : undefined}
                      >
                        <Icon size={18} className="nav-icon" />
                        <span className="mobile-drawer-link-title">{name}</span>
                        {isCurrent && <ChevronRight className="nav-chevron" size={15} />}
                      </button>
                    );
                  })}
                </nav>

                <div className="mobile-drawer-footer">
                  <div className="connection">
                    <i className="dot" /> 100% OFFLINE ACTIVE
                  </div>
                  <button
                    type="button"
                    className="nasa-sidebar-link"
                    onClick={() => {
                      setViewNasaSources(true);
                      setMobileNavOpen(false);
                      window.location.hash = "#/nasa-sources";
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "11px",
                      color: "#00f0ff",
                      background: "rgba(0, 240, 255, 0.08)",
                      border: "1px solid rgba(0, 240, 255, 0.25)",
                      borderRadius: "6px",
                      padding: "10px 12px",
                      cursor: "pointer",
                      marginTop: "12px",
                      width: "100%",
                      justifyContent: "center",
                      minHeight: "44px",
                    }}
                  >
                    <BookOpen size={14} />
                    <span>NASA DATA USED</span>
                  </button>

                  <a
                    href="https://github.com/Ashish-004-mar/astra-astronaut-health-monitor"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nasa-sidebar-link"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "11px",
                      color: "#8cb4ff",
                      background: "rgba(88, 166, 255, 0.08)",
                      border: "1px solid rgba(88, 166, 255, 0.25)",
                      borderRadius: "6px",
                      padding: "10px 12px",
                      cursor: "pointer",
                      marginTop: "8px",
                      width: "100%",
                      justifyContent: "center",
                      textDecoration: "none",
                      minHeight: "44px",
                    }}
                  >
                    <Github size={14} />
                    <span>GITHUB REPO</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </aside>
            </>
          )}

          {/* SIMPLIFIED 5-SECTION SIDEBAR (TABLET & DESKTOP: >= 768px) */}
          <aside className="sidebar">
            <button
              className="brand"
              onClick={() => setPage("HOME")}
              aria-label="ASTRA home"
            >
              ✳ <span>ASTRA</span>
            </button>
            <span className="sidebar-label">ASTRONAUT HEALTH MONITOR</span>

            <nav aria-label="Main navigation">
              {nav.map(({ name, icon: Icon }) => {
                const isCurrent = activeNormalizedPage === name;
                return (
                  <button
                    key={name}
                    onClick={() => setPage(name)}
                    aria-current={isCurrent ? "page" : undefined}
                  >
                    <Icon size={16} className="nav-icon" />
                    <span className="nav-item-title">{name}</span>
                    {isCurrent && (
                      <ChevronRight className="nav-chevron" size={13} />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="sidebar-bottom">
              <div className="connection">
                <i className="dot" /> 100% OFFLINE ACTIVE
              </div>
              <p>
                Your health.
                <br />
                Your mission.
              </p>
              <div className="crew">
                <div className="avatar">AC</div>
                <div>
                  ASTRA Crew<small>MISSION SPECIALIST</small>
                </div>
              </div>
              <small>
                PROTOTYPE V1.0 <ArrowUpRight size={11} />
              </small>

              <button
                type="button"
                className="nasa-sidebar-link"
                onClick={() => {
                  setViewNasaSources(true);
                  window.location.hash = "#/nasa-sources";
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "10px",
                  color: "#00f0ff",
                  background: "rgba(0, 240, 255, 0.08)",
                  border: "1px solid rgba(0, 240, 255, 0.25)",
                  borderRadius: "6px",
                  padding: "5px 10px",
                  cursor: "pointer",
                  marginTop: "8px",
                  width: "100%",
                  justifyContent: "center",
                }}
                title="View official NASA research and data sources used in ASTRA"
              >
                <BookOpen size={12} />
                <span>NASA DATA USED</span>
              </button>

              <a
                href="https://github.com/Ashish-004-mar/astra-astronaut-health-monitor"
                target="_blank"
                rel="noopener noreferrer"
                className="nasa-sidebar-link"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "10px",
                  color: "#8cb4ff",
                  background: "rgba(88, 166, 255, 0.08)",
                  border: "1px solid rgba(88, 166, 255, 0.25)",
                  borderRadius: "6px",
                  padding: "5px 10px",
                  cursor: "pointer",
                  marginTop: "6px",
                  width: "100%",
                  justifyContent: "center",
                  textDecoration: "none",
                }}
                title="Open official ASTRA GitHub repository"
              >
                <Github size={12} />
                <span>GITHUB REPO</span>
                <ExternalLink size={10} />
              </a>
            </div>
          </aside>

          {/* MAIN FLIGHT DECK */}
          <main className="main" tabIndex={-1}>
            {isSirenSounding && (
              <div className="global-siren-alert-banner">
                <div className="siren-banner-inner">
                  <span className="pulse-siren-dot" />
                  <span className="siren-banner-text">
                    🚨 <strong>AUDIBLE ALARM ACTIVE:</strong> {activeAlerts[0]?.title || "HAZARD ACTIVE"}
                  </span>
                  <button
                    className="button primary small-btn silence-banner-btn"
                    onClick={() => audioAlertService.silenceAlarm()}
                    title="Silence audible alarm siren"
                  >
                    <VolumeX size={14} /> SILENCE ALARM
                  </button>
                </div>
              </div>
            )}

            {/* TOP BAR */}
            <header className="topbar">
              <div className="breadcrumb">
                ASTRA <span>/</span>{" "}
                <strong>{activeNormalizedPage}</strong>
                {subpage && (
                  <>
                    {" "}
                    <span>/</span>{" "}
                    <strong style={{ color: "#76dfcb" }}>
                      {subpage.replace(/^(hazard-|subpage-)/, "").replace(/-/g, " ").toUpperCase()}
                    </strong>
                  </>
                )}
              </div>
              <div className="mission-clock">
                <Radio size={13} />
                <span>
                  MISSION DAY <strong>{mission.day}</strong>
                </span>
                <span className="clock-time">
                  {String(mission.hour % 24).padStart(2, "0")}:00{" "}
                  <small>VIRTUAL UTC</small>
                </span>
              </div>
            </header>

            {/* PAGE HEADING */}
            <div className="page-heading">
              <div>
                <div className="eyebrow">{headerInfo.eyebrow}</div>
                <h1>{headerInfo.title}</h1>
                <p>{headerInfo.subtitle}</p>
              </div>
              <span className="mission-badge">
                <i className="dot" />{" "}
                {mission.running ? "SIMULATION RUNNING" : "MISSION DEMO"}{" "}
                <span> / 0147</span>
              </span>
            </div>

            {/* PAGE CONTENT ROUTER */}
            {activeNormalizedPage === "HOME" ? (
              <Overview />
            ) : activeNormalizedPage === "HEALTH" ? (
              <MyHealthPage />
            ) : activeNormalizedPage === "SPACE" ? (
              <SpaceSafetyPage />
            ) : activeNormalizedPage === "HOW I FEEL" ? (
              <DailyCheckinPage />
            ) : (
              <SettingsPage onOpenNasaSources={() => setViewNasaSources(true)} />
            )}

            <footer className="app-footer">
              <span>ASTRA · KNOW YOUR HEALTH. STAY MISSION-READY.</span>
              <span>PROTOTYPE · NOT A MEDICAL DEVICE</span>
            </footer>
          </main>

          {/* MOBILE BOTTOM NAVIGATION DOCK (< 768px) */}
          <nav className="mobile-bottom-dock" aria-label="Mobile quick navigation dock">
            {nav.map(({ name, icon: Icon }) => {
              const isCurrent = activeNormalizedPage === name;
              const shortLabel = name === "HOW I FEEL" ? "FEEL" : name;
              return (
                <button
                  key={name}
                  type="button"
                  className={`mobile-dock-btn ${isCurrent ? "active" : ""}`}
                  onClick={() => {
                    setPage(name);
                    setMobileNavOpen(false);
                  }}
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={name}
                >
                  <Icon size={18} className="dock-icon" />
                  <span className="dock-label">{shortLabel}</span>
                  {isCurrent && <span className="dock-active-pill" />}
                </button>
              );
            })}
          </nav>

          {/* OPTIONAL OFFLINE VOICE ASSISTANT LAUNCHER */}
          <AstraVoicePanel />
        </>
      )}
    </div>
  );
}
