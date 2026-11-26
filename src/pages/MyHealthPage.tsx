import { useState, useEffect } from "react";
import {
  Heart,
  Moon,
  Dumbbell,
  UtensilsCrossed,
  Droplet,
  Brain,
  Camera,
  ArrowRight,
  ArrowLeft,
  FileText,
  Download,
  AlertCircle,
  Wind,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { useStore } from "../state/store";
import HealthChart from "../components/HealthChart";
import { evaluate } from "../engine/healthEngine";
import ReportModal from "../components/ReportModal";
import SleepCircadianSubpage from "./subpages/SleepCircadianSubpage";
import ExerciseTrackerSubpage from "./subpages/ExerciseTrackerSubpage";
import AquaGuardSubpage from "./subpages/AquaGuardSubpage";
import Nutrition from "./Nutrition";
import MindSpace from "./MindSpace";
import CameraTrackingPage from "./CameraTrackingPage";

export type HealthFeatureKey =
  | "overview"
  | "heart-oxygen"
  | "sleep"
  | "exercise"
  | "food"
  | "water"
  | "feel-better"
  | "body-scan";

export default function MyHealthPage() {
  const { mission, subpage, setSubpage } = useStore();
  const health = evaluate(mission);
  const [reportOpen, setReportOpen] = useState(false);

  // Normalize active feature from subpage
  const activeFeature: HealthFeatureKey = (() => {
    if (!subpage) return "heart-oxygen";
    if (subpage === "heart-oxygen" || subpage === "heart" || subpage === "hr" || subpage === "spo2") {
      return "heart-oxygen";
    }
    if (subpage === "sleep" || subpage === "sleep-circadian" || subpage === "circadian") {
      return "sleep";
    }
    if (subpage === "exercise" || subpage === "exercise-tracker" || subpage === "activity") {
      return "exercise";
    }
    if (subpage === "food" || subpage === "nutrition" || subpage === "meals") {
      return "food";
    }
    if (subpage === "water" || subpage === "aquaguard" || subpage === "water-safety") {
      return "water";
    }
    if (
      subpage === "feel-better" ||
      subpage === "mental-wellness" ||
      subpage === "mindspace" ||
      subpage === "mind" ||
      subpage === "mood-history" ||
      subpage === "calm-down" ||
      subpage === "focus-check" ||
      subpage === "my-journal" ||
      subpage === "crew-support" ||
      subpage === "get-help" ||
      subpage === "try-demo" ||
      subpage === "recovery" ||
      subpage === "trends" ||
      subpage === "focus" ||
      subpage === "journal" ||
      subpage === "harmony" ||
      subpage === "support" ||
      subpage === "demo"
    ) {
      return "feel-better";
    }
    if (subpage === "body-scan" || subpage === "camera-scan" || subpage === "camera-tracking" || subpage === "camera") {
      return "body-scan";
    }
    return "heart-oxygen";
  })();

  const selectFeature = (key: HealthFeatureKey) => {
    setSubpage(key === "overview" || key === "heart-oxygen" ? null : key);
  };

  const healthFeatures = [
    {
      id: "heart-oxygen",
      name: "Heart & Oxygen",
      desc: "Check your heart rate, oxygen level, and recent health changes.",
      icon: Heart,
    },
    {
      id: "sleep",
      name: "Sleep",
      desc: "Track your sleep hours and see changes in sleep patterns.",
      icon: Moon,
    },
    {
      id: "exercise",
      name: "Exercise",
      desc: "Track daily exercise, body movement, and physical activity in space.",
      icon: Dumbbell,
    },
    {
      id: "food",
      name: "Food",
      desc: "Track your meals, calories, protein, and daily food intake easily.",
      icon: UtensilsCrossed,
    },
    {
      id: "water",
      name: "Water",
      desc: "Track drinking water, daily intake, and simulated water quality information.",
      icon: Droplet,
    },
    {
      id: "feel-better",
      name: "Feel Better",
      desc: "Check your mood, manage stress, and try calming breathing exercises.",
      icon: Brain,
    },
    {
      id: "body-scan",
      name: "Body Scan",
      desc: "Use your camera to see face and body movement points.",
      icon: Camera,
    },
  ];

  return (
    <div className="health-page-container">
      {/* 1. TOP TAB NAVIGATION BAR */}
      <nav className="section-tab-strip" aria-label="Health Features">
        {healthFeatures.map((f) => {
          const Icon = f.icon;
          const isActive = activeFeature === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={`section-tab-btn ${isActive ? "active" : ""}`}
              onClick={() => selectFeature(f.id as HealthFeatureKey)}
            >
              <Icon size={16} />
              <span>{f.name}</span>
            </button>
          );
        })}
      </nav>

      {/* 2. SUB-VIEW: HEART & OXYGEN */}
      {activeFeature === "heart-oxygen" && (
        <section aria-label="Heart & Oxygen">
          {subpage && (
            <div className="back-button-bar" style={{ marginBottom: "16px" }}>
              <button className="back-btn" onClick={() => setSubpage(null)}>
                <ArrowLeft size={16} /> Back to Health
              </button>
              <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
                Check your heart rate, oxygen level, and recent health changes.
              </span>
            </div>
          )}
          <div className="myhealth-actions-bar" style={{ marginBottom: "24px", gap: "20px" }}>
            <div className="title-block">
              <span className="eyebrow">HEART &amp; OXYGEN SIGNALS</span>
              <h2 style={{ margin: "6px 0 8px 0", fontSize: "1.4rem", color: "#ffffff" }}>
                Heart &amp; Oxygen
              </h2>
              <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.95rem", lineHeight: 1.55 }}>
                Check your heart rate, oxygen level, and recent health changes.
              </p>
            </div>
            <div className="report-action-buttons" style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
              <button
                className="button outline"
                onClick={() => setReportOpen(true)}
                aria-label="Preview Daily Health Report"
                style={{ minHeight: "44px" }}
              >
                <FileText size={15} /> PREVIEW REPORT
              </button>
              <button
                className="button primary"
                onClick={() => setReportOpen(true)}
                aria-label="Download Health Report PDF"
                style={{ minHeight: "44px" }}
              >
                <Download size={15} /> DOWNLOAD HEALTH REPORT
              </button>
            </div>
          </div>

          {/* Living Telemetry Chart */}
          <HealthChart />

          {/* Baseline Comparison Panel */}
          <div className="panel text-panel" style={{ marginTop: "20px" }}>
            <div className="eyebrow">YOUR USUAL LEVEL COMPARISON</div>
            <h3 style={{ margin: "6px 0 10px 0", color: "#ffffff", fontSize: "1.15rem" }}>
              {health.status === "NOMINAL" || (health.status as string) === "NORMAL"
                ? "Your heart rate, oxygen level, sleep, stress, and activity are close to your usual levels."
                : "Something has changed in your health signals. Check what changed."}
            </h3>
            {health.reasons.map((r) => (
              <p key={r} style={{ color: "#c7d8dc", lineHeight: 1.5, margin: "4px 0" }}>
                • {r}
              </p>
            ))}
            <p style={{ marginTop: "12px", color: "#9de9ce", fontWeight: 500 }}>
              {health.action}
            </p>
            <small style={{ color: "#64748b", display: "block", marginTop: "10px" }}>
              Simulated deterministic physiology · Not medical diagnosis thresholds
            </small>
          </div>
        </section>
      )}

      {/* 3. SUB-VIEW: SLEEP */}
      {activeFeature === "sleep" && (
        <section aria-label="Sleep Tracking">
          <SleepCircadianSubpage onBack={() => selectFeature("heart-oxygen")} />
        </section>
      )}

      {/* 4. SUB-VIEW: EXERCISE */}
      {activeFeature === "exercise" && (
        <section aria-label="Exercise & Body Movement">
          <ExerciseTrackerSubpage onBack={() => selectFeature("heart-oxygen")} />
        </section>
      )}

      {/* 5. SUB-VIEW: FOOD */}
      {activeFeature === "food" && (
        <section aria-label="Food & Nutrition Galley">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => selectFeature("heart-oxygen")}>
              <ArrowLeft size={16} /> Back to Health
            </button>
          </div>
          <Nutrition />
        </section>
      )}

      {/* 6. SUB-VIEW: WATER */}
      {activeFeature === "water" && (
        <section aria-label="Water">
          <AquaGuardSubpage onBack={() => selectFeature("heart-oxygen")} />
        </section>
      )}

      {/* 7. SUB-VIEW: FEEL BETTER (MINDSPACE) */}
      {activeFeature === "feel-better" && (
        <section aria-label="Feel Better — MindSpace">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => selectFeature("heart-oxygen")}>
              <ArrowLeft size={16} /> Back to Health
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Check your mood, manage stress, and try calming breathing exercises.
            </span>
          </div>
          <MindSpace subpage={subpage} setSubpage={setSubpage} />
        </section>
      )}

      {/* 8. SUB-VIEW: BODY SCAN (CAMERA TRACKING) */}
      {activeFeature === "body-scan" && (
        <section aria-label="Body Scan — Camera Tracking">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => selectFeature("heart-oxygen")}>
              <ArrowLeft size={16} /> Back to Health
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Use your camera to see face and body movement points.
            </span>
          </div>

          <div
            style={{
              padding: "14px 18px",
              background: "rgba(14, 165, 233, 0.1)",
              border: "1px solid rgba(14, 165, 233, 0.3)",
              borderRadius: "10px",
              marginBottom: "18px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <AlertCircle size={20} style={{ color: "#38bdf8", flexShrink: 0 }} />
            <div>
              <strong style={{ color: "#ffffff", fontSize: "0.92rem", display: "block" }}>
                Body Scan Notice
              </strong>
              <small style={{ color: "#94a3b8", fontSize: "0.82rem" }}>
                Use your camera to see face and body movement points. Camera landmark detection is an educational kinematic posture assistant and <strong>NOT a validated medical measurement or clinical diagnosis</strong>. Video is never uploaded, recorded, or transmitted.
              </small>
            </div>
          </div>

          <CameraTrackingPage />
        </section>
      )}

      {/* Report Modal */}
      <ReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
