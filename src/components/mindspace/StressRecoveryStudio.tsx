import { useState, useEffect, useRef } from "react";
import {
  Wind,
  Compass,
  RotateCcw,
  Globe,
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Eye,
  Hand,
  Volume1,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Info,
} from "lucide-react";
import {
  playSoothingChime,
  saveRecoverySession,
  type RecoveryActivityType,
} from "../../services/mindspaceService";

interface StressRecoveryStudioProps {
  onSessionLogged?: () => void;
}

type StudioTab = "breathing" | "grounding" | "reset" | "earth";

export default function StressRecoveryStudio({ onSessionLogged }: StressRecoveryStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>("breathing");

  // Before/After Stress Ratings
  const [beforeStress, setBeforeStress] = useState<number>(5);
  const [afterStress, setAfterStress] = useState<number | null>(null);
  const [sessionCompletedNotice, setSessionCompletedNotice] = useState<string | null>(null);

  // ----------------------------------------------------
  // GUIDED BREATHING STATE & 3D ENGINE
  // ----------------------------------------------------
  type BreathPhaseType = "Inhale" | "Hold" | "Exhale" | "Pause";

  interface PhaseConfig {
    phase: BreathPhaseType;
    duration: number;
    instruction: string;
    subtext: string;
    targetScale: number;
    chimeFreq: number;
  }

  const PACING_CONFIGS: Record<"relaxing" | "box" | "calming", PhaseConfig[]> = {
    relaxing: [
      { phase: "Inhale", duration: 4, instruction: "INHALE", subtext: "Draw air smoothly in through nose", targetScale: 1.35, chimeFreq: 440 },
      { phase: "Exhale", duration: 4, instruction: "EXHALE", subtext: "Release slowly through mouth", targetScale: 0.85, chimeFreq: 330 },
    ],
    box: [
      { phase: "Inhale", duration: 4, instruction: "INHALE", subtext: "Deep breath in, expanding ribcage", targetScale: 1.35, chimeFreq: 440 },
      { phase: "Hold", duration: 4, instruction: "HOLD", subtext: "Retain gently with calm stillness", targetScale: 1.35, chimeFreq: 520 },
      { phase: "Exhale", duration: 4, instruction: "EXHALE", subtext: "Smoothly empty lungs completely", targetScale: 0.85, chimeFreq: 330 },
      { phase: "Pause", duration: 4, instruction: "PAUSE", subtext: "Rest comfortably in zero pressure", targetScale: 0.85, chimeFreq: 390 },
    ],
    calming: [
      { phase: "Inhale", duration: 4, instruction: "INHALE", subtext: "Gentle 4-second inhalation", targetScale: 1.35, chimeFreq: 440 },
      { phase: "Hold", duration: 2, instruction: "HOLD", subtext: "Brief restorative pause", targetScale: 1.35, chimeFreq: 520 },
      { phase: "Exhale", duration: 6, instruction: "EXHALE", subtext: "Extended soothing exhalation", targetScale: 0.85, chimeFreq: 330 },
      { phase: "Pause", duration: 2, instruction: "PAUSE", subtext: "Rest in calm presence", targetScale: 0.85, chimeFreq: 390 },
    ],
  };

  const [breathingDurationMin, setBreathingDurationMin] = useState<1 | 3 | 5>(3);
  const [breathingPacing, setBreathingPacing] = useState<"relaxing" | "box" | "calming">("box");
  const [breathingState, setBreathingState] = useState<"idle" | "running" | "paused" | "finished">("idle");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(180);
  const [phaseIndex, setPhaseIndex] = useState<number>(0);
  const [phaseSeconds, setPhaseSeconds] = useState<number>(4);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const phaseIndexRef = useRef<number>(0);
  const phaseSecondsRef = useRef<number>(4);
  const breathingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync total seconds when duration changes while idle
  useEffect(() => {
    if (breathingState === "idle") {
      setSecondsRemaining(breathingDurationMin * 60);
    }
  }, [breathingDurationMin, breathingState]);

  // Sync initial phase duration when pacing changes while idle
  useEffect(() => {
    if (breathingState === "idle") {
      const initialPhase = PACING_CONFIGS[breathingPacing][0];
      setPhaseIndex(0);
      setPhaseSeconds(initialPhase.duration);
      phaseIndexRef.current = 0;
      phaseSecondsRef.current = initialPhase.duration;
    }
  }, [breathingPacing, breathingState]);

  // Unified Breathing Loop Engine (Independent of breathPhase to avoid cycle reset)
  useEffect(() => {
    if (breathingState !== "running") {
      if (breathingTimerRef.current) clearInterval(breathingTimerRef.current);
      return;
    }

    const currentPhases = PACING_CONFIGS[breathingPacing];

    // Trigger initial phase chime if at the start of a phase
    if (soundEnabled && phaseSecondsRef.current === currentPhases[phaseIndexRef.current].duration) {
      playSoothingChime(currentPhases[phaseIndexRef.current].chimeFreq, 0.8);
    }

    breathingTimerRef.current = setInterval(() => {
      // 1. Decrement overall session time
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (breathingTimerRef.current) clearInterval(breathingTimerRef.current);
          setBreathingState("finished");
          if (soundEnabled) playSoothingChime(660, 2.0);
          return 0;
        }
        return prev - 1;
      });

      // 2. Decrement active phase countdown
      if (phaseSecondsRef.current > 1) {
        phaseSecondsRef.current -= 1;
        setPhaseSeconds(phaseSecondsRef.current);
      } else {
        // Transition to next phase in sequence
        const nextIdx = (phaseIndexRef.current + 1) % currentPhases.length;
        phaseIndexRef.current = nextIdx;
        const nextDuration = currentPhases[nextIdx].duration;
        phaseSecondsRef.current = nextDuration;
        setPhaseIndex(nextIdx);
        setPhaseSeconds(nextDuration);

        if (soundEnabled) {
          playSoothingChime(currentPhases[nextIdx].chimeFreq, 0.8);
        }
      }
    }, 1000);

    return () => {
      if (breathingTimerRef.current) clearInterval(breathingTimerRef.current);
    };
  }, [breathingState, breathingPacing, soundEnabled]);

  const handleStartBreathing = () => {
    setBreathingState("running");
    if (soundEnabled && phaseSeconds === PACING_CONFIGS[breathingPacing][phaseIndex].duration) {
      playSoothingChime(PACING_CONFIGS[breathingPacing][phaseIndex].chimeFreq, 1.0);
    }
  };

  const handlePauseBreathing = () => {
    setBreathingState("paused");
  };

  const handleStopBreathing = () => {
    setBreathingState("idle");
    const initialPhase = PACING_CONFIGS[breathingPacing][0];
    setSecondsRemaining(breathingDurationMin * 60);
    setPhaseIndex(0);
    setPhaseSeconds(initialPhase.duration);
    phaseIndexRef.current = 0;
    phaseSecondsRef.current = initialPhase.duration;
  };

  const currentPhases = PACING_CONFIGS[breathingPacing];
  const activePhaseConfig = currentPhases[phaseIndex] || currentPhases[0];

  const handleFinishAndLog = (activityType: RecoveryActivityType, title: string, durationSec: number) => {
    const delta = afterStress !== null ? afterStress - beforeStress : undefined;
    saveRecoverySession({
      activityType,
      title,
      durationSeconds: durationSec,
      beforeStress,
      afterStress: afterStress ?? undefined,
      stressDelta: delta,
    });
    setSessionCompletedNotice(
      `Session recorded! Before: ${beforeStress}/10 · After: ${afterStress ?? beforeStress}/10${delta !== undefined ? ` (Self-reported change: ${delta > 0 ? `+${delta}` : delta})` : ""}`,
    );
    onSessionLogged?.();
  };

  // ----------------------------------------------------
  // GROUNDING 5-4-3-2-1 STATE (SPACECRAFT ADAPTED)
  // ----------------------------------------------------
  const [groundingStep, setGroundingStep] = useState(1);
  const [groundingChecked, setGroundingChecked] = useState<Record<number, boolean>>({});

  const groundingStages = [
    {
      step: 1,
      count: 5,
      title: "Notice 5 Visible Habitat Objects",
      desc: "Look around your module. Notice 5 distinct items with specific colors or textures.",
      examples: [
        "Status LED indicator on avionics panel",
        "Fabric texture of velcro equipment tether",
        "Reflective surface of habitat hatch handle",
        "Personal mission patch on locker latch",
        "Earth’s horizon curve through viewing port",
      ],
      icon: Eye,
    },
    {
      step: 2,
      count: 4,
      title: "Notice 4 Physical Sensations",
      desc: "Focus on tactile touch and microgravity contact points.",
      examples: [
        "Pressure of foot restraint loop on boots",
        "Cool smooth texture of metallic handrail",
        "Gentle airflow from ventilation duct against skin",
        "Fit of flight suit collar around shoulders",
      ],
      icon: Hand,
    },
    {
      step: 3,
      count: 3,
      title: "Listen for 3 Habitat Sounds",
      desc: "Distinguish 3 continuous background acoustic sounds of the life support environment.",
      examples: [
        "Constant low drone of primary avionics cooling fans",
        "Soft rhythmic hum of water loop recirculation pump",
        "Occasional clicking of air regulator solenoid valve",
      ],
      icon: Volume1,
    },
    {
      step: 4,
      count: 2,
      title: "Notice 2 Ambient Scent Cues",
      desc: "Notice subtle aromas in the closed habitat environment.",
      examples: [
        "Clean, sanitized smell of HEPA-filtered air",
        "Aroma of recently rehydrated meal or herbal tea",
      ],
      icon: Wind,
    },
    {
      step: 5,
      count: 1,
      title: "Anchor 1 Grounding Affirmation",
      desc: "Hold a single steady intention for yourself and your crew.",
      examples: [
        "“I am safe in this moment. I have my training and my crew.”",
      ],
      icon: Sparkles,
    },
  ];

  // ----------------------------------------------------
  // GUIDED MENTAL RESET STATE
  // ----------------------------------------------------
  const [selectedResetIndex, setSelectedResetIndex] = useState(0);

  const resetRoutines = [
    {
      id: "calm-attention",
      title: "Calm Attention Practice (2 Minutes)",
      durationSec: 120,
      goal: "Steady attention and quiet mental chatter",
      steps: [
        "Gently rest your hands on your lap or float them neutrally in microgravity posture.",
        "Allow your gaze to soften on a fixed point in the cabin.",
        "Take a slow breath in for 4 seconds, feeling your chest expand.",
        "Release smoothly for 6 seconds, letting your jaw and neck loosen.",
        "Notice any urgent thoughts, and gently let them drift like orbital debris.",
        "Return your focus simply to the sensation of air moving across your face.",
      ],
    },
    {
      id: "shift-break",
      title: "Shift-Break Muscular Release (3 Minutes)",
      durationSec: 180,
      goal: "Mitigate postural fatigue from microgravity bracing",
      steps: [
        "In zero-g, astronauts continuously tense neck and hip muscles to stay aligned.",
        "Consciously drop your shoulders away from your ears.",
        "Open and close both fists gently three times, releasing forearm grip tension.",
        "Rotate your wrists slowly clockwise, then counter-clockwise.",
        "Take a full, deep breath and gently roll your neck from side to side.",
        "Feel your spine decompress naturally in neutral body posture.",
      ],
    },
    {
      id: "earth-memory",
      title: "Earth Memory & Perspective (4 Minutes)",
      durationSec: 240,
      goal: "Cognitive reframing through familiar Earth grounding",
      steps: [
        "Close your eyes if comfortable, or look out through the viewing window.",
        "Recall a vivid sensory memory of nature on Earth: a forest, an ocean, or rain.",
        "Remember the sound of wind rustling through real leaves.",
        "Feel the imagined warmth of direct sunlight and the smell of moist soil.",
        "Hold this connection: Earth remains right beneath you, home to everyone you love.",
        "Carry this calm perspective forward into your remaining mission duties.",
      ],
    },
    {
      id: "acute-deescalation",
      title: "Acute Stress De-escalation (2 Minutes)",
      durationSec: 120,
      goal: "Rapid physiological down-regulation after alarms or demanding procedures",
      steps: [
        "Acknowledge the adrenaline response: your body is normally reacting to demanding mission stimuli.",
        "Plant both feet firmly in foot restraints or place both hands flat against the bulkhead.",
        "Take a physiological sigh: two quick inhalations through the nose, followed by a long, relaxed exhale.",
        "Unclench your jaw, drop your shoulders, and let your tongue release from the roof of your mouth.",
        "Re-orient to your current position: note your hatch location, mission elapsed time, and status lights.",
        "You are centered, in control, and mission-ready for the next procedure.",
      ],
    },
  ];

  // ----------------------------------------------------
  // EARTH CONNECTION EXPERIENCE STATE
  // ----------------------------------------------------
  const [earthFullscreen, setEarthFullscreen] = useState(false);
  const [earthAmbientSound, setEarthAmbientSound] = useState(false);
  const earthAudioCtxRef = useRef<AudioContext | null>(null);

  const toggleEarthSound = () => {
    if (!earthAmbientSound) {
      if (typeof window !== "undefined") {
        try {
          const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioContextClass) {
            const ctx = new AudioContextClass();
            // Gentle pink noise / ambient cabin sound
            const bufferSize = ctx.sampleRate * 2;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < bufferSize; i++) {
              const white = Math.random() * 2 - 1;
              b0 = 0.99886 * b0 + white * 0.0555179;
              b1 = 0.99332 * b1 + white * 0.0750759;
              b2 = 0.96900 * b2 + white * 0.1538520;
              output[i] = (b0 + b1 + b2 + white * 0.5362) * 0.04;
            }
            const whiteNoise = ctx.createBufferSource();
            whiteNoise.buffer = noiseBuffer;
            whiteNoise.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(320, ctx.currentTime);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.06, ctx.currentTime);

            whiteNoise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            whiteNoise.start();

            earthAudioCtxRef.current = ctx;
            setEarthAmbientSound(true);
          }
        } catch {}
      }
    } else {
      if (earthAudioCtxRef.current) {
        earthAudioCtxRef.current.close().catch(() => {});
        earthAudioCtxRef.current = null;
      }
      setEarthAmbientSound(false);
    }
  };

  useEffect(() => {
    return () => {
      if (earthAudioCtxRef.current) {
        earthAudioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="stress-recovery-studio-container" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Studio Navigation Tabs */}
      <div className="studio-tabs-bar" style={{ display: "flex", gap: "10px", flexWrap: "wrap", margin: 0, padding: "16px 20px", borderRadius: "12px", background: "rgba(10, 24, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
        <button
          type="button"
          className={`studio-tab-btn ${activeTab === "breathing" ? "active" : ""}`}
          onClick={() => setActiveTab("breathing")}
        >
          <Wind size={16} /> Guided Breathing
        </button>
        <button
          type="button"
          className={`studio-tab-btn ${activeTab === "grounding" ? "active" : ""}`}
          onClick={() => setActiveTab("grounding")}
        >
          <Compass size={16} /> Spacecraft Grounding (5-4-3-2-1)
        </button>
        <button
          type="button"
          className={`studio-tab-btn ${activeTab === "reset" ? "active" : ""}`}
          onClick={() => setActiveTab("reset")}
        >
          <RotateCcw size={16} /> Guided Mental Reset
        </button>
        <button
          type="button"
          className={`studio-tab-btn ${activeTab === "earth" ? "active" : ""}`}
          onClick={() => setActiveTab("earth")}
        >
          <Globe size={16} /> Earth Connection Focus
        </button>
      </div>

      {/* Before/After Stress Tracker Bar */}
      <div className="before-after-tracker-bar" style={{ margin: 0, padding: "18px 22px", borderRadius: "12px", background: "rgba(10, 24, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
        <div className="tracker-row">
          <div className="rating-col">
            <span className="rating-lbl">STRESS BEFORE SESSION:</span>
            <div className="rating-stepper">
              <input
                type="range"
                min="0"
                max="10"
                value={beforeStress}
                onChange={(e) => setBeforeStress(Number(e.target.value))}
                className="slider-input mini-slider"
              />
              <span className="rating-badge">{beforeStress}/10</span>
            </div>
          </div>

          <div className="rating-col">
            <span className="rating-lbl">STRESS AFTER SESSION:</span>
            <div className="rating-stepper">
              <input
                type="range"
                min="0"
                max="10"
                value={afterStress ?? beforeStress}
                onChange={(e) => setAfterStress(Number(e.target.value))}
                className="slider-input mini-slider"
              />
              <span className="rating-badge">
                {afterStress !== null ? `${afterStress}/10` : "Rate after"}
              </span>
            </div>
          </div>

          {afterStress !== null && (
            <div className="rating-diff-box">
              <span className="diff-lbl">SELF-REPORTED CHANGE:</span>
              <strong className={`diff-val ${afterStress < beforeStress ? "improved" : ""}`}>
                {afterStress - beforeStress > 0 ? `+${afterStress - beforeStress}` : afterStress - beforeStress}
              </strong>
            </div>
          )}
        </div>
        <small className="disclaimer-text">
          <Info size={11} /> Self-reported ratings reflect user perception at two moments; they do not establish clinical efficacy.
        </small>
        {sessionCompletedNotice && (
          <div className="session-saved-banner">
            <CheckCircle2 size={13} /> {sessionCompletedNotice}
          </div>
        )}
      </div>

      {/* ========================================================
          TAB 1: GUIDED BREATHING
          ======================================================== */}
      {activeTab === "breathing" && (
        <div className="studio-card breathing-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 38, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
          <div className="breathing-settings-row">
            <div className="setting-group">
              <span className="setting-lbl">DURATION</span>
              <div className="btn-group">
                {[1, 3, 5].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`button ${breathingDurationMin === m ? "primary" : "outline"} small-btn`}
                    disabled={breathingState === "running"}
                    onClick={() => {
                      setBreathingDurationMin(m as 1 | 3 | 5);
                      setSecondsRemaining(m * 60);
                    }}
                  >
                    {m} Min
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <span className="setting-lbl">PACING STYLE</span>
              <div className="btn-group">
                {(
                  [
                    { id: "relaxing", label: "4s / 4s Relaxing" },
                    { id: "box", label: "4-4-4-4 Box" },
                    { id: "calming", label: "4s / 6s Calming" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`button ${breathingPacing === p.id ? "primary" : "outline"} small-btn`}
                    disabled={breathingState === "running"}
                    onClick={() => setBreathingPacing(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group audio-toggle">
              <button
                type="button"
                className={`icon-btn ${soundEnabled ? "active" : ""}`}
                onClick={() => setSoundEnabled(!soundEnabled)}
                title={soundEnabled ? "Sound Chimes Active" : "Sound Muted"}
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <button
                type="button"
                className={`button outline small-btn ${reducedMotion ? "active" : ""}`}
                onClick={() => setReducedMotion(!reducedMotion)}
              >
                {reducedMotion ? "Motion: Reduced" : "Motion: Fluid"}
              </button>
            </div>
          </div>

          {/* 3D Premium Animated Visual Breathing Sphere */}
          <div className="breathing-stage" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", margin: "24px 0", minHeight: "330px" }}>
            <div style={{ position: "relative", width: "230px", height: "230px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Outer Orbital Glowing Dashed Halo */}
              <div
                className="breathing-orb-halo"
                style={{
                  position: "absolute",
                  inset: "-18px",
                  borderRadius: "50%",
                  border: `2px dashed ${
                    activePhaseConfig.phase === "Hold"
                      ? "rgba(52, 211, 153, 0.5)"
                      : activePhaseConfig.phase === "Exhale"
                        ? "rgba(129, 140, 248, 0.5)"
                        : activePhaseConfig.phase === "Pause"
                          ? "rgba(148, 163, 184, 0.4)"
                          : "rgba(56, 189, 248, 0.55)"
                  }`,
                  boxShadow: `0 0 30px ${
                    activePhaseConfig.phase === "Hold"
                      ? "rgba(52, 211, 153, 0.35)"
                      : activePhaseConfig.phase === "Exhale"
                        ? "rgba(129, 140, 248, 0.35)"
                        : "rgba(56, 189, 248, 0.4)"
                  }`,
                  animation: breathingState === "running" ? "spin 18s linear infinite" : "none",
                  pointerEvents: "none",
                  transition: "border-color 1s ease, box-shadow 1s ease",
                }}
              />

              {/* 3D Photorealistic Light Reflection Layer */}
              <div
                className="breathing-sphere-3d-ball"
                style={{
                  width: "185px",
                  height: "185px",
                  borderRadius: "50%",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: breathingState === "idle" ? "pointer" : "default",
                  transform: reducedMotion
                    ? "scale(1.0)"
                    : breathingState === "running" || breathingState === "paused"
                      ? `scale(${activePhaseConfig.targetScale})`
                      : "scale(1.0)",
                  transition: reducedMotion
                    ? "none"
                    : `transform ${activePhaseConfig.duration}s cubic-bezier(0.4, 0, 0.2, 1), box-shadow ${activePhaseConfig.duration}s ease, background 1.5s ease`,
                  background:
                    breathingState === "finished"
                      ? "radial-gradient(circle at 35% 30%, #ecfdf5 0%, #10b981 26%, #047857 54%, #064e3b 76%, #022c22 94%, #01140e 100%)"
                      : activePhaseConfig.phase === "Hold" && breathingState === "running"
                        ? "radial-gradient(circle at 35% 30%, #f0fdf4 0%, #34d399 26%, #059669 54%, #065f46 76%, #022c22 94%, #01140e 100%)"
                        : activePhaseConfig.phase === "Exhale" && breathingState === "running"
                          ? "radial-gradient(circle at 35% 30%, #ede9fe 0%, #818cf8 26%, #4f46e5 54%, #3730a3 76%, #1e1b4b 94%, #0d0a27 100%)"
                          : activePhaseConfig.phase === "Pause" && breathingState === "running"
                            ? "radial-gradient(circle at 35% 30%, #f8fafc 0%, #94a3b8 26%, #475569 54%, #334155 76%, #1e293b 94%, #0f172a 100%)"
                            : "radial-gradient(circle at 35% 30%, #e0f2fe 0%, #38bdf8 26%, #0284c7 54%, #075985 76%, #032136 94%, #020c14 100%)",
                  boxShadow:
                    breathingState === "finished"
                      ? "0 25px 65px rgba(0, 0, 0, 0.75), inset -14px -14px 30px rgba(2, 6, 23, 0.95), inset 10px 10px 24px rgba(255, 255, 255, 0.65), 0 0 50px rgba(16, 185, 129, 0.6)"
                      : activePhaseConfig.phase === "Hold" && breathingState === "running"
                        ? "0 25px 65px rgba(0, 0, 0, 0.75), inset -14px -14px 30px rgba(2, 6, 23, 0.95), inset 10px 10px 24px rgba(255, 255, 255, 0.65), 0 0 55px rgba(52, 211, 153, 0.65)"
                        : activePhaseConfig.phase === "Exhale" && breathingState === "running"
                          ? "0 18px 45px rgba(0, 0, 0, 0.65), inset -10px -10px 25px rgba(2, 6, 23, 0.95), inset 8px 8px 18px rgba(255, 255, 255, 0.45), 0 0 35px rgba(129, 140, 248, 0.45)"
                          : activePhaseConfig.phase === "Pause" && breathingState === "running"
                            ? "0 15px 35px rgba(0, 0, 0, 0.6), inset -8px -8px 20px rgba(2, 6, 23, 0.95), inset 6px 6px 15px rgba(255, 255, 255, 0.4), 0 0 25px rgba(148, 163, 184, 0.35)"
                            : "0 25px 65px rgba(0, 0, 0, 0.75), inset -14px -14px 30px rgba(2, 6, 23, 0.95), inset 10px 10px 24px rgba(255, 255, 255, 0.65), 0 0 50px rgba(56, 189, 248, 0.55)",
                }}
                onClick={breathingState === "idle" ? handleStartBreathing : undefined}
              >
                {/* Specular Highlight Orb Glint */}
                <div
                  style={{
                    position: "absolute",
                    top: "16px",
                    left: "24px",
                    width: "48px",
                    height: "26px",
                    borderRadius: "50%",
                    background: "radial-gradient(ellipse at center, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0) 75%)",
                    transform: "rotate(-32deg)",
                    pointerEvents: "none",
                  }}
                />

                <span
                  style={{
                    display: "block",
                    fontSize: "1.15rem",
                    fontWeight: 800,
                    letterSpacing: "0.15em",
                    color: "#ffffff",
                    textShadow: "0 2px 8px rgba(0, 0, 0, 0.8), 0 0 12px rgba(255, 255, 255, 0.4)",
                    textTransform: "uppercase",
                  }}
                >
                  {breathingState === "idle"
                    ? "READY"
                    : breathingState === "finished"
                      ? "COMPLETE"
                      : activePhaseConfig.instruction}
                </span>

                <span
                  style={{
                    display: "block",
                    fontSize: "2rem",
                    fontWeight: 900,
                    color: "#ffffff",
                    textShadow: "0 2px 10px rgba(0, 0, 0, 0.9), 0 0 16px rgba(0, 240, 255, 0.6)",
                    marginTop: "2px",
                    lineHeight: 1.1,
                  }}
                >
                  {breathingState === "running" ? `${phaseSeconds}s` : breathingState === "idle" ? "TAP START" : "✓"}
                </span>

                {breathingState === "running" && (
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      color: "rgba(255, 255, 255, 0.9)",
                      textShadow: "0 1px 4px rgba(0, 0, 0, 0.8)",
                      marginTop: "6px",
                      maxWidth: "140px",
                      textAlign: "center",
                      lineHeight: 1.3,
                    }}
                  >
                    {activePhaseConfig.subtext}
                  </span>
                )}
              </div>
            </div>

            <div className="breathing-time-readout" style={{ marginTop: "24px", textAlign: "center" }}>
              <span className="time-remaining" style={{ display: "block", fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.08em", color: "#00f0ff" }}>
                {String(Math.floor(secondsRemaining / 60)).padStart(2, "0")}:
                {String(secondsRemaining % 60).padStart(2, "0")} REMAINING
              </span>
              <p className="breath-pacing-hint" style={{ margin: "6px 0 0 0", color: "#94a3b8", fontSize: "0.88rem" }}>
                {breathingPacing === "relaxing"
                  ? "4s Inhale (Expand) · 4s Exhale (Contract)"
                  : breathingPacing === "box"
                    ? "4s Inhale · 4s Hold (Full) · 4s Exhale · 4s Pause (Rest)"
                    : "4s Inhale · 2s Hold · 6s Long Exhale · 2s Rest"}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="breathing-controls-row">
            {breathingState === "idle" && (
              <button
                type="button"
                className="button primary"
                onClick={handleStartBreathing}
              >
                <Play size={16} /> Start Breathing Session
              </button>
            )}

            {breathingState === "running" && (
              <>
                <button
                  type="button"
                  className="button outline"
                  onClick={handlePauseBreathing}
                >
                  <Pause size={16} /> Pause
                </button>
                <button
                  type="button"
                  className="button outline alert-btn"
                  onClick={handleStopBreathing}
                >
                  <Square size={16} /> Stop Session
                </button>
              </>
            )}

            {breathingState === "paused" && (
              <>
                <button
                  type="button"
                  className="button primary"
                  onClick={handleStartBreathing}
                >
                  <Play size={16} /> Resume
                </button>
                <button
                  type="button"
                  className="button outline"
                  onClick={handleStopBreathing}
                >
                  <Square size={16} /> Reset
                </button>
              </>
            )}

            {breathingState === "finished" && (
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  handleFinishAndLog(
                    "guided_breathing",
                    `Guided Breathing (${breathingDurationMin} Min - ${breathingPacing})`,
                    breathingDurationMin * 60,
                  );
                  handleStopBreathing();
                }}
              >
                <CheckCircle2 size={16} /> Log Completed Session
              </button>
            )}
          </div>

          <p className="safety-disclaimer-note">
            Comfort Protocol: No forced breath-holding required. Stop at any moment if you experience dizziness or discomfort.
          </p>
        </div>
      )}

      {/* ========================================================
          TAB 2: SPACECRAFT GROUNDING (5-4-3-2-1)
          ======================================================== */}
      {activeTab === "grounding" && (
        <div className="studio-card grounding-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.94)", border: "1px solid rgba(0, 240, 255, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)" }}>
          <div className="grounding-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "20px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>AEROSPACE SENSORY GROUNDING</span>
              <h2 style={{ fontSize: "1.5rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.02em" }}>Orbital 5-4-3-2-1 Technique</h2>
              <p style={{ margin: "2px 0 0 0", color: "#94a3b8", fontSize: "0.92rem" }}>
                Grounding protocol designed to interrupt microgravity stress feedback loops.
              </p>
            </div>
            <span className="grounding-step-tag" style={{ display: "inline-flex", alignItems: "center", padding: "6px 14px", borderRadius: "6px", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.08em", background: "rgba(0, 240, 255, 0.15)", border: "1px solid rgba(0, 240, 255, 0.35)", color: "#00f0ff" }}>
              STEP {groundingStep} OF 5
            </span>
          </div>

          {/* Interactive Step Navigator Bar */}
          <div className="grounding-stepper-row" style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "22px" }}>
            {groundingStages.map((st) => {
              const isActive = st.step === groundingStep;
              const isDone = Boolean(groundingChecked[st.step]);
              return (
                <button
                  key={st.step}
                  type="button"
                  className={`grounding-step-pill ${isActive ? "active" : ""}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px 16px",
                    borderRadius: "10px",
                    background: isActive ? "rgba(0, 240, 255, 0.22)" : isDone ? "rgba(16, 185, 129, 0.15)" : "rgba(14, 28, 42, 0.75)",
                    border: isActive ? "1px solid #00f0ff" : isDone ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid rgba(151, 189, 196, 0.25)",
                    color: "#ffffff",
                    cursor: "pointer",
                    transition: "all 0.2s ease"
                  }}
                  onClick={() => setGroundingStep(st.step)}
                >
                  <span style={{ minWidth: "24px", height: "24px", borderRadius: "50%", background: isActive ? "#00f0ff" : isDone ? "#10b981" : "rgba(0, 240, 255, 0.15)", color: isActive ? "#07121c" : isDone ? "#ffffff" : "#00f0ff", fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.82rem" }}>
                    {isDone ? "✓" : st.count}
                  </span>
                  <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>
                    {st.step === 1 ? "5 Sight" : st.step === 2 ? "4 Touch" : st.step === 3 ? "3 Hearing" : st.step === 4 ? "2 Smell" : "1 Anchor"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Balanced 2-Column Grounding Layout */}
          <div className="grounding-stage-content" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "22px", marginBottom: "24px" }}>
            {groundingStages
              .filter((st) => st.step === groundingStep)
              .map((curr) => {
                const CurrIcon = curr.icon;
                return (
                  <div key={curr.step} style={{ display: "contents" }}>
                    {/* Left Column: Instructions & Suggested Targets */}
                    <div className="grounding-instructions-col" style={{ display: "flex", flexDirection: "column", gap: "16px", background: "rgba(14, 28, 42, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", borderRadius: "12px", padding: "22px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                        <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(0, 240, 255, 0.18)", border: "1px solid #00f0ff", display: "flex", alignItems: "center", justifyContent: "center", color: "#00f0ff", flexShrink: 0 }}>
                          <CurrIcon size={24} />
                        </div>
                        <div>
                          <h3 style={{ fontSize: "1.25rem", color: "#ffffff", fontWeight: 700, margin: "0 0 4px 0" }}>{curr.title}</h3>
                          <p style={{ margin: 0, fontSize: "0.92rem", color: "#94a3b8", lineHeight: 1.5 }}>{curr.desc}</p>
                        </div>
                      </div>

                      <div className="habitat-examples-box" style={{ background: "rgba(8, 20, 32, 0.9)", border: "1px solid rgba(0, 240, 255, 0.22)", borderRadius: "10px", padding: "18px 20px" }}>
                        <span className="examples-lbl" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#00f0ff", letterSpacing: "0.08em", display: "block", marginBottom: "12px" }}>
                          SUGGESTED SPACECRAFT TARGETS (TAP TO FOCUS):
                        </span>
                        <ul className="examples-list" style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
                          {curr.examples.map((ex, idx) => (
                            <li key={idx} style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "12px", fontSize: "0.94rem", color: "#cbd5e1", padding: "8px 12px", borderRadius: "8px", background: "rgba(14, 28, 38, 0.7)", border: "1px solid rgba(151, 189, 196, 0.15)" }}>
                              <span className="bullet" style={{ color: "#00f0ff", flexShrink: 0, fontSize: "1rem" }}>✦</span>
                              <span style={{ flex: 1, letterSpacing: "0.02em", lineHeight: 1.45 }}>{ex}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <label className="grounding-confirm-check" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 18px", borderRadius: "10px", background: groundingChecked[curr.step] ? "rgba(16, 185, 129, 0.18)" : "rgba(0, 240, 255, 0.08)", border: groundingChecked[curr.step] ? "1px solid #10b981" : "1px solid rgba(0, 240, 255, 0.25)", cursor: "pointer", fontSize: "0.95rem", color: "#ffffff", fontWeight: 600, transition: "all 0.2s" }}>
                        <input
                          type="checkbox"
                          checked={Boolean(groundingChecked[curr.step])}
                          onChange={(e) =>
                            setGroundingChecked((prev) => ({
                              ...prev,
                              [curr.step]: e.target.checked,
                            }))
                          }
                          style={{ width: "18px", height: "18px", accentColor: "#00f0ff" }}
                        />
                        <span>{groundingChecked[curr.step] ? "✓ Observed & Grounded in this step" : "Tap here once you have focused on this step"}</span>
                      </label>
                    </div>

                    {/* Right Column: Sensory Calming Anchor Visualizer */}
                    <div className="grounding-visualizer-col" style={{ display: "flex", flexDirection: "column", gap: "14px", background: "rgba(14, 28, 42, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", borderRadius: "12px", padding: "22px" }}>
                      <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.82rem", letterSpacing: "0.08em", fontWeight: 700 }}>
                        SENSORY PROCESSING RADAR
                      </span>
                      
                      {/* Animated Concentric Sensory Rings */}
                      <div style={{ position: "relative", width: "100%", height: "200px", background: "radial-gradient(ellipse at center, rgba(14, 30, 50, 0.95) 0%, rgba(4, 10, 18, 0.98) 100%)", borderRadius: "10px", border: "1px solid rgba(0, 240, 255, 0.3)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                        <svg viewBox="0 0 240 200" style={{ width: "100%", height: "100%" }}>
                          <defs>
                            <radialGradient id="radarPulse" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
                            </radialGradient>
                          </defs>

                          {/* Concentric Sensory Rings (5, 4, 3, 2, 1) */}
                          {[90, 72, 54, 36, 18].map((r, i) => (
                            <circle
                              key={i}
                              cx="120"
                              cy="100"
                              r={r}
                              fill="none"
                              stroke="#00f0ff"
                              strokeWidth={5 - i === curr.count ? "2.5" : "1"}
                              strokeDasharray={5 - i === curr.count ? "none" : "3 4"}
                              opacity={5 - i === curr.count ? "1" : "0.35"}
                            />
                          ))}

                          {/* Active Pulsing Halo on Selected Sensory Stage */}
                          <circle cx="120" cy="100" r={curr.count * 18} fill="url(#radarPulse)">
                            <animate attributeName="r" values={`${curr.count * 18 - 4};${curr.count * 18 + 8};${curr.count * 18 - 4}`} dur="3s" repeatCount="indefinite" />
                          </circle>

                          {/* Center Focus Node */}
                          <circle cx="120" cy="100" r="8" fill="#00f0ff" />
                          <circle cx="120" cy="100" r="14" stroke="#00f0ff" strokeWidth="1.5" fill="none" opacity="0.6" />
                          <text x="120" y="104" fill="#07121c" fontSize="9" fontWeight="800" textAnchor="middle">{curr.count}</text>
                        </svg>

                        <div style={{ position: "absolute", bottom: "8px", left: "10px", background: "rgba(10, 24, 38, 0.85)", padding: "3px 8px", borderRadius: "5px", border: "1px solid rgba(0, 240, 255, 0.2)" }}>
                          <span style={{ fontSize: "0.74rem", color: "#e2f4f8", fontWeight: 600 }}>Active Sensory Channel: {curr.title}</span>
                        </div>
                      </div>

                      <div style={{ padding: "14px 16px", borderRadius: "10px", background: "rgba(0, 240, 255, 0.08)", border: "1px solid rgba(0, 240, 255, 0.2)" }}>
                        <strong style={{ fontSize: "0.85rem", color: "#00f0ff", display: "block", marginBottom: "4px" }}>Neuroscience Principle:</strong>
                        <p style={{ margin: 0, fontSize: "0.86rem", color: "#cbd5e1", lineHeight: 1.5 }}>
                          Systematically shifting focus across concrete physical stimuli interrupts hyper-vigilance and sympathetic nervous system overdrive, engaging the parasympathetic calming response.
                        </p>
                      </div>

                      <div style={{ marginTop: "auto", padding: "10px 14px", borderRadius: "8px", background: "rgba(14, 28, 38, 0.7)", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
                        <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Pacing guidance:</span>
                        <strong style={{ display: "block", color: "#ffffff", fontSize: "0.9rem" }}>Take a slow 4-second breath as you observe each item</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Navigation Controls */}
          <div className="grounding-controls-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", paddingTop: "18px", borderTop: "1px solid rgba(151, 189, 196, 0.2)" }}>
            <button
              type="button"
              className="button outline"
              disabled={groundingStep === 1}
              onClick={() => setGroundingStep((s) => s - 1)}
              style={{ minHeight: "44px", padding: "10px 20px", fontSize: "0.95rem" }}
            >
              <ChevronLeft size={16} /> Previous Step
            </button>

            {groundingStep < 5 ? (
              <button
                type="button"
                className="button primary"
                onClick={() => setGroundingStep((s) => s + 1)}
                style={{ minHeight: "44px", padding: "10px 22px", fontSize: "0.95rem", fontWeight: 700 }}
              >
                Next Sensory Step ({groundingStages[groundingStep]?.title || "Continue"}) <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  handleFinishAndLog(
                    "grounding_54321",
                    "Spacecraft 5-4-3-2-1 Sensory Grounding",
                    120,
                  );
                  setGroundingStep(1);
                  setGroundingChecked({});
                }}
                style={{ minHeight: "44px", padding: "10px 22px", fontSize: "0.95rem", fontWeight: 700 }}
              >
                <CheckCircle2 size={16} /> Complete &amp; Log Grounding
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: GUIDED MENTAL RESET
          ======================================================== */}
      {activeTab === "reset" && (
        <div className="studio-card reset-card" style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)" }}>
          <div className="reset-selector-row" style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "24px" }}>
            {resetRoutines.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                className={`reset-routine-pill ${selectedResetIndex === idx ? "active" : ""}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "6px", padding: "14px 18px", borderRadius: "10px", background: selectedResetIndex === idx ? "rgba(0, 240, 255, 0.18)" : "rgba(14, 28, 38, 0.75)", border: selectedResetIndex === idx ? "1px solid #00f0ff" : "1px solid rgba(151, 189, 196, 0.25)", cursor: "pointer", textAlign: "left", transition: "all 0.2s" }}
                onClick={() => setSelectedResetIndex(idx)}
              >
                <strong style={{ fontSize: "0.96rem", color: "#ffffff", letterSpacing: "0.02em", fontWeight: 700 }}>{r.title}</strong>
                <span style={{ fontSize: "0.84rem", color: "#94a3b8", letterSpacing: "0.02em" }}>{r.goal}</span>
              </button>
            ))}
          </div>

          <div className="reset-routine-body">
            <h3 style={{ fontSize: "1.3rem", fontWeight: 700, color: "#ffffff", letterSpacing: "0.02em", marginBottom: "6px" }}>{resetRoutines[selectedResetIndex].title}</h3>
            <p className="reset-goal-tag" style={{ fontSize: "0.9rem", color: "#7dd3fc", letterSpacing: "0.03em", marginBottom: "20px" }}>
              <strong style={{ color: "#00f0ff" }}>Target:</strong> {resetRoutines[selectedResetIndex].goal}
            </p>

            <div className="reset-steps-list" style={{ display: "flex", flexDirection: "column", gap: "12px", margin: "20px 0" }}>
              {resetRoutines[selectedResetIndex].steps.map((st, i) => (
                <div key={i} className="reset-step-row" style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", gap: "14px", padding: "14px 18px", borderRadius: "10px", background: "rgba(14, 28, 38, 0.85)", border: "1px solid rgba(151, 189, 196, 0.22)" }}>
                  <span className="step-num" style={{ minWidth: "28px", height: "28px", borderRadius: "50%", background: "rgba(0, 240, 255, 0.2)", border: "1px solid #00f0ff", color: "#00f0ff", fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.88rem", flexShrink: 0, marginTop: "2px" }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: "0.95rem", color: "#e2f4f8", letterSpacing: "0.02em", margin: 0, lineHeight: 1.55, flex: 1 }}>
                    {st}
                  </span>
                </div>
              ))}
            </div>

            <div className="reset-action-row">
              <button
                type="button"
                className="button primary"
                onClick={() =>
                  handleFinishAndLog(
                    "mental_reset",
                    resetRoutines[selectedResetIndex].title,
                    resetRoutines[selectedResetIndex].durationSec,
                  )
                }
              >
                <CheckCircle2 size={16} /> Mark Reset Routine Complete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: EARTH CONNECTION FOCUS
          ======================================================== */}
      {activeTab === "earth" && (
        <div className={`studio-card earth-focus-card ${earthFullscreen ? "fullscreen-focus-mode" : ""}`} style={{ padding: "26px", borderRadius: "14px", background: "rgba(10, 24, 34, 0.92)", border: "1px solid rgba(0, 240, 255, 0.25)", boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)" }}>
          <div className="earth-focus-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "18px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.88rem", letterSpacing: "0.1em", fontWeight: 700, textTransform: "uppercase", display: "inline-block" }}>COGNITIVE PERSPECTIVE</span>
              <h2 style={{ fontSize: "1.5rem", color: "#ffffff", fontWeight: 700, margin: 0, letterSpacing: "0.04em" }}>Orbital Earth Connection Experience</h2>
            </div>
            <div className="earth-controls-actions" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <button
                type="button"
                className={`button outline small-btn ${earthAmbientSound ? "active" : ""}`}
                onClick={toggleEarthSound}
              >
                {earthAmbientSound ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span>{earthAmbientSound ? "Cabin Sound: Active" : "Cabin Sound: Off"}</span>
              </button>
              <button
                type="button"
                className="button outline small-btn"
                onClick={() => setEarthFullscreen(!earthFullscreen)}
              >
                {earthFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                <span>{earthFullscreen ? "Exit Focus" : "Fullscreen"}</span>
              </button>
            </div>
          </div>

          {/* Balanced 3-Column Earth Perspective Dashboard */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px", margin: "18px 0" }}>
            {/* Telemetry HUD Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", background: "rgba(14, 28, 42, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", borderRadius: "12px", padding: "20px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.82rem", letterSpacing: "0.08em", fontWeight: 700 }}>
                ORBITAL TELEMETRY
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div>
                  <span style={{ fontSize: "0.74rem", color: "#8da4ae", display: "block" }}>ALTITUDE</span>
                  <strong style={{ fontSize: "1.2rem", color: "#ffffff" }}>408 KM</strong>
                  <small style={{ color: "#34d399", display: "block", fontSize: "0.72rem" }}>Nominal LEO</small>
                </div>
                <div>
                  <span style={{ fontSize: "0.74rem", color: "#8da4ae", display: "block" }}>INCLINATION</span>
                  <strong style={{ fontSize: "1.2rem", color: "#ffffff" }}>51.6°</strong>
                  <small style={{ color: "#7dd3fc", display: "block", fontSize: "0.72rem" }}>ISS Orbit Plane</small>
                </div>
                <div>
                  <span style={{ fontSize: "0.74rem", color: "#8da4ae", display: "block" }}>VELOCITY</span>
                  <strong style={{ fontSize: "1.2rem", color: "#ffffff" }}>27,600 KM/H</strong>
                  <small style={{ color: "#7dd3fc", display: "block", fontSize: "0.72rem" }}>7.66 km/s</small>
                </div>
                <div>
                  <span style={{ fontSize: "0.74rem", color: "#8da4ae", display: "block" }}>ORBIT PERIOD</span>
                  <strong style={{ fontSize: "1.2rem", color: "#ffffff" }}>92.68 MIN</strong>
                  <small style={{ color: "#7dd3fc", display: "block", fontSize: "0.72rem" }}>16 Orbits / 24h</small>
                </div>
              </div>
              <div style={{ marginTop: "auto", paddingTop: "12px", borderTop: "1px solid rgba(151, 189, 196, 0.15)" }}>
                <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Observation Window:</span>
                <strong style={{ display: "block", color: "#00f0ff", fontSize: "0.92rem", marginTop: "2px" }}>Cupola Window 7 (Nadir View)</strong>
              </div>
            </div>

            {/* Animated Graphic Center Column */}
            <div style={{ position: "relative", minHeight: "260px", background: "radial-gradient(ellipse at center, rgba(14, 28, 48, 0.95) 0%, rgba(4, 10, 18, 0.98) 100%)", borderRadius: "12px", border: "1px solid rgba(0, 240, 255, 0.3)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg viewBox="0 0 320 240" style={{ width: "100%", height: "100%", maxHeight: "280px" }}>
                <defs>
                  <radialGradient id="earthBodyGlow" cx="45%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="45%" stopColor="#0284c7" />
                    <stop offset="80%" stopColor="#0369a1" />
                    <stop offset="100%" stopColor="#082f49" />
                  </radialGradient>
                  <radialGradient id="atmoHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="70%" stopColor="#00f0ff" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Starfield */}
                <g opacity="0.6">
                  <circle cx="30" cy="30" r="1" fill="#ffffff" />
                  <circle cx="80" cy="180" r="1.2" fill="#ffffff" />
                  <circle cx="280" cy="40" r="1" fill="#ffffff" />
                  <circle cx="240" cy="200" r="1.5" fill="#38bdf8" />
                  <circle cx="60" cy="90" r="0.8" fill="#ffffff" />
                  <circle cx="290" cy="130" r="1.2" fill="#ffffff" />
                </g>

                {/* Atmospheric Glow Ring */}
                <circle cx="160" cy="120" r="76" fill="url(#atmoHalo)">
                  <animate attributeName="r" values="74;78;74" dur="4s" repeatCount="indefinite" />
                </circle>

                {/* Earth Body */}
                <circle cx="160" cy="120" r="66" fill="url(#earthBodyGlow)" />

                {/* Continents & Cloud Swirls */}
                <path d="M 130 95 Q 145 80 165 90 Q 175 105 160 115 Q 140 120 130 95 Z" fill="#15803d" opacity="0.65" />
                <path d="M 155 130 Q 175 125 185 145 Q 170 165 150 155 Z" fill="#16a34a" opacity="0.6" />
                <path d="M 125 125 Q 140 135 135 150 Z" fill="#15803d" opacity="0.5" />
                <path d="M 120 100 Q 160 110 195 95" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.55" strokeLinecap="round" />
                <path d="M 135 135 Q 170 145 190 130" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round" />

                {/* Nightside Shadow Curve */}
                <path d="M 160 54 A 66 66 0 0 1 160 186 A 35 66 0 0 0 160 54" fill="#020617" opacity="0.45" />

                {/* Orbit Track Ellipse */}
                <ellipse cx="160" cy="120" rx="105" ry="42" fill="none" stroke="#00f0ff" strokeWidth="1.5" strokeDasharray="5 7" opacity="0.55" transform="rotate(-18 160 120)" />

                {/* Orbiting Spacecraft Marker */}
                <g>
                  <circle cx="75" cy="98" r="5" fill="#34d399">
                    <animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="75" cy="98" r="10" stroke="#34d399" strokeWidth="1" fill="none" opacity="0.6">
                    <animate attributeName="r" values="6;14;6" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.8;0.1;0.8" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <text x="75" y="86" fill="#34d399" fontSize="9" fontWeight="700" textAnchor="middle">ASTRA LEO</text>
                </g>
              </svg>

              <div style={{ position: "absolute", bottom: "8px", left: "12px", background: "rgba(10, 24, 38, 0.8)", padding: "3px 8px", borderRadius: "5px", border: "1px solid rgba(0, 240, 255, 0.2)" }}>
                <span style={{ fontSize: "0.72rem", color: "#e2f4f8", fontWeight: 600 }}>Real-Time Orbit Perspective Visualizer</span>
              </div>
            </div>

            {/* Psychological Reframe Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", background: "rgba(14, 28, 42, 0.88)", border: "1px solid rgba(151, 189, 196, 0.25)", borderRadius: "12px", padding: "20px" }}>
              <span className="eyebrow" style={{ color: "#00f0ff", fontSize: "0.82rem", letterSpacing: "0.08em", fontWeight: 700 }}>
                THE OVERVIEW EFFECT
              </span>
              <h4 style={{ margin: "2px 0 0 0", color: "#ffffff", fontSize: "1.05rem", fontWeight: 700 }}>
                Planetary Grounding
              </h4>
              <p style={{ margin: 0, fontSize: "0.88rem", color: "#cbd5e1", lineHeight: 1.55 }}>
                Viewing Earth suspended in deep space stimulates cognitive reframing, lowering acute autonomic stress and reinforcing psychological connection to humanity.
              </p>
              <div style={{ marginTop: "auto", padding: "10px 12px", borderRadius: "8px", background: "rgba(0, 240, 255, 0.08)", border: "1px solid rgba(0, 240, 255, 0.25)" }}>
                <strong style={{ fontSize: "0.82rem", color: "#00f0ff", display: "block" }}>Pacing Synchrony:</strong>
                <span style={{ fontSize: "0.8rem", color: "#e2f4f8" }}>Inhale 4s · Hold 2s · Exhale 6s as Earth glides below.</span>
              </div>
            </div>
          </div>

          <div className="earth-perspective-quote" style={{ marginTop: "16px", padding: "14px 20px", background: "rgba(14, 28, 38, 0.7)", borderRadius: "10px", border: "1px solid rgba(151, 189, 196, 0.2)" }}>
            <p style={{ fontSize: "0.95rem", color: "#cbd5e1", letterSpacing: "0.03em", lineHeight: 1.6, fontStyle: "italic", textAlign: "center", margin: 0 }}>
              “You don’t see any boundaries or lines of trade; you see one whole, fragile planet protected only by a paper-thin atmosphere.”
            </p>
          </div>

          <div className="earth-card-footer" style={{ marginTop: "22px", display: "flex", justifyContent: "center" }}>
            <button
              type="button"
              className="button primary"
              onClick={() =>
                handleFinishAndLog(
                  "earth_connection",
                  "Orbital Earth Connection Viewing Focus",
                  300,
                )
              }
            >
              <CheckCircle2 size={16} /> Complete &amp; Log 5-Min Perspective Pause
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
