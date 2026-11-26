import { X, ExternalLink, ShieldCheck } from "lucide-react";

interface NasaReferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NasaReferencesModal({ isOpen, onClose }: NasaReferencesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="mindspace-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ref-title">
      <div className="mindspace-modal-card references-modal" style={{ maxWidth: "820px" }}>
        {/* Header */}
        <div className="modal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "20px 24px", borderBottom: "1px solid rgba(151, 189, 196, 0.2)", background: "rgba(14, 30, 44, 0.85)" }}>
          <div className="modal-title-group" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="modal-tag" style={{ display: "inline-block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.08em", textTransform: "uppercase" }}>RESEARCH FOUNDATION</span>
            <h2 id="ref-title" style={{ fontSize: "1.35rem", fontWeight: 700, color: "#ffffff", margin: 0 }}>NASA Scientific References &amp; Design Provenance</h2>
            <p className="modal-sub" style={{ fontSize: "0.88rem", color: "#94a3b8", margin: "4px 0 0 0" }}>
              Human Research Program (HRP) evidence base for astronaut behavioral health.
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close references dialog"
            style={{ minHeight: "36px", padding: "6px 10px", display: "inline-flex", alignItems: "center", gap: "4px" }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="references-modal-content" style={{ padding: "22px 24px", maxHeight: "75vh", overflowY: "auto" }}>
          <div className="scientific-disclaimer-card" style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "16px 20px", borderRadius: "10px", background: "rgba(0, 240, 255, 0.08)", border: "1px solid rgba(0, 240, 255, 0.25)", marginBottom: "22px" }}>
            <ShieldCheck size={22} className="accent-cyan" style={{ flexShrink: 0, marginTop: "2px", color: "#00f0ff" }} />
            <div>
              <strong style={{ display: "block", fontSize: "0.95rem", color: "#00f0ff", marginBottom: "6px" }}>Scientific Provenance &amp; Non-Endorsement Notice:</strong>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: 0 }}>
                ASTRA MindSpace features are informed by published NASA research and bioastronautics literature. This software is an independent engineering project developed for the NASA Space Apps Challenge and is not an officially sponsored NASA flight software product.
              </p>
            </div>
          </div>

          <div className="references-list" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            {/* Reference 1 */}
            <div className="reference-item" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)", boxShadow: "0 4px 16px rgba(0,0,0,0.25)" }}>
              <div className="ref-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                <span className="ref-badge" style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700, fontSize: "0.78rem", letterSpacing: "0.06em" }}>NASA HRP RISK 1</span>
                <a
                  href="https://www.nasa.gov/reference/risk-of-behavioral-changes-and-psychiatric-disorders/"
                  target="_blank"
                  rel="noreferrer"
                  className="ref-link"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#38bdf8", fontSize: "0.86rem", fontWeight: 600, textDecoration: "none", padding: "5px 12px", borderRadius: "6px", background: "rgba(56, 189, 248, 0.12)", border: "1px solid rgba(56, 189, 248, 0.3)" }}
                >
                  Official NASA Reference <ExternalLink size={12} />
                </a>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#ffffff", margin: "0 0 10px 0", lineHeight: 1.4 }}>Risk of Adverse Cognitive or Behavioral Conditions and Psychiatric Disorders</h3>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>Scientific Context:</strong> Spaceflight factors—including microgravity, elevated CO₂, cosmic radiation, sleep loss, and intense operational workload—can influence mood, cognitive performance, and autonomic regulation.
              </p>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>MindSpace Integration:</strong> Voluntary daily check-in, transparent non-clinical self-reflection, private local journaling, and direct pathways to certified flight medicine support.
              </p>
            </div>

            {/* Reference 2 */}
            <div className="reference-item" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)", boxShadow: "0 4px 16px rgba(0,0,0,0.25)" }}>
              <div className="ref-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                <span className="ref-badge" style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700, fontSize: "0.78rem", letterSpacing: "0.06em" }}>NASA HRP RISK 2</span>
                <a
                  href="https://www.nasa.gov/reference/risk-of-inadequate-teamwork/"
                  target="_blank"
                  rel="noreferrer"
                  className="ref-link"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#38bdf8", fontSize: "0.86rem", fontWeight: 600, textDecoration: "none", padding: "5px 12px", borderRadius: "6px", background: "rgba(56, 189, 248, 0.12)", border: "1px solid rgba(56, 189, 248, 0.3)" }}
                >
                  Official NASA Reference <ExternalLink size={12} />
                </a>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#ffffff", margin: "0 0 10px 0", lineHeight: 1.4 }}>Risk of Inadequate Teamwork and Interpersonal Conflict</h3>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>Scientific Context:</strong> High-stakes confined isolation can amplify minor interpersonal frictions. Inadequate communication, role ambiguity, and misaligned expectations directly impact mission success.
              </p>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>MindSpace Integration:</strong> Crew Harmony module with interactive communication practice, 4-step mission debrief protocol, and non-accusatory conflict resolution guides.
              </p>
            </div>

            {/* Reference 3 */}
            <div className="reference-item" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)", boxShadow: "0 4px 16px rgba(0,0,0,0.25)" }}>
              <div className="ref-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                <span className="ref-badge" style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700, fontSize: "0.78rem", letterSpacing: "0.06em" }}>NASA HRP RISK 3</span>
                <a
                  href="https://www.nasa.gov/hrp/risks/"
                  target="_blank"
                  rel="noreferrer"
                  className="ref-link"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#38bdf8", fontSize: "0.86rem", fontWeight: 600, textDecoration: "none", padding: "5px 12px", borderRadius: "6px", background: "rgba(56, 189, 248, 0.12)", border: "1px solid rgba(56, 189, 248, 0.3)" }}
                >
                  Official NASA Reference <ExternalLink size={12} />
                </a>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#ffffff", margin: "0 0 10px 0", lineHeight: 1.4 }}>Risk of Performance Decrements and Behavioral Health Degradation Due to Sleep Loss and Circadian Disruption</h3>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>Scientific Context:</strong> 16 sunrises and sunsets per 24 hours on orbit disrupt natural melatonin production and slow-wave sleep. Chronic sleep debt impairs working memory and reaction time.
              </p>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>MindSpace Integration:</strong> Sleep quality self-reporting, shift-break relaxation routines, monotonic reaction-time practice, and focus timers.
              </p>
            </div>

            {/* Reference 4 */}
            <div className="reference-item" style={{ padding: "20px 22px", borderRadius: "12px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)", boxShadow: "0 4px 16px rgba(0,0,0,0.25)" }}>
              <div className="ref-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
                <span className="ref-badge" style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: "6px", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff", fontWeight: 700, fontSize: "0.78rem", letterSpacing: "0.06em" }}>NASA HAZARDS</span>
                <a
                  href="https://www.nasa.gov/hrp/hazards/"
                  target="_blank"
                  rel="noreferrer"
                  className="ref-link"
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#38bdf8", fontSize: "0.86rem", fontWeight: 600, textDecoration: "none", padding: "5px 12px", borderRadius: "6px", background: "rgba(56, 189, 248, 0.12)", border: "1px solid rgba(56, 189, 248, 0.3)" }}
                >
                  Official NASA Reference <ExternalLink size={12} />
                </a>
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#ffffff", margin: "0 0 10px 0", lineHeight: 1.4 }}>NASA Five Hazards of Human Spaceflight</h3>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>Scientific Context:</strong> Space Radiation, Isolation and Confinement, Distance from Earth, Altered Gravity Fields, and Hostile/Closed Environments.
              </p>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55, margin: "8px 0 0 0" }}>
                <strong style={{ color: "#7dd3fc", fontWeight: 600 }}>MindSpace Integration:</strong> Focuses specifically on mitigating the psychological and cognitive demands of Isolation, Confinement, and Closed Habitat Living.
              </p>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ padding: "16px 24px", borderTop: "1px solid rgba(151, 189, 196, 0.2)", display: "flex", justifyContent: "flex-end", background: "rgba(14, 30, 44, 0.6)" }}>
          <button type="button" className="button primary" onClick={onClose} style={{ minHeight: "40px", padding: "8px 20px", fontWeight: 600 }}>
            Close References
          </button>
        </div>
      </div>
    </div>
  );
}
