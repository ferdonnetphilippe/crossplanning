import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "./supabase.js";

const STORAGE_KEY = "crossplanning-v2";

// --- DATA ---
const DEFAULT_VIDEOGRAPHERS = [
  { id: "v1", name: "Milan", color: "#E8453C", accessCode: "MILAN" },
  { id: "v2", name: "Sacha", color: "#2D7FF9", accessCode: "SACHA" },
  { id: "v3", name: "Orlo", color: "#18BFFF", accessCode: "ORLO" },
  { id: "v4", name: "Philippe", color: "#FF6F2C", accessCode: "PHILIPPE" },
  { id: "v5", name: "Eli", color: "#8B5CF6", accessCode: "ELI" },
];

const DEFAULT_CHEFS = [
  { id: "c1", name: "Brynn", specialty: "", city: "Le Mans", accessCode: "BRYNN" },
  { id: "c2", name: "Bintou", specialty: "", city: "Le Mans", accessCode: "BINTOU" },
  { id: "c3", name: "Joseph", specialty: "", city: "Le Mans", accessCode: "JOSEPH" },
  { id: "c4", name: "Michel", specialty: "", city: "Le Mans", accessCode: "MICHEL" },
  { id: "c5", name: "Nicole", specialty: "", city: "Le Mans", accessCode: "NICOLE" },
  { id: "c6", name: "Sylvette", specialty: "", city: "Le Mans", accessCode: "SYLVETTE" },
];

const WEEK_DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const SLOTS = ["Matin", "Après-midi", "Journée"];
const STATUS_MAP = {
  available: { label: "Disponible", color: "#20C933", icon: "✓" },
  maybe: { label: "Peut-être", color: "#FCB400", icon: "~" },
  unavailable: { label: "Indisponible", color: "#E8453C", icon: "✕" },
};

function getWeekDates(offset = 0) {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1) + offset * 7;
  return WEEK_DAYS.map((_, i) => {
    const d = new Date(now);
    d.setDate(diff + i);
    return d;
  });
}

// Week range: next week to end of June 2026
function getWeekRange() {
  const now = new Date();
  const endJune = new Date(2026, 5, 28); // June 28, 2026 (last Sun of June)
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const minOffset = 1; // start next week
  const weeksToEnd = Math.ceil((endJune - now) / msPerWeek);
  const maxOffset = Math.max(minOffset, weeksToEnd);
  return { minOffset, maxOffset };
}

const WEEK_RANGE = getWeekRange();

function fmtDate(d) {
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function generateAccessCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// --- COMPONENTS ---

function AnimatedMount({ children, delay = 0, className = "" }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {children}
    </div>
  );
}

function StatusPill({ status, onClick, compact = false }) {
  const s = STATUS_MAP[status];
  return (
    <button
      onClick={onClick}
      style={{
        background: s.color + "18",
        border: `1.5px solid ${s.color}44`,
        color: s.color,
        borderRadius: 20,
        padding: compact ? "3px 8px" : "5px 14px",
        fontSize: compact ? 11 : 12,
        fontWeight: 600,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        transition: "all 0.2s ease",
        letterSpacing: "0.02em",
        fontFamily: "'DM Sans', sans-serif",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = s.color + "30";
        e.currentTarget.style.transform = "scale(1.05)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = s.color + "18";
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      <span style={{ fontSize: compact ? 10 : 13 }}>{s.icon}</span>
      {!compact && s.label}
    </button>
  );
}

function ToggleStatus({ value, onChange }) {
  const statuses = ["available", "maybe", "unavailable"];
  const next = () => {
    const idx = statuses.indexOf(value);
    onChange(statuses[(idx + 1) % 3]);
  };
  return <StatusPill status={value} onClick={next} />;
}

function AccessCodeBadge({ code }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      style={{
        background: "rgba(0,0,0,0.06)",
        border: "1px dashed rgba(0,0,0,0.15)",
        borderRadius: 8,
        padding: "6px 14px",
        color: "#2d2d3f",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 13,
        cursor: "pointer",
        letterSpacing: "0.15em",
        color: "#2d2d3f",
        transition: "all 0.2s",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.background = "rgba(0,0,0,0.1)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.background = "rgba(0,0,0,0.06)")
      }
    >
      <span style={{ fontSize: 11, opacity: 0.5 }}>
        {copied ? "✓ Copié" : "Code"}
      </span>
      {code}
    </button>
  );
}

// --- VIEWS ---

function LoginView({ onLogin, chefs, videographers }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    const chef = chefs.find((c) => c.accessCode === code.toUpperCase());
    const vid = videographers.find((v) => v.accessCode === code.toUpperCase());
    if (chef) {
      onLogin({ type: "chef", id: chef.id });
    } else if (vid) {
      onLogin({ type: "videographer", id: vid.id });
    } else if (code.toUpperCase() === "ADMIN") {
      onLogin({ type: "admin" });
    } else {
      setError("Code inconnu");
      setTimeout(() => setError(""), 2000);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FAFAFE",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "radial-gradient(ellipse at 20% 50%, rgba(232,69,60,0.05) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(45,127,249,0.03) 0%, transparent 60%)",
          pointerEvents: "none",
        }}
      />
      <AnimatedMount>
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <div
            style={{
              fontSize: 11,
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "rgba(0,0,0,0.3)",
              marginBottom: 16,
              fontWeight: 500,
            }}
          >
            Rennes × Le Mans
          </div>
          <h1
            style={{
              color: "#2d2d3f",
              fontSize: 42,
              fontWeight: 300,
              letterSpacing: "-0.03em",
              margin: "0 0 8px 0",
              lineHeight: 1.1,
              color: "#1a1a2e",
            }}
          >
            Cross
            <span style={{ fontWeight: 700, color: "#E8453C" }}>Planning</span>
          </h1>
          <p
            style={{
              color: "rgba(0,0,0,0.4)",
              fontSize: 14,
              margin: "0 0 48px 0",
              lineHeight: 1.6,
            }}
          >
            Coordination des tournages vidéo
          </p>

          <div
            style={{
              background: "rgba(0,0,0,0.03)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: 20,
              padding: 40,
            }}
          >
            <label
              style={{
                display: "block",
                fontSize: 11,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color: "rgba(0,0,0,0.35)",
                marginBottom: 12,
                textAlign: "left",
                fontWeight: 500,
              }}
            >
              Code d'accès
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="XXXXXX"
              style={{
                width: "100%",
                boxSizing: "border-box",
                background: "rgba(0,0,0,0.04)",
                border: `1.5px solid ${error ? "#E8453C" : "rgba(0,0,0,0.08)"}`,
                borderRadius: 12,
                padding: "16px 20px",
                color: "#2d2d3f",
                fontSize: 20,
                fontFamily: "'JetBrains Mono', monospace",
                letterSpacing: "0.25em",
                textAlign: "center",
                outline: "none",
                transition: "border-color 0.3s",
              }}
              onFocus={(e) =>
                !error &&
                (e.target.style.borderColor = "rgba(0,0,0,0.2)")
              }
              onBlur={(e) =>
                !error &&
                (e.target.style.borderColor = "rgba(0,0,0,0.08)")
              }
            />
            {error && (
              <div
                style={{
                  color: "#E8453C",
                  fontSize: 12,
                  marginTop: 8,
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              style={{
                width: "100%",
                marginTop: 20,
                padding: "14px",
                background: "linear-gradient(135deg, #E8453C 0%, #d63031 100%)",
                border: "none",
                borderRadius: 12,
                color: "#fff",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                letterSpacing: "0.05em",
                transition: "all 0.3s",
                fontFamily: "'DM Sans', sans-serif",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              Accéder au planning
            </button>
          </div>

          <p
            style={{
              color: "rgba(0,0,0,0.2)",
              fontSize: 11,
              marginTop: 24,
            }}
          >
            Tapez <strong style={{ color: "rgba(0,0,0,0.4)" }}>ADMIN</strong> pour
            l'accès organisateur
          </p>
        </div>
      </AnimatedMount>
    </div>
  );
}

function ChefView({ chef, availability, onUpdate, weekOffset, setWeekOffset }) {
  const dates = getWeekDates(weekOffset);

  const getSlotStatus = (dayIdx, slotIdx) => {
    const key = `${weekOffset}-${dayIdx}-${slotIdx}`;
    return availability[key] || "unavailable";
  };

  const toggleSlot = (dayIdx, slotIdx) => {
    const key = `${weekOffset}-${dayIdx}-${slotIdx}`;
    const current = getSlotStatus(dayIdx, slotIdx);
    const next =
      current === "unavailable"
        ? "available"
        : current === "available"
          ? "maybe"
          : "unavailable";
    onUpdate(chef.id, key, next);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FAFAFE",
        fontFamily: "'DM Sans', sans-serif",
        color: "#2d2d3f",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "radial-gradient(ellipse at 30% 80%, rgba(32,201,51,0.04) 0%, transparent 50%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "30px 20px", position: "relative" }}>
        <AnimatedMount>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 40,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: "0.25em",
                  textTransform: "uppercase",
                  color: "rgba(0,0,0,0.25)",
                  marginBottom: 8,
                }}
              >
                Votre espace personnel
              </div>
              <h1
                style={{
                  fontSize: 28,
                  fontWeight: 300,
                  margin: 0,
                  letterSpacing: "-0.02em",
                }}
              >
                {chef.name}
              </h1>
              <div style={{ fontSize: 12, color: "rgba(0,0,0,0.35)", marginTop: 4 }}>
                📍 {chef.city}
                {chef.specialty && ` · ${chef.specialty}`}
              </div>
            </div>
          </div>
        </AnimatedMount>

        <AnimatedMount delay={100}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 24,
            }}
          >
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              style={{
                background: "rgba(0,0,0,0.04)",
                border: "1px solid rgba(0,0,0,0.12)",
                borderRadius: 10,
                color: "#2d2d3f",
                padding: "8px 16px",
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              ← Sem. préc.
            </button>
            <div style={{ fontSize: 14, fontWeight: 500, color: "rgba(0,0,0,0.6)" }}>
              {fmtDate(dates[0])} — {fmtDate(dates[6])}
            </div>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              style={{
                background: "rgba(0,0,0,0.04)",
                border: "1px solid rgba(0,0,0,0.12)",
                borderRadius: 10,
                color: "#2d2d3f",
                padding: "8px 16px",
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Sem. suiv. →
            </button>
          </div>
        </AnimatedMount>

        <AnimatedMount delay={200}>
          <div
            style={{
              background: "rgba(0,0,0,0.02)",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "80px repeat(3, 1fr)",
                borderBottom: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ padding: 12 }} />
              {SLOTS.map((s) => (
                <div
                  key={s}
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "rgba(0,0,0,0.3)",
                  }}
                >
                  {s}
                </div>
              ))}
            </div>

            {WEEK_DAYS.map((day, di) => (
              <div
                key={di}
                style={{
                  display: "grid",
                  gridTemplateColumns: "80px repeat(3, 1fr)",
                  borderBottom:
                    di < 6 ? "1px solid rgba(0,0,0,0.04)" : "none",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "rgba(0,0,0,0.02)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <div
                  style={{
                    padding: "14px 12px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{day}</div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(0,0,0,0.3)",
                      marginTop: 2,
                    }}
                  >
                    {fmtDate(dates[di])}
                  </div>
                </div>
                {SLOTS.map((_, si) => (
                  <div
                    key={si}
                    style={{
                      padding: "10px 8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ToggleStatus
                      value={getSlotStatus(di, si)}
                      onChange={() => toggleSlot(di, si)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </AnimatedMount>

        <AnimatedMount delay={300}>
          <div
            style={{
              marginTop: 24,
              padding: 20,
              background: "rgba(0,0,0,0.02)",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{ fontSize: 11, color: "rgba(0,0,0,0.4)" }}>
              Cliquez sur chaque créneau pour changer votre disponibilité. Les informations
              des autres cuisiniers ne sont pas visibles.
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              {Object.entries(STATUS_MAP).map(([k, v]) => (
                <span
                  key={k}
                  style={{
                    fontSize: 10,
                    color: v.color,
                    display: "flex",
                    alignItems: "center",
                    gap: 3,
                  }}
                >
                  {v.icon} {v.label}
                </span>
              ))}
            </div>
          </div>
        </AnimatedMount>
      </div>
    </div>
  );
}

function VideographerView({ vid, availability, onUpdate, weekOffset, setWeekOffset }) {
  const dates = getWeekDates(weekOffset);

  const getSlotStatus = (dayIdx, slotIdx) => {
    const key = `${weekOffset}-${dayIdx}-${slotIdx}`;
    return availability[key] || "unavailable";
  };

  const toggleSlot = (dayIdx, slotIdx) => {
    const key = `${weekOffset}-${dayIdx}-${slotIdx}`;
    const current = getSlotStatus(dayIdx, slotIdx);
    const next =
      current === "unavailable"
        ? "available"
        : current === "available"
          ? "maybe"
          : "unavailable";
    onUpdate(vid.id, key, next);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FAFAFE",
        fontFamily: "'DM Sans', sans-serif",
        color: "#2d2d3f",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            `radial-gradient(ellipse at 30% 80%, ${vid.color}12 0%, transparent 50%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "30px 20px", position: "relative" }}>
        <AnimatedMount>
          <div style={{ marginBottom: 40 }}>
            <div
              style={{
                fontSize: 10,
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                color: "rgba(0,0,0,0.25)",
                marginBottom: 8,
              }}
            >
              Espace vidéaste
            </div>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 300,
                margin: 0,
                letterSpacing: "-0.02em",
                color: "#1a1a2e",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{
                width: 36, height: 36, borderRadius: 10,
                background: vid.color + "20", border: `2px solid ${vid.color}`,
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, fontWeight: 700, color: vid.color,
              }}>
                {vid.name.charAt(0)}
              </span>
              {vid.name}
            </h1>
            <div style={{ fontSize: 12, color: "rgba(0,0,0,0.35)", marginTop: 4 }}>
              📍 Rennes · Équipe vidéo
            </div>
          </div>
        </AnimatedMount>

        <AnimatedMount delay={100}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 24,
            }}
          >
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              style={{
                background: "rgba(0,0,0,0.04)",
                border: "1px solid rgba(0,0,0,0.12)",
                borderRadius: 10,
                color: "#2d2d3f",
                padding: "8px 16px",
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              ← Sem. préc.
            </button>
            <div style={{ fontSize: 14, fontWeight: 500, color: "rgba(0,0,0,0.6)" }}>
              {fmtDate(dates[0])} — {fmtDate(dates[6])}
            </div>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              style={{
                background: "rgba(0,0,0,0.04)",
                border: "1px solid rgba(0,0,0,0.12)",
                borderRadius: 10,
                color: "#2d2d3f",
                padding: "8px 16px",
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Sem. suiv. →
            </button>
          </div>
        </AnimatedMount>

        <AnimatedMount delay={200}>
          <div
            style={{
              background: "rgba(0,0,0,0.02)",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "80px repeat(3, 1fr)",
                borderBottom: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ padding: 12 }} />
              {SLOTS.map((s) => (
                <div
                  key={s}
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "rgba(0,0,0,0.3)",
                  }}
                >
                  {s}
                </div>
              ))}
            </div>

            {WEEK_DAYS.map((day, di) => (
              <div
                key={di}
                style={{
                  display: "grid",
                  gridTemplateColumns: "80px repeat(3, 1fr)",
                  borderBottom:
                    di < 6 ? "1px solid rgba(0,0,0,0.04)" : "none",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "rgba(0,0,0,0.02)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <div
                  style={{
                    padding: "14px 12px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{day}</div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(0,0,0,0.3)",
                      marginTop: 2,
                    }}
                  >
                    {fmtDate(dates[di])}
                  </div>
                </div>
                {SLOTS.map((_, si) => (
                  <div
                    key={si}
                    style={{
                      padding: "10px 8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ToggleStatus
                      value={getSlotStatus(di, si)}
                      onChange={() => toggleSlot(di, si)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </AnimatedMount>

        <AnimatedMount delay={300}>
          <div
            style={{
              marginTop: 24,
              padding: 20,
              background: "rgba(0,0,0,0.02)",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{ fontSize: 11, color: "rgba(0,0,0,0.4)" }}>
              Indiquez vos disponibilités pour les déplacements au Mans. Seul l'organisateur voit l'ensemble.
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              {Object.entries(STATUS_MAP).map(([k, v]) => (
                <span
                  key={k}
                  style={{
                    fontSize: 10,
                    color: v.color,
                    display: "flex",
                    alignItems: "center",
                    gap: 3,
                  }}
                >
                  {v.icon} {v.label}
                </span>
              ))}
            </div>
          </div>
        </AnimatedMount>
      </div>
    </div>
  );
}

function AdminView({
  videographers,
  chefs,
  availability,
  vidAvailability,
  sessions,
  setSessions,
  onUpdateChef,
  weekOffset,
  setWeekOffset,
}) {
  const [activeTab, setActiveTab] = useState("matrix");
  const [selectedChef, setSelectedChef] = useState(null);
  const dates = getWeekDates(weekOffset);

  const getChefStatus = (chefId, dayIdx, slotIdx) => {
    const key = `${weekOffset}-${dayIdx}-${slotIdx}`;
    return (availability[chefId] && availability[chefId][key]) || "unavailable";
  };

  const getVidStatus = (vidId, dayIdx, slotIdx) => {
    const key = `${weekOffset}-${dayIdx}-${slotIdx}`;
    return (vidAvailability[vidId] && vidAvailability[vidId][key]) || "unavailable";
  };

  const getChefSlots = () => {
    return chefs.map((chef) => {
      const slots = [];
      WEEK_DAYS.forEach((day, di) => {
        SLOTS.forEach((slot, si) => {
          const status = getChefStatus(chef.id, di, si);
          if (status === "available" || status === "maybe") {
            slots.push({ day, date: fmtDate(dates[di]), slot, dayIdx: di, slotIdx: si, status });
          }
        });
      });
      return { chef, slots };
    });
  };

  const getAssignedVid = (dayIdx, slotIdx, chefId) => {
    for (const [key, val] of Object.entries(sessions)) {
      if (val.weekOffset === weekOffset && val.dayIdx === dayIdx && val.slotIdx === slotIdx && val.chefId === chefId) {
        return videographers.find((v) => v.id === val.vidId);
      }
    }
    return null;
  };

  const isVidBusy = (vidId, dayIdx, slotIdx) => {
    // Check if vid is unavailable
    const vidStatus = getVidStatus(vidId, dayIdx, slotIdx);
    if (vidStatus === "unavailable") return true;
    // Check if already assigned elsewhere
    for (const [key, val] of Object.entries(sessions)) {
      if (val.weekOffset === weekOffset && val.dayIdx === dayIdx && val.slotIdx === slotIdx && val.vidId === vidId) {
        return true;
      }
    }
    return false;
  };

  const isVidMaybe = (vidId, dayIdx, slotIdx) => {
    return getVidStatus(vidId, dayIdx, slotIdx) === "maybe";
  };

  const scheduleSession = async (dayIdx, slotIdx, chefId, vidId) => {
    const key = `session-${weekOffset}-${dayIdx}-${slotIdx}-${chefId}-${vidId}`;
    setSessions((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = { weekOffset, dayIdx, slotIdx, chefId, vidId };
      return next;
    });
    // Sync to Supabase
    try {
      const { data: existing } = await supabase.from("sessions").select("id").eq("session_key", key);
      if (existing && existing.length > 0) {
        await supabase.from("sessions").delete().eq("session_key", key);
      } else {
        await supabase.from("sessions").insert({
          session_key: key,
          week_offset: weekOffset,
          day_idx: dayIdx,
          slot_idx: slotIdx,
          chef_id: chefId,
          vid_id: vidId,
        });
      }
    } catch (e) { console.error("Session save error:", e); }
  };

  const isScheduled = (dayIdx, slotIdx, chefId, vidId) => {
    const key = `session-${weekOffset}-${dayIdx}-${slotIdx}-${chefId}-${vidId}`;
    return !!sessions[key];
  };

  const tabs = [
    { id: "matrix", label: "Matrice", icon: "▦" },
    { id: "smart", label: "Créneaux idéaux", icon: "◈" },
    { id: "gantt", label: "Gantt", icon: "▤" },
    { id: "calendar", label: "Calendrier", icon: "▥" },
    { id: "team", label: "Équipe", icon: "◉" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FAFAFE",
        fontFamily: "'DM Sans', sans-serif",
        color: "#2d2d3f",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "radial-gradient(ellipse at 70% 30%, rgba(232,69,60,0.05) 0%, transparent 50%), radial-gradient(ellipse at 20% 70%, rgba(45,127,249,0.03) 0%, transparent 50%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px", position: "relative" }}>
        {/* Header */}
        <AnimatedMount>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 32,
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "rgba(0,0,0,0.2)",
                  marginBottom: 8,
                }}
              >
                Console d'organisation
              </div>
              <h1
                style={{
                  fontSize: 32,
                  fontWeight: 300,
                  margin: 0,
                  letterSpacing: "-0.03em",
                  color: "#1a1a2e",
                }}
              >
                Cross
                <span style={{ fontWeight: 700, color: "#E8453C" }}>
                  Planning
                </span>
              </h1>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setWeekOffset((w) => w - 1)}
                style={{
                  background: "rgba(0,0,0,0.04)",
                  border: "1px solid rgba(0,0,0,0.08)",
                  borderRadius: 10,
                  color: "#2d2d3f",
                  padding: "8px 14px",
                  cursor: "pointer",
                  fontSize: 12,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                ←
              </button>
              <div
                style={{
                  background: "rgba(0,0,0,0.04)",
                  border: "1px solid rgba(0,0,0,0.08)",
                  borderRadius: 10,
                  padding: "8px 16px",
                  fontSize: 13,
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {fmtDate(dates[0])} — {fmtDate(dates[6])}
              </div>
              <button
                onClick={() => setWeekOffset((w) => w + 1)}
                style={{
                  background: "rgba(0,0,0,0.04)",
                  border: "1px solid rgba(0,0,0,0.08)",
                  borderRadius: 10,
                  color: "#2d2d3f",
                  padding: "8px 14px",
                  cursor: "pointer",
                  fontSize: 12,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                →
              </button>
            </div>
          </div>
        </AnimatedMount>

        {/* Tabs */}
        <AnimatedMount delay={100}>
          <div
            style={{
              display: "flex",
              gap: 4,
              marginBottom: 28,
              background: "rgba(0,0,0,0.03)",
              borderRadius: 12,
              padding: 4,
              width: "fit-content",
            }}
          >
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  background:
                    activeTab === t.id
                      ? "rgba(0,0,0,0.08)"
                      : "transparent",
                  border: "none",
                  borderRadius: 10,
                  color:
                    activeTab === t.id ? "#fff" : "rgba(0,0,0,0.4)",
                  padding: "10px 20px",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: activeTab === t.id ? 600 : 400,
                  letterSpacing: "0.03em",
                  transition: "all 0.2s",
                  fontFamily: "'DM Sans', sans-serif",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 14 }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </AnimatedMount>

        {/* MATRIX TAB */}
        {activeTab === "matrix" && (
          <AnimatedMount delay={150}>
            <div style={{ overflowX: "auto" }}>
              <div
                style={{
                  background: "rgba(0,0,0,0.02)",
                  border: "1px solid rgba(0,0,0,0.06)",
                  borderRadius: 16,
                  minWidth: 700,
                  overflow: "hidden",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "140px repeat(7, 1fr)",
                    borderBottom: "1px solid rgba(0,0,0,0.06)",
                  }}
                >
                  <div
                    style={{
                      padding: "14px 16px",
                      fontSize: 10,
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                      color: "rgba(0,0,0,0.25)",
                      fontWeight: 600,
                    }}
                  >
                    Cuisiniers
                  </div>
                  {WEEK_DAYS.map((d, i) => (
                    <div
                      key={i}
                      style={{
                        padding: "14px 8px",
                        textAlign: "center",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "rgba(0,0,0,0.5)",
                      }}
                    >
                      {d}
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 400,
                          color: "rgba(0,0,0,0.25)",
                          marginTop: 2,
                        }}
                      >
                        {fmtDate(dates[i])}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Rows */}
                {chefs.map((chef) => (
                  <div
                    key={chef.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "140px repeat(7, 1fr)",
                      borderBottom: "1px solid rgba(0,0,0,0.03)",
                    }}
                  >
                    <div
                      style={{
                        padding: "12px 16px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        borderRight: "1px solid rgba(0,0,0,0.04)",
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 500 }}>
                        {chef.name}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: "rgba(0,0,0,0.3)",
                          marginTop: 2,
                        }}
                      >
                        {chef.city}
                      </div>
                    </div>
                    {WEEK_DAYS.map((_, di) => (
                      <div
                        key={di}
                        style={{
                          padding: "8px 4px",
                          display: "flex",
                          flexDirection: "column",
                          gap: 3,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {SLOTS.map((_, si) => (
                          <StatusPill
                            key={si}
                            status={getChefStatus(chef.id, di, si)}
                            compact
                            onClick={() => {}}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </AnimatedMount>
        )}

        {/* SMART SLOTS TAB — per-chef portrait scheduling */}
        {activeTab === "smart" && (
          <AnimatedMount delay={150}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {getChefSlots().map(({ chef, slots }) => (
                <div
                  key={chef.id}
                  style={{
                    background: "rgba(0,0,0,0.02)",
                    border: "1px solid rgba(0,0,0,0.06)",
                    borderRadius: 14,
                    padding: 20,
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 12,
                        background: "rgba(0,0,0,0.06)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 18, fontWeight: 600,
                      }}>
                        {chef.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 600 }}>{chef.name}</div>
                        <div style={{ fontSize: 11, color: "rgba(0,0,0,0.3)" }}>📍 {chef.city}</div>
                      </div>
                    </div>
                    <span style={{
                      background: slots.length > 0 ? "#20C93318" : "rgba(0,0,0,0.04)",
                      color: slots.length > 0 ? "#20C933" : "rgba(0,0,0,0.3)",
                      padding: "4px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600,
                    }}>
                      {slots.length} créneau{slots.length !== 1 ? "x" : ""}
                    </span>
                  </div>

                  {slots.length === 0 && (
                    <div style={{ padding: "12px 0", color: "rgba(0,0,0,0.25)", fontSize: 13, fontStyle: "italic" }}>
                      Aucune disponibilité cette semaine
                    </div>
                  )}

                  {slots.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {slots.map((s, idx) => {
                        const assigned = getAssignedVid(s.dayIdx, s.slotIdx, chef.id);
                        return (
                          <div key={idx} style={{
                            display: "flex", alignItems: "center", justifyContent: "space-between",
                            background: assigned ? assigned.color + "10" : "rgba(0,0,0,0.02)",
                            border: `1px solid ${assigned ? assigned.color + "40" : "rgba(0,0,0,0.04)"}`,
                            borderRadius: 10, padding: "10px 14px",
                            transition: "all 0.2s",
                          }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <span style={{
                                width: 7, height: 7, borderRadius: "50%",
                                background: STATUS_MAP[s.status].color, flexShrink: 0,
                              }} />
                              <span style={{ fontSize: 13, fontWeight: 500 }}>{s.day} {s.date}</span>
                              <span style={{ fontSize: 12, color: "rgba(0,0,0,0.4)" }}>{s.slot}</span>
                              {s.status === "maybe" && (
                                <span style={{ fontSize: 10, color: "#FCB400", fontWeight: 500 }}>peut-être</span>
                              )}
                            </div>
                            <div style={{ display: "flex", gap: 4 }}>
                              {assigned ? (
                                <button
                                  onClick={() => scheduleSession(s.dayIdx, s.slotIdx, chef.id, assigned.id)}
                                  style={{
                                    background: assigned.color + "25",
                                    border: `1.5px solid ${assigned.color}`,
                                    borderRadius: 8, padding: "5px 12px",
                                    color: "#1a1a2e", fontSize: 11, fontWeight: 600,
                                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                                    display: "flex", alignItems: "center", gap: 6,
                                  }}
                                >
                                  <span style={{
                                    width: 8, height: 8, borderRadius: "50%",
                                    background: assigned.color,
                                  }} />
                                  {assigned.name}
                                  <span style={{ opacity: 0.5, marginLeft: 4 }}>✕</span>
                                </button>
                              ) : (
                                videographers.map((v) => (
                                  <button
                                    key={v.id}
                                    onClick={() => scheduleSession(s.dayIdx, s.slotIdx, chef.id, v.id)}
                                    disabled={isVidBusy(v.id, s.dayIdx, s.slotIdx)}
                                    style={{
                                      background: isVidBusy(v.id, s.dayIdx, s.slotIdx)
                                        ? "rgba(0,0,0,0.02)"
                                        : "rgba(0,0,0,0.04)",
                                      border: `1px solid ${isVidBusy(v.id, s.dayIdx, s.slotIdx)
                                        ? "rgba(0,0,0,0.03)"
                                        : "rgba(0,0,0,0.08)"}`,
                                      borderRadius: 8, padding: "4px 10px",
                                      color: isVidBusy(v.id, s.dayIdx, s.slotIdx)
                                        ? "rgba(0,0,0,0.15)"
                                        : "#fff",
                                      fontSize: 10, cursor: isVidBusy(v.id, s.dayIdx, s.slotIdx) ? "default" : "pointer",
                                      fontFamily: "'DM Sans', sans-serif",
                                      transition: "all 0.2s",
                                      display: "flex", alignItems: "center", gap: 5,
                                    }}
                                  >
                                    <span style={{
                                      width: 6, height: 6, borderRadius: "50%",
                                      background: isVidBusy(v.id, s.dayIdx, s.slotIdx)
                                        ? "rgba(0,0,0,0.1)" : v.color,
                                    }} />
                                    {v.name}
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </AnimatedMount>
        )}

        {/* GANTT TAB */}
        {activeTab === "gantt" && (
          <AnimatedMount delay={150}>
            {(() => {
              // Generate all weeks from minOffset to maxOffset
              const allWeeks = [];
              for (let w = WEEK_RANGE.minOffset; w <= WEEK_RANGE.maxOffset; w++) {
                const dates = getWeekDates(w);
                allWeeks.push({ offset: w, start: dates[0], end: dates[6] });
              }

              // Get all scheduled sessions across all weeks
              const getSessionsForRow = (id, type) => {
                return Object.values(sessions).filter((s) =>
                  type === "chef" ? s.chefId === id : s.vidId === id
                );
              };

              const getAvailForWeek = (id, wOffset, source) => {
                let count = 0;
                WEEK_DAYS.forEach((_, di) => {
                  SLOTS.forEach((_, si) => {
                    const key = `${wOffset}-${di}-${si}`;
                    const status = (source[id] && source[id][key]) || "unavailable";
                    if (status === "available" || status === "maybe") count++;
                  });
                });
                return count;
              };

              const getScheduledForWeek = (id, wOffset, type) => {
                return Object.values(sessions).filter(
                  (s) => s.weekOffset === wOffset && (type === "chef" ? s.chefId === id : s.vidId === id)
                );
              };

              const cellW = 56;
              const labelW = 110;
              const totalW = labelW + allWeeks.length * cellW;

              const renderRow = (id, name, color, type, source) => (
                <div key={id} style={{ display: "flex", alignItems: "stretch" }}>
                  <div style={{
                    width: labelW, minWidth: labelW, padding: "8px 10px",
                    display: "flex", alignItems: "center", gap: 8,
                    borderRight: "1px solid rgba(0,0,0,0.06)",
                    borderBottom: "1px solid rgba(0,0,0,0.03)",
                    position: "sticky", left: 0, background: "#FAFAFE", zIndex: 2,
                  }}>
                    <span style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: color, flexShrink: 0,
                    }} />
                    <span style={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap" }}>{name}</span>
                  </div>
                  {allWeeks.map((week) => {
                    const avail = getAvailForWeek(id, week.offset, source);
                    const scheduled = getScheduledForWeek(id, week.offset, type);
                    const hasScheduled = scheduled.length > 0;
                    const maxSlots = WEEK_DAYS.length * SLOTS.length;
                    const intensity = avail / maxSlots;

                    return (
                      <div
                        key={week.offset}
                        style={{
                          width: cellW, minWidth: cellW,
                          borderRight: "1px solid rgba(0,0,0,0.03)",
                          borderBottom: "1px solid rgba(0,0,0,0.03)",
                          padding: 3,
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}
                      >
                        {hasScheduled ? (
                          <div style={{
                            width: "100%", height: 28, borderRadius: 6,
                            background: `linear-gradient(135deg, ${color}60, ${color}30)`,
                            border: `1.5px solid ${color}`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 10, fontWeight: 700, color: "#fff",
                          }}>
                            {scheduled.length} RDV
                          </div>
                        ) : avail > 0 ? (
                          <div style={{
                            width: "100%", height: 28, borderRadius: 6,
                            background: `rgba(32,201,51,${0.05 + intensity * 0.2})`,
                            border: `1px solid rgba(32,201,51,${0.1 + intensity * 0.3})`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 10, fontWeight: 500, color: `rgba(32,201,51,${0.5 + intensity * 0.5})`,
                          }}>
                            {avail}
                          </div>
                        ) : (
                          <div style={{
                            width: "100%", height: 28, borderRadius: 6,
                            background: "rgba(0,0,0,0.02)",
                          }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              );

              return (
                <div style={{
                  background: "rgba(0,0,0,0.02)",
                  border: "1px solid rgba(0,0,0,0.06)",
                  borderRadius: 16,
                  overflow: "hidden",
                }}>
                  {/* Legend */}
                  <div style={{
                    padding: "14px 16px",
                    borderBottom: "1px solid rgba(0,0,0,0.06)",
                    display: "flex", alignItems: "center", gap: 20,
                  }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Planning global</span>
                    <span style={{ fontSize: 10, color: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 14, height: 10, borderRadius: 3, background: "rgba(32,201,51,0.2)", border: "1px solid rgba(32,201,51,0.3)", display: "inline-block" }} />
                      Créneaux dispos
                    </span>
                    <span style={{ fontSize: 10, color: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 14, height: 10, borderRadius: 3, background: "rgba(232,69,60,0.4)", border: "1.5px solid #E8453C", display: "inline-block" }} />
                      Tournages planifiés
                    </span>
                  </div>

                  <div style={{ overflowX: "auto" }}>
                    <div style={{ minWidth: totalW }}>
                      {/* Week headers */}
                      <div style={{ display: "flex", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                        <div style={{
                          width: labelW, minWidth: labelW,
                          borderRight: "1px solid rgba(0,0,0,0.06)",
                          position: "sticky", left: 0, background: "#FAFAFE", zIndex: 3,
                        }} />
                        {allWeeks.map((week) => {
                          const monthNames = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil"];
                          const isMonthStart = week.start.getDate() <= 7;
                          return (
                            <div
                              key={week.offset}
                              style={{
                                width: cellW, minWidth: cellW,
                                padding: "8px 2px",
                                textAlign: "center",
                                borderRight: "1px solid rgba(0,0,0,0.03)",
                                borderLeft: isMonthStart ? "2px solid rgba(0,0,0,0.12)" : "none",
                              }}
                            >
                              {isMonthStart && (
                                <div style={{
                                  fontSize: 9, fontWeight: 600, color: "rgba(0,0,0,0.5)",
                                  letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 2,
                                }}>
                                  {monthNames[week.start.getMonth()]}
                                </div>
                              )}
                              <div style={{ fontSize: 10, color: "rgba(0,0,0,0.3)" }}>
                                {fmtDate(week.start)}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Section: Cuisiniers */}
                      <div style={{
                        padding: "8px 10px",
                        fontSize: 10, fontWeight: 600, letterSpacing: "0.15em",
                        textTransform: "uppercase", color: "rgba(0,0,0,0.2)",
                        borderBottom: "1px solid rgba(0,0,0,0.04)",
                        position: "sticky", left: 0,
                      }}>
                        Cuisiniers · Le Mans
                      </div>
                      {chefs.map((c) =>
                        renderRow(c.id, c.name, "#20C933", "chef", availability)
                      )}

                      {/* Section: Vidéastes */}
                      <div style={{
                        padding: "8px 10px",
                        fontSize: 10, fontWeight: 600, letterSpacing: "0.15em",
                        textTransform: "uppercase", color: "rgba(0,0,0,0.2)",
                        borderBottom: "1px solid rgba(0,0,0,0.04)",
                        borderTop: "1px solid rgba(0,0,0,0.06)",
                        position: "sticky", left: 0,
                      }}>
                        Vidéastes · Rennes
                      </div>
                      {videographers.map((v) =>
                        renderRow(v.id, v.name, v.color, "vid", vidAvailability)
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </AnimatedMount>
        )}

        {/* CALENDAR TAB — Vue calendrier global Avril → Juin 2026 */}
        {activeTab === "calendar" && (
          <AnimatedMount delay={150}>
            {(() => {
              const MONTHS = [
                { name: "Avril", month: 3, year: 2026, days: 30 },
                { name: "Mai", month: 4, year: 2026, days: 31 },
                { name: "Juin", month: 5, year: 2026, days: 30 },
              ];
              const DAY_NAMES = ["L", "M", "M", "J", "V", "S", "D"];

              const getSessionsForDay = (year, month, day) => {
                const results = [];
                Object.values(sessions).forEach((s) => {
                  const dates = getWeekDates(s.weekOffset);
                  const d = dates[s.dayIdx];
                  if (d && d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) {
                    const chef = chefs.find((c) => c.id === s.chefId);
                    const vid = videographers.find((v) => v.id === s.vidId);
                    if (chef && vid) {
                      results.push({ chef, vid, slot: SLOTS[s.slotIdx] });
                    }
                  }
                });
                return results;
              };

              return (
                <div>
                  {/* Legend */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: 16, marginBottom: 20,
                    padding: "12px 16px",
                    background: "rgba(0,0,0,0.02)",
                    border: "1px solid rgba(0,0,0,0.06)",
                    borderRadius: 12,
                    flexWrap: "wrap",
                  }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e" }}>Légende :</span>
                    {videographers.map((v) => (
                      <span key={v.id} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 3, background: v.color, display: "inline-block" }} />
                        <span style={{ color: "#444" }}>{v.name}</span>
                      </span>
                    ))}
                  </div>

                  {/* Months */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    {MONTHS.map((m) => {
                      const firstDay = new Date(m.year, m.month, 1).getDay();
                      const offset = firstDay === 0 ? 6 : firstDay - 1;
                      const totalCells = offset + m.days;
                      const rows = Math.ceil(totalCells / 7);

                      return (
                        <div key={m.name} style={{
                          background: "rgba(0,0,0,0.01)",
                          border: "1px solid rgba(0,0,0,0.06)",
                          borderRadius: 16,
                          overflow: "hidden",
                        }}>
                          {/* Month header */}
                          <div style={{
                            padding: "14px 20px",
                            borderBottom: "1px solid rgba(0,0,0,0.06)",
                            display: "flex", alignItems: "center", justifyContent: "space-between",
                          }}>
                            <span style={{ fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
                              {m.name} <span style={{ fontWeight: 300, color: "#999" }}>2026</span>
                            </span>
                            <span style={{ fontSize: 11, color: "#999" }}>
                              {(() => {
                                let count = 0;
                                for (let d = 1; d <= m.days; d++) {
                                  if (getSessionsForDay(m.year, m.month, d).length > 0) count++;
                                }
                                return count > 0 ? `${count} jour${count > 1 ? "s" : ""} de tournage` : "Aucun tournage planifié";
                              })()}
                            </span>
                          </div>

                          {/* Day names */}
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
                            {DAY_NAMES.map((d, i) => (
                              <div key={i} style={{
                                padding: "8px 4px", textAlign: "center",
                                fontSize: 10, fontWeight: 600, color: "#aaa",
                                letterSpacing: "0.1em",
                                borderBottom: "1px solid rgba(0,0,0,0.04)",
                              }}>
                                {d}
                              </div>
                            ))}
                          </div>

                          {/* Days grid */}
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
                            {Array.from({ length: rows * 7 }, (_, i) => {
                              const dayNum = i - offset + 1;
                              const isValid = dayNum >= 1 && dayNum <= m.days;
                              const sessionsForDay = isValid ? getSessionsForDay(m.year, m.month, dayNum) : [];
                              const isWeekend = isValid && (i % 7 === 5 || i % 7 === 6);
                              const isToday = isValid && new Date().getFullYear() === m.year && new Date().getMonth() === m.month && new Date().getDate() === dayNum;
                              const hasSessions = sessionsForDay.length > 0;

                              return (
                                <div
                                  key={i}
                                  style={{
                                    minHeight: 80,
                                    padding: "4px 6px",
                                    borderRight: (i % 7 !== 6) ? "1px solid rgba(0,0,0,0.03)" : "none",
                                    borderBottom: "1px solid rgba(0,0,0,0.03)",
                                    background: hasSessions
                                      ? "rgba(232,69,60,0.04)"
                                      : isToday
                                        ? "rgba(45,127,249,0.06)"
                                        : isWeekend
                                          ? "rgba(0,0,0,0.015)"
                                          : "transparent",
                                  }}
                                >
                                  {isValid && (
                                    <>
                                      <div style={{
                                        fontSize: 12,
                                        fontWeight: isToday ? 700 : hasSessions ? 600 : 400,
                                        color: isToday ? "#2D7FF9" : hasSessions ? "#E8453C" : isWeekend ? "#bbb" : "#666",
                                        marginBottom: 3,
                                      }}>
                                        {dayNum}
                                      </div>
                                      {sessionsForDay.map((s, si) => (
                                        <div key={si} style={{
                                          background: s.vid.color + "18",
                                          borderLeft: `3px solid ${s.vid.color}`,
                                          borderRadius: "0 4px 4px 0",
                                          padding: "2px 5px",
                                          marginBottom: 2,
                                          fontSize: 9,
                                          lineHeight: 1.3,
                                        }}>
                                          <div style={{ fontWeight: 600, color: "#1a1a2e" }}>
                                            {s.vid.name}
                                          </div>
                                          <div style={{ color: "#888" }}>
                                            → {s.chef.name}
                                          </div>
                                          <div style={{ color: "#aaa", fontSize: 8 }}>
                                            {s.slot}
                                          </div>
                                        </div>
                                      ))}
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </AnimatedMount>
        )}

        {/* TEAM TAB */}
        {activeTab === "team" && (
          <AnimatedMount delay={150}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {/* Vidéastes */}
              <div>
                <h3
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "rgba(0,0,0,0.3)",
                    marginBottom: 16,
                    fontWeight: 500,
                  }}
                >
                  Vidéastes · Rennes
                </h3>
                {videographers.map((v) => (
                  <div
                    key={v.id}
                    style={{
                      background: "rgba(0,0,0,0.02)",
                      border: "1px solid rgba(0,0,0,0.06)",
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 8,
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: v.color + "20",
                        border: `2px solid ${v.color}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        fontWeight: 700,
                        color: v.color,
                      }}
                    >
                      {v.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{v.name}</div>
                      <div style={{ fontSize: 11, color: "rgba(0,0,0,0.3)" }}>
                        📍 Rennes
                      </div>
                    </div>
                    <AccessCodeBadge code={v.accessCode} />
                  </div>
                ))}
              </div>

              {/* Cuisiniers */}
              <div>
                <h3
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "rgba(0,0,0,0.3)",
                    marginBottom: 16,
                    fontWeight: 500,
                  }}
                >
                  Cuisiniers · Le Mans
                </h3>
                {chefs.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      background: "rgba(0,0,0,0.02)",
                      border: "1px solid rgba(0,0,0,0.06)",
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 8,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>
                          {c.name}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "rgba(0,0,0,0.3)",
                            marginTop: 2,
                          }}
                        >
                          📍 {c.city}
                          {c.specialty && ` · ${c.specialty}`}
                        </div>
                      </div>
                      <AccessCodeBadge code={c.accessCode} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </AnimatedMount>
        )}
      </div>
    </div>
  );
}

// --- MAIN APP ---
export default function CrossPlanning() {
  const [user, setUser] = useState(null);
  const [weekOffset, setWeekOffsetRaw] = useState(WEEK_RANGE.minOffset);
  const setWeekOffset = useCallback((updater) => {
    setWeekOffsetRaw((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      return Math.max(WEEK_RANGE.minOffset, Math.min(WEEK_RANGE.maxOffset, next));
    });
  }, []);
  const [chefs, setChefs] = useState(DEFAULT_CHEFS);
  const [videographers] = useState(DEFAULT_VIDEOGRAPHERS);
  const [availability, setAvailability] = useState({});
  const [vidAvailability, setVidAvailability] = useState({});
  const [sessions, setSessions] = useState({});

  // --- SUPABASE SYNC ---
  // Load all data from Supabase on mount
  useEffect(() => {
    const loadFromSupabase = async () => {
      try {
        // Load availability
        const { data: availData } = await supabase.from("availability").select("*");
        if (availData) {
          const avail = {};
          const vidAvail = {};
          availData.forEach((row) => {
            const target = row.user_id.startsWith("v") ? vidAvail : avail;
            if (!target[row.user_id]) target[row.user_id] = {};
            target[row.user_id][row.slot_key] = row.status;
          });
          setAvailability(avail);
          setVidAvailability(vidAvail);
        }

        // Load sessions
        const { data: sessData } = await supabase.from("sessions").select("*");
        if (sessData) {
          const sess = {};
          sessData.forEach((row) => {
            sess[row.session_key] = {
              weekOffset: row.week_offset,
              dayIdx: row.day_idx,
              slotIdx: row.slot_idx,
              chefId: row.chef_id,
              vidId: row.vid_id,
            };
          });
          setSessions(sess);
        }
      } catch (e) {
        console.error("Supabase load error:", e);
      }
    };
    loadFromSupabase();
  }, []);

  const handleUpdateAvailability = useCallback(async (chefId, slotKey, status) => {
    setAvailability((prev) => ({
      ...prev,
      [chefId]: { ...(prev[chefId] || {}), [slotKey]: status },
    }));
    // Sync to Supabase
    try {
      await supabase.from("availability").upsert(
        { user_id: chefId, slot_key: slotKey, status, updated_at: new Date().toISOString() },
        { onConflict: "user_id,slot_key" }
      );
    } catch (e) { console.error("Save error:", e); }
  }, []);

  const handleUpdateVidAvailability = useCallback(async (vidId, slotKey, status) => {
    setVidAvailability((prev) => ({
      ...prev,
      [vidId]: { ...(prev[vidId] || {}), [slotKey]: status },
    }));
    // Sync to Supabase
    try {
      await supabase.from("availability").upsert(
        { user_id: vidId, slot_key: slotKey, status, updated_at: new Date().toISOString() },
        { onConflict: "user_id,slot_key" }
      );
    } catch (e) { console.error("Save error:", e); }
  }, []);

  const handleUpdateChef = useCallback((chefId, updates) => {
    setChefs((prev) =>
      prev.map((c) => (c.id === chefId ? { ...c, ...updates } : c))
    );
  }, []);

  if (!user) {
    return <LoginView onLogin={setUser} chefs={chefs} videographers={videographers} />;
  }

  if (user.type === "chef") {
    const chef = chefs.find((c) => c.id === user.id);
    return (
      <ChefView
        chef={chef}
        availability={availability[chef.id] || {}}
        onUpdate={handleUpdateAvailability}
        weekOffset={weekOffset}
        setWeekOffset={setWeekOffset}
      />
    );
  }

  if (user.type === "videographer") {
    const vid = videographers.find((v) => v.id === user.id);
    return (
      <VideographerView
        vid={vid}
        availability={vidAvailability[vid.id] || {}}
        onUpdate={handleUpdateVidAvailability}
        weekOffset={weekOffset}
        setWeekOffset={setWeekOffset}
      />
    );
  }

  return (
    <AdminView
      videographers={videographers}
      chefs={chefs}
      availability={availability}
      vidAvailability={vidAvailability}
      sessions={sessions}
      setSessions={setSessions}
      onUpdateChef={handleUpdateChef}
      weekOffset={weekOffset}
      setWeekOffset={setWeekOffset}
    />
  );
}
