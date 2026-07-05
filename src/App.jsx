import { useState, useMemo, useEffect } from "react";
import "./App.css";
import { DEFAULT_QUESTIONS } from "./data/questions.js";

const STORAGE_KEY = "it-assessment-questions";
const SESSION_KEY = "it-assessment-session";

const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbxV214DC5t0otvenqWQpEb6sq_SWkza2mN5tc03rHIFJ0uwcNbBlO8nZrB5JMKtK5L_ug/exec";

const SCORE_KEYS = ["responsibility", "technical", "network", "remote", "security", "learning"];

// ─── Demo accounts ────────────────────────────────────────────────────────────
// "tutor" lands on the management dashboard (questions + submissions),
// displayed to the user as "Teacher". "student" lands on the assessment form.
const ACCOUNTS = [
  { email: "tutor@it.com", password: "Tutor@123", role: "tutor", name: "Teacher" },
  { email: "student@it.com", password: "Student@123", role: "student", name: "Student" },
];

const STATUS_COLORS = {
  Excellent: "#16a34a",
  Recommended: "#2563eb",
  Trainable: "#d97706",
  "Needs Training": "#dc2626",
};


// ─── Storage helpers ──────────────────────────────────────────────────────────

function loadQuestions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { const p = JSON.parse(raw); if (Array.isArray(p) && p.length) return p; }
  } catch (e) { console.error(e); }
  return JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
}
function saveQuestionsToStorage(qs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(qs)); } catch (e) { console.error(e); }
}

// ─── Remote submissions (Google Sheet via Apps Script) ────────────────────────

async function fetchSubmissionsRemote() {
  try {
    const res = await fetch(SHEET_API_URL);
    return await res.json();
  } catch (e) {
    console.error(e);
    return [];
  }
}
async function postSubmissionRemote(sub) {
  return fetch(SHEET_API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "add", submission: sub }),
  });
}
async function deleteSubmissionRemote(rowIndex) {
  return fetch(SHEET_API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "delete", rowIndex }),
  });
}

function loadSession() {
  try { const r = localStorage.getItem(SESSION_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
}
function saveSession(user) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(user)); } catch (e) { console.error(e); }
}
function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) { console.error(e); }
}

// ─── Calc result ──────────────────────────────────────────────────────────────

function calcResult(answers, questions) {
  const scores = { responsibility: 0, technical: 0, network: 0, remote: 0, security: 0, learning: 0 };
  let directChoice = "غير محدد";
  questions.forEach((q) => {
    const opt = q.options.find((o) => o.key === answers[q.id]);
    if (!opt) return;
    Object.entries(opt.scores || {}).forEach(([k, v]) => { if (scores[k] !== undefined) scores[k] += v; });
    if (opt.direct) directChoice = opt.direct;
  });
  const itNet = scores.technical + scores.network;
  let recommendation = "Trainee - محتاج تدريب قبل التعيين";
  let status = "Needs Training";
  if (scores.responsibility >= 10 && itNet >= 12 && scores.remote >= 10) {
    recommendation = "Strong Candidate - مناسب جدًا IT / Network / Remote Support"; status = "Excellent";
  } else if (itNet >= 11 && scores.responsibility >= 8) {
    recommendation = "Recommended for IT / Network Support"; status = "Recommended";
  } else if (scores.remote >= 10 && scores.responsibility >= 8) {
    recommendation = "Recommended for Remote Support"; status = "Recommended";
  } else if (scores.responsibility >= 10) {
    recommendation = "Recommended for Follow-up / Operations Tasks"; status = "Recommended";
  } else if (scores.learning >= 3) {
    recommendation = "Trainee - قابل للتدريب"; status = "Trainable";
  }
  return { scores, itNet, recommendation, status, directChoice };
}

function emptyOption(key) {
  return { key, text: "", scores: Object.fromEntries(SCORE_KEYS.map((k) => [k, 0])) };
}
function normaliseOption(opt) {
  return { ...opt, scores: { ...Object.fromEntries(SCORE_KEYS.map((k) => [k, 0])), ...opt.scores } };
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ msg, type }) {
  return <div className={`toast toast--${type}`}>{msg}</div>;
}

// ─── Login Page ───────────────────────────────────────────────────────────────

function LoginPage({ onLogin }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr]           = useState("");
  const [showPass, setShowPass] = useState(false);

  function attempt() {
    const acc = ACCOUNTS.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
    );
    if (acc) {
      onLogin(acc);
    } else {
      setErr("الإيميل أو الباسورد غلط");
      setTimeout(() => setErr(""), 2500);
    }
  }

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-logo">IT</div>
        <h2 className="login-title">Assessment Portal</h2>
        <p className="login-sub">سجّل دخولك للمتابعة</p>

        <div className="field">
          <label className="field-label">الإيميل</label>
          <input
            type="email"
            placeholder="example@it.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && attempt()}
            className={err ? "input-error" : ""}
            autoComplete="username"
          />
        </div>

        <div className="field">
          <label className="field-label">كلمة المرور</label>
          <div style={{ position: "relative" }}>
            <input
              type={showPass ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && attempt()}
              className={err ? "input-error" : ""}
              autoComplete="current-password"
              style={{ paddingLeft: 40 }}
            />
            <button
              type="button"
              onClick={() => setShowPass((p) => !p)}
              style={{
                position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "var(--muted)"
              }}
            >
              {showPass ? "🐵" : "🙈"}
            </button>
          </div>
          {err && <span className="field-error">{err}</span>}
        </div>

        <button className="btn btn-primary btn-block" onClick={attempt}>
          دخول ←
        </button>

        <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 24, textAlign: "center", lineHeight: 2, background: "var(--surface)", borderRadius: 10, padding: "12px 16px" }}>
          <strong>حسابات تجريبية</strong><br />
          👨‍🏫 tutor@it.com &nbsp;/&nbsp; Tutor@123<br />
          🎓 student@it.com &nbsp;/&nbsp; Student@123
        </div>
      </div>
    </div>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

function Nav({ user, onLogout }) {
  const isManager = user?.role === "tutor";
  return (
    <nav className="nav">
      <div className="nav-brand">
        <div className="nav-logo">IT</div>
        <div>
          <div className="nav-title">Assessment Portal</div>
          <div className="nav-sub">{isManager ? "لوحة الإدارة" : "فورم تقييم الطلبة"}</div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {user?.name && <span style={{ fontSize: 13, color: "var(--muted)" }}>👋 {user.name}</span>}
        <button className="btn btn-ghost btn-sm" onClick={onLogout}>خروج ⎋</button>
      </div>
    </nav>
  );
}

// ─── Question Modal ───────────────────────────────────────────────────────────

function QuestionModal({ question, isNew, onSave, onClose }) {
  const [q, setQ] = useState(() => ({
    ...question,
    options: question.options.map(normaliseOption),
  }));

  function setTitle(v) { setQ((p) => ({ ...p, title: v })); }
  function setTag(v) { setQ((p) => ({ ...p, tag: v })); }
  function setOptText(oi, v) {
    setQ((p) => { const opts = [...p.options]; opts[oi] = { ...opts[oi], text: v }; return { ...p, options: opts }; });
  }
  function setScore(oi, sk, v) {
    setQ((p) => {
      const opts = [...p.options];
      opts[oi] = { ...opts[oi], scores: { ...opts[oi].scores, [sk]: Math.max(0, parseInt(v) || 0) } };
      return { ...p, options: opts };
    });
  }

  function handleSave() {
    if (!q.title.trim()) return alert("اكتب نص السؤال");
    onSave(q);
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{isNew ? "سؤال جديد" : "تعديل السؤال"}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="field">
          <label className="field-label">نص السؤال</label>
          <textarea value={q.title} onChange={(e) => setTitle(e.target.value)} placeholder="اكتب السؤال هنا..." />
        </div>
        <div className="field">
          <label className="field-label">الـ Tag (التصنيف)</label>
          <input type="text" value={q.tag} onChange={(e) => setTag(e.target.value)} placeholder="مثال: Responsibility, Network Thinking..." />
        </div>

        <div className="divider" />
        <div className="modal-section-title">الإجابات والدرجات</div>

        {q.options.map((opt, oi) => (
          <div key={opt.key} className="option-editor">
            <div className="option-editor-key">الخيار {opt.key}</div>
            <div className="field">
              <label className="field-label">نص الإجابة</label>
              <input type="text" value={opt.text} onChange={(e) => setOptText(oi, e.target.value)} placeholder="نص الإجابة..." />
            </div>
            <div className="field-label" style={{ marginBottom: 6 }}>الدرجات (اترك 0 لو مش بيأثر)</div>
            <div className="scores-grid">
              {SCORE_KEYS.map((sk) => (
                <div key={sk} className="score-input-wrap">
                  <label className="field-label">{sk}</label>
                  <input
                    type="number" min="0" max="5"
                    value={opt.scores[sk]}
                    onChange={(e) => setScore(oi, sk, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave}>💾 حفظ السؤال</button>
        </div>
      </div>
    </div>
  );
}

// ─── Submission Detail Modal ──────────────────────────────────────────────────

function SubmissionModal({ sub, questions, onClose }) {
  const statusColor = STATUS_COLORS[sub.status] || "#888";
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <h3>تفاصيل التقييم — {sub.name}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>

        {/* Student info */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {[["الاسم", sub.name], ["الموبايل", sub.phone], ["الإيميل", sub.email || "—"], ["الكلية", sub.college || "—"], ["التاريخ", sub.submittedAt]].map(([l, v]) => (
            <div key={l} style={{ background: "var(--surface)", borderRadius: 8, padding: "8px 12px" }}>
              <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 2 }}>{l}</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Recommendation badge */}
        <div style={{ background: statusColor + "18", border: `1.5px solid ${statusColor}`, borderRadius: 10, padding: "10px 14px", marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: statusColor, fontWeight: 700, marginBottom: 4 }}>{sub.status}</div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{sub.recommendation}</div>
        </div>

        {/* Scores */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 16 }}>
          {SCORE_KEYS.map((k) => (
            <div key={k} style={{ background: "var(--surface)", borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{k}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>{sub.scores[k]}</div>
            </div>
          ))}
        </div>

        {/* Answers */}
        <div className="modal-section-title" style={{ marginBottom: 8 }}>الإجابات</div>
        <div style={{ maxHeight: 320, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          {questions.map((q, i) => {
            const chosenKey = sub.answers[q.id];
            const opt = q.options.find((o) => o.key === chosenKey);
            return (
              <div key={q.id} style={{ background: "var(--surface)", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>{i + 1}. {q.title}</div>
                {opt ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ background: "var(--accent)", color: "#fff", borderRadius: 5, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>{opt.key}</span>
                    <span style={{ fontSize: 13 }}>{opt.text}</span>
                  </div>
                ) : <span style={{ color: "var(--muted)", fontSize: 12 }}>لم يجب</span>}
              </div>
            );
          })}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>إغلاق</button>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────

function AdminDashboard({ questions, setQuestions, showToast }) {
  const [activeSection, setActiveSection] = useState("submissions");
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(true);
  const [viewSub, setViewSub] = useState(null);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");

  // Refresh submissions from the Google Sheet
  async function refreshSubmissions() {
    setLoadingSubs(true);
    const data = await fetchSubmissionsRemote();
    setSubmissions(data);
    setLoadingSubs(false);
  }

  useEffect(() => {
    refreshSubmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function goToSubmissions() {
    setActiveSection("submissions");
    refreshSubmissions();
  }
  function goToQuestions() {
    setActiveSection("questions");
  }
  function goToStudentForm() {
    setActiveSection("form");
  }

  // ── Question management ──
  function openAdd() {
    setModal({
      isNew: true,
      question: {
        id: Date.now(),
        title: "", tag: "",
        options: ["A", "B", "C", "D"].map(emptyOption),
      },
    });
  }
  function openEdit(q) { setModal({ isNew: false, question: JSON.parse(JSON.stringify(q)) }); }
  function handleSave(saved) {
    let updated;
    if (modal.isNew) {
      updated = [...questions, saved];
    } else {
      updated = questions.map((q) => (q.id === saved.id ? saved : q));
    }
    setQuestions(updated);
    saveQuestionsToStorage(updated);
    setModal(null);
    showToast(modal.isNew ? "تم إضافة السؤال ✓" : "تم تعديل السؤال ✓", "ok");
  }
  function handleDelete(id) {
    if (!window.confirm("تأكيد حذف السؤال؟")) return;
    const updated = questions.filter((q) => q.id !== id);
    setQuestions(updated);
    saveQuestionsToStorage(updated);
    showToast("تم الحذف", "err");
  }
  function handleReset() {
    if (!window.confirm("هيتم استبدال الأسئلة بالافتراضية. متأكد؟")) return;
    const qs = JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
    setQuestions(qs);
    saveQuestionsToStorage(qs);
    showToast("تم استعادة الأسئلة الافتراضية ✓", "ok");
  }
  async function handleDeleteSubmission(sub) {
    if (!window.confirm("حذف هذا التقديم؟")) return;
    await deleteSubmissionRemote(sub.rowIndex);
    showToast("تم الحذف", "err");
    refreshSubmissions();
  }

  const filtered = submissions.filter((s) => {
  if (!search) return true;
  const q = search.toLowerCase();
  return (
    String(s.name ?? "").toLowerCase().includes(q) ||
    String(s.email ?? "").toLowerCase().includes(q) ||
    String(s.phone ?? "").toLowerCase().includes(q) 
  );
});

  return (
    <div className="dashboard">
      <aside className="dash-sidebar">
        <div className="dash-sidebar-label">القائمة الرئيسية</div>
        <button className={`dash-nav-btn ${activeSection === "submissions" ? "active" : ""}`} onClick={goToSubmissions}>
          <span className="nav-icon">📨</span> التقديمات
          {submissions.length > 0 && <span className="badge-count">{submissions.length}</span>}
        </button>
        <button className={`dash-nav-btn ${activeSection === "questions" ? "active" : ""}`} onClick={goToQuestions}>
          <span className="nav-icon">📋</span> إدارة الأسئلة
        </button>
        <button className={`dash-nav-btn ${activeSection === "form" ? "active" : ""}`} onClick={goToStudentForm}>
          <span className="nav-icon">📝</span> فورم الطلبة
        </button>
        <div className="dash-spacer" />
      </aside>

      <main className="dash-main">

        {/* ── Submissions Section ── */}
        {activeSection === "submissions" && (
          <>
            <div className="hero-stats">
              <div className="hero-stats-content">
                <div>
                  <h1>{submissions.length}</h1>
                  <p>إجمالي التقديمات المستلمة</p>
                </div>
                <div className="hero-icon">📨</div>
              </div>
            </div>

            <div className="dash-section-header">
              <div><h2>التقديمات</h2></div>
              <input
                className="search-input"
                placeholder="بحث بالاسم أو الإيميل أو الموبايل..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: 260 }}
              />
            </div>

            {loadingSubs ? (
              <div className="empty-state">
                <div className="empty-icon">⏳</div>
                <p>جاري تحميل التقديمات...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p>{search ? "مفيش نتائج للبحث ده" : "لا توجد تقديمات بعد"}</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filtered.map((sub, i) => {
                  const statusColor = STATUS_COLORS[sub.status] || "#888";
                  return (
                    <div key={i} className="q-card" style={{ cursor: "pointer" }}>
                      <div className="q-card-header">
                        <div className="q-card-info" style={{ gap: 14 }}>
                          <div className="q-num">{i + 1}</div>
                          <div style={{ flex: 1 }}>
                            <div className="q-card-title">{sub.name}</div>
                            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                              <span className="tag-pill">{sub.phone}</span>
                              {sub.email && <span className="tag-pill">{sub.email}</span>}
                              {sub.college && <span className="tag-pill">{sub.college}</span>}
                              <span className="tag-pill" style={{ color: "var(--muted)", fontSize: 11 }}>{sub.submittedAt}</span>
                            </div>
                            <div style={{ marginTop: 6 }}>
                              <span style={{ background: statusColor + "20", color: statusColor, borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 700 }}>{sub.status}</span>
                              <span style={{ marginRight: 8, fontSize: 12, color: "var(--muted)" }}>{sub.recommendation}</span>
                            </div>
                          </div>
                        </div>
                        <div className="q-card-actions">
                          <button className="btn btn-ghost btn-sm" onClick={() => setViewSub({ sub, idx: i })}>👁 عرض</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSubmission(sub)}>🗑 حذف</button>
                        </div>
                      </div>

                      {/* Mini score bar */}
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                        {SCORE_KEYS.map((k) => (
                          <span key={k} className="score-tag">{k}: {sub.scores[k]}</span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── Questions Section ── */}
        {activeSection === "questions" && (
          <>
            <div className="hero-stats">
              <div className="hero-stats-content">
                <div>
                  <h1>{questions.length}</h1>
                  <p>{questions.length} سؤال · يمكنك الإضافة والتعديل والحذف</p>
                </div>
                <div className="hero-icon">?</div>
              </div>
            </div>

            <div className="dash-section-header">
              <div><h2>إدارة الأسئلة</h2></div>
              <div className="header-actions">
                <button className="btn btn-ghost" onClick={handleReset}>↺ استعادة الافتراضي</button>
                <button className="btn btn-primary" onClick={openAdd}>+ سؤال جديد</button>
              </div>
            </div>

            {questions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">❓</div>
                <p>لا توجد أسئلة بعد. أضف سؤالك الأول!</p>
              </div>
            ) : (
              questions.map((q, i) => (
                <div key={q.id} className="q-card">
                  <div className="q-card-header">
                    <div className="q-card-info">
                      <div className="q-num">{i + 1}</div>
                      <div>
                        <div className="q-card-title">{q.title}</div>
                        <span className="tag-pill">{q.tag || "—"}</span>
                      </div>
                    </div>
                    <div className="q-card-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(q)}>✏ تعديل</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q.id)}>🗑 حذف</button>
                    </div>
                  </div>
                  {q.options.map((opt) => (
                    <div key={opt.key} className="option-row">
                      <div className="option-key">{opt.key}</div>
                      <div className="option-text">{opt.text || <em style={{ color: "var(--muted)" }}>فارغ</em>}</div>
                      <div className="score-tags">
                        {SCORE_KEYS.filter((k) => opt.scores?.[k] > 0).map((k) => (
                          <span key={k} className="score-tag">{k}:{opt.scores[k]}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}

            {modal && (
              <QuestionModal
                question={modal.question}
                isNew={modal.isNew}
                onSave={handleSave}
                onClose={() => setModal(null)}
              />
            )}
          </>
        )}

        {/* ── Student Form Preview Section ── */}
        {activeSection === "form" && (
          <StudentPage questions={questions} showToast={showToast} hideSubmit />
        )}
      </main>

      {viewSub && (
        <SubmissionModal
          sub={viewSub.sub}
          questions={questions}
          onClose={() => setViewSub(null)}
        />
      )}
    </div>
  );
}

// ─── Student Page ─────────────────────────────────────────────────────────────

function StudentPage({ questions, showToast, hideSubmit = false }) {
  const [student, setStudent] = useState({ name: "", phone: "", email: "", college: "" });
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const progress = useMemo(
    () => (questions.length > 0 ? Math.round((Object.keys(answers).length / questions.length) * 100) : 0),
    [answers, questions]
  );

  function handleStudentChange(e) {
    setStudent((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  function selectAnswer(qid, key) {
    setAnswers((p) => ({ ...p, [qid]: key }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (Object.keys(answers).length < questions.length) {
      showToast("من فضلك أجب على كل الأسئلة", "err"); return;
    }
    setIsSending(true);

    const { scores, itNet, recommendation, status, directChoice } = calcResult(answers, questions);

    const submission = {
      name: student.name,
      phone: student.phone,
      email: student.email,
      college: student.college,
      scores,
      itNet,
      recommendation,
      status,
      directChoice,
      answers: { ...answers },
      submittedAt: new Date().toLocaleString("ar-EG"),
    };

    try {
      await postSubmissionRemote(submission);
      setSubmitted(true);
    } catch (err) {
      showToast("فشل الحفظ: " + err.message, "err");
    } finally {
      setIsSending(false);
    }
  }

  if (submitted) {
    return (
      <div className="page">
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h2>تم إرسال التقييم بنجاح! 🎉</h2>
          <p>شكرًا لك يا {student.name}، سيتم مراجعة النتيجة من الإدارة والتواصل معك قريبًا.</p>
          <button
            className="btn btn-ghost"
            style={{ marginTop: 20 }}
            onClick={() => { setAnswers({}); setStudent({ name: "", phone: "", email: "", college: "" }); setSubmitted(false); }}
          >
            تقييم جديد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="form-header">
        <span className="eyebrow">Enterprise Evaluation Form</span>
        <h1>نموذج تقييم المتدربين</h1>
        <p>تقييم سريع ومنظم لاختيار الأنسب لـ IT / Network / Remote Support</p>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-label">{Object.keys(answers).length} من {questions.length} إجابة · {progress}% مكتمل</div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="panel">
          <div className="panel-title">بيانات الطالب</div>
          <div className="panel-sub">املأ البيانات الأساسية قبل التقييم</div>
          <div className="student-grid">
            <div className="field">
              <label className="field-label">اسم الطالب *</label>
              <input name="name" value={student.name} onChange={handleStudentChange} placeholder="الاسم الكامل" required />
            </div>
            <div className="field">
              <label className="field-label">رقم الموبايل *</label>
              <input name="phone" value={student.phone} onChange={handleStudentChange} placeholder="01xxxxxxxxx" required />
            </div>
            <div className="field">
              <label className="field-label">الإيميل</label>
              <input name="email" type="email" value={student.email} onChange={handleStudentChange} placeholder="email@example.com" />
            </div>
            <div className="field">
              <label className="field-label">الكلية / المعهد</label>
              <input name="college" value={student.college} onChange={handleStudentChange} placeholder="اسم الكلية أو المعهد" />
            </div>
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>لا توجد أسئلة حاليًا. تواصل مع المدير.</p>
          </div>
        ) : (
          <>
            <div className="panel">
              <div className="panel-title">أسئلة التقييم</div>
              <div className="panel-sub">اختر أفضل إجابة تعبر عنك</div>
              {questions.map((q, i) => (
                <div key={q.id} className="q-item">
                  <div className="q-item-header">
                    <div className="q-item-num">{i + 1}</div>
                    <div>
                      <div className="q-item-title">{q.title}</div>
                      <div className="q-item-tag">{q.tag}</div>
                    </div>
                  </div>
                  <div className="options-grid">
                    {q.options.map((opt) => (
                      <label
                        key={opt.key}
                        className={`option-label ${answers[q.id] === opt.key ? "selected" : ""}`}
                        onClick={() => selectAnswer(q.id, opt.key)}
                      >
                        <input type="radio" name={`q${q.id}`} value={opt.key} checked={answers[q.id] === opt.key} onChange={() => {}} required />
                        <div className="option-key-badge">{opt.key}</div>
                        <div className="option-label-text">{opt.text}</div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {!hideSubmit && (
              <button className="submit-btn" type="submit" disabled={isSending}>
                {isSending ? "جاري الحفظ..." : "إرسال التقييم ←"}
              </button>
            )}
          </>
        )}
      </form>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [user, setUser]           = useState(() => loadSession());
  const [questions, setQuestions] = useState(() => loadQuestions());
  const [toast, setToast]         = useState(null);

  function showToast(msg, type = "ok") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  }

  function handleLogin(acc) {
    saveSession(acc);
    setUser(acc);
  }

  function handleLogout() {
    clearSession();
    setUser(null);
  }

  if (!user) return <LoginPage onLogin={handleLogin} />;

  return (
    <main dir="rtl">
      <Nav user={user} onLogout={handleLogout} />

      {user.role === "tutor" && (
        <AdminDashboard
          questions={questions}
          setQuestions={setQuestions}
          showToast={showToast}
        />
      )}

      {user.role === "student" && (
        <StudentPage questions={questions} showToast={showToast} />
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </main>
  );
}