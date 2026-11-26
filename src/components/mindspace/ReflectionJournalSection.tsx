import { useState } from "react";
import {
  Compass,
  Plus,
  Search,
  Trash2,
  Download,
  Edit3,
  Lock,
  CheckCircle2,
  Calendar,
  Smile,
  ShieldCheck,
  AlertTriangle,
  FileText,
  BookOpen,
  Tag,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  getJournalEntries,
  saveJournalEntry,
  deleteJournalEntry,
  clearAllJournalEntries,
  type JournalEntry,
  type MoodState,
} from "../../services/mindspaceService";

const MOOD_META: Record<MoodState, { emoji: string; label: string; color: string; border: string; bg: string }> = {
  great: { emoji: "🌟", label: "Great", color: "#86efac", border: "#10b981", bg: "rgba(16, 185, 129, 0.18)" },
  good: { emoji: "😊", label: "Good", color: "#7dd3fc", border: "#00f0ff", bg: "rgba(0, 240, 255, 0.18)" },
  neutral: { emoji: "😐", label: "Steady", color: "#cbd5e1", border: "#64748b", bg: "rgba(100, 116, 139, 0.18)" },
  low: { emoji: "🥱", label: "Tired", color: "#fde68a", border: "#f59e0b", bg: "rgba(245, 158, 11, 0.18)" },
  stressed: { emoji: "⚠️", label: "Stressed", color: "#fca5a5", border: "#f43f5e", bg: "rgba(244, 63, 94, 0.18)" },
};

const CATEGORIES = [
  "🪟 Cupola Earth Observation",
  "🚀 Flight Operations & Maintenance",
  "🧪 Microgravity Science Payload",
  "🏋️ Countermeasure Exercise",
  "🤝 Crew Life & Shared Moments",
  "🌍 Thoughts of Earth & Family",
];

export default function ReflectionJournalSection() {
  const [entries, setEntries] = useState<JournalEntry[]>(() => getJournalEntries());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<MoodState | "all">("all");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all");

  // Editor State
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [entryTitle, setEntryTitle] = useState("");
  const [entryContent, setEntryContent] = useState("");
  const [entryPrompt, setEntryPrompt] = useState<string | undefined>(undefined);
  const [entryMood, setEntryMood] = useState<MoodState>("good");
  const [entryCategory, setEntryCategory] = useState<string>(CATEGORIES[0]);

  // Confirm Delete All Modal State
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const promptsList = [
    { title: "Perspective", prompt: "What brought you perspective or calm today?", icon: "🪟" },
    { title: "Shift Highs", prompt: "What went well during today's shift?", icon: "🚀" },
    { title: "Challenge & Adapt", prompt: "What was a key challenge and how did you adapt?", icon: "⚡" },
    { title: "Gratitude", prompt: "What is one thing you are grateful for aboard the station?", icon: "🌟" },
    { title: "Earth Anchor", prompt: "What sensory Earth memory keeps you grounded?", icon: "🌍" },
    { title: "Tomorrow", prompt: "What is one achievable goal for tomorrow?", icon: "🎯" },
  ];

  const handleStartNew = (prompt?: string) => {
    setEditingId(null);
    setEntryTitle(prompt ? `Reflection: ${prompt}` : "");
    setEntryContent("");
    setEntryPrompt(prompt);
    setEntryMood("good");
    setEntryCategory(CATEGORIES[0]);
    setIsEditing(true);
  };

  const handleEditExisting = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setEntryTitle(entry.title);
    setEntryContent(entry.content);
    setEntryPrompt(entry.promptUsed);
    setEntryMood(entry.moodTag || "good");
    setEntryCategory(entry.categoryTag || CATEGORIES[0]);
    setIsEditing(true);
  };

  const handleSaveEntry = () => {
    if (!entryTitle.trim() && !entryContent.trim()) return;

    saveJournalEntry({
      id: editingId || undefined,
      missionDay: 147,
      title: entryTitle.trim() || "Untitled Reflection",
      content: entryContent.trim(),
      promptUsed: entryPrompt,
      moodTag: entryMood,
      categoryTag: entryCategory,
    });

    setEntries(getJournalEntries());
    setIsEditing(false);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    deleteJournalEntry(id);
    setEntries(getJournalEntries());
    if (editingId === id) {
      setIsEditing(false);
      setEditingId(null);
    }
  };

  const handleClearAll = () => {
    clearAllJournalEntries();
    setEntries([]);
    setShowClearConfirm(false);
    setIsEditing(false);
  };

  const handleExportJournal = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ASTRA-Flight-Journal-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered List
  const filteredEntries = entries.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMood = selectedMoodFilter === "all" || item.moodTag === selectedMoodFilter;
    const matchesCategory = selectedCategoryFilter === "all" || item.categoryTag === selectedCategoryFilter;
    return matchesSearch && matchesMood && matchesCategory;
  });

  return (
    <div className="reflection-journal-container">
      {/* Privacy Guarantee Header */}
      <div
        className="journal-privacy-banner"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          padding: "18px 22px",
          borderRadius: "14px",
          background: "linear-gradient(135deg, rgba(10, 26, 42, 0.94) 0%, rgba(6, 18, 30, 0.94) 100%)",
          border: "1px solid rgba(0, 240, 255, 0.3)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)",
          marginBottom: "22px",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", flex: 1, minWidth: "280px" }}>
          <div style={{ width: "42px", height: "42px", borderRadius: "10px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid #00f0ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#00f0ff", flexShrink: 0 }}>
            <Lock size={20} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <strong style={{ color: "#ffffff", fontSize: "1.05rem", letterSpacing: "0.02em" }}>
                100% Confidential Astronaut Flight Diary
              </strong>
              <span style={{ fontSize: "0.75rem", padding: "2px 8px", borderRadius: "4px", background: "rgba(16, 185, 129, 0.2)", border: "1px solid #10b981", color: "#86efac", fontWeight: 700 }}>
                SANDBOXED LOCAL
              </span>
            </div>
            <p style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "0.88rem", lineHeight: 1.5 }}>
              NASA research identifies private expressive writing as a core psychological countermeasure for autonomous missions. Entries remain strictly in this browser’s local storage.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="button primary"
            onClick={() => handleStartNew()}
            style={{ minHeight: "42px", padding: "10px 22px", display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "0.92rem", background: "#00f0ff", color: "#081420", border: "none" }}
          >
            <Plus size={16} /> Write New Entry
          </button>
          <button
            type="button"
            className="button outline small-btn"
            onClick={handleExportJournal}
            disabled={entries.length === 0}
            style={{ minHeight: "42px", padding: "8px 14px", display: "inline-flex", alignItems: "center", gap: "6px" }}
            title="Download JSON backup of all personal entries"
          >
            <Download size={14} /> Export Backup
          </button>
          {entries.length > 0 && (
            <button
              type="button"
              className="button outline small-btn alert-btn"
              onClick={() => setShowClearConfirm(true)}
              style={{ minHeight: "42px", padding: "8px 14px", display: "inline-flex", alignItems: "center", gap: "6px" }}
              title="Delete all journal entries"
            >
              <Trash2 size={14} /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Editor Modal / View */}
      {isEditing ? (
        <div
          className="journal-editor-card"
          style={{
            padding: "26px",
            borderRadius: "14px",
            background: "rgba(10, 24, 38, 0.96)",
            border: "1px solid rgba(0, 240, 255, 0.35)",
            boxShadow: "0 12px 40px rgba(0, 0, 0, 0.5)",
            marginBottom: "26px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid rgba(151, 189, 196, 0.2)", paddingBottom: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <BookOpen size={20} style={{ color: "#00f0ff" }} />
              <h3 style={{ margin: 0, fontSize: "1.3rem", color: "#ffffff", fontWeight: 700 }}>
                {editingId ? "Edit Journal Entry" : "New Personal Flight Logbook Entry"}
              </h3>
            </div>
            <button
              type="button"
              className="button outline small-btn"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            {/* Title */}
            <div>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "8px" }}>
                ENTRY TITLE
              </label>
              <input
                type="text"
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder="Give your reflection a clear, meaningful title..."
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  background: "rgba(14, 28, 42, 0.9)",
                  border: "1px solid rgba(0, 240, 255, 0.3)",
                  color: "#ffffff",
                  fontSize: "1.05rem",
                  fontWeight: 600,
                  outline: "none",
                }}
              />
            </div>

            {/* Mood Selector Chips */}
            <div>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "8px" }}>
                CURRENT EMOTIONAL CLIMATE
              </label>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {(Object.keys(MOOD_META) as MoodState[]).map((m) => {
                  const meta = MOOD_META[m];
                  const isSelected = entryMood === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setEntryMood(m)}
                      style={{
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "10px 16px",
                        borderRadius: "8px",
                        background: isSelected ? meta.bg : "rgba(14, 28, 42, 0.7)",
                        border: isSelected ? `2px solid ${meta.border}` : "1px solid rgba(151, 189, 196, 0.25)",
                        color: isSelected ? "#ffffff" : "#cbd5e1",
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: "0.9rem",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <span>{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Selector */}
            <div>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "8px" }}>
                MISSION CATEGORY
              </label>
              <select
                value={entryCategory}
                onChange={(e) => setEntryCategory(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: "rgba(14, 28, 42, 0.9)",
                  border: "1px solid rgba(151, 189, 196, 0.3)",
                  color: "#ffffff",
                  fontSize: "0.95rem",
                  outline: "none",
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Prompt Notice if active */}
            {entryPrompt && (
              <div style={{ padding: "12px 16px", borderRadius: "8px", background: "rgba(0, 240, 255, 0.08)", border: "1px solid rgba(0, 240, 255, 0.25)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.9rem", color: "#7dd3fc" }}>
                  <strong style={{ color: "#00f0ff" }}>Prompt:</strong> <em>“{entryPrompt}”</em>
                </span>
                <button
                  type="button"
                  onClick={() => setEntryPrompt(undefined)}
                  style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "0.82rem" }}
                >
                  ✕ Remove
                </button>
              </div>
            )}

            {/* Content Textarea */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  PERSONAL LOGBOOK ENTRY
                </label>
                <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                  {entryContent.trim().split(/\s+/).filter(Boolean).length} words · {entryContent.length} chars
                </span>
              </div>
              <textarea
                value={entryContent}
                onChange={(e) => setEntryContent(e.target.value)}
                placeholder="Write candidly about today's mission shift, observations, bodily sensations, or thoughts of Earth..."
                rows={9}
                style={{
                  width: "100%",
                  padding: "16px",
                  borderRadius: "8px",
                  background: "rgba(8, 20, 32, 0.9)",
                  border: "1px solid rgba(0, 240, 255, 0.3)",
                  color: "#f8fafc",
                  fontSize: "1rem",
                  lineHeight: 1.65,
                  outline: "none",
                  fontFamily: "inherit",
                }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
              <button
                type="button"
                className="button primary"
                onClick={handleSaveEntry}
                disabled={!entryTitle.trim() && !entryContent.trim()}
                style={{ minHeight: "44px", padding: "10px 26px", fontSize: "0.95rem", fontWeight: 700, background: "#00f0ff", color: "#081420", border: "none" }}
              >
                Save to Flight Journal <CheckCircle2 size={16} />
              </button>
              {editingId && (
                <button
                  type="button"
                  className="button outline alert-btn"
                  onClick={() => handleDelete(editingId)}
                  style={{ minHeight: "44px", padding: "10px 18px" }}
                >
                  <Trash2 size={15} /> Delete Entry
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Suggested Prompts Shelf */}
          <div
            className="journal-prompts-tray"
            style={{
              background: "rgba(10, 24, 38, 0.88)",
              border: "1px solid rgba(151, 189, 196, 0.22)",
              borderRadius: "14px",
              padding: "20px 22px",
              marginBottom: "24px",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <Sparkles size={16} style={{ color: "#00f0ff" }} />
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                SUGGESTED WRITING PROMPTS (TAP TO START AN ENTRY):
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "12px" }}>
              {promptsList.map((pr, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleStartNew(pr.prompt)}
                  style={{
                    cursor: "pointer",
                    textAlign: "left",
                    padding: "12px 16px",
                    borderRadius: "10px",
                    background: "rgba(14, 28, 42, 0.85)",
                    border: "1px solid rgba(0, 240, 255, 0.22)",
                    color: "#cbd5e1",
                    fontSize: "0.88rem",
                    lineHeight: 1.45,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span style={{ fontSize: "1.1rem" }}>{pr.icon}</span>
                  <div style={{ flex: 1 }}>
                    <strong style={{ color: "#ffffff", display: "block", fontSize: "0.84rem", marginBottom: "2px" }}>{pr.title}</strong>
                    <span>“{pr.prompt}”</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div
            className="journal-filter-bar"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "14px",
              marginBottom: "22px",
            }}
          >
            <div className="search-box" style={{ position: "relative", display: "flex", alignItems: "center", flex: 1, minWidth: "260px" }}>
              <Search size={16} style={{ position: "absolute", left: "14px", color: "#00f0ff", pointerEvents: "none" }} />
              <input
                type="text"
                placeholder="Search journal entries by keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "100%",
                  minHeight: "44px",
                  padding: "10px 16px 10px 42px",
                  borderRadius: "10px",
                  background: "rgba(7, 18, 28, 0.9)",
                  border: "1px solid rgba(0, 240, 255, 0.3)",
                  color: "#ffffff",
                  fontSize: "0.92rem",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <select
                value={selectedMoodFilter}
                onChange={(e) => setSelectedMoodFilter(e.target.value as MoodState | "all")}
                style={{
                  minHeight: "44px",
                  padding: "8px 14px",
                  borderRadius: "10px",
                  background: "rgba(14, 28, 42, 0.9)",
                  border: "1px solid rgba(151, 189, 196, 0.3)",
                  color: "#ffffff",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
              >
                <option value="all">All Emotional States</option>
                <option value="great">🌟 Great</option>
                <option value="good">😊 Good</option>
                <option value="neutral">😐 Steady</option>
                <option value="low">🥱 Tired</option>
                <option value="stressed">⚠️ Stressed</option>
              </select>

              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                style={{
                  minHeight: "44px",
                  padding: "8px 14px",
                  borderRadius: "10px",
                  background: "rgba(14, 28, 42, 0.9)",
                  border: "1px solid rgba(151, 189, 196, 0.3)",
                  color: "#ffffff",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Entries Feed */}
          <div className="journal-entries-feed" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            {filteredEntries.length === 0 ? (
              <div
                className="empty-journal-card"
                style={{
                  padding: "44px 24px",
                  textAlign: "center",
                  background: "rgba(10, 24, 38, 0.8)",
                  border: "1px dashed rgba(151, 189, 196, 0.3)",
                  borderRadius: "14px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "14px",
                }}
              >
                <Compass size={36} style={{ color: "#00f0ff" }} />
                <h3 style={{ margin: 0, color: "#ffffff", fontSize: "1.25rem" }}>No Journal Entries Found</h3>
                <p style={{ margin: 0, color: "#94a3b8", maxWidth: "420px", fontSize: "0.92rem", lineHeight: 1.5 }}>
                  {searchQuery || selectedMoodFilter !== "all" || selectedCategoryFilter !== "all"
                    ? "No reflections match your selected search or filter criteria."
                    : "Your private journal is currently blank. Recording a few sentences at shift-end helps solidify psychological resilience."}
                </p>
                <button
                  type="button"
                  className="button primary"
                  onClick={() => handleStartNew()}
                  style={{ marginTop: "6px", padding: "10px 22px", background: "#00f0ff", color: "#081420", border: "none", fontWeight: 700 }}
                >
                  Write First Entry
                </button>
              </div>
            ) : (
              filteredEntries.map((item) => {
                const mood = item.moodTag ? MOOD_META[item.moodTag] : MOOD_META.good;
                const wordCount = item.content.trim().split(/\s+/).filter(Boolean).length;
                return (
                  <div
                    key={item.id}
                    className="journal-entry-card"
                    style={{
                      padding: "24px 26px",
                      borderRadius: "14px",
                      background: "rgba(10, 24, 38, 0.92)",
                      border: "1px solid rgba(151, 189, 196, 0.22)",
                      borderLeft: `5px solid ${mood.border}`,
                      boxShadow: "0 6px 24px rgba(0, 0, 0, 0.3)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "14px",
                    }}
                  >
                    {/* Header Row */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "14px", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1, minWidth: "260px" }}>
                        <h4 style={{ fontSize: "1.3rem", fontWeight: 700, color: "#ffffff", margin: 0, letterSpacing: "0.02em" }}>
                          {item.title}
                        </h4>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "0.85rem", fontWeight: 700, color: "#00f0ff" }}>
                            <Calendar size={13} /> Day {item.missionDay}
                          </span>
                          <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
                            {new Date(item.timestamp).toLocaleDateString(undefined, {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "4px 10px",
                              borderRadius: "6px",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              background: mood.bg,
                              border: `1px solid ${mood.border}`,
                              color: mood.color,
                            }}
                          >
                            <span>{mood.emoji}</span>
                            <span>{mood.label.toUpperCase()}</span>
                          </span>
                          {item.categoryTag && (
                            <span style={{ fontSize: "0.8rem", color: "#94a3b8", padding: "4px 10px", borderRadius: "6px", background: "rgba(14, 28, 42, 0.7)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
                              {item.categoryTag}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <button
                          type="button"
                          className="button outline small-btn"
                          onClick={() => handleEditExisting(item)}
                          style={{ minHeight: "36px", padding: "6px 14px", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.82rem" }}
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="button outline alert-btn small-btn"
                          onClick={() => handleDelete(item.id)}
                          style={{ minHeight: "36px", padding: "6px 14px", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.82rem" }}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>

                    {/* Prompt Box */}
                    {item.promptUsed && (
                      <div
                        style={{
                          padding: "12px 18px",
                          borderRadius: "10px",
                          background: "rgba(0, 240, 255, 0.08)",
                          borderLeft: "3px solid #00f0ff",
                          fontSize: "0.92rem",
                          color: "#7dd3fc",
                          lineHeight: 1.5,
                        }}
                      >
                        <strong style={{ color: "#00f0ff", marginRight: "6px" }}>Prompt:</strong>
                        <em>“{item.promptUsed}”</em>
                      </div>
                    )}

                    {/* Entry Body Text */}
                    <p
                      style={{
                        margin: 0,
                        fontSize: "1rem",
                        lineHeight: 1.7,
                        color: "#e2e8f0",
                        whiteSpace: "pre-wrap",
                        letterSpacing: "0.015em",
                      }}
                    >
                      {item.content}
                    </p>

                    {/* Footer Row */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "12px", borderTop: "1px solid rgba(151, 189, 196, 0.15)", fontSize: "0.8rem", color: "#64748b" }}>
                      <span>{wordCount} words · ~{Math.max(1, Math.ceil(wordCount / 120))} min read</span>
                      <span>Recorded locally in astronaut private store</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="mindspace-modal-backdrop" role="dialog" aria-modal="true">
          <div className="mindspace-modal-card confirm-modal">
            <AlertTriangle size={36} className="accent-orange" />
            <h3>Clear All Journal Entries?</h3>
            <p>
              This will permanently delete all {entries.length} reflections from your browser storage. This action cannot be undone.
            </p>
            <div className="modal-actions-row">
              <button
                type="button"
                className="button outline"
                onClick={() => setShowClearConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button outline alert-btn"
                onClick={handleClearAll}
              >
                Permanently Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
