import { useState } from "react";
import {
  Check,
  ClipboardCheck,
  FileText,
  Download,
  History,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Calendar,
} from "lucide-react";
import { useStore } from "../state/store";
import ReportModal from "../components/ReportModal";
import QuickWellnessCheckinSubpage from "./subpages/QuickWellnessCheckinSubpage";

export type FeelFeatureKey = "start-checkin" | "past-checkins" | "download-report";

const questions: Record<string, string[]> = {
  Energy: ["Low", "Normal", "High"],
  Stress: ["Low", "Medium", "High"],
  Mood: ["Good", "Okay", "Low"],
  Sleep: ["Poor", "Fair", "Good"],
  "Physical discomfort": ["None", "Mild", "Significant"],
};

export default function DailyCheckinPage() {
  const { checkins, save, subpage, setSubpage, setPage } = useStore();
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const existing = checkins.find((c) => c.date === date);

  const [answers, setAnswers] = useState<Record<string, string>>(
    existing?.answers ?? {}
  );
  const [saved, setSaved] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  // Active feature tab
  const activeFeature: FeelFeatureKey = (() => {
    if (subpage === "past-checkins" || subpage === "history") return "past-checkins";
    if (subpage === "download-report" || subpage === "report") return "download-report";
    return "start-checkin";
  })();

  // If subpage is quick-wellness, render dedicated 2-min subpage
  if (subpage === "quick-wellness") {
    return <QuickWellnessCheckinSubpage onBack={() => setSubpage(null)} />;
  }

  const answeredCount = Object.keys(answers).length;
  const isComplete = answeredCount === Object.keys(questions).length;

  return (
    <div className="checkin-page-container">
      {/* 0. BACK TO HOME BUTTON */}
      <div className="back-button-bar" style={{ marginBottom: "16px" }}>
        <button className="back-btn" onClick={() => setPage("HOME")} aria-label="Back to Home">
          <ArrowLeft size={16} /> Back to Home
        </button>
        <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
          Return to the ASTRA flight deck home screen.
        </span>
      </div>

      {/* 1. TOP TAB NAVIGATION BAR (3 FEATURES) */}
      <nav className="section-tab-strip" aria-label="How I Feel Features">
        <button
          type="button"
          className={`section-tab-btn ${activeFeature === "start-checkin" ? "active" : ""}`}
          onClick={() => setSubpage(null)}
        >
          <ClipboardCheck size={16} />
          <span>Start Check-in</span>
        </button>

        <button
          type="button"
          className={`section-tab-btn ${activeFeature === "past-checkins" ? "active" : ""}`}
          onClick={() => setSubpage("past-checkins")}
        >
          <History size={16} />
          <span>My Past Check-ins</span>
        </button>

        <button
          type="button"
          className={`section-tab-btn ${activeFeature === "download-report" ? "active" : ""}`}
          onClick={() => setReportOpen(true)}
        >
          <FileText size={16} />
          <span>Download Report</span>
        </button>
      </nav>

      {/* 2. SUB-VIEW: START CHECK-IN */}
      {activeFeature === "start-checkin" && (
        <div className="checkin-layout">
          {/* Left Column: Interactive Check-in Form */}
          <section className="panel text-panel">
            <div className="myhealth-actions-bar" style={{ marginBottom: "16px" }}>
              <div>
                <span className="eyebrow">DAILY WELLNESS CHECK</span>
                <h2 style={{ margin: "4px 0 0 0", fontSize: "1.35rem", color: "#ffffff" }}>
                  Start Check-in
                </h2>
                <p style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "0.88rem" }}>
                  Record your energy, mood, stress, sleep, and physical discomfort today.
                </p>
              </div>
            </div>

            {/* Quick 2-Minute Guided Check Banner */}
            <div className="quick-checkin-banner" style={{ marginBottom: "20px" }}>
              <div className="quick-banner-content">
                <span className="eyebrow">FAST GUIDED EVALUATION</span>
                <h3 style={{ margin: "4px 0" }}>Quick 2-Minute Guided Check</h3>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "#94a3b8" }}>
                  Prefer a rapid card walkthrough? Complete a step-by-step operational assessment.
                </p>
              </div>
              <button
                className="button primary"
                onClick={() => setSubpage("quick-wellness")}
                style={{ flexShrink: 0 }}
              >
                <Sparkles size={15} /> START 2-MIN CHECK
              </button>
            </div>

            {/* Progress indicator */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(14, 25, 33, 0.6)",
                padding: "8px 14px",
                borderRadius: "8px",
                marginBottom: "18px",
                border: "1px solid rgba(151, 189, 196, 0.15)",
                fontSize: "0.82rem",
                color: "#8da4ae",
              }}
            >
              <span>Progress: {answeredCount} of 5 questions answered</span>
              <span style={{ color: isComplete ? "#10b981" : "#00f0ff", fontWeight: 600 }}>
                {isComplete ? "Ready to Submit" : "In Progress"}
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                save({
                  date,
                  timestamp: new Date().toISOString(),
                  provenance: "SELF-REPORTED",
                  answers,
                });
                setSaved(true);
              }}
            >
              {Object.entries(questions).map(([q, options], i) => (
                <fieldset
                  key={q}
                  style={{
                    marginBottom: "18px",
                    border: "1px solid rgba(151, 189, 196, 0.15)",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    background: "rgba(11, 20, 26, 0.4)",
                  }}
                >
                  <legend
                    style={{
                      padding: "0 8px",
                      color: "#d1e2e6",
                      fontSize: "0.92rem",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span className="question-number">0{i + 1}</span>
                    {q}
                  </legend>

                  <div className="answer-options" style={{ marginTop: "8px" }}>
                    {options.map((o) => (
                      <label
                        className={answers[q] === o ? "selected" : ""}
                        key={o}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          padding: "8px 16px",
                          borderRadius: "6px",
                          marginRight: "8px",
                          marginBottom: "6px",
                          cursor: "pointer",
                          fontWeight: 500,
                          fontSize: "0.88rem",
                        }}
                      >
                        <input
                          type="radio"
                          name={q}
                          value={o}
                          checked={answers[q] === o}
                          required
                          onChange={() => {
                            setAnswers((a) => ({ ...a, [q]: o }));
                            setSaved(false);
                          }}
                          style={{ marginRight: "6px" }}
                        />
                        {o}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "16px" }}>
                <button className="button primary" type="submit" style={{ padding: "10px 22px" }}>
                  <Check size={16} />
                  {existing ? "UPDATE TODAY’S CHECK-IN" : "SUBMIT CHECK-IN"}
                </button>

                <button
                  type="button"
                  className="button outline"
                  onClick={() => setReportOpen(true)}
                  style={{ padding: "10px 18px" }}
                >
                  <FileText size={15} /> DOWNLOAD HEALTH REPORT
                </button>
              </div>

              {saved && (
                <p role="status" className="success" style={{ marginTop: "16px" }}>
                  ✓ Check-in complete. Your self-reported health profile has been updated.
                </p>
              )}
            </form>
          </section>

          {/* Right Column: Check-in Overview Card */}
          <aside className="panel text-panel">
            <div className="eyebrow">YOUR PERSONAL LOG</div>
            <h2 style={{ fontSize: "1.25rem", color: "#ffffff", margin: "4px 0 10px 0" }}>
              My Past Check-ins
            </h2>
            <p style={{ fontSize: "0.85rem", color: "#8da4ae", lineHeight: 1.5, margin: "0 0 14px 0" }}>
              Review your previous daily check-ins and see how feelings changed.
            </p>

            <span className="tag" style={{ marginBottom: "12px", display: "inline-block" }}>
              SELF-REPORTED RECORDS
            </span>

            {checkins.length === 0 ? (
              <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "10px" }}>
                No check-ins recorded yet. Submit your first check-in to start your history log.
              </p>
            ) : (
              checkins
                .slice(-5)
                .reverse()
                .map((c) => (
                  <div
                    className="log-item"
                    key={c.date}
                    style={{
                      background: "rgba(14, 25, 33, 0.5)",
                      padding: "10px 14px",
                      borderRadius: "8px",
                      border: "1px solid rgba(151, 189, 196, 0.12)",
                      marginBottom: "8px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ color: "#ffffff" }}>{c.date}</strong>
                      <small style={{ color: "#64748b" }}>
                        {new Date(c.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </small>
                    </div>
                    <p style={{ margin: "4px 0 0 0", fontSize: "0.84rem", color: "#c7d8dc" }}>
                      Energy: {c.answers.Energy} · Mood: {c.answers.Mood} · Sleep: {c.answers.Sleep}
                    </p>
                  </div>
                ))
            )}
          </aside>
        </div>
      )}

      {/* 3. SUB-VIEW: MY PAST CHECK-INS */}
      {activeFeature === "past-checkins" && (
        <section aria-label="My Past Check-ins">
          <div className="back-button-bar">
            <button className="back-btn" onClick={() => setSubpage(null)}>
              <ArrowLeft size={16} /> Back to Start Check-in
            </button>
            <span style={{ fontSize: "0.85rem", color: "#8da4ae" }}>
              Review your previous daily check-ins and see how feelings changed.
            </span>
          </div>

          <div className="panel text-panel">
            <div className="eyebrow">CHECK-IN TIMELINE</div>
            <h2 style={{ fontSize: "1.35rem", color: "#ffffff", margin: "4px 0 12px 0" }}>
              My Past Check-ins
            </h2>
            <p style={{ color: "#94a3b8", lineHeight: 1.5, margin: "0 0 18px 0" }}>
              Your self-reported answers are stored securely on this device to provide a complete picture of your mission well-being.
            </p>

            {checkins.length === 0 ? (
              <p style={{ color: "#64748b", margin: "20px 0" }}>
                No past check-ins recorded yet. Click "Start Check-in" above to log today's assessment.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {checkins.slice().reverse().map((c) => (
                  <div
                    key={c.date}
                    style={{
                      background: "rgba(14, 25, 33, 0.6)",
                      border: "1px solid rgba(151, 189, 196, 0.16)",
                      borderRadius: "10px",
                      padding: "16px 20px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Calendar size={16} style={{ color: "#00f0ff" }} />
                        <strong style={{ color: "#ffffff", fontSize: "1.05rem" }}>{c.date}</strong>
                      </div>
                      <small style={{ color: "#64748b" }}>
                        {new Date(c.timestamp).toLocaleString()}
                      </small>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px", marginTop: "10px" }}>
                      {Object.entries(c.answers).map(([key, val]) => (
                        <div
                          key={key}
                          style={{
                            background: "rgba(11, 20, 26, 0.5)",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            border: "1px solid rgba(151, 189, 196, 0.1)",
                          }}
                        >
                          <span style={{ fontSize: "0.72rem", color: "#8da4ae", display: "block" }}>{key}</span>
                          <strong style={{ color: "#ffffff", fontSize: "0.92rem" }}>{val}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. SUB-VIEW: DOWNLOAD REPORT (MODAL) */}
      <ReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
