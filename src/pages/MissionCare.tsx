import { useState, useEffect } from "react";
import {
  Siren,
  Activity,
  ClipboardList,
  Globe,
  Users,
  Box,
  Clock,
  Bell,
  BookOpen,
  Radio,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getActiveEnvironment,
  getEquipmentInventory,
  type MissionEnvironmentId,
  type EmergencyEquipmentItem,
  MISSION_ENVIRONMENTS,
} from "../services/missionCareService";

import EmergencyAssistView from "../components/missioncare/EmergencyAssistView";
import VitalMeasurementGuideView from "../components/missioncare/VitalMeasurementGuideView";
import SymptomAssessmentView from "../components/missioncare/SymptomAssessmentView";
import MissionEnvironmentView from "../components/missioncare/MissionEnvironmentView";
import CrewResponseView from "../components/missioncare/CrewResponseView";
import EmergencyEquipmentView from "../components/missioncare/EmergencyEquipmentView";
import EmergencyTimelineView from "../components/missioncare/EmergencyTimelineView";
import HealthRemindersView from "../components/missioncare/HealthRemindersView";
import OfflineMedicalResourcesView from "../components/missioncare/OfflineMedicalResourcesView";
import TrainingScenarioBar from "../components/missioncare/TrainingScenarioBar";

interface MissionCareProps {
  subpage?: string | null;
  setSubpage?: (sp: string | null) => void;
}

export type MissionCareTab =
  | "emergency"
  | "vitals"
  | "assessment"
  | "environment"
  | "crew"
  | "equipment"
  | "timeline"
  | "reminders"
  | "resources";

const TABS: { id: MissionCareTab; label: string; icon: typeof Siren }[] = [
  { id: "emergency", label: "Emergency Guide", icon: Siren },
  { id: "vitals", label: "Check Vitals", icon: Activity },
  { id: "equipment", label: "Medical Supplies & AED", icon: Box },
  { id: "timeline", label: "Emergency Timeline", icon: Clock },
];

export default function MissionCare({ subpage, setSubpage }: MissionCareProps) {
  const [activeTab, setActiveTab] = useState<MissionCareTab>("emergency");
  const [currentEnv, setCurrentEnv] = useState<MissionEnvironmentId>(getActiveEnvironment);
  const [equipment] = useState<EmergencyEquipmentItem[]>(getEquipmentInventory);

  useEffect(() => {
    if (subpage) {
      if (subpage === "emergency" || subpage === "care" || subpage === "emergency-help") {
        setActiveTab("emergency");
      } else if (subpage === "vitals") {
        setActiveTab("vitals");
      } else if (subpage === "assessment" || subpage === "triage") {
        setActiveTab("assessment");
      } else if (subpage === "environment" || subpage === "delay") {
        setActiveTab("environment");
      } else if (subpage === "crew") {
        setActiveTab("crew");
      } else if (subpage === "equipment" || subpage === "gear") {
        setActiveTab("equipment");
      } else if (subpage === "timeline" || subpage === "logs") {
        setActiveTab("timeline");
      } else if (subpage === "reminders") {
        setActiveTab("reminders");
      } else if (subpage === "resources" || subpage === "offline") {
        setActiveTab("resources");
      }
    }
  }, [subpage]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as MissionCareTab);
    // Keep subpage locked to emergency-help so parent SpaceSafetyPage does not reset to overview
    if (setSubpage) {
      setSubpage("emergency-help");
    }
  };

  return (
    <div className="missioncare-cockpit-frame">
      {/* Top Interactive Training Bar */}
      <TrainingScenarioBar onScenarioChange={() => handleTabChange("emergency")} />

      {/* Main MissionCare Tab Bar - Simplified 4 Core Tabs */}
      <nav className="missioncare-nav-bar" aria-label="MissionCare sections" style={{ marginTop: "14px" }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`care-nav-tab ${activeTab === id ? "active" : ""} ${id === "emergency" ? "emergency-tab" : ""}`}
            onClick={() => handleTabChange(id)}
          >
            <Icon size={14} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Active Tab View Rendering */}
      <div className="missioncare-tab-content-area">
        {activeTab === "emergency" && (
          <EmergencyAssistView
            environment={currentEnv}
            equipment={equipment}
            onNavigateTab={handleTabChange}
            onOpenTimeline={() => handleTabChange("timeline")}
          />
        )}

        {activeTab === "vitals" && <VitalMeasurementGuideView />}

        {activeTab === "assessment" && <SymptomAssessmentView />}

        {activeTab === "environment" && (
          <MissionEnvironmentView
            currentEnv={currentEnv}
            onEnvironmentChange={(env) => setCurrentEnv(env)}
          />
        )}

        {activeTab === "crew" && <CrewResponseView />}

        {activeTab === "equipment" && <EmergencyEquipmentView currentEnv={currentEnv} />}

        {activeTab === "timeline" && <EmergencyTimelineView />}

        {activeTab === "reminders" && <HealthRemindersView />}

        {activeTab === "resources" && <OfflineMedicalResourcesView />}
      </div>
    </div>
  );
}
