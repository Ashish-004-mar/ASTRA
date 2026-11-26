import { useState } from "react";
import {
  Mic,
  BookOpen,
  Sliders,
  Database,
  ExternalLink,
  Radio,
  RotateCcw,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Info,
} from "lucide-react";
import { useStore } from "../state/store";
import OfflineReadinessSubpage from "./subpages/OfflineReadinessSubpage";

interface Props {
  onOpenNasaSources?: () => void;
}

export type SettingsFeatureKey =
  | "overview"
  | "voice-assistant"
  | "nasa-references"
  | "app-settings"
  | "my-data";

export default function SettingsPage({ onOpenNasaSources }: Props) {
  const { quality, reduced, settings, reset, clear, subpage, setSubpage, setPage } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  // Active feature tab
  const activeFeature: SettingsFeatureKey = (() => {
    if (subpage === "voice-assistant" || subpage === "voice") return "voice-assistant";
    if (subpage === "nasa-references" || subpage === "nasa") return "nasa-references";
    if (subpage === "app-settings" || subpage === "display") return "app-settings";
    if (subpage === "my-data" || subpage === "data") return "my-data";
    return "overview";
  })();

  const selectFeature = (key: SettingsFeatureKey) => {
    setSubpage(key === "overview" ? null : key);
  };

  // If subpage is offline-readiness, render dedicated console
  if (subpage === "offline-readiness") {
    return <OfflineReadinessSubpage onBack={() => setSubpage(null)} />;
  }

  const settingsFeatures = [
    {
      id: "voice-assistant",
      name: "Voice Assistant",
      desc: "Ask simple questions and hear helpful answers from saved information.",
      icon: Mic,
    },
    {
      id: "nasa-references",
      name: "NASA References",
      desc: "Explore official NASA research and sources supporting ASTRA's health features.",
      icon: BookOpen,
    },
    {
      id: "app-settings",
      name: "App Settings",
      desc: "Change display, animation, and other settings to suit your needs.",
      icon: Sliders,
    },
    {
      id: "my-data",
      name: "My Data",
      desc: "View and manage health information saved locally on your device.",
      icon: Database,
    },
  ];

  return (
    <div className="settings-page-container">
      {/* 0. BACK TO HOME BUTTON */}
      <div className="back-button-bar" style={{ marginBottom: "16px" }}>
        <button className="back-btn" onClick={() => setPage("HOME")} aria-label="Back to Home">
          <ArrowLeft size={16} /> Back to Home
        </button>
        <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
          Return to the ASTRA flight deck home screen.
        </span>
      </div>

      {/* 1. TOP TAB NAVIGATION BAR */}
      <nav className="section-tab-strip" aria-label="Settings Features">
        <button
          type="button"
          className={`section-tab-btn ${activeFeature === "overview" ? "active" : ""}`}
          onClick={() => selectFeature("overview")}
        >
          <Sliders size={16} />
          <span>All Settings</span>
        </button>

        {settingsFeatures.map((f) => {
          const Icon = f.icon;
          const isActive = activeFeature === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={`section-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => selectFeature(f.id as SettingsFeatureKey)}
            >
              <Icon size={16} />
              <span>{f.name}</span>
            </button>
          );
        })}
      </nav>

      {/* 2. OVERVIEW VIEW: SHOW ALL 4 SETTINGS CARDS & DETAILED PANELS */}
      {activeFeature === "overview" && (
        <div className="settings-grid">
          {/* Voice Assistant */}
          <section className="panel text-panel">
            <div className="eyebrow">SAVED INFORMATION &amp; VOICE</div>
            <h2 style={{ fontSize: "1.25rem", color: "#ffffff", margin: "4px 0 6px 0" }}>
              Voice Assistant
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.45, margin: "0 0 14px 0" }}>
              Ask simple questions and hear helpful answers from saved information.
            </p>

            <div className="setting-row">
              <span>
                Knowledge Base Status
                <small style={{ display: "block", color: "#82949e", fontSize: "0.8rem" }}>
                  160 Curated Q&amp;As saved locally in browser memory
                </small>
              </span>
              <span className="data-badge-live">100% OFFLINE</span>
            </div>

            <div className="setting-row">
              <span>
                Supported Languages
                <small style={{ display: "block", color: "#82949e", fontSize: "0.8rem" }}>
                  Bilingual English &amp; Hindi speech matching
                </small>
              </span>
              <span className="tag">EN / हिन्दी</span>
            </div>

            <p style={{ marginTop: "12px", fontSize: "0.82rem", color: "#8da4ae" }}>
              Voice assistant is always available via the floating button on the bottom right. Voice use is optional and never required.
            </p>
          </section>

          {/* NASA References */}
          <section className="panel text-panel">
            <div className="eyebrow">RESEARCH PROVENANCE</div>
            <h2 style={{ fontSize: "1.25rem", color: "#ffffff", margin: "4px 0 6px 0" }}>
              NASA References
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.45, margin: "0 0 14px 0" }}>
              Explore official NASA research and sources supporting ASTRA's health features.
            </p>

            <button
              type="button"
              className="button primary"
              onClick={() => {
                if (onOpenNasaSources) {
                  onOpenNasaSources();
                } else {
                  window.location.hash = "#/nasa-sources";
                }
              }}
              style={{ width: "100%", justifyContent: "center" }}
            >
              <BookOpen size={15} /> OPEN NASA RESEARCH &amp; DATA USED
            </button>

            <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <a
                href="https://humanresearchroadmap.nasa.gov/Evidence/"
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: "0.82rem", color: "#00f0ff", display: "inline-flex", alignItems: "center", gap: "5px" }}
              >
                NASA Human Research Roadmap (HRR) Evidence Library <ExternalLink size={12} />
              </a>
              <a
                href="https://www.nasa.gov/hrp/hazards/"
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: "0.82rem", color: "#00f0ff", display: "inline-flex", alignItems: "center", gap: "5px" }}
              >
                NASA 5 Human Spaceflight Hazards Overview <ExternalLink size={12} />
              </a>
            </div>
          </section>

          {/* App Settings */}
          <section className="panel text-panel">
            <div className="eyebrow">DISPLAY &amp; MOTION</div>
            <h2 style={{ fontSize: "1.25rem", color: "#ffffff", margin: "4px 0 6px 0" }}>
              App Settings
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.45, margin: "0 0 14px 0" }}>
              Change display, animation, and other settings to suit your needs.
            </p>

            <label className="setting-row">
              <span>
                3D Rendering Quality
                <small style={{ display: "block", color: "#82949e", fontSize: "0.8rem" }}>
                  Adjust Three.js shader depth for battery saving
                </small>
              </span>
              <select
                value={quality}
                onChange={(e) => settings({ quality: e.target.value as "high" | "low" })}
                style={{
                  background: "#0e1921",
                  border: "1px solid rgba(151, 189, 196, 0.25)",
                  color: "#ffffff",
                  padding: "6px 12px",
                  borderRadius: "6px",
                }}
              >
                <option value="high">High (Full Shader Depth)</option>
                <option value="low">Low (Battery Saver)</option>
              </select>
            </label>

            <label className="setting-row">
              <span>
                Reduced Motion
                <small style={{ display: "block", color: "#82949e", fontSize: "0.8rem" }}>
                  Minimize animations for vestibular comfort
                </small>
              </span>
              <input
                type="checkbox"
                checked={reduced}
                onChange={(e) => settings({ reduced: e.target.checked })}
                style={{ width: "18px", height: "18px", accentColor: "#00f0ff" }}
              />
            </label>
          </section>

          {/* My Data */}
          <section className="panel text-panel">
            <div className="eyebrow">LOCAL STORAGE &amp; PRIVACY</div>
            <h2 style={{ fontSize: "1.25rem", color: "#ffffff", margin: "4px 0 6px 0" }}>
              My Data
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.45, margin: "0 0 14px 0" }}>
              View and manage health information saved locally on your device.
            </p>

            <div className="setting-row">
              <span>
                Restart Virtual Mission
                <small style={{ display: "block", color: "#82949e", fontSize: "0.8rem" }}>
                  Reset simulation day and return to initial baseline
                </small>
              </span>
              <button
                className="button outline"
                onClick={() => {
                  reset();
                  setResetNotice(true);
                  setTimeout(() => setResetNotice(false), 3000);
                }}
              >
                <RotateCcw size={14} /> RESET SIMULATION
              </button>
            </div>

            {resetNotice && (
              <p style={{ color: "#10b981", fontSize: "0.82rem", margin: "6px 0" }}>
                ✓ Virtual mission simulation has been reset to Day 1.
              </p>
            )}

            <div className="setting-row" style={{ marginTop: "14px" }}>
              <span>
                Local Check-in History
                <small style={{ display: "block", color: "#82949e", fontSize: "0.8rem" }}>
                  Clear self-reported check-in records stored on this device
                </small>
              </span>
              <button className="button outline" onClick={() => setConfirm(true)}>
                <Trash2 size={14} /> CLEAR HISTORY
              </button>
            </div>

            {confirm && (
              <div
                role="alert"
                style={{
                  marginTop: "12px",
                  padding: "12px 14px",
                  background: "rgba(239, 68, 68, 0.12)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  borderRadius: "8px",
                }}
              >
                <p style={{ color: "#fca5a5", margin: "0 0 10px 0", fontSize: "0.88rem" }}>
                  Are you sure you want to delete all self-reported check-in records from this device?
                </p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className="button outline"
                    style={{ borderColor: "#ef4444", color: "#f87171" }}
                    onClick={() => {
                      clear();
                      setConfirm(false);
                    }}
                  >
                    DELETE CHECK-INS
                  </button>
                  <button className="text-button" onClick={() => setConfirm(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Transparency & Disclaimer Box */}
          <section className="panel text-panel" style={{ gridColumn: "1 / -1" }}>
            <div className="eyebrow">TRANSPARENT BY DESIGN</div>
            <h3 style={{ fontSize: "1.15rem", color: "#ffffff", margin: "4px 0 8px 0" }}>
              Methodology &amp; Medical Disclaimer
            </h3>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.5, margin: "0 0 8px 0" }}>
              All health telemetry is deterministically simulated for bioastronautics evaluation. ASTRA is an independent educational research prototype developed for the NASA Space Apps Challenge 2026. It is <strong>NOT an FDA-approved medical device</strong> or a substitute for licensed aerospace physicians.
            </p>
          </section>
        </div>
      )}

      {/* 3. SUB-VIEW: SPECIFIC FEATURE DETAIL (WITH BACK BUTTON) */}
      {activeFeature === "voice-assistant" && (
        <section aria-label="Voice Assistant Settings">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to All Settings
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Ask simple questions and hear helpful answers from saved information.
            </span>
          </div>

          <div className="panel text-panel">
            <div className="eyebrow">OFFLINE INTELLIGENCE</div>
            <h2 style={{ fontSize: "1.35rem", color: "#ffffff", margin: "4px 0 12px 0" }}>
              Voice Assistant
            </h2>
            <p style={{ color: "#94a3b8", lineHeight: 1.5, margin: "0 0 16px 0" }}>
              Ask simple questions and hear helpful answers from saved information. All 160 curated bioastronautics answers are embedded in client memory. No internet connection or cloud audio upload is required.
            </p>
            <div className="setting-row">
              <span>Status</span>
              <span className="data-badge-live">100% OFFLINE READY</span>
            </div>
            <div className="setting-row">
              <span>Speech Recognition &amp; Speech Synthesis</span>
              <span className="tag">Native Web Speech API</span>
            </div>
          </div>
        </section>
      )}

      {activeFeature === "nasa-references" && (
        <section aria-label="NASA References">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to All Settings
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Explore official NASA research and sources supporting ASTRA's health features.
            </span>
          </div>

          <div className="panel text-panel">
            <div className="eyebrow">SCIENTIFIC PROVENANCE</div>
            <h2 style={{ fontSize: "1.35rem", color: "#ffffff", margin: "4px 0 12px 0" }}>
              NASA References
            </h2>
            <p style={{ color: "#94a3b8", lineHeight: 1.5, margin: "0 0 16px 0" }}>
              Explore official NASA research and sources supporting ASTRA's health features.
            </p>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                if (onOpenNasaSources) {
                  onOpenNasaSources();
                } else {
                  window.location.hash = "#/nasa-sources";
                }
              }}
            >
              <BookOpen size={15} /> OPEN NASA RESEARCH REPOSITORY
            </button>
          </div>
        </section>
      )}

      {activeFeature === "app-settings" && (
        <section aria-label="App Settings">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to All Settings
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Change display, animation, and other settings to suit your needs.
            </span>
          </div>

          <div className="panel text-panel">
            <div className="eyebrow">CUSTOMIZATION</div>
            <h2 style={{ fontSize: "1.35rem", color: "#ffffff", margin: "4px 0 12px 0" }}>
              App Settings
            </h2>
            <label className="setting-row">
              <span>Reduced Motion</span>
              <input
                type="checkbox"
                checked={reduced}
                onChange={(e) => settings({ reduced: e.target.checked })}
                style={{ width: "18px", height: "18px", accentColor: "#00f0ff" }}
              />
            </label>
            <label className="setting-row">
              <span>3D Animation Quality</span>
              <select
                value={quality}
                onChange={(e) => settings({ quality: e.target.value as "high" | "low" })}
                style={{
                  background: "#0e1921",
                  border: "1px solid rgba(151, 189, 196, 0.25)",
                  color: "#ffffff",
                  padding: "6px 12px",
                  borderRadius: "6px",
                }}
              >
                <option value="high">High</option>
                <option value="low">Low (Battery Saver)</option>
              </select>
            </label>
          </div>
        </section>
      )}

      {activeFeature === "my-data" && (
        <section aria-label="My Data">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => selectFeature("overview")}>
              <ArrowLeft size={16} /> Back to All Settings
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              View and manage health information saved locally on your device.
            </span>
          </div>

          <div className="panel text-panel">
            <div className="eyebrow">LOCAL STORAGE</div>
            <h2 style={{ fontSize: "1.35rem", color: "#ffffff", margin: "4px 0 12px 0" }}>
              My Data
            </h2>
            <div className="setting-row">
              <span>Reset Virtual Mission Simulation</span>
              <button className="button outline" onClick={reset}>
                RESET SIMULATION
              </button>
            </div>
            <div className="setting-row">
              <span>Delete Local Check-in History</span>
              <button className="button outline" onClick={() => setConfirm(true)}>
                CLEAR HISTORY
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
