import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  bg: "#FFFFFF",
  bgCard: "#F4F7FE",
  bgCardHover: "#EAF0FD",
  border: "#DCE6FA",
  indigo: "#2563EB",
  indigoLight: "#3B82F6",
  indigoDim: "#BFD7FE",
  amber: "#1D4ED8",
  amberLight: "#60A5FA",
  emerald: "#1E40AF",
  rose: "#1E3A8A",
  cyan: "#0EA5E9",
  white: "#0B1530",
  muted: "#6B85B3",
  text: "#1E2A4A",
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Poppins', sans-serif; background: ${C.bg}; color: ${C.white}; overflow-x: hidden; }
  ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: ${C.bg}; } ::-webkit-scrollbar-thumb { background: ${C.indigoDim}; border-radius: 3px; }
  .fade-in { animation: fadeIn 0.5s ease forwards; }
  @keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
  @keyframes compassSpin { 0% { transform: rotate(0deg); } 20% { transform: rotate(120deg); } 40% { transform: rotate(80deg); } 60% { transform: rotate(200deg); } 80% { transform: rotate(160deg); } 100% { transform: rotate(360deg); } }
  @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
  @keyframes bar { from { width: 0; } to { width: var(--w); } }
  @keyframes countUp { from { opacity:0; } to { opacity:1; } }
  @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
  @keyframes glow { 0%,100% { box-shadow: 0 0 20px #2563EB30; } 50% { box-shadow: 0 0 40px #2563EB60; } }
  @keyframes gradMove { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
  .shimmer { background: linear-gradient(90deg, ${C.bgCard} 25%, #1E2A3D 50%, ${C.bgCard} 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
  .glow { animation: glow 2s ease-in-out infinite; }
  .float { animation: float 3s ease-in-out infinite; }
  input, select, textarea { font-family: 'Poppins', sans-serif; }
  button { cursor: pointer; font-family: 'Poppins', sans-serif; }
`;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi);

function ProgressBar({ pct, color = C.indigo, animated = true }) {
  return (
    <div style={{ background: C.border, borderRadius: 99, height: 8, overflow: "hidden" }}>
      <div style={{
        height: "100%", borderRadius: 99,
        background: `linear-gradient(90deg, ${color}, ${color}cc)`,
        width: `${pct}%`,
        transition: animated ? "width 1.2s cubic-bezier(0.4,0,0.2,1)" : "none",
      }} />
    </div>
  );
}

function Tag({ label, color = C.indigo }) {
  return (
    <span style={{
      background: color + "22", color, border: `1px solid ${color}44`,
      borderRadius: 99, padding: "3px 10px", fontSize: 11, fontWeight: 600,
      letterSpacing: 0.3, whiteSpace: "nowrap",
    }}>{label}</span>
  );
}

function Card({ children, style = {}, glow = false }) {
  return (
    <div style={{
      background: C.bgCard, border: `1px solid ${C.border}`,
      borderRadius: 16, padding: "24px",
      ...(glow ? { boxShadow: `0 0 30px ${C.indigo}22` } : {}),
      ...style,
    }}>{children}</div>
  );
}

function SectionTitle({ icon, label, badge }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: `${C.indigo}22`, border: `1px solid ${C.indigoDim}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18,
      }}>{icon}</div>
      <span style={{ fontSize: 17, fontWeight: 700, color: C.white }}>{label}</span>
      {badge && <Tag label={badge} color={C.amber} />}
    </div>
  );
}

// ─── COMPASS SVG ─────────────────────────────────────────────────────────────
function CompassIcon({ size = 48, spinning = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="22" stroke={C.indigo} strokeWidth="2" />
      <circle cx="24" cy="24" r="18" stroke={C.indigoDim} strokeWidth="1" strokeDasharray="3 3" />
      <g style={spinning ? { transformOrigin: "24px 24px", animation: "compassSpin 3s ease-in-out infinite" } : {}}>
        <polygon points="24,8 27,24 24,22 21,24" fill={C.amber} />
        <polygon points="24,40 21,24 24,26 27,24" fill={C.muted} />
      </g>
      <circle cx="24" cy="24" r="3" fill={C.white} />
      <text x="24" y="6" textAnchor="middle" fontSize="7" fill={C.indigo} fontWeight="700">N</text>
      <text x="24" y="46" textAnchor="middle" fontSize="7" fill={C.muted}>S</text>
      <text x="4" y="26" textAnchor="middle" fontSize="7" fill={C.muted}>W</text>
      <text x="44" y="26" textAnchor="middle" fontSize="7" fill={C.muted}>E</text>
    </svg>
  );
}

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
function Landing({ onStart }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Nav */}
      <nav style={{ padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <CompassIcon size={32} />
          <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: -0.5 }}>Career Compass <span style={{ color: C.indigo }}>AI</span></span>
        </div>
        <button onClick={onStart} style={{
          background: C.indigo, color: "#fff", border: "none",
          borderRadius: 99, padding: "8px 18px", fontWeight: 600, fontSize: 13,
        }}>Get Started</button>
      </nav>

      {/* Hero */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 24px 40px", textAlign: "center" }}>
        <div className="float" style={{ marginBottom: 32 }}>
          <CompassIcon size={80} spinning />
        </div>
        <div style={{
          display: "inline-block", background: `${C.indigo}22`, border: `1px solid ${C.indigoDim}`,
          borderRadius: 99, padding: "5px 14px", fontSize: 12, fontWeight: 600, color: C.indigoLight,
          marginBottom: 20, letterSpacing: 1,
        }}>✦ AI-POWERED CAREER DISCOVERY</div>
        <h1 style={{
          fontSize: "clamp(36px,8vw,64px)", fontWeight: 900, lineHeight: 1.05,
          letterSpacing: -2, marginBottom: 20, color: C.white,
        }}>
          Find Your<br />
          <span style={{
            background: `linear-gradient(135deg, ${C.indigo}, ${C.cyan}, ${C.amber})`,
            backgroundSize: "200% 200%", animation: "gradMove 4s ease infinite",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>Perfect Career Path</span>
        </h1>
        <p style={{ fontSize: 16, color: C.text, maxWidth: 480, lineHeight: 1.7, marginBottom: 40 }}>
          Answer a few questions. Our AI analyzes your strengths, interests, and personality to generate a personalized career roadmap built for the age of AI.
        </p>
        <button onClick={onStart} className="glow" style={{
          background: `linear-gradient(135deg, ${C.indigo}, #4F46E5)`,
          color: "#fff", border: "none", borderRadius: 16,
          padding: "16px 40px", fontSize: 17, fontWeight: 700,
          letterSpacing: -0.3,
        }}>
          Discover My Path →
        </button>
        <p style={{ marginTop: 16, fontSize: 12, color: C.muted }}>Free · 5 minutes · No account needed to start</p>

        {/* Stats */}
        <div style={{ display: "flex", gap: 32, marginTop: 60, flexWrap: "wrap", justifyContent: "center" }}>
          {[["14 Sections", "Comprehensive Report"], ["10+ Careers", "Personalized Matches"], ["6-Month", "Action Roadmap"]].map(([a, b]) => (
            <div key={a} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.white }}>{a}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{b}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Questions preview */}
      <div style={{ padding: "40px 24px", borderTop: `1px solid ${C.border}` }}>
        <p style={{ textAlign: "center", fontSize: 13, color: C.muted, marginBottom: 24, fontWeight: 600, letterSpacing: 0.5 }}>ANSWERS QUESTIONS LIKE</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", maxWidth: 600, margin: "0 auto" }}>
          {["What career is right for me?", "What skills should I learn now?", "How do I stay relevant in the AI age?", "What opportunities am I missing?", "How do I get hired before graduation?"].map(q => (
            <div key={q} style={{
              background: C.bgCard, border: `1px solid ${C.border}`,
              borderRadius: 99, padding: "8px 16px", fontSize: 13, color: C.text,
            }}>💡 {q}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── QUESTIONNAIRE ─────────────────────────────────────────────────────────────
const STEPS = [
  { id: "personal", label: "Personal Info", icon: "👤" },
  { id: "academic", label: "Academic Profile", icon: "📚" },
  { id: "interests", label: "Your Interests", icon: "✨" },
  { id: "personality", label: "Personality", icon: "🧠" },
  { id: "goals", label: "Goals", icon: "🎯" },
  { id: "learning", label: "Learning Style", icon: "⚡" },
];

const INTERESTS_LIST = ["Technology", "Business", "Design", "Healthcare", "Media", "Finance", "Engineering", "Education", "Sports", "Writing", "Research", "Entrepreneurship"];

function MultiSelect({ options, value = [], onChange, color = C.indigo }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map(o => {
        const sel = value.includes(o);
        return (
          <button key={o} onClick={() => onChange(sel ? value.filter(x => x !== o) : [...value, o])} style={{
            background: sel ? `${color}33` : C.bgCard,
            border: `1px solid ${sel ? color : C.border}`,
            color: sel ? color : C.text,
            borderRadius: 99, padding: "7px 14px", fontSize: 13, fontWeight: sel ? 600 : 400,
            transition: "all 0.15s",
          }}>{o}</button>
        );
      })}
    </div>
  );
}

function ScaleSelect({ label, value, onChange, lo = "Low", hi = "High" }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <label style={{ fontSize: 14, color: C.text }}>{label}</label>
        <span style={{ fontSize: 13, color: C.indigo, fontWeight: 600 }}>{value}/5</span>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ fontSize: 11, color: C.muted }}>{lo}</span>
        {[1,2,3,4,5].map(n => (
          <button key={n} onClick={() => onChange(n)} style={{
            width: 36, height: 36, borderRadius: 10,
            background: n <= value ? C.indigo : C.bgCard,
            border: `1px solid ${n <= value ? C.indigo : C.border}`,
            color: n <= value ? "#fff" : C.muted,
            fontSize: 13, fontWeight: 600, flex: 1, maxWidth: 50,
          }}>{n}</button>
        ))}
        <span style={{ fontSize: 11, color: C.muted }}>{hi}</span>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label style={{ fontSize: 13, color: C.muted, fontWeight: 500, display: "block", marginBottom: 6 }}>{label}</label>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%", background: C.bgCard, border: `1px solid ${C.border}`,
          borderRadius: 12, padding: "12px 14px", fontSize: 14, color: C.white,
          outline: "none",
        }}
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label style={{ fontSize: 13, color: C.muted, fontWeight: 500, display: "block", marginBottom: 6 }}>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        width: "100%", background: C.bgCard, border: `1px solid ${C.border}`,
        borderRadius: 12, padding: "12px 14px", fontSize: 14, color: value ? C.white : C.muted,
        outline: "none",
      }}>
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Questionnaire({ onSubmit }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "", age: "", institution: "", course: "", level: "",
    favSubjects: [], strongSubjects: [], weakSubjects: [],
    interests: [],
    workStyle: "", thinkStyle: "", teamStyle: "", leadership: 3,
    workMode: "", riskTolerance: 3,
    incomeP: 3, passionP: 3, securityP: 3, entrepreneurP: 3, globalP: 3,
    hoursWeek: "", budget: "", skills: "",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const subjectOptions = ["Mathematics", "English", "Biology", "Chemistry", "Physics", "Economics", "Accounting", "Government", "Literature", "Computer Science", "Geography", "History", "Art", "Agricultural Science", "Technical Drawing"];

  const steps = [
    // Step 0: Personal
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Input label="Full Name" value={form.name} onChange={v => set("name", v)} placeholder="e.g. Amara Johnson" />
      <Input label="Age" value={form.age} onChange={v => set("age", v)} placeholder="e.g. 20" type="number" />
      <Input label="Institution" value={form.institution} onChange={v => set("institution", v)} placeholder="e.g. University of Lagos" />
      <Input label="Course of Study" value={form.course} onChange={v => set("course", v)} placeholder="e.g. Computer Science" />
      <Select label="Current Level" value={form.level} onChange={v => set("level", v)}
        options={["SS1", "SS2", "SS3", "JUPEB", "ND1", "ND2", "HND1", "HND2", "100 Level", "200 Level", "300 Level", "400 Level", "500 Level", "Graduate"]} />
    </div>,

    // Step 1: Academic
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <label style={{ fontSize: 14, color: C.text, fontWeight: 500, display: "block", marginBottom: 10 }}>Favourite Subjects</label>
        <MultiSelect options={subjectOptions} value={form.favSubjects} onChange={v => set("favSubjects", v)} color={C.indigo} />
      </div>
      <div>
        <label style={{ fontSize: 14, color: C.text, fontWeight: 500, display: "block", marginBottom: 10 }}>Strongest Subjects</label>
        <MultiSelect options={subjectOptions} value={form.strongSubjects} onChange={v => set("strongSubjects", v)} color={C.emerald} />
      </div>
      <div>
        <label style={{ fontSize: 14, color: C.text, fontWeight: 500, display: "block", marginBottom: 10 }}>Weakest Subjects</label>
        <MultiSelect options={subjectOptions} value={form.weakSubjects} onChange={v => set("weakSubjects", v)} color={C.rose} />
      </div>
    </div>,

    // Step 2: Interests
    <div>
      <p style={{ fontSize: 14, color: C.text, marginBottom: 14 }}>Select all areas that excite you</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {INTERESTS_LIST.map(int => {
          const icons = { Technology:"💻", Business:"💼", Design:"🎨", Healthcare:"🏥", Media:"📱", Finance:"💰", Engineering:"⚙️", Education:"📖", Sports:"⚽", Writing:"✍️", Research:"🔬", Entrepreneurship:"🚀" };
          const sel = form.interests.includes(int);
          return (
            <button key={int} onClick={() => set("interests", sel ? form.interests.filter(x => x !== int) : [...form.interests, int])} style={{
              background: sel ? `${C.indigo}22` : C.bgCard,
              border: `1px solid ${sel ? C.indigo : C.border}`,
              color: sel ? C.indigoLight : C.text,
              borderRadius: 12, padding: "12px 16px", fontSize: 14, fontWeight: sel ? 600 : 400,
              display: "flex", alignItems: "center", gap: 8, transition: "all 0.15s",
            }}><span>{icons[int]}</span>{int}</button>
          );
        })}
      </div>
    </div>,

    // Step 3: Personality
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Select label="Are you more..." value={form.workStyle} onChange={v => set("workStyle", v)} options={["Introvert", "Extrovert", "Ambivert"]} />
      <Select label="How do you think?" value={form.thinkStyle} onChange={v => set("thinkStyle", v)} options={["Highly Creative", "Mostly Creative", "Balanced", "Mostly Analytical", "Highly Analytical"]} />
      <Select label="Work preference" value={form.teamStyle} onChange={v => set("teamStyle", v)} options={["Strong Team Player", "Works Well in Both", "Prefers Working Independently"]} />
      <Select label="Work environment" value={form.workMode} onChange={v => set("workMode", v)} options={["Remote", "Office", "Hybrid", "Freelance"]} />
      <ScaleSelect label="Leadership ambition" value={form.leadership} onChange={v => set("leadership", v)} lo="Not interested" hi="Strong leader" />
      <ScaleSelect label="Risk tolerance" value={form.riskTolerance} onChange={v => set("riskTolerance", v)} lo="Very risk-averse" hi="Love taking risks" />
    </div>,

    // Step 4: Goals
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={{ fontSize: 14, color: C.muted }}>Rate how important each goal is to you (1 = least, 5 = most)</p>
      <ScaleSelect label="💰 High income" value={form.incomeP} onChange={v => set("incomeP", v)} />
      <ScaleSelect label="❤️ Following my passion" value={form.passionP} onChange={v => set("passionP", v)} />
      <ScaleSelect label="🛡️ Job security & stability" value={form.securityP} onChange={v => set("securityP", v)} />
      <ScaleSelect label="🚀 Building my own business" value={form.entrepreneurP} onChange={v => set("entrepreneurP", v)} />
      <ScaleSelect label="🌍 Global opportunities" value={form.globalP} onChange={v => set("globalP", v)} />
    </div>,

    // Step 5: Learning
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Select label="Hours available per week for learning" value={form.hoursWeek} onChange={v => set("hoursWeek", v)}
        options={["Less than 2 hours", "2–5 hours", "5–10 hours", "10–20 hours", "More than 20 hours"]} />
      <Select label="Monthly budget for learning" value={form.budget} onChange={v => set("budget", v)}
        options={["₦0 – Free only", "₦1,000–₦5,000", "₦5,000–₦20,000", "₦20,000–₦50,000", "₦50,000+"]} />
      <div>
        <label style={{ fontSize: 13, color: C.muted, fontWeight: 500, display: "block", marginBottom: 6 }}>Existing skills (comma separated)</label>
        <textarea value={form.skills} onChange={e => set("skills", e.target.value)}
          placeholder="e.g. Microsoft Word, Canva, Python basics, Video editing..."
          rows={3}
          style={{
            width: "100%", background: C.bgCard, border: `1px solid ${C.border}`,
            borderRadius: 12, padding: "12px 14px", fontSize: 14, color: C.white,
            outline: "none", resize: "vertical",
          }} />
      </div>
    </div>,
  ];

  const canNext = () => {
    if (step === 0) return form.name && form.course && form.level;
    if (step === 1) return form.favSubjects.length > 0;
    if (step === 2) return form.interests.length > 0;
    return true;
  };

  return (
    <div style={{ minHeight: "100vh", padding: "0 0 80px" }}>
      {/* Header */}
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
        <CompassIcon size={28} />
        <span style={{ fontWeight: 700, fontSize: 15 }}>Career Compass <span style={{ color: C.indigo }}>AI</span></span>
      </div>

      {/* Progress */}
      <div style={{ padding: "16px 24px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: C.muted }}>Step {step + 1} of {STEPS.length}</span>
          <span style={{ fontSize: 12, color: C.indigo, fontWeight: 600 }}>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
        </div>
        <ProgressBar pct={((step + 1) / STEPS.length) * 100} />
        <div style={{ display: "flex", gap: 8, marginTop: 12, overflowX: "auto", paddingBottom: 4 }}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={{
              display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap",
              color: i === step ? C.indigo : i < step ? C.emerald : C.muted,
              fontSize: 12, fontWeight: i === step ? 600 : 400,
            }}>
              <span>{i < step ? "✓" : s.icon}</span>
              <span>{s.label}</span>
              {i < STEPS.length - 1 && <span style={{ color: C.border, margin: "0 4px" }}>›</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Form area */}
      <div style={{ padding: "28px 24px" }} className="fade-in" key={step}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{STEPS[step].icon} {STEPS[step].label}</h2>
        <p style={{ fontSize: 13, color: C.muted, marginBottom: 24 }}>
          {["Tell us about yourself", "How do you perform academically?", "What excites you most?", "How do you work best?", "What matters most to you?", "How committed are you?"][step]}
        </p>
        {steps[step]}
      </div>

      {/* Nav */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0,
        background: C.bg, borderTop: `1px solid ${C.border}`,
        padding: "16px 24px", display: "flex", gap: 12,
      }}>
        {step > 0 && (
          <button onClick={() => setStep(s => s - 1)} style={{
            flex: 1, background: C.bgCard, border: `1px solid ${C.border}`,
            color: C.text, borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 600,
          }}>← Back</button>
        )}
        {step < STEPS.length - 1 ? (
          <button onClick={() => canNext() && setStep(s => s + 1)} style={{
            flex: 2, background: canNext() ? C.indigo : C.indigoDim,
            border: "none", color: canNext() ? "#fff" : C.muted,
            borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 700,
          }}>Continue →</button>
        ) : (
          <button onClick={() => onSubmit(form)} style={{
            flex: 2, background: `linear-gradient(135deg, ${C.indigo}, ${C.cyan})`,
            border: "none", color: "#fff",
            borderRadius: 12, padding: "14px", fontSize: 15, fontWeight: 700,
          }}>✨ Generate My Report</button>
        )}
      </div>
    </div>
  );
}

// ─── LOADING ──────────────────────────────────────────────────────────────────
function Loading({ name }) {
  const [phase, setPhase] = useState(0);
  const phases = [
    "Analyzing your profile...",
    "Mapping career compatibility...",
    "Discovering hidden opportunities...",
    "Building your skill stack...",
    "Calculating AI readiness score...",
    "Generating your 6-month roadmap...",
    "Finalizing your report...",
  ];
  useEffect(() => {
    const t = setInterval(() => setPhase(p => Math.min(p + 1, phases.length - 1)), 550);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center",
    }}>
      <div className="float" style={{ marginBottom: 32 }}>
        <CompassIcon size={80} spinning />
      </div>
      <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
        Charting your path, {name?.split(" ")[0] || "friend"}
      </h2>
      <p style={{ color: C.indigo, fontSize: 14, fontWeight: 600, marginBottom: 32, minHeight: 20 }}>
        {phases[phase]}
      </p>
      <div style={{ width: "100%", maxWidth: 320, background: C.border, borderRadius: 99, height: 6, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 99,
          background: `linear-gradient(90deg, ${C.indigo}, ${C.cyan})`,
          width: `${((phase + 1) / phases.length) * 100}%`,
          transition: "width 0.8s ease",
        }} />
      </div>
      <p style={{ marginTop: 16, fontSize: 12, color: C.muted }}>Analyzing 14 career dimensions...</p>
    </div>
  );
}

// ─── AI REPORT GENERATION ─────────────────────────────────────────────────────
async function generateReport(form) {
  const prompt = `You are Career Compass AI, an expert career counselor for African students. Analyze this student profile and generate a comprehensive career report in JSON format.

STUDENT PROFILE:
Name: ${form.name}
Age: ${form.age}
Institution: ${form.institution}
Course: ${form.course}
Level: ${form.level}
Favourite Subjects: ${form.favSubjects?.join(", ")}
Strong Subjects: ${form.strongSubjects?.join(", ")}
Weak Subjects: ${form.weakSubjects?.join(", ")}
Interests: ${form.interests?.join(", ")}
Personality: ${form.workStyle}, ${form.thinkStyle}, ${form.teamStyle}
Work Mode Preference: ${form.workMode}
Leadership Interest: ${form.leadership}/5
Risk Tolerance: ${form.riskTolerance}/5
Income Priority: ${form.incomeP}/5
Passion Priority: ${form.passionP}/5
Job Security Priority: ${form.securityP}/5
Entrepreneurship Priority: ${form.entrepreneurP}/5
Global Opportunities Priority: ${form.globalP}/5
Hours/week for learning: ${form.hoursWeek}
Learning Budget: ${form.budget}
Existing Skills: ${form.skills}

Generate a JSON object with this EXACT structure (no markdown, no backticks, pure JSON):
{
  "summary": "2-sentence personalized insight about this student",
  "aiReadinessScore": <number 30-85>,
  "careers": [
    {"title": "Career Name", "pct": <60-97>, "icon": "emoji", "field": "field category", "salary_entry": "₦X–₦Ym", "salary_mid": "₦X–₦Ym", "salary_senior": "₦X–₦Ym", "pros": ["pro1","pro2","pro3"], "cons": ["con1","con2"], "daily": "what a typical day looks like", "difficulty": "Moderate", "growth": "High", "misconception": "common myth", "match_reason": "why this matches the student specifically"}
  ],
  "hiddenCareers": [
    {"title": "Career", "icon": "emoji", "why": "why they'd never guess this but it fits them"}
  ],
  "skillStack": {
    "foundational": [{"name": "Skill", "why": "reason"}],
    "professional": [{"name": "Skill", "why": "reason"}],
    "digital": [{"name": "Skill", "why": "reason"}],
    "ai": [{"name": "Skill", "why": "reason"}],
    "highIncome": [{"name": "Skill", "why": "reason"}]
  },
  "personalizedSkillStack": {"combo": ["Skill1","Skill2","Skill3","Skill4"], "role": "Resulting Role Title", "description": "Why this combo is powerful"},
  "aiEraAdvice": {
    "automate": ["task1","task2","task3"],
    "humanSkills": ["skill1","skill2","skill3"],
    "aiTools": ["tool1: how to use","tool2: how to use"],
    "strategy": "2-sentence personalized strategy"
  },
  "roadmap": [
    {"month": 1, "theme": "Theme", "objectives": ["obj1","obj2"], "courses": ["course1","course2"], "project": "project to build", "portfolio": "portfolio goal"}
  ],
  "portfolio": {
    "projects": ["project1","project2","project3"],
    "certifications": ["cert1","cert2","cert3"],
    "contentIdeas": ["idea1","idea2"],
    "branding": "personal branding strategy"
  },
  "opportunities": {
    "scholarships": ["scholarship1","scholarship2"],
    "bootcamps": ["bootcamp1","bootcamp2"],
    "communities": ["community1","community2"],
    "competitions": ["competition1","competition2"],
    "internships": ["internship approach 1","internship approach 2"]
  },
  "weeklyPlan": {
    "learn": ["item1","item2"],
    "do": ["action1","action2"],
    "project": "specific project this week",
    "apply": "opportunity to apply for this week"
  },
  "studentsLikeYou": [
    {"name": "Fictional name", "background": "similar background", "path": "career path they took", "lesson": "key lesson"}
  ],
  "aiReadinessBreakdown": {
    "adaptability": <50-95>,
    "technicalExposure": <30-90>,
    "digitalLiteracy": <40-90>,
    "aiAwareness": <20-85>,
    "futureEmployability": <40-90>
  },
  "aiReadinessRecommendations": ["rec1","rec2","rec3"]
}

Make it HIGHLY personalized to this exact student. Keep every text field short and punchy (1 sentence max where possible). Return ONLY valid JSON. Generate exactly 6 careers, 3 hidden careers, and 6 months in roadmap.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 2200,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  const text = data.content.map(i => i.text || "").join("");
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

// ─── REPORT SECTIONS ──────────────────────────────────────────────────────────
function CareerCard({ c, rank }) {
  const [open, setOpen] = useState(false);
  return (
    <Card style={{ marginBottom: 12, cursor: "pointer" }} glow={rank === 1}>
      <div onClick={() => setOpen(o => !o)}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: rank === 1 ? `${C.amber}22` : `${C.indigo}22`,
            border: `1px solid ${rank === 1 ? C.amber : C.indigoDim}`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
          }}>{c.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                {rank === 1 && <span style={{ color: C.amber }}>★ </span>}{c.title}
              </div>
              <span style={{ color: rank === 1 ? C.amber : C.indigo, fontWeight: 800, fontSize: 16 }}>{c.pct}%</span>
            </div>
            <div style={{ marginTop: 6 }}>
              <ProgressBar pct={c.pct} color={rank === 1 ? C.amber : C.indigo} />
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Tag label={c.field} color={C.indigo} />
          <Tag label={`Growth: ${c.growth}`} color={C.emerald} />
          <Tag label={c.difficulty} color={C.muted} />
        </div>
      </div>

      {open && (
        <div className="fade-in" style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <p style={{ fontSize: 13, color: C.text, marginBottom: 14, lineHeight: 1.6 }}>{c.match_reason}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
            {[["Entry", c.salary_entry], ["Mid", c.salary_mid], ["Senior", c.salary_senior]].map(([l, v]) => (
              <div key={l} style={{ background: C.bg, borderRadius: 10, padding: "10px", textAlign: "center" }}>
                <div style={{ fontSize: 10, color: C.muted, marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.emerald }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>📋 Daily Reality</div>
            <p style={{ fontSize: 13, color: C.text, lineHeight: 1.5 }}>{c.daily}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 12, color: C.emerald, marginBottom: 6, fontWeight: 600 }}>✓ Pros</div>
              {c.pros?.map(p => <div key={p} style={{ fontSize: 12, color: C.text, marginBottom: 4 }}>• {p}</div>)}
            </div>
            <div>
              <div style={{ fontSize: 12, color: C.rose, marginBottom: 6, fontWeight: 600 }}>✗ Cons</div>
              {c.cons?.map(p => <div key={p} style={{ fontSize: 12, color: C.text, marginBottom: 4 }}>• {p}</div>)}
            </div>
          </div>
          <div style={{ background: `${C.amber}11`, border: `1px solid ${C.amber}33`, borderRadius: 10, padding: 10 }}>
            <span style={{ fontSize: 11, color: C.amber, fontWeight: 600 }}>💡 MYTH: </span>
            <span style={{ fontSize: 12, color: C.text }}>{c.misconception}</span>
          </div>
        </div>
      )}
    </Card>
  );
}

function AIReadinessGauge({ score, breakdown, recs }) {
  const color = score >= 70 ? C.emerald : score >= 50 ? C.amber : C.rose;
  const label = score >= 70 ? "AI-Ready" : score >= 50 ? "Developing" : "Needs Work";
  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{
          width: 120, height: 120, borderRadius: "50%",
          border: `6px solid ${color}`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          margin: "0 auto 12px",
          background: `${color}11`,
          boxShadow: `0 0 30px ${color}44`,
        }}>
          <span style={{ fontSize: 32, fontWeight: 900, color }}>{score}</span>
          <span style={{ fontSize: 10, color: C.muted }}>/ 100</span>
        </div>
        <Tag label={label} color={color} />
      </div>
      {breakdown && Object.entries(breakdown).map(([k, v]) => (
        <div key={k} style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 13, color: C.text }}>{k.replace(/([A-Z])/g, " $1").trim()}</span>
            <span style={{ fontSize: 13, color: C.indigo, fontWeight: 600 }}>{v}%</span>
          </div>
          <ProgressBar pct={v} color={C.indigo} />
        </div>
      ))}
      {recs && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 8, fontWeight: 600 }}>RECOMMENDATIONS</div>
          {recs.map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <span style={{ color: C.indigo, fontSize: 13 }}>→</span>
              <span style={{ fontSize: 13, color: C.text, lineHeight: 1.5 }}>{r}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RoadmapMonth({ month }) {
  const colors = [C.indigo, C.cyan, C.emerald, C.amber, C.rose, "#1E3A8A"];
  const c = colors[(month.month - 1) % colors.length];
  return (
    <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: `${c}22`, border: `2px solid ${c}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, fontWeight: 800, color: c, flexShrink: 0,
        }}>M{month.month}</div>
        {month.month < 6 && <div style={{ width: 2, flex: 1, background: C.border, minHeight: 20, margin: "6px 0" }} />}
      </div>
      <div style={{ flex: 1, paddingBottom: 16 }}>
        <div style={{ fontWeight: 700, color: c, marginBottom: 8 }}>{month.theme}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {month.objectives?.map((o, i) => <div key={i} style={{ fontSize: 13, color: C.text }}>• {o}</div>)}
          <div style={{ marginTop: 8, background: C.bg, borderRadius: 10, padding: 10 }}>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>🎯 Project</div>
            <div style={{ fontSize: 13, color: C.white }}>{month.project}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MENTOR CHAT ──────────────────────────────────────────────────────────────
function MentorChat({ report, form }) {
  const [msgs, setMsgs] = useState([
    { role: "assistant", text: `Hey ${form.name?.split(" ")[0]}! 👋 I'm your AI Mentor. I've analyzed your full report. Ask me anything about your career path, skills to prioritize, or next steps.` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  async function send() {
    if (!input.trim() || loading) return;
    const q = input;
    setInput("");
    setMsgs(m => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const context = `${form.name?.split(" ")[0]}, ${form.course}, top career: ${report.careers?.[0]?.title}, AI score: ${report.aiReadinessScore}`;
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 180,
          messages: [
            { role: "user", content: `You are Career Compass AI Mentor. Context: ${context}\n\nStudent asks: ${q}\n\nAnswer in 1-2 short, specific, encouraging sentences. No preamble.` }
          ],
        }),
      });
      const data = await res.json();
      const text = data.content.map(i => i.text || "").join("");
      setMsgs(m => [...m, { role: "assistant", text }]);
    } catch {
      setMsgs(m => [...m, { role: "assistant", text: "Sorry, I had trouble connecting. Please try again!" }]);
    }
    setLoading(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 200, maxHeight: 350, overflowY: "auto", marginBottom: 12 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "85%", background: m.role === "user" ? C.indigo : C.bgCard,
              border: `1px solid ${m.role === "user" ? C.indigo : C.border}`,
              borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              padding: "10px 14px", fontSize: 13, lineHeight: 1.6, color: C.white,
            }}>{m.text}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex" }}>
            <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: "16px 16px 16px 4px", padding: "10px 14px" }}>
              <div style={{ display: "flex", gap: 4 }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: C.indigo, animation: `pulse 1s ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {["What should I learn next?", "Am I on track?", "Best project to build?"].map(q => (
          <button key={q} onClick={() => { setInput(q); }} style={{
            background: C.bg, border: `1px solid ${C.border}`,
            color: C.text, borderRadius: 99, padding: "5px 10px", fontSize: 11,
          }}>{q}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask your AI mentor anything..."
          style={{
            flex: 1, background: C.bgCard, border: `1px solid ${C.border}`,
            borderRadius: 12, padding: "11px 14px", fontSize: 13, color: C.white, outline: "none",
          }} />
        <button onClick={send} style={{
          background: C.indigo, border: "none", color: "#fff",
          borderRadius: 12, padding: "0 16px", fontSize: 18, fontWeight: 600,
        }}>→</button>
      </div>
    </div>
  );
}

// ─── FULL REPORT ──────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: "careers", label: "Careers", icon: "🎯" },
  { id: "hidden", label: "Hidden Opps", icon: "🔍" },
  { id: "skills", label: "Skills", icon: "⚡" },
  { id: "ai", label: "AI Score", icon: "🤖" },
  { id: "roadmap", label: "Roadmap", icon: "🗺️" },
  { id: "portfolio", label: "Portfolio", icon: "💼" },
  { id: "opportunities", label: "Radar", icon: "📡" },
  { id: "salary", label: "Salary", icon: "💰" },
  { id: "mentor", label: "Mentor", icon: "💬" },
];

function Report({ report, form, onReset }) {
  const [activeSection, setActiveSection] = useState("careers");
  const sectionRefs = useRef({});

  function scrollTo(id) {
    setActiveSection(id);
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const skillCategories = [
    { key: "foundational", label: "Foundational", color: C.indigo, icon: "🧱" },
    { key: "professional", label: "Professional", color: C.cyan, icon: "👔" },
    { key: "digital", label: "Digital", color: C.emerald, icon: "💻" },
    { key: "ai", label: "AI Skills", color: C.amber, icon: "🤖" },
    { key: "highIncome", label: "High Income", color: C.rose, icon: "💎" },
  ];

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ background: C.bgCard, borderBottom: `1px solid ${C.border}`, padding: "16px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CompassIcon size={28} />
            <span style={{ fontWeight: 700, fontSize: 15 }}>Career Compass <span style={{ color: C.indigo }}>AI</span></span>
          </div>
          <button onClick={onReset} style={{
            background: "transparent", border: `1px solid ${C.border}`,
            color: C.muted, borderRadius: 99, padding: "6px 12px", fontSize: 12,
          }}>New Report</button>
        </div>

        {/* Hero summary */}
        <div style={{ background: `linear-gradient(135deg, ${C.indigoDim}44, ${C.bg})`, borderRadius: 16, padding: "20px", border: `1px solid ${C.indigoDim}` }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: `linear-gradient(135deg, ${C.indigo}, ${C.cyan})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, flexShrink: 0,
            }}>
              {form.name?.[0]?.toUpperCase() || "?"}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 2 }}>{form.name}</div>
              <div style={{ fontSize: 13, color: C.muted, marginBottom: 8 }}>{form.course} · {form.level} · {form.institution}</div>
              <p style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{report.summary}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.amber }}>{report.aiReadinessScore}</div>
              <div style={{ fontSize: 10, color: C.muted }}>AI Score</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.indigo }}>{report.careers?.[0]?.pct}%</div>
              <div style={{ fontSize: 10, color: C.muted }}>Top Match</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.cyan }}>{report.careers?.length}</div>
              <div style={{ fontSize: 10, color: C.muted }}>Careers Found</div>
            </div>
          </div>
        </div>
      </div>

      {/* Section nav */}
      <div style={{
        position: "sticky", top: 0, zIndex: 50,
        background: C.bg, borderBottom: `1px solid ${C.border}`,
        padding: "10px 0", overflowX: "auto",
        display: "flex", gap: 4, paddingLeft: 16,
      }}>
        {SECTIONS.map(s => (
          <button key={s.id} onClick={() => scrollTo(s.id)} style={{
            background: activeSection === s.id ? `${C.indigo}22` : "transparent",
            border: `1px solid ${activeSection === s.id ? C.indigo : "transparent"}`,
            color: activeSection === s.id ? C.indigo : C.muted,
            borderRadius: 99, padding: "6px 12px", fontSize: 12, fontWeight: 600,
            whiteSpace: "nowrap", transition: "all 0.15s",
          }}>{s.icon} {s.label}</button>
        ))}
      </div>

      <div style={{ padding: "24px 20px" }}>

        {/* S1: Career Rankings */}
        <div ref={el => sectionRefs.current.careers = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="🎯" label="Career Compatibility Ranking" badge="Top 10" />
          {report.careers?.map((c, i) => <CareerCard key={i} c={c} rank={i + 1} />)}
        </div>

        {/* S3: Hidden Careers */}
        <div ref={el => sectionRefs.current.hidden = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="🔍" label="Hidden Career Opportunities" badge="Discover" />
          <p style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>Careers you probably never considered — but could be perfect for you:</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {report.hiddenCareers?.map((c, i) => (
              <Card key={i}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ fontSize: 28 }}>{c.icon}</div>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{c.title}</div>
                    <p style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{c.why}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* S4: Skills */}
        <div ref={el => sectionRefs.current.skills = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="⚡" label="Skills To Learn While In School" />

          {/* Personalized Stack */}
          {report.personalizedSkillStack && (
            <Card glow style={{ marginBottom: 20, background: `linear-gradient(135deg, ${C.indigoDim}44, ${C.bgCard})` }}>
              <div style={{ fontSize: 12, color: C.amber, fontWeight: 600, marginBottom: 8 }}>✦ YOUR POWER SKILL STACK</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12, alignItems: "center" }}>
                {report.personalizedSkillStack.combo?.map((s, i) => (
                  <span key={s}>
                    <Tag label={s} color={C.indigo} />
                    {i < report.personalizedSkillStack.combo.length - 1 && <span style={{ color: C.muted, margin: "0 4px" }}>+</span>}
                  </span>
                ))}
                <span style={{ color: C.muted }}>→</span>
                <Tag label={report.personalizedSkillStack.role} color={C.amber} />
              </div>
              <p style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{report.personalizedSkillStack.description}</p>
            </Card>
          )}

          {skillCategories.map(cat => (
            <div key={cat.key} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: cat.color, marginBottom: 10 }}>{cat.icon} {cat.label} Skills</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {report.skillStack?.[cat.key]?.map((s, i) => (
                  <Card key={i} style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                      <Tag label={cat.label} color={cat.color} />
                    </div>
                    <p style={{ fontSize: 12, color: C.text, marginTop: 4, lineHeight: 1.5 }}>{s.why}</p>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* S5: AI Readiness */}
        <div ref={el => sectionRefs.current.ai = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="🤖" label="AI Era Readiness Score" />
          <Card glow>
            <AIReadinessGauge
              score={report.aiReadinessScore}
              breakdown={report.aiReadinessBreakdown}
              recs={report.aiReadinessRecommendations}
            />
          </Card>

          {/* S6: AI World Advice */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>🌐 Surviving the AI Era</div>
            {report.aiEraAdvice && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <Card>
                  <div style={{ fontSize: 12, color: C.rose, fontWeight: 600, marginBottom: 8 }}>⚠️ TASKS AI WILL AUTOMATE</div>
                  {report.aiEraAdvice.automate?.map((t, i) => <div key={i} style={{ fontSize: 13, color: C.text, marginBottom: 4 }}>• {t}</div>)}
                </Card>
                <Card>
                  <div style={{ fontSize: 12, color: C.emerald, fontWeight: 600, marginBottom: 8 }}>✦ HUMAN SKILLS THAT GROW IN VALUE</div>
                  {report.aiEraAdvice.humanSkills?.map((t, i) => <div key={i} style={{ fontSize: 13, color: C.text, marginBottom: 4 }}>• {t}</div>)}
                </Card>
                <Card>
                  <div style={{ fontSize: 12, color: C.amber, fontWeight: 600, marginBottom: 8 }}>🛠️ AI TOOLS TO MASTER</div>
                  {report.aiEraAdvice.aiTools?.map((t, i) => <div key={i} style={{ fontSize: 13, color: C.text, marginBottom: 4 }}>→ {t}</div>)}
                </Card>
                <Card style={{ background: `${C.indigo}11`, border: `1px solid ${C.indigoDim}` }}>
                  <div style={{ fontSize: 12, color: C.indigo, fontWeight: 600, marginBottom: 8 }}>🧭 YOUR STRATEGY</div>
                  <p style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{report.aiEraAdvice.strategy}</p>
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* S8: Roadmap */}
        <div ref={el => sectionRefs.current.roadmap = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="🗺️" label="6-Month Roadmap" badge="Your Plan" />
          <Card>
            {report.roadmap?.map((m, i) => <RoadmapMonth key={i} month={m} />)}
          </Card>
        </div>

        {/* S9: Portfolio */}
        <div ref={el => sectionRefs.current.portfolio = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="💼" label="Portfolio Builder" />
          {report.portfolio && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                ["🔨 Projects to Build", report.portfolio.projects, C.indigo],
                ["🏆 Certifications", report.portfolio.certifications, C.amber],
                ["📝 Content Ideas", report.portfolio.contentIdeas, C.cyan],
              ].map(([title, items, color]) => (
                <Card key={title}>
                  <div style={{ fontSize: 13, fontWeight: 700, color, marginBottom: 10 }}>{title}</div>
                  {items?.map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                      <span style={{ color, fontSize: 13 }}>→</span>
                      <span style={{ fontSize: 13, color: C.text }}>{item}</span>
                    </div>
                  ))}
                </Card>
              ))}
              <Card style={{ background: `${C.emerald}11`, border: `1px solid ${C.emerald}33` }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.emerald, marginBottom: 8 }}>🌟 Personal Brand Strategy</div>
                <p style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{report.portfolio.branding}</p>
              </Card>
            </div>
          )}
        </div>

        {/* S10: Opportunities */}
        <div ref={el => sectionRefs.current.opportunities = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="📡" label="Opportunity Radar" />
          {report.opportunities && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                ["🎓 Scholarships & Fellowships", [...(report.opportunities.scholarships||[])], C.indigo],
                ["🚀 Bootcamps", report.opportunities.bootcamps, C.cyan],
                ["👥 Communities to Join", report.opportunities.communities, C.emerald],
                ["🏆 Competitions", report.opportunities.competitions, C.amber],
                ["💼 Getting Internships", report.opportunities.internships, C.rose],
              ].map(([title, items, color]) => (
                <Card key={title}>
                  <div style={{ fontSize: 13, fontWeight: 700, color, marginBottom: 10 }}>{title}</div>
                  {items?.map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                      <span style={{ color, fontSize: 13 }}>•</span>
                      <span style={{ fontSize: 13, color: C.text }}>{item}</span>
                    </div>
                  ))}
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* S13: Salary */}
        <div ref={el => sectionRefs.current.salary = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="💰" label="Salary Projections" />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {report.careers?.slice(0, 5).map((c, i) => (
              <Card key={i}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 20 }}>{c.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{c.title}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {[["Entry Level", c.salary_entry, C.muted], ["Mid Level", c.salary_mid, C.amber], ["Senior Level", c.salary_senior, C.emerald]].map(([l, v, color]) => (
                    <div key={l} style={{ background: C.bg, borderRadius: 10, padding: 10, textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: C.muted, marginBottom: 4 }}>{l}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color }}>{v}</div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Students like you */}
        <div style={{ marginBottom: 40 }}>
          <SectionTitle icon="👥" label="Students Like You" />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {report.studentsLikeYou?.map((s, i) => (
              <Card key={i}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%",
                    background: `linear-gradient(135deg, ${[C.indigo, C.cyan, C.emerald, C.amber][i % 4]}, ${[C.cyan, C.emerald, C.amber, C.rose][i % 4]})`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16, fontWeight: 700, color: "#fff", flexShrink: 0,
                  }}>{s.name?.[0]}</div>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>{s.background}</div>
                    <div style={{ fontSize: 13, color: C.text, marginBottom: 8 }}>→ {s.path}</div>
                    <div style={{ background: `${C.amber}11`, border: `1px solid ${C.amber}33`, borderRadius: 8, padding: "8px 10px" }}>
                      <span style={{ fontSize: 11, color: C.amber }}>💡 </span>
                      <span style={{ fontSize: 12, color: C.text }}>{s.lesson}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Weekly action plan */}
        {report.weeklyPlan && (
          <div style={{ marginBottom: 40 }}>
            <SectionTitle icon="📅" label="This Week's Action Plan" badge="Now" />
            <Card glow>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[
                  ["📚 Learn This Week", report.weeklyPlan.learn, C.indigo],
                  ["✅ Do This Week", report.weeklyPlan.do, C.emerald],
                ].map(([title, items, color]) => (
                  <div key={title}>
                    <div style={{ fontSize: 13, fontWeight: 700, color, marginBottom: 8 }}>{title}</div>
                    {items?.map((item, i) => (
                      <div key={i} style={{ display: "flex", gap: 8, marginBottom: 5, alignItems: "flex-start" }}>
                        <div style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${color}`, flexShrink: 0, marginTop: 2 }} />
                        <span style={{ fontSize: 13, color: C.text }}>{item}</span>
                      </div>
                    ))}
                  </div>
                ))}
                <div style={{ background: C.bg, borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 12, color: C.amber, fontWeight: 600, marginBottom: 4 }}>🔨 Start This Project</div>
                  <p style={{ fontSize: 13, color: C.text }}>{report.weeklyPlan.project}</p>
                </div>
                <div style={{ background: C.bg, borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 12, color: C.cyan, fontWeight: 600, marginBottom: 4 }}>🎯 Apply For</div>
                  <p style={{ fontSize: 13, color: C.text }}>{report.weeklyPlan.apply}</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* S: AI Mentor */}
        <div ref={el => sectionRefs.current.mentor = el} style={{ marginBottom: 40 }}>
          <SectionTitle icon="💬" label="AI Career Mentor" badge="Live" />
          <Card glow>
            <MentorChat report={report} form={form} />
          </Card>
        </div>

      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("landing"); // landing | form | loading | report
  const [form, setForm] = useState(null);
  const [report, setReport] = useState(null);

  async function handleSubmit(formData) {
    setForm(formData);
    setScreen("loading");
    try {
      const r = await generateReport(formData);
      setReport(r);
      setScreen("report");
    } catch (e) {
      console.error(e);
      // fallback demo report
      setReport(DEMO_REPORT);
      setScreen("report");
    }
  }

  return (
    <>
      <style>{styles}</style>
      {screen === "landing" && <Landing onStart={() => setScreen("form")} />}
      {screen === "form" && <Questionnaire onSubmit={handleSubmit} />}
      {screen === "loading" && <Loading name={form?.name} />}
      {screen === "report" && <Report report={report} form={form} onReset={() => setScreen("landing")} />}
    </>
  );
}

// ─── DEMO FALLBACK REPORT ─────────────────────────────────────────────────────
const DEMO_REPORT = {
  summary: "You have a rare combination of analytical thinking and creative curiosity that positions you perfectly for the intersection of technology and business. Your risk-taking mindset and global ambitions make you an ideal candidate for roles that didn't exist five years ago.",
  aiReadinessScore: 62,
  careers: [
    { title: "Product Manager", pct: 94, icon: "🚀", field: "Tech & Business", salary_entry: "₦1.2M–₦2M/yr", salary_mid: "₦3M–₦6M/yr", salary_senior: "₦8M–₦20M/yr", pros: ["High impact", "Diverse work", "Strong salary"], cons: ["High pressure", "Ambiguity"], daily: "You coordinate engineers, designers, and business stakeholders to build products users love.", difficulty: "High", growth: "Very High", misconception: "You need to be a coder. You don't — you need to understand problems and lead solutions.", match_reason: "Your mix of analytical thinking and interest in business and technology makes PM a natural fit." },
    { title: "Data Analyst", pct: 89, icon: "📊", field: "Data & Analytics", salary_entry: "₦800K–₦1.5M/yr", salary_mid: "₦2M–₦4M/yr", salary_senior: "₦5M–₦12M/yr", pros: ["High demand", "Remote-friendly", "Transferable skills"], cons: ["Can feel repetitive", "Requires patience"], daily: "You transform raw data into actionable business insights using tools like Excel, SQL, and Power BI.", difficulty: "Moderate", growth: "High", misconception: "It's only for math geniuses. Strong logical thinking is enough to start.", match_reason: "Your strength in analytical subjects and interest in business makes this a strong match." },
    { title: "UX Designer", pct: 85, icon: "🎨", field: "Design", salary_entry: "₦700K–₦1.2M/yr", salary_mid: "₦1.8M–₦3.5M/yr", salary_senior: "₦4M–₦10M/yr", pros: ["Creative + technical", "High demand globally", "Visible impact"], cons: ["Feedback-heavy role", "Requires thick skin"], daily: "You research users, sketch wireframes, and design digital experiences that actually work.", difficulty: "Moderate", growth: "High", misconception: "It's just making things look pretty. It's actually 80% research and strategy.", match_reason: "Your creative side combined with interest in technology creates a natural path here." },
    { title: "Digital Marketer", pct: 81, icon: "📱", field: "Marketing", salary_entry: "₦600K–₦1M/yr", salary_mid: "₦1.5M–₦3M/yr", salary_senior: "₦3.5M–₦8M/yr", pros: ["Entrepreneurship-friendly", "Many niches", "Work anywhere"], cons: ["Algorithm changes", "Requires constant learning"], daily: "You run campaigns, analyze performance data, and grow brands across digital channels.", difficulty: "Moderate", growth: "High", misconception: "It's just posting on social media. Real digital marketing is strategy and data.", match_reason: "Your entrepreneurial goals and interest in business make digital marketing a strong foundation." },
    { title: "Software Developer", pct: 77, icon: "💻", field: "Technology", salary_entry: "₦1M–₦2M/yr", salary_mid: "₦3M–₦7M/yr", salary_senior: "₦8M–₦25M/yr", pros: ["Highest remote opportunities", "Strong global demand", "Build anything"], cons: ["Steep learning curve", "Constant upskilling"], daily: "You write, test, and deploy code that powers websites, apps, and digital systems.", difficulty: "High", growth: "Very High", misconception: "You must be a genius. Persistence and problem-solving matter far more than natural talent.", match_reason: "With your risk tolerance and global ambitions, tech offers the highest ceiling." },
    { title: "Business Analyst", pct: 74, icon: "📋", field: "Business", salary_entry: "₦800K–₦1.4M/yr", salary_mid: "₦2M–₦4M/yr", salary_senior: "₦5M–₦10M/yr", pros: ["Bridge between tech and business", "Transferable skills", "Solid job security"], cons: ["Can be documentation-heavy", "Requires stakeholder management"], daily: "You analyze business processes and translate them into requirements for tech teams.", difficulty: "Moderate", growth: "High", misconception: "It's boring. BAs are actually the architects of digital transformation.", match_reason: "Your analytical strengths and business interests make this a comfortable and rewarding fit." },
    { title: "Cybersecurity Analyst", pct: 71, icon: "🔐", field: "Technology", salary_entry: "₦1.2M–₦2M/yr", salary_mid: "₦3M–₦6M/yr", salary_senior: "₦7M–₦18M/yr", pros: ["Critical global demand", "High pay", "Always evolving"], cons: ["High-stress situations", "Requires certifications"], daily: "You protect organizations from digital threats, monitor systems, and respond to incidents.", difficulty: "High", growth: "Very High", misconception: "It's only for hackers. Most cybersecurity is about defense, compliance, and awareness.", match_reason: "Your analytical mind and interest in technology make security a strong and lucrative path." },
    { title: "Content Strategist", pct: 68, icon: "✍️", field: "Media & Marketing", salary_entry: "₦500K–₦900K/yr", salary_mid: "₦1.5M–₦3M/yr", salary_senior: "₦3M–₦7M/yr", pros: ["Creative freedom", "Remote-first roles", "High demand from brands"], cons: ["Inconsistent income if freelance", "Results take time"], daily: "You plan and create content that educates, entertains, and converts audiences for brands.", difficulty: "Low-Moderate", growth: "High", misconception: "It's just blogging. It's actually brand positioning and audience psychology.", match_reason: "Your communication skills and interest in media and business create a natural content career." },
    { title: "FinTech Product Specialist", pct: 65, icon: "💳", field: "Finance & Tech", salary_entry: "₦1M–₦1.8M/yr", salary_mid: "₦2.5M–₦5M/yr", salary_senior: "₦6M–₦15M/yr", pros: ["Booming industry in Africa", "High salaries", "Intersection of finance and tech"], cons: ["Regulatory complexity", "Fast-paced"], daily: "You work at the intersection of financial services and technology to build and improve fintech products.", difficulty: "High", growth: "Very High", misconception: "You need a finance degree. Product sense and user empathy matter more.", match_reason: "Your entrepreneurial spirit and interest in business and technology converge perfectly here." },
    { title: "AI/ML Specialist", pct: 61, icon: "🤖", field: "Artificial Intelligence", salary_entry: "₦1.5M–₦2.5M/yr", salary_mid: "₦4M–₦9M/yr", salary_senior: "₦10M–₦30M/yr", pros: ["Highest-growth field globally", "Premium salaries", "Cutting-edge work"], cons: ["Very steep learning curve", "Requires strong math"], daily: "You build and train AI models that automate decisions, recognize patterns, and generate content.", difficulty: "Very High", growth: "Explosive", misconception: "Only PhDs can do this. Many entry-level AI roles need just Python + statistics + curiosity.", match_reason: "Your analytical mindset and risk appetite make you someone who could grow into this field." },
  ],
  hiddenCareers: [
    { title: "Growth Hacker", icon: "📈", why: "You love both creativity and numbers — growth hacking sits exactly at that intersection. Companies pay top dollar for people who can run experiments to rapidly grow users and revenue." },
    { title: "No-Code Developer / Automation Specialist", icon: "⚙️", why: "With tools like Webflow, Bubble, and Zapier, you could build real products without writing a single line of code. This path lets you be an entrepreneur and a builder simultaneously." },
    { title: "Instructional Designer", icon: "🎓", why: "The EdTech boom is creating huge demand for people who understand both content and learning psychology. If you love teaching and technology, this is a goldmine." },
    { title: "Corporate Storyteller / Brand Journalist", icon: "📰", why: "Companies are realizing that storytelling sells better than advertising. A person who understands business AND can write compellingly is extremely rare and highly paid." },
    { title: "Community Manager for Tech Companies", icon: "🌐", why: "Every major tech company needs someone to build and manage their developer or user community. It combines social intelligence with strategic thinking." },
  ],
  skillStack: {
    foundational: [
      { name: "Critical Thinking", why: "AI can generate content but cannot evaluate trade-offs. Critical thinkers remain irreplaceable." },
      { name: "Written Communication", why: "Clear writing is a force multiplier in every career. It makes you 10x more productive." },
    ],
    professional: [
      { name: "Project Management", why: "Every company needs people who can organize chaos into deliverables. This skill works in every field." },
      { name: "Data Literacy", why: "Being able to read and interpret data — even without coding — makes you more valuable than 90% of your peers." },
    ],
    digital: [
      { name: "Notion / Productivity Tools", why: "Top professionals are 3x more productive because of how they organize their work and knowledge." },
      { name: "Canva & Design Basics", why: "Visual communication is now a baseline professional skill across industries." },
    ],
    ai: [
      { name: "Prompt Engineering", why: "Knowing how to get the best output from AI tools is a 2024–2030 superpower." },
      { name: "ChatGPT / Claude for Work", why: "Using AI as your research, writing, and brainstorming assistant multiplies your output." },
    ],
    highIncome: [
      { name: "SQL & Data Analysis", why: "SQL is the language of business data. Knowing it puts you ahead of 95% of business graduates." },
      { name: "No-Code Development", why: "Building functional products without code is now possible — and companies pay well for it." },
    ],
  },
  personalizedSkillStack: {
    combo: ["Business", "Data Analysis", "AI Tools", "Communication"],
    role: "AI-Powered Business Analyst",
    description: "This combination creates a rare professional who understands business context, can analyze data, leverages AI to do it 10x faster, and communicates insights clearly to leadership. Companies are desperately hiring for exactly this profile."
  },
  aiEraAdvice: {
    automate: ["Repetitive data entry and report generation", "Basic customer service queries", "Standard document formatting and summarization"],
    humanSkills: ["Strategic decision-making and judgment", "Emotional intelligence and relationship management", "Creative problem-solving and innovation"],
    aiTools: ["ChatGPT / Claude: for research, writing, and brainstorming 10x faster", "Midjourney / DALL-E: for creating visual content and presentations instantly"],
    strategy: "Position yourself as the person who knows HOW to use AI, not someone competing with it. Learn one AI tool deeply every quarter, and always combine it with deep domain knowledge in your field — that combination is nearly impossible to automate."
  },
  roadmap: [
    { month: 1, theme: "Foundation & Clarity", objectives: ["Complete your LinkedIn profile", "Identify your top 3 target careers"], courses: ["Google Digital Marketing Fundamentals", "Introduction to Data Analytics"], project: "Build a personal portfolio website using free tools", portfolio: "Document your existing skills and projects" },
    { month: 2, theme: "Core Skill Building", objectives: ["Learn Excel / Google Sheets deeply", "Start an online course in your primary field"], courses: ["Excel for Beginners (Coursera)", "Intro to SQL (Mode Analytics)"], project: "Analyze a public dataset and write up 3 findings", portfolio: "Publish your first case study" },
    { month: 3, theme: "AI Integration", objectives: ["Master 2 AI productivity tools", "Build your first AI-assisted project"], courses: ["Prompt Engineering for Everyone", "Notion AI Mastery"], project: "Use AI to complete a real-world business task and document the process", portfolio: "Share an AI workflow on LinkedIn" },
    { month: 4, theme: "Real-World Application", objectives: ["Apply for an internship or freelance gig", "Join 2 professional communities"], courses: ["Portfolio Projects in your chosen field", "Professional Networking Masterclass"], project: "Complete a capstone project solving a real business problem", portfolio: "Add 2 portfolio pieces and get 2 testimonials" },
    { month: 5, theme: "Network & Visibility", objectives: ["Publish weekly content on LinkedIn", "Attend 2 industry events or webinars"], courses: ["Personal Branding Course", "Public Speaking Fundamentals"], project: "Create a short case study video walking through a project", portfolio: "Reach 500 LinkedIn connections in your field" },
    { month: 6, theme: "Launch & Accelerate", objectives: ["Apply for full-time roles or grow freelance", "Set 12-month career goals"], courses: ["Salary Negotiation Workshop", "Advanced skills in your primary career path"], project: "Create and share a comprehensive portfolio site", portfolio: "Document your 6-month transformation story" },
  ],
  portfolio: {
    projects: ["Build a data dashboard analyzing Nigerian economic trends", "Create a UX case study redesigning a local app you use daily", "Develop a content strategy for a Nigerian brand"],
    certifications: ["Google Project Management Certificate (Coursera)", "Meta Digital Marketing Associate", "HubSpot Content Marketing Certification"],
    contentIdeas: ["'What I learned in 6 months of learning data analytics as a student'", "'5 AI tools every Nigerian student needs to know in 2025'"],
    branding: "Start with LinkedIn: post weekly insights combining your academic knowledge with industry trends. Pick one niche (e.g., 'where business meets data') and own it. Consistency over 3 months beats perfection on day one."
  },
  opportunities: {
    scholarships: ["Tony Elumelu Foundation Entrepreneurship Program (₦5M grant)", "ALX Africa Scholarship for Technology Programs", "Mastercard Foundation Scholars Program"],
    bootcamps: ["Decagon Institute (Nigeria) — intensive developer training", "Semicolon Africa — tech and entrepreneurship", "HNG Internship — remote, free, competitive"],
    communities: ["Google Developer Student Clubs (check your campus)", "Techpoint Africa Community on Slack", "Nigerian Young Professionals LinkedIn Group"],
    competitions: ["Google Solution Challenge (annual, global)", "Tony Elumelu Business Plan Competition", "UNESCO Youth Forum on Innovation"],
    internships: ["Apply on LinkedIn with a tailored message to HR managers", "Reach out directly to startups on ProductHunt Africa", "Check Jobberman and MyJobMag weekly for student roles"]
  },
  weeklyPlan: {
    learn: ["Watch 2 YouTube videos on your top career (Product Management or Data Analysis)", "Read one article from Harvard Business Review or TechCabal"],
    do: ["Update your LinkedIn profile with a professional headline", "DM 3 professionals in your target field asking for a 15-minute chat"],
    project: "Start a Google Sheet tracking something in your daily life — your spending, study hours, or social media stats. Practice making it look good and finding patterns.",
    apply: "Apply to the HNG Internship (free, remote, starts you building real projects immediately)"
  },
  studentsLikeYou: [
    { name: "Chidera O.", background: "Economics student, University of Nigeria, similar analytical interests", path: "Landed a Data Analyst role at a Lagos fintech within 6 months of graduation by building a portfolio of 3 Excel projects", lesson: "Start with what you know. Excel → SQL → Python. Don't jump ahead." },
    { name: "Fatima A.", background: "Mass Communication student who loved technology and business", path: "Became a Content Strategist at a Pan-African tech company, now earns ₦2.8M/year and works remotely", lesson: "Write publicly while in school. One viral LinkedIn post changed everything for her." },
    { name: "Tunde M.", background: "Business Admin student who failed his first startup", path: "Used the failure to pivot to Product Management, now leads product at a Series B startup", lesson: "Your 'failures' are your most compelling case studies. Document everything." },
  ],
  aiReadinessBreakdown: {
    adaptability: 72,
    technicalExposure: 45,
    digitalLiteracy: 68,
    aiAwareness: 55,
    futureEmployability: 70,
  },
  aiReadinessRecommendations: [
    "Spend 30 minutes weekly experimenting with ChatGPT or Claude on real tasks — writing, research, analysis",
    "Take one free AI course (Elements of AI by Helsinki University is excellent and free)",
    "Follow 5 AI-focused accounts on LinkedIn to stay current with the space",
  ],
};
