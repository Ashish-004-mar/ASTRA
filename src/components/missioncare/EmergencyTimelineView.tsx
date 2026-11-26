import { useState } from "react";
import {
  Clock,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Box,
  UserCheck,
} from "lucide-react";
import {
  getTimelineEntries,
  addTimelineEntry,
  clearTimelineEntries,
  downloadEmergencyTimelinePDF,
  getActiveEnvironment,
  type TimelineLogEntry,
} from "../../services/missionCareService";

export default function EmergencyTimelineView() {
  const [entries, setEntries] = useState<TimelineLogEntry[]>(() => getTimelineEntries());
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");

  // New Note Modal
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteDetails, setNoteDetails] = useState("");
  const [noteCategory, setNoteCategory] = useState<TimelineLogEntry["category"]>("STATUS_UPDATE");

  const filtered = entries.filter((e) => {
    if (selectedFilter === "ALL") return true;
    return e.category === selectedFilter;
  });

  const handleAddNote = () => {
    if (!noteTitle.trim()) return;

    addTimelineEntry({
      category: noteCategory,
      title: noteTitle.trim(),
      details: noteDetails.trim() || "No additional commentary.",
      provenance: "MANUAL_ENTRY",
      author: "Crew Scribe",
      missionDay: 147,
    });

    setEntries(getTimelineEntries());
    setIsAddNoteOpen(false);
    setNoteTitle("");
    setNoteDetails("");
  };

  const handleExportPDF = () => {
    downloadEmergencyTimelinePDF(entries, getActiveEnvironment());
  };

  const handleClear = () => {
    if (window.confirm("Clear all timeline entries? This will reset the medical event log.")) {
      clearTimelineEntries();
      setEntries(getTimelineEntries());
    }
  };

  const getCategoryIcon = (cat: TimelineLogEntry["category"]) => {
    switch (cat) {
      case "ALERT":
        return <AlertTriangle size={15} style={{ color: "#ef4444" }} />;
      case "VITAL":
        return <CheckCircle2 size={15} style={{ color: "#00f0ff" }} />;
      case "COMMUNICATION":
        return <Radio size={15} style={{ color: "#f59e0b" }} />;
      case "EQUIPMENT":
        return <Box size={15} style={{ color: "#10b981" }} />;
      case "CREW_ACTION":
        return <UserCheck size={15} style={{ color: "#10b981" }} />;
      default:
        return <Clock size={15} style={{ color: "#00f0ff" }} />;
    }
  };

  const getCategoryBadgeStyle = (cat: TimelineLogEntry["category"]) => {
    switch (cat) {
      case "ALERT":
        return { background: "rgba(239, 68, 68, 0.2)", border: "1px solid #ef4444", color: "#fca5a5" };
      case "VITAL":
        return { background: "rgba(0, 240, 255, 0.2)", border: "1px solid #00f0ff", color: "#7dd3fc" };
      case "COMMUNICATION":
        return { background: "rgba(245, 158, 11, 0.2)", border: "1px solid #f59e0b", color: "#fde68a" };
      case "EQUIPMENT":
      case "CREW_ACTION":
        return { background: "rgba(16, 185, 129, 0.2)", border: "1px solid #10b981", color: "#86efac" };
      default:
        return { background: "rgba(100, 116, 139, 0.25)", border: "1px solid #94a3b8", color: "#cbd5e1" };
    }
  };

  return (
    <div className="timeline-view-root" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top Banner Notice */}
      <div
        className="timeline-header-bar"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "18px",
          padding: "24px",
          borderRadius: "14px",
          background: "rgba(10, 24, 38, 0.94)",
          border: "1px solid rgba(0, 240, 255, 0.25)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)",
        }}
      >
        <div className="timeline-title-group" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            CHRONOLOGICAL AUDIT TRAIL
          </span>
          <h2 style={{ fontSize: "1.45rem", fontWeight: 700, color: "#ffffff", margin: "2px 0 0 0", letterSpacing: "0.02em" }}>
            Emergency Medical Event Timeline
          </h2>
          <p className="timeline-sub" style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "0.92rem", lineHeight: 1.5 }}>
            Continuous local recording of vitals, alerts, interventions, and communications for Flight Surgeon handover.
          </p>
        </div>

        <div className="timeline-actions-group" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="button outline small-btn"
            onClick={() => setIsAddNoteOpen(true)}
            style={{
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              borderRadius: "8px",
              background: "rgba(0, 240, 255, 0.12)",
              border: "1px solid rgba(0, 240, 255, 0.35)",
              color: "#00f0ff",
              fontSize: "0.88rem",
              fontWeight: 600,
            }}
          >
            <Plus size={15} /> Add Event Note
          </button>
          <button
            type="button"
            className="button primary small-btn"
            onClick={handleExportPDF}
            style={{
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 20px",
              borderRadius: "8px",
              background: "#00f0ff",
              border: "none",
              color: "#081420",
              fontSize: "0.88rem",
              fontWeight: 700,
            }}
          >
            <Download size={15} /> Export Structured PDF Report
          </button>
          <button
            type="button"
            className="button outline small-btn alert-btn"
            onClick={handleClear}
            title="Clear event log"
            style={{
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              color: "#fca5a5",
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="timeline-filter-chips" style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
        {(
          [
            { id: "ALL", label: "All Events" },
            { id: "ALERT", label: "Alerts" },
            { id: "VITAL", label: "Vitals Logged" },
            { id: "CREW_ACTION", label: "Crew Actions" },
            { id: "EQUIPMENT", label: "Equipment" },
            { id: "ASSESSMENT", label: "Assessments" },
            { id: "STATUS_UPDATE", label: "Status Updates" },
          ] as const
        ).map((f) => {
          const isActive = selectedFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={`filter-chip ${isActive ? "active" : ""}`}
              onClick={() => setSelectedFilter(f.id)}
              style={{
                cursor: "pointer",
                padding: "8px 16px",
                borderRadius: "20px",
                fontSize: "0.86rem",
                fontWeight: 600,
                background: isActive ? "rgba(0, 240, 255, 0.22)" : "rgba(14, 28, 42, 0.8)",
                border: isActive ? "1px solid #00f0ff" : "1px solid rgba(151, 189, 196, 0.25)",
                color: isActive ? "#ffffff" : "#cbd5e1",
                transition: "all 0.2s ease",
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Timeline Stream Container */}
      <div className="timeline-stream-container" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`timeline-entry-node cat-${item.category.toLowerCase()}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                padding: "18px 22px",
                borderRadius: "12px",
                background: "rgba(10, 24, 38, 0.88)",
                border: "1px solid rgba(151, 189, 196, 0.22)",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
              }}
            >
              <div className="node-top-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                <div className="node-left" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {getCategoryIcon(item.category)}
                    <span
                      className="category-tag"
                      style={{
                        padding: "4px 10px",
                        borderRadius: "6px",
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        ...getCategoryBadgeStyle(item.category),
                      }}
                    >
                      {item.category}
                    </span>
                  </div>
                  <h4 style={{ margin: 0, color: "#ffffff", fontSize: "1.05rem", fontWeight: 700, letterSpacing: "0.02em" }}>
                    {item.title}
                  </h4>
                </div>

                <div className="node-right" style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <span className="node-time" style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: "#94a3b8", fontSize: "0.84rem" }}>
                    <Clock size={12} style={{ color: "#00f0ff" }} /> {item.timeFormatted} (Day {item.missionDay})
                  </span>
                  <span
                    className="provenance-tag"
                    style={{
                      padding: "3px 8px",
                      borderRadius: "4px",
                      fontSize: "0.74rem",
                      fontWeight: 600,
                      background: "rgba(0, 240, 255, 0.12)",
                      border: "1px solid rgba(0, 240, 255, 0.25)",
                      color: "#7dd3fc",
                    }}
                  >
                    {item.provenance}
                  </span>
                </div>
              </div>

              <p style={{ margin: 0, color: "#cbd5e1", fontSize: "0.94rem", lineHeight: 1.6, letterSpacing: "0.01em" }}>
                {item.details}
              </p>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "2px" }}>
                <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                  Recorded by: <strong style={{ color: "#94a3b8" }}>{item.author}</strong>
                </span>
              </div>
            </div>
          ))
        ) : (
          <div
            className="empty-timeline-state"
            style={{
              padding: "40px 20px",
              textAlign: "center",
              borderRadius: "12px",
              background: "rgba(10, 24, 38, 0.6)",
              border: "1px dashed rgba(151, 189, 196, 0.25)",
              color: "#94a3b8",
            }}
          >
            <Clock size={32} style={{ color: "#00f0ff", margin: "0 auto 12px auto", opacity: 0.6 }} />
            <h4 style={{ margin: "0 0 6px 0", color: "#ffffff", fontSize: "1.1rem" }}>No events found for this filter</h4>
            <p style={{ margin: 0, fontSize: "0.9rem" }}>Select another filter or tap &quot;Add Event Note&quot; to log a new observation.</p>
          </div>
        )}
      </div>

      {/* Add Event Note Modal */}
      {isAddNoteOpen && (
        <div
          className="missioncare-modal-backdrop"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            padding: "20px",
          }}
        >
          <div
            className="missioncare-modal-card"
            style={{
              width: "100%",
              maxWidth: "500px",
              padding: "26px",
              borderRadius: "14px",
              background: "rgba(10, 24, 38, 0.98)",
              border: "1px solid rgba(0, 240, 255, 0.35)",
              boxShadow: "0 12px 48px rgba(0, 0, 0, 0.5)",
            }}
          >
            <h3 style={{ margin: "0 0 16px 0", color: "#ffffff", fontSize: "1.25rem", fontWeight: 700 }}>Log Medical Event Note</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", marginBottom: "6px" }}>
                  EVENT CATEGORY
                </label>
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value as TimelineLogEntry["category"])}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: "rgba(14, 28, 42, 0.9)",
                    border: "1px solid rgba(151, 189, 196, 0.3)",
                    color: "#ffffff",
                    fontSize: "0.92rem",
                  }}
                >
                  <option value="STATUS_UPDATE">Status Update</option>
                  <option value="ALERT">Alert</option>
                  <option value="VITAL">Vital Telemetry</option>
                  <option value="CREW_ACTION">Crew Action / Intervention</option>
                  <option value="EQUIPMENT">Equipment Staged / Used</option>
                  <option value="COMMUNICATION">Flight Surgeon Communication</option>
                  <option value="ASSESSMENT">Physical Assessment</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", marginBottom: "6px" }}>
                  HEADLINE / TITLE
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oxygen mask attached; pulse steady at 78 bpm"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: "rgba(14, 28, 42, 0.9)",
                    border: "1px solid rgba(151, 189, 196, 0.3)",
                    color: "#ffffff",
                    fontSize: "0.92rem",
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", marginBottom: "6px" }}>
                  CLINICAL OBSERVATION &amp; NOTES
                </label>
                <textarea
                  rows={4}
                  placeholder="Additional context, vital signs observed, crewmember responses..."
                  value={noteDetails}
                  onChange={(e) => setNoteDetails(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    background: "rgba(14, 28, 42, 0.9)",
                    border: "1px solid rgba(151, 189, 196, 0.3)",
                    color: "#ffffff",
                    fontSize: "0.92rem",
                    lineHeight: 1.5,
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  onClick={() => setIsAddNoteOpen(false)}
                  style={{
                    cursor: "pointer",
                    padding: "10px 18px",
                    borderRadius: "8px",
                    background: "transparent",
                    border: "1px solid rgba(151, 189, 196, 0.3)",
                    color: "#94a3b8",
                    fontSize: "0.9rem",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddNote}
                  style={{
                    cursor: "pointer",
                    padding: "10px 22px",
                    borderRadius: "8px",
                    background: "#00f0ff",
                    border: "none",
                    color: "#081420",
                    fontWeight: 700,
                    fontSize: "0.92rem",
                  }}
                >
                  Save Event Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
