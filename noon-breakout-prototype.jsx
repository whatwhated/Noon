import { useState, useEffect } from "react";

// ─── Noon visual language (from app screenshots) ─────────────────────────────
// Primary green: #00B074  Blue: #2563EB  Light bg: #F0F4FF
// Correct: green bg + border  Wrong: red bg + border  Answered: green ring on avatar

const NOON_GREEN = "#00B074";
const NOON_BLUE  = "#2563EB";

// ─── Same question from the actual Noon screenshots ───────────────────────────
const Q = {
  label: "Q-1",
  text: "Which of the following does NOT affect the rate of evaporation?",
  options: ["Wind speed", "Surface area", "Temperature", "Insoluble heavy impurities"],
  correct: 3,
};

// Team: Ahmed is the familiar peer (study buddy from previous breakouts)
const ME = { name: "Me", initials: "Me", bg: "#8B5CF6", star: true };
const PEERS = [
  { id: 1, name: "Ahmed K.",  initials: "AK", bg: "#E06B2B", familiar: true,  sessions: 4, answer: 3, answerDelay: 5  },
  { id: 2, name: "Fatima A.", initials: "FA", bg: "#D94F7A", familiar: false, answer: 1, answerDelay: 11 },
  { id: 3, name: "Diana J.",  initials: "DJ", bg: "#2563EB", familiar: false, answer: 3, answerDelay: 14 },
];

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// ─── Circular peer layout helper ─────────────────────────────────────────────
// Places N items around a circle of given radius, starting from top (‑90°)
function circlePos(index, total, radius) {
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen,      setScreen]      = useState(0);
  const [countdown,   setCountdown]   = useState(3);
  const [myAnswer,    setMyAnswer]    = useState(null);
  const [peerAnswers, setPeerAnswers] = useState({});
  const [thinkTimer,  setThinkTimer]  = useState(40);
  const [micOn,       setMicOn]       = useState(false);
  const [connected,   setConnected]   = useState(false);

  // Screen 0: countdown 3→0 then auto-advance
  useEffect(() => {
    if (screen !== 0) return;
    if (countdown <= 0) { setScreen(1); return; }
    const t = setTimeout(() => setCountdown(p => p - 1), 900);
    return () => clearTimeout(t);
  }, [screen, countdown]);

  // Screen 1: think timer + peer answers trickle in
  useEffect(() => {
    if (screen !== 1) return;
    const tick = setInterval(() => setThinkTimer(p => Math.max(0, p - 1)), 1000);
    const pts = PEERS.map(p =>
      setTimeout(() => setPeerAnswers(prev => ({ ...prev, [p.id]: p.answer })), p.answerDelay * 1000)
    );
    return () => { clearInterval(tick); pts.forEach(clearTimeout); };
  }, [screen]);

  const allAnswered = () => Object.keys(peerAnswers).length === PEERS.length && myAnswer !== null;

  const replay = () => {
    setScreen(0); setCountdown(3); setMyAnswer(null);
    setPeerAnswers({}); setThinkTimer(40); setMicOn(false); setConnected(false);
  };

  // ─── All 4 members (me + peers) for circular layout ────────────────────────
  const allMembers = [ME, ...PEERS]; // me at index 0 = top of circle

  // ─── Phone frame ─────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh", background: "#1C1C2E",
      display: "flex", alignItems: "flex-start", justifyContent: "center",
      fontFamily: "'Inter', system-ui, sans-serif", padding: "32px 20px", gap: 28,
    }}>

      {/* Left annotation panel */}
      <AnnotationPanel screen={screen} setScreen={setScreen} />

      {/* Phone */}
      <div style={{
        width: 375, background: "white", borderRadius: 44, overflow: "hidden",
        boxShadow: "0 32px 80px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(0,0,0,0.08)",
        flexShrink: 0, minHeight: 720,
      }}>
        {/* Status bar */}
        <div style={{ background: "white", padding: "14px 24px 6px", display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, color: "#1F2937" }}>
          <span>9:41</span>
          <span style={{ color: "#6B7280", fontWeight: 400 }}>●●● 5G 🔋</span>
        </div>

        {/* Top bar: Team Champion + Exit */}
        <div style={{ padding: "6px 16px 10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#E0E7FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏆</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1F2937" }}>Team Champion</div>
              <div style={{ fontSize: 11, color: NOON_BLUE, fontWeight: 600 }}>0 Points/2500</div>
            </div>
          </div>
          <div style={{ fontSize: 13, color: "#EF4444", fontWeight: 600, cursor: "pointer" }}>Exit ›</div>
        </div>

        {/* ── SCREEN 0: BREAKOUT COUNTDOWN ─────────────────────────────── */}
        {screen === 0 && (
          <div style={{ padding: "20px 20px 32px", background: "#F8FAFF", minHeight: 580, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <p style={{ color: "#374151", fontSize: 18, fontWeight: 700, margin: "0 0 32px", textAlign: "center" }}>
              Breakouts start within
            </p>

            {/* Concentric rings + countdown */}
            <div style={{ position: "relative", width: 200, height: 200, marginBottom: 32 }}>
              {[180, 140, 100].map((s, i) => (
                <div key={i} style={{
                  position: "absolute",
                  top: (200 - s) / 2, left: (200 - s) / 2,
                  width: s, height: s, borderRadius: "50%",
                  border: `1.5px solid ${["#FBBF24","#FB923C","#A78BFA"][i]}22`,
                }} />
              ))}
              <div style={{
                position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 72, fontWeight: 800, color: "#F97316",
                transition: "all 0.4s ease",
              }}>
                {countdown > 0 ? countdown : "🚀"}
              </div>
            </div>

            {/* ★ KEY INNOVATION: familiar peer highlighted in team row ★ */}
            <div style={{ width: "100%", marginBottom: 16 }}>
              <p style={{ color: "#6B7280", fontSize: 12, textAlign: "center", margin: "0 0 12px" }}>Your team</p>
              <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
                {[ME, ...PEERS].map((p, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                    <div style={{
                      position: "relative",
                      width: 52, height: 52, borderRadius: "50%",
                      background: p.bg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "white", fontWeight: 700, fontSize: 13,
                      boxShadow: p.familiar ? `0 0 0 3px white, 0 0 0 5px ${NOON_GREEN}` : "none",
                      transition: "box-shadow 0.3s",
                    }}>
                      {p.initials}
                      {p.star && (
                        <div style={{ position: "absolute", top: -4, left: -4, width: 18, height: 18, borderRadius: "50%", background: "#8B5CF6", border: "2px solid white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9 }}>⭐</div>
                      )}
                    </div>
                    <span style={{ fontSize: 10, color: "#374151", fontWeight: p.familiar ? 700 : 400 }}>
                      {p.name || "Me"}
                    </span>
                    {/* ★ Familiar peer label ★ */}
                    {p.familiar && (
                      <span style={{ fontSize: 9, background: `${NOON_GREEN}18`, color: NOON_GREEN, padding: "2px 6px", borderRadius: 20, fontWeight: 700, whiteSpace: "nowrap" }}>
                        👋 Buddy
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ★ Social proof callout — mirrors Noon's class discovery pattern ★ */}
            <div style={{
              width: "100%", background: `${NOON_GREEN}10`,
              border: `1px solid ${NOON_GREEN}40`,
              borderRadius: 12, padding: "10px 14px",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#E06B2B", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>AK</div>
              <span style={{ fontSize: 12, color: "#374151", lineHeight: 1.5 }}>
                <strong>Ahmed K.</strong> is in your team — you've studied together {PEERS[0].sessions} times before
              </span>
            </div>
          </div>
        )}

        {/* ── SCREEN 1: BREAKOUT ROOM — THINKING ──────────────────────── */}
        {screen === 1 && (
          <div style={{ background: "#F8FAFF", minHeight: 580 }}>
            {/* Circular peer ring + timer */}
            <div style={{ position: "relative", height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Faint ring */}
              <div style={{ position: "absolute", width: 170, height: 170, borderRadius: "50%", border: "1.5px solid #E5E7EB" }} />

              {/* Timer ring */}
              <div style={{ position: "relative", zIndex: 2 }}>
                <svg width="80" height="80" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#E5E7EB" strokeWidth="4" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke={thinkTimer > 15 ? NOON_BLUE : "#EF4444"} strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - thinkTimer / 40)}`}
                    style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
                  />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: thinkTimer > 15 ? NOON_BLUE : "#EF4444" }}>
                  {thinkTimer}
                </div>
              </div>

              {/* Peer avatars in circle */}
              {allMembers.map((member, i) => {
                const pos = circlePos(i, allMembers.length, 80);
                const isMe = i === 0;
                const peer = PEERS[i - 1];
                const hasAnswered = isMe ? myAnswer !== null : peerAnswers[peer?.id] !== undefined;
                return (
                  <div key={i} style={{
                    position: "absolute",
                    transform: `translate(${pos.x}px, ${pos.y}px)`,
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 3, zIndex: 3,
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: "50%",
                      background: member.bg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "white", fontWeight: 700, fontSize: 12,
                      boxShadow: hasAnswered
                        ? `0 0 0 3px white, 0 0 0 5px ${NOON_GREEN}`
                        : member.familiar
                          ? `0 0 0 3px white, 0 0 0 5px ${NOON_GREEN}60`
                          : "0 0 0 2px white, 0 0 0 3px #E5E7EB",
                      transition: "box-shadow 0.4s",
                    }}>
                      {member.initials}
                      {isMe && (
                        <div style={{ position: "absolute", top: -4, left: -4, width: 16, height: 16, borderRadius: "50%", background: "#8B5CF6", border: "2px solid white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8 }}>⭐</div>
                      )}
                    </div>
                    <span style={{ fontSize: 9, color: "#374151", fontWeight: 600, background: "rgba(255,255,255,0.85)", padding: "1px 4px", borderRadius: 4, whiteSpace: "nowrap" }}>
                      {member.name || "Me"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Question */}
            <div style={{ padding: "0 16px 10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ background: NOON_BLUE, color: "white", fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 6 }}>{Q.label}</span>
                <span style={{ color: "#1F2937", fontSize: 15, fontWeight: 600, lineHeight: 1.4 }}>{Q.text}</span>
              </div>

              {/* Options */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {Q.options.map((opt, i) => (
                  <button key={i} onClick={() => setMyAnswer(i)} style={{
                    padding: "13px 16px",
                    borderRadius: 10,
                    border: myAnswer === i ? `2px solid ${NOON_BLUE}` : "1.5px solid #E5E7EB",
                    background: myAnswer === i ? `${NOON_BLUE}10` : "white",
                    color: "#1F2937",
                    fontSize: 14,
                    fontWeight: myAnswer === i ? 600 : 400,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.15s",
                  }}>
                    {opt}
                  </button>
                ))}
              </div>

              {myAnswer !== null && (
                <button onClick={() => setScreen(2)} style={{
                  width: "100%", marginTop: 12, padding: "13px",
                  background: NOON_BLUE, border: "none", borderRadius: 12,
                  color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer",
                }}>
                  See what my team thinks →
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── SCREEN 2: BREAKOUT ROOM — DISCUSSION ────────────────────── */}
        {screen === 2 && (
          <div style={{ background: "#F8FAFF", minHeight: 580 }}>
            {/* Peer ring with answered state */}
            <div style={{ position: "relative", height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ position: "absolute", width: 170, height: 170, borderRadius: "50%", border: "1.5px solid #E5E7EB" }} />
              <div style={{ fontSize: 13, fontWeight: 700, color: "#6B7280", zIndex: 2 }}>Discuss</div>
              {allMembers.map((member, i) => {
                const pos = circlePos(i, allMembers.length, 80);
                return (
                  <div key={i} style={{
                    position: "absolute",
                    transform: `translate(${pos.x}px, ${pos.y}px)`,
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 3, zIndex: 3,
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: "50%",
                      background: member.bg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "white", fontWeight: 700, fontSize: 12,
                      boxShadow: `0 0 0 3px white, 0 0 0 5px ${NOON_GREEN}`,
                    }}>
                      {member.initials}
                      {i === 0 && (
                        <div style={{ position: "absolute", top: -4, left: -4, width: 16, height: 16, borderRadius: "50%", background: "#8B5CF6", border: "2px solid white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8 }}>⭐</div>
                      )}
                    </div>
                    <span style={{ fontSize: 9, color: "#374151", fontWeight: 600, background: "rgba(255,255,255,0.85)", padding: "1px 4px", borderRadius: 4, whiteSpace: "nowrap" }}>
                      {member.name || "Me"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Question + revealed answers */}
            <div style={{ padding: "0 16px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ background: NOON_BLUE, color: "white", fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 6 }}>{Q.label}</span>
                <span style={{ color: "#1F2937", fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>{Q.text}</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {Q.options.map((opt, i) => {
                  const peerVoters = PEERS.filter(p => p.answer === i);
                  const isMine = myAnswer === i;
                  const isCorrect = i === Q.correct;
                  const isWrong = (isMine || peerVoters.length > 0) && !isCorrect;

                  return (
                    <div key={i} style={{
                      padding: "11px 14px",
                      borderRadius: 10,
                      border: isCorrect ? `2px solid ${NOON_GREEN}` : isWrong ? "1.5px solid #EF4444" : "1.5px solid #E5E7EB",
                      background: isCorrect ? `${NOON_GREEN}12` : isWrong ? "#FEF2F2" : "white",
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      transition: "all 0.2s",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {isCorrect && <span style={{ color: NOON_GREEN, fontSize: 16 }}>✓</span>}
                        <span style={{ color: isCorrect ? "#065F46" : "#1F2937", fontSize: 13, fontWeight: isCorrect ? 600 : 400 }}>{opt}</span>
                      </div>
                      {/* Peer avatars on their chosen option */}
                      <div style={{ display: "flex", gap: 3 }}>
                        {isMine && <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#8B5CF6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "white", fontWeight: 700 }}>Me</div>}
                        {peerVoters.map(v => (
                          <div key={v.id} style={{ width: 22, height: 22, borderRadius: "50%", background: v.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "white", fontWeight: 700 }}>{v.initials}</div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* ★ Familiar peer moment: Ahmed agrees → nudge to convince Sara ★ */}
              {myAnswer === Q.correct && (
                <div style={{ marginTop: 10, background: `${NOON_GREEN}10`, border: `1px solid ${NOON_GREEN}40`, borderRadius: 10, padding: "9px 12px", display: "flex", alignItems: "center", gap: 9 }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#E06B2B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "white", fontWeight: 700, flexShrink: 0 }}>AK</div>
                  <span style={{ fontSize: 12, color: "#065F46", lineHeight: 1.5 }}>
                    Ahmed agrees with you 🤝 Help Fatima see why together!
                  </span>
                </div>
              )}

              {/* Voice + Chat */}
              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <button style={{ flex: 1, padding: "11px", background: "#F3F4F6", border: "1.5px solid #E5E7EB", borderRadius: 10, fontSize: 13, color: "#374151", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  💬 Chat
                </button>
                <button onClick={() => setMicOn(p => !p)} style={{ flex: 1, padding: "11px", background: micOn ? NOON_GREEN : "#EF4444", border: "none", borderRadius: 10, fontSize: 13, color: "white", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "background 0.2s" }}>
                  {micOn ? "🎙 Mic on" : "🔇 Muted"}
                </button>
              </div>

              <button onClick={() => setScreen(3)} style={{ width: "100%", marginTop: 10, padding: "13px", background: NOON_GREEN, border: "none", borderRadius: 12, color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                End breakout →
              </button>
            </div>
          </div>
        )}

        {/* ── SCREEN 3: RESULTS + CONNECT FLYWHEEL ─────────────────────── */}
        {screen === 3 && (
          <div style={{ background: "white", minHeight: 580, padding: "20px 18px 36px" }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>🏆</div>
              <h2 style={{ color: "#1F2937", fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Breakout Complete!</h2>
              <p style={{ color: "#6B7280", fontSize: 13, margin: 0 }}>3 out of 4 answered correctly</p>
            </div>

            {/* Team results */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
              {/* Me */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 12, background: myAnswer === Q.correct ? `${NOON_GREEN}10` : "#FEF2F2", border: `1px solid ${myAnswer === Q.correct ? NOON_GREEN + "40" : "#FECACA"}` }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#8B5CF6", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 12 }}>Me</div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#1F2937", fontWeight: 600, fontSize: 14 }}>You</div>
                  <div style={{ color: "#6B7280", fontSize: 12 }}>{myAnswer !== null ? Q.options[myAnswer] : "—"}</div>
                </div>
                <span style={{ fontSize: 20 }}>{myAnswer === Q.correct ? "✅" : "❌"}</span>
              </div>
              {PEERS.map(p => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 12, background: p.answer === Q.correct ? `${NOON_GREEN}08` : "#FEF2F2", border: `1px solid ${p.answer === Q.correct ? NOON_GREEN + "30" : "#FECACA"}` }}>
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: p.bg, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 12, boxShadow: p.familiar ? `0 0 0 2px white, 0 0 0 4px ${NOON_GREEN}` : "none" }}>{p.initials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#1F2937", fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                      {p.name}
                      {p.familiar && <span style={{ fontSize: 10, color: NOON_GREEN, background: `${NOON_GREEN}15`, padding: "1px 6px", borderRadius: 20, fontWeight: 700 }}>buddy</span>}
                    </div>
                    <div style={{ color: "#6B7280", fontSize: 12 }}>{Q.options[p.answer]}</div>
                  </div>
                  <span style={{ fontSize: 20 }}>{p.answer === Q.correct ? "✅" : "❌"}</span>
                </div>
              ))}
            </div>

            {/* ★ Connect flywheel — mirrors Noon's "contacts joined" social proof ★ */}
            {!connected ? (
              <div style={{ background: `${NOON_GREEN}10`, border: `1.5px solid ${NOON_GREEN}50`, borderRadius: 16, padding: "16px", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#E06B2B", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 12 }}>AK</div>
                  <div>
                    <div style={{ color: "#1F2937", fontWeight: 700, fontSize: 14 }}>Great session with Ahmed!</div>
                    <div style={{ color: "#6B7280", fontSize: 12 }}>You've studied together {PEERS[0].sessions + 1} times now</div>
                  </div>
                </div>
                <button onClick={() => setConnected(true)} style={{ width: "100%", padding: "12px", background: NOON_GREEN, border: "none", borderRadius: 12, color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                  ✓ Add Ahmed as Study Buddy
                </button>
              </div>
            ) : (
              <div style={{ background: `${NOON_GREEN}10`, border: `1.5px solid ${NOON_GREEN}50`, borderRadius: 16, padding: "14px", marginBottom: 14, textAlign: "center" }}>
                <div style={{ color: "#065F46", fontWeight: 700, fontSize: 15, marginBottom: 3 }}>🤝 Ahmed is now your Study Buddy!</div>
                <div style={{ color: "#6B7280", fontSize: 12 }}>You'll be prioritised together in future breakouts</div>
              </div>
            )}

            <button onClick={replay} style={{ width: "100%", padding: "12px", background: "white", border: "1.5px solid #E5E7EB", borderRadius: 12, color: "#6B7280", fontSize: 14, cursor: "pointer" }}>
              ↩ Replay prototype
            </button>
          </div>
        )}
      </div>

      {/* Right annotation panel */}
      <RightPanel screen={screen} />

      <style>{`
        * { box-sizing: border-box; }
        button:active { opacity: 0.85; }
      `}</style>
    </div>
  );
}

// ─── Side panels ─────────────────────────────────────────────────────────────
function AnnotationPanel({ screen, setScreen }) {
  const steps = [
    { label: "Breakout incoming",   note: "★ Core innovation: familiar peer surfaced at assignment" },
    { label: "Think first",         note: "Individual 40s — Ahmed's avatar has buddy ring" },
    { label: "Discuss",             note: "★ Ahmed agrees = low-risk trust anchor to convince others" },
    { label: "Connect",             note: "★ Flywheel: each session deepens the bond for next time" },
  ];
  return (
    <div style={{ paddingTop: 60, width: 190, flexShrink: 0 }}>
      <div style={{ color: NOON_GREEN, fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 }}>Hypothesis #1</div>
      <div style={{ color: "white", fontSize: 16, fontWeight: 700, lineHeight: 1.4, marginBottom: 10 }}>Friends-First Breakouts</div>
      <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, lineHeight: 1.7, marginBottom: 20 }}>
        Grouping students with at least one familiar peer lowers the social barrier to participating.
      </div>
      {steps.map((s, i) => (
        <div key={i} onClick={() => setScreen(i)} style={{ marginBottom: 16, cursor: "pointer", opacity: screen === i ? 1 : 0.35, transition: "opacity 0.2s" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: screen === i ? NOON_GREEN : "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "white", fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
            <span style={{ color: "white", fontSize: 12, fontWeight: screen === i ? 700 : 400 }}>{s.label}</span>
          </div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, lineHeight: 1.5, paddingLeft: 27 }}>{s.note}</div>
        </div>
      ))}
    </div>
  );
}

function RightPanel({ screen }) {
  const notes = [
    { title: "What's new vs today", body: "Today: 5 strangers shown equally in a row. Change: Ahmed gets a green buddy ring + social proof line. One small signal, big emotional difference." },
    { title: "Data backing this", body: '"Students who know each other previously interact more" — qual data. 27.4% of breakouts completely silent. Voice+chat = 33% more correct answers.' },
    { title: "How to validate", body: "A/B test: control = random grouping. Treatment = at least 1 familiar peer. Primary metric: % breakouts with voice or chat activity." },
    { title: "The flywheel", body: "Each session builds familiarity → next breakout is warmer → participation rises → scores improve → students return. Compounds over the semester." },
  ];
  return (
    <div style={{ paddingTop: 60, width: 190, flexShrink: 0 }}>
      <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 14 }}>Design rationale</div>
      <div>
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 700, marginBottom: 4 }}>{notes[screen]?.title}</div>
        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, lineHeight: 1.7 }}>{notes[screen]?.body}</div>
      </div>
    </div>
  );
}
