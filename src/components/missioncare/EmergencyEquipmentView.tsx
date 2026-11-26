import { useState } from "react";
import {
  Box,
  Plus,
  ShieldAlert,
  MapPin,
  Search,
  X,
} from "lucide-react";
import {
  getEquipmentInventory,
  saveEquipmentInventory,
  updateEquipmentStatus,
  type EmergencyEquipmentItem,
  type MissionEnvironmentId,
} from "../../services/missionCareService";

interface EmergencyEquipmentViewProps {
  currentEnv: MissionEnvironmentId;
}

export default function EmergencyEquipmentView({ currentEnv }: EmergencyEquipmentViewProps) {
  const [items, setItems] = useState<EmergencyEquipmentItem[]>(() => getEquipmentInventory());
  const [searchFilter, setSearchFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Add Item Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemLocation, setNewItemLocation] = useState("");
  const [newItemCategory, setNewItemCategory] = useState<EmergencyEquipmentItem["category"]>("monitoring");

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      item.location.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesCat = categoryFilter === "all" || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleStatusChange = (id: string, status: EmergencyEquipmentItem["status"]) => {
    updateEquipmentStatus(id, status);
    setItems(getEquipmentInventory());
  };

  const handleAddNewItem = () => {
    if (!newItemName.trim() || !newItemLocation.trim()) return;

    const newItem: EmergencyEquipmentItem = {
      id: `eq-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
      location: newItemLocation.trim(),
      status: "AVAILABLE",
      notes: "Newly staged emergency consumable.",
      lastCheckedDate: "Day 147",
      applicableEnvironments: ["spacecraft", "iss", "lunar", "mars"],
    };

    const updated = [newItem, ...items];
    saveEquipmentInventory(updated);
    setItems(updated);
    setIsAddOpen(false);
    setNewItemName("");
    setNewItemLocation("");
  };

  const getStatusBadgeStyle = (status: EmergencyEquipmentItem["status"]) => {
    switch (status) {
      case "AVAILABLE":
        return { background: "rgba(16, 185, 129, 0.2)", border: "1px solid #10b981", color: "#86efac" };
      case "IN_USE":
        return { background: "rgba(245, 158, 11, 0.2)", border: "1px solid #f59e0b", color: "#fde68a" };
      case "UNAVAILABLE":
        return { background: "rgba(239, 68, 68, 0.2)", border: "1px solid #ef4444", color: "#fca5a5" };
      default:
        return { background: "rgba(100, 116, 139, 0.2)", border: "1px solid #94a3b8", color: "#cbd5e1" };
    }
  };

  return (
    <div className="equipment-view-root" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Notice Card */}
      <div
        className="equipment-notice-strip"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "16px 20px",
          borderRadius: "12px",
          background: "rgba(0, 240, 255, 0.08)",
          border: "1px solid rgba(0, 240, 255, 0.25)",
          color: "#e2f4f8",
          fontSize: "0.92rem",
          lineHeight: 1.5,
        }}
      >
        <ShieldAlert size={20} style={{ color: "#00f0ff", flexShrink: 0 }} />
        <span>
          <strong style={{ color: "#00f0ff" }}>Operational Hardware Notice:</strong> ASTRA MissionCare tracks location and availability status. The software cannot physically control, arm, or operate physical spacecraft medical devices.
        </span>
      </div>

      {/* Controls Bar */}
      <div
        className="equipment-controls-bar"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
          padding: "16px 20px",
          borderRadius: "12px",
          background: "rgba(10, 24, 38, 0.88)",
          border: "1px solid rgba(151, 189, 196, 0.22)",
        }}
      >
        <div className="search-box" style={{ position: "relative", minWidth: "260px", flex: 1, maxWidth: "420px" }}>
          <Search size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#00f0ff" }} />
          <input
            type="text"
            placeholder="Search equipment or locker location..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="styled-search-input"
            style={{
              width: "100%",
              padding: "10px 14px 10px 40px",
              borderRadius: "8px",
              background: "rgba(14, 28, 42, 0.9)",
              border: "1px solid rgba(0, 240, 255, 0.3)",
              color: "#ffffff",
              fontSize: "0.92rem",
            }}
          />
        </div>

        <div className="filter-actions-row" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="styled-select mini-select"
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              background: "rgba(14, 28, 42, 0.9)",
              border: "1px solid rgba(151, 189, 196, 0.3)",
              color: "#ffffff",
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            <option value="all">All Categories</option>
            <option value="resuscitation">Resuscitation (AED/BVM)</option>
            <option value="monitoring">Monitoring (Vitals)</option>
            <option value="airway">Airway &amp; Suction</option>
            <option value="trauma">Trauma &amp; Restraint</option>
            <option value="pharmaceutical">Pharmaceuticals</option>
          </select>

          <button
            type="button"
            className="button primary small-btn"
            onClick={() => setIsAddOpen(true)}
            style={{
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              borderRadius: "8px",
              background: "#00f0ff",
              border: "none",
              color: "#081420",
              fontWeight: 700,
              fontSize: "0.88rem",
            }}
          >
            <Plus size={15} /> Add Equipment Item
          </button>
        </div>
      </div>

      {/* Equipment Cards Grid */}
      <div
        className="equipment-cards-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "16px",
        }}
      >
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="equip-item-card"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              padding: "20px",
              borderRadius: "12px",
              background: "rgba(10, 24, 38, 0.9)",
              border: "1px solid rgba(151, 189, 196, 0.22)",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
            }}
          >
            {/* Top row: Status badge and Category tag separated */}
            <div className="item-card-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                className={`status-badge status-${item.status.toLowerCase()}`}
                style={{
                  padding: "4px 10px",
                  borderRadius: "6px",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  ...getStatusBadgeStyle(item.status),
                }}
              >
                {item.status.replace(/_/g, " ")}
              </span>
              <span
                className="category-tag"
                style={{
                  padding: "4px 10px",
                  borderRadius: "6px",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  background: "rgba(0, 240, 255, 0.12)",
                  border: "1px solid rgba(0, 240, 255, 0.25)",
                  color: "#7dd3fc",
                }}
              >
                {item.category.toUpperCase()}
              </span>
            </div>

            <h4 style={{ margin: "4px 0 0 0", color: "#ffffff", fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.02em" }}>
              {item.name}
            </h4>

            <div className="location-row" style={{ display: "flex", alignItems: "center", gap: "8px", color: "#94a3b8", fontSize: "0.88rem" }}>
              <MapPin size={15} style={{ color: "#00f0ff", flexShrink: 0 }} />
              <span>
                Location: <strong style={{ color: "#ffffff" }}>{item.location}</strong>
              </span>
            </div>

            {item.notes && (
              <p className="item-notes" style={{ margin: 0, color: "#cbd5e1", fontSize: "0.88rem", lineHeight: 1.5 }}>
                {item.notes}
              </p>
            )}

            <div className="item-card-footer" style={{ marginTop: "auto", paddingTop: "12px", borderTop: "1px solid rgba(151, 189, 196, 0.15)", display: "flex", flexDirection: "column", gap: "10px" }}>
              <span className="verified-date" style={{ fontSize: "0.8rem", color: "#64748b" }}>
                Checked: <strong style={{ color: "#94a3b8" }}>{item.lastCheckedDate}</strong>
              </span>

              {/* Status Toggle Buttons Bar */}
              <div className="status-toggle-btns" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`btn-tag ${item.status === "AVAILABLE" ? "active" : ""}`}
                  onClick={() => handleStatusChange(item.id, "AVAILABLE")}
                  style={{
                    cursor: "pointer",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    background: item.status === "AVAILABLE" ? "rgba(16, 185, 129, 0.25)" : "rgba(14, 28, 42, 0.8)",
                    border: item.status === "AVAILABLE" ? "1px solid #10b981" : "1px solid rgba(151, 189, 196, 0.25)",
                    color: item.status === "AVAILABLE" ? "#86efac" : "#94a3b8",
                    transition: "all 0.2s ease",
                  }}
                >
                  Available
                </button>
                <button
                  type="button"
                  className={`btn-tag ${item.status === "IN_USE" ? "active" : ""}`}
                  onClick={() => handleStatusChange(item.id, "IN_USE")}
                  style={{
                    cursor: "pointer",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    background: item.status === "IN_USE" ? "rgba(245, 158, 11, 0.25)" : "rgba(14, 28, 42, 0.8)",
                    border: item.status === "IN_USE" ? "1px solid #f59e0b" : "1px solid rgba(151, 189, 196, 0.25)",
                    color: item.status === "IN_USE" ? "#fde68a" : "#94a3b8",
                    transition: "all 0.2s ease",
                  }}
                >
                  In Use
                </button>
                <button
                  type="button"
                  className={`btn-tag btn-unavail ${item.status === "UNAVAILABLE" ? "active" : ""}`}
                  onClick={() => handleStatusChange(item.id, "UNAVAILABLE")}
                  style={{
                    cursor: "pointer",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    background: item.status === "UNAVAILABLE" ? "rgba(239, 68, 68, 0.25)" : "rgba(14, 28, 42, 0.8)",
                    border: item.status === "UNAVAILABLE" ? "1px solid #ef4444" : "1px solid rgba(151, 189, 196, 0.25)",
                    color: item.status === "UNAVAILABLE" ? "#fca5a5" : "#94a3b8",
                    transition: "all 0.2s ease",
                  }}
                >
                  Unavailable
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Equipment Modal */}
      {isAddOpen && (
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
              maxWidth: "480px",
              padding: "26px",
              borderRadius: "14px",
              background: "rgba(10, 24, 38, 0.98)",
              border: "1px solid rgba(0, 240, 255, 0.35)",
              boxShadow: "0 12px 48px rgba(0, 0, 0, 0.5)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <h3 style={{ margin: 0, color: "#ffffff", fontSize: "1.25rem", fontWeight: 700 }}>Stage Medical Equipment Item</h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                style={{ background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", marginBottom: "6px" }}>
                  ITEM NAME
                </label>
                <input
                  type="text"
                  placeholder="e.g. Suction Unit &amp; Catheter Pack"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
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
                  LOCATION / LOCKER
                </label>
                <input
                  type="text"
                  placeholder="e.g. Node 2 Overhead Locker 04"
                  value={newItemLocation}
                  onChange={(e) => setNewItemLocation(e.target.value)}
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
                  EQUIPMENT CATEGORY
                </label>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value as EmergencyEquipmentItem["category"])}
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
                  <option value="resuscitation">Resuscitation (AED/BVM)</option>
                  <option value="monitoring">Monitoring (Vitals)</option>
                  <option value="airway">Airway &amp; Suction</option>
                  <option value="trauma">Trauma &amp; Restraint</option>
                  <option value="pharmaceutical">Pharmaceuticals</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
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
                  onClick={handleAddNewItem}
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
                  Stage Item
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
