import { useState, useEffect, useRef, useCallback } from "react";

const CATEGORIES = [
  { name: "Housing", icon: "⌂", color: "#6366f1" },
  { name: "Food", icon: "◉", color: "#f59e0b" },
  { name: "Transport", icon: "▷", color: "#10b981" },
  { name: "Health", icon: "✚", color: "#ef4444" },
  { name: "Shopping", icon: "◈", color: "#8b5cf6" },
  { name: "Entertainment", icon: "♪", color: "#ec4899" },
  { name: "Utilities", icon: "⚡", color: "#06b6d4" },
  { name: "Income", icon: "↑", color: "#22c55e" },
  { name: "Other", icon: "●", color: "#94a3b8" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const SEED_DATA = [
  { id: 1, type: "income", category: "Income", desc: "Monthly salary", amount: 5200, date: "2025-04-01" },
  { id: 2, type: "expense", category: "Housing", desc: "Rent", amount: 1500, date: "2025-04-02" },
  { id: 3, type: "expense", category: "Food", desc: "Groceries", amount: 320, date: "2025-04-05" },
  { id: 4, type: "expense", category: "Transport", desc: "Monthly pass", amount: 90, date: "2025-04-06" },
  { id: 5, type: "expense", category: "Entertainment", desc: "Streaming subs", amount: 45, date: "2025-04-08" },
  { id: 6, type: "expense", category: "Health", desc: "Gym", amount: 60, date: "2025-04-10" },
  { id: 7, type: "expense", category: "Shopping", desc: "Clothes", amount: 185, date: "2025-04-12" },
  { id: 8, type: "expense", category: "Utilities", desc: "Electricity bill", amount: 78, date: "2025-04-14" },
  { id: 9, type: "expense", category: "Food", desc: "Restaurants", amount: 210, date: "2025-04-18" },
  { id: 10, type: "income", category: "Income", desc: "Freelance project", amount: 800, date: "2025-04-20" },
  { id: 11, type: "expense", category: "Other", desc: "Books", amount: 55, date: "2025-04-22" },
  { id: 12, type: "expense", category: "Shopping", desc: "Electronics", amount: 340, date: "2025-04-25" },
];

const SEED_BUDGETS = {
  Housing: 1600, Food: 600, Transport: 150, Health: 120,
  Shopping: 400, Entertainment: 100, Utilities: 120, Other: 100
};

function fmt(n) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", maximumFractionDigits: 0 }).format(n);
}

function DonutChart({ data, size = 160 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", color: "#475569", fontSize: 13 }}>No data</div>;
  let offset = -0.25;
  const r = 54, cx = size / 2, cy = size / 2, stroke = 22;
  const slices = data.map(d => {
    const pct = d.value / total;
    const slice = { ...d, pct, offset };
    offset += pct;
    return slice;
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((s, i) => {
        const startAngle = s.offset * 2 * Math.PI;
        const endAngle = (s.offset + s.pct) * 2 * Math.PI;
        const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle), y2 = cy + r * Math.sin(endAngle);
        const large = s.pct > 0.5 ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
        return <path key={i} d={d} fill={s.color} opacity={0.9} style={{ transition: "opacity 0.2s" }} onMouseEnter={e => e.target.setAttribute("opacity", "1")} onMouseLeave={e => e.target.setAttribute("opacity", "0.9")} />;
      })}
      <circle cx={cx} cy={cy} r={r - stroke / 2} fill="var(--surface)" />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize={11} fill="#94a3b8" fontFamily="'DM Mono', monospace">SPENT</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize={13} fill="#f1f5f9" fontWeight="600" fontFamily="'DM Mono', monospace">{fmt(total)}</text>
    </svg>
  );
}

function BarChart({ budgets, spending }) {
  const cats = Object.keys(budgets).filter(c => budgets[c] > 0);
  if (cats.length === 0) return <div style={{ color: "#475569", fontSize: 13, padding: "1rem" }}>Set budgets to see chart</div>;
  const maxVal = Math.max(...cats.map(c => Math.max(budgets[c], spending[c] || 0)), 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {cats.map(cat => {
        const budget = budgets[cat];
        const spent = spending[cat] || 0;
        const pct = Math.min((spent / budget) * 100, 100);
        const over = spent > budget;
        const catInfo = CATEGORIES.find(c => c.name === cat);
        return (
          <div key={cat}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
              <span style={{ color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: catInfo?.color }}>{catInfo?.icon}</span> {cat}
              </span>
              <span style={{ color: over ? "#ef4444" : "#94a3b8" }}>
                <span style={{ color: over ? "#ef4444" : "#f1f5f9", fontWeight: 600 }}>{fmt(spent)}</span> / {fmt(budget)}
              </span>
            </div>
            <div style={{ height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
              <div style={{
                height: "100%", width: `${pct}%`,
                background: over ? "#ef4444" : catInfo?.color || "#6366f1",
                borderRadius: 3, transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)"
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TrendLine({ transactions }) {
  const byDay = {};
  transactions.filter(t => t.type === "expense").forEach(t => {
    const day = t.date.slice(8);
    byDay[day] = (byDay[day] || 0) + t.amount;
  });
  const days = Object.keys(byDay).sort();
  if (days.length < 2) return <div style={{ color: "#475569", fontSize: 13 }}>Need more data</div>;

  let cum = 0;
  const points = days.map(d => { cum += byDay[d]; return cum; });
  const maxP = Math.max(...points, 1);
  const W = 340, H = 80;
  const pts = points.map((p, i) => `${(i / (points.length - 1)) * W},${H - (p / maxP) * H}`).join(" ");

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${H} ${pts} ${W},${H}`} fill="url(#trendGrad)" />
      <polyline points={pts} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function FinTrack() {
  const [transactions, setTransactions] = useState(SEED_DATA);
  const [budgets, setBudgets] = useState(SEED_BUDGETS);
  const [tab, setTab] = useState("dashboard");
  const [form, setForm] = useState({ type: "expense", category: "Food", desc: "", amount: "", date: new Date().toISOString().slice(0, 10) });
  const [budgetForm, setBudgetForm] = useState({ ...SEED_BUDGETS });
  const [filterCat, setFilterCat] = useState("All");
  const [sortBy, setSortBy] = useState("date");
  const [toast, setToast] = useState(null);
  const nextId = useRef(100);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const currentMonth = "2025-04";
  const monthTx = transactions.filter(t => t.date.startsWith(currentMonth));
  const income = monthTx.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = monthTx.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const savings = income - expenses;

  const spendByCategory = {};
  monthTx.filter(t => t.type === "expense").forEach(t => {
    spendByCategory[t.category] = (spendByCategory[t.category] || 0) + t.amount;
  });

  const donutData = Object.entries(spendByCategory).map(([name, value]) => ({
    name, value, color: CATEGORIES.find(c => c.name === name)?.color || "#94a3b8"
  })).sort((a, b) => b.value - a.value);

  const addTransaction = () => {
    if (!form.desc || !form.amount || !form.date) { showToast("Fill all fields", "error"); return; }
    const tx = { ...form, id: nextId.current++, amount: parseFloat(form.amount) };
    setTransactions(prev => [tx, ...prev]);
    setForm(f => ({ ...f, desc: "", amount: "" }));
    showToast("Transaction added!");
  };

  const deleteTx = (id) => { setTransactions(prev => prev.filter(t => t.id !== id)); showToast("Deleted"); };

  const saveBudgets = () => { setBudgets({ ...budgetForm }); showToast("Budgets saved!"); };

  let filtered = [...monthTx].filter(t => filterCat === "All" || t.category === filterCat);
  if (sortBy === "date") filtered.sort((a, b) => b.date.localeCompare(a.date));
  else if (sortBy === "amount") filtered.sort((a, b) => b.amount - a.amount);

  const totalBudget = Object.values(budgets).reduce((s, v) => s + v, 0);
  const budgetUsed = expenses;
  const budgetPct = totalBudget > 0 ? Math.min((budgetUsed / totalBudget) * 100, 100) : 0;

  const styles = {
    root: { minHeight: "100vh", background: "var(--bg)", color: "#f1f5f9", fontFamily: "'DM Sans', sans-serif", padding: "0 0 40px" },
    header: { background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
    logo: { fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-0.5px", color: "#f1f5f9" },
    logoAccent: { color: "#6366f1" },
    nav: { display: "flex", gap: 4, background: "#0f172a", borderRadius: 10, padding: 4 },
    navBtn: (active) => ({ padding: "7px 16px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s", background: active ? "#6366f1" : "transparent", color: active ? "#fff" : "#64748b" }),
    main: { maxWidth: 1100, margin: "0 auto", padding: "28px 24px" },
    grid3: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 24 },
    card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 22px" },
    statLabel: { fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6, fontFamily: "'DM Mono', monospace" },
    statVal: (color) => ({ fontSize: 26, fontWeight: 700, color: color || "#f1f5f9", fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-1px" }),
    section: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 },
    cardTitle: { fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16, fontFamily: "'DM Mono', monospace" },
    input: { width: "100%", background: "#0f172a", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box" },
    select: { width: "100%", background: "#0f172a", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", cursor: "pointer" },
    btn: (color) => ({ background: color || "#6366f1", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "opacity 0.15s", width: "100%" }),
    tag: (type) => ({ display: "inline-block", padding: "2px 8px", borderRadius: 5, fontSize: 11, fontWeight: 600, background: type === "income" ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)", color: type === "income" ? "#22c55e" : "#ef4444", fontFamily: "'DM Mono', monospace" }),
    txRow: { display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)" },
    pill: (color) => ({ width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, background: color + "22", color: color, flexShrink: 0 }),
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&family=DM+Mono:wght@400;500&display=swap');
        :root { --bg: #0a0f1e; --surface: #111827; --border: #1e293b; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder { color: #334155; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 2px; }
        select option { background: #111827; }
        button:hover { opacity: 0.88; }
        @media(max-width:640px){ .main-section{ grid-template-columns:1fr!important; } .stat-grid{ grid-template-columns:1fr 1fr!important; } }
      `}</style>

      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 999, background: toast.type === "error" ? "#ef4444" : "#22c55e", color: "#fff", padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", boxShadow: "0 4px 20px rgba(0,0,0,0.4)", transition: "all 0.3s" }}>
          {toast.msg}
        </div>
      )}

      <div style={styles.root}>
        <header style={styles.header}>
          <div style={styles.logo}>fin<span style={styles.logoAccent}>track</span> <span style={{ fontSize: 11, color: "#334155", fontWeight: 400, fontFamily: "'DM Mono', monospace" }}>Apr 2025</span></div>
          <nav style={styles.nav}>
            {["dashboard", "transactions", "budgets"].map(t => (
              <button key={t} style={styles.navBtn(tab === t)} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
            ))}
          </nav>
        </header>

        <div style={styles.main}>

          {/* DASHBOARD */}
          {tab === "dashboard" && (
            <>
              <div style={{ ...styles.grid3 }} className="stat-grid">
                {[
                  { label: "Income", val: fmt(income), color: "#22c55e", sub: "this month" },
                  { label: "Expenses", val: fmt(expenses), color: "#ef4444", sub: "this month" },
                  { label: "Savings", val: fmt(savings), color: savings >= 0 ? "#6366f1" : "#f59e0b", sub: savings >= 0 ? "you're on track" : "over budget" },
                  { label: "Budget Used", val: `${Math.round(budgetPct)}%`, color: budgetPct > 90 ? "#ef4444" : "#06b6d4", sub: `${fmt(budgetUsed)} of ${fmt(totalBudget)}` },
                ].map(s => (
                  <div key={s.label} style={styles.card}>
                    <div style={styles.statLabel}>{s.label}</div>
                    <div style={styles.statVal(s.color)}>{s.val}</div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 4, fontFamily: "'DM Mono', monospace" }}>{s.sub}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 16, marginBottom: 24 }} className="main-section">
                <div style={styles.card}>
                  <div style={styles.cardTitle}>Spending by Category</div>
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <DonutChart data={donutData} size={160} />
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
                      {donutData.slice(0, 6).map(d => (
                        <div key={d.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                          <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8" }}>
                            <span style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, display: "inline-block" }} /> {d.name}
                          </span>
                          <span style={{ color: "#f1f5f9", fontFamily: "'DM Mono', monospace" }}>{fmt(d.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={styles.card}>
                  <div style={styles.cardTitle}>Budget Progress</div>
                  <BarChart budgets={budgets} spending={spendByCategory} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }} className="main-section">
                <div style={styles.card}>
                  <div style={styles.cardTitle}>Cumulative Spending — April</div>
                  <TrendLine transactions={monthTx} />
                </div>
                <div style={styles.card}>
                  <div style={styles.cardTitle}>Recent Transactions</div>
                  <div style={{ maxHeight: 160, overflowY: "auto" }}>
                    {monthTx.slice(0, 8).map(t => {
                      const cat = CATEGORIES.find(c => c.name === t.category);
                      return (
                        <div key={t.id} style={styles.txRow}>
                          <div style={styles.pill(cat?.color || "#94a3b8")}>{cat?.icon}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, color: "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.desc}</div>
                            <div style={{ fontSize: 11, color: "#475569", fontFamily: "'DM Mono', monospace" }}>{t.category}</div>
                          </div>
                          <div style={{ fontSize: 13, fontFamily: "'DM Mono', monospace", color: t.type === "income" ? "#22c55e" : "#f1f5f9", fontWeight: 600 }}>{t.type === "income" ? "+" : "-"}{fmt(t.amount)}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TRANSACTIONS */}
          {tab === "transactions" && (
            <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 20 }} className="main-section">
              <div>
                <div style={styles.card}>
                  <div style={styles.cardTitle}>Add Transaction</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      {["expense", "income"].map(tp => (
                        <button key={tp} onClick={() => setForm(f => ({ ...f, type: tp, category: tp === "income" ? "Income" : "Food" }))}
                          style={{ flex: 1, padding: "8px 0", borderRadius: 8, border: "1px solid", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s", borderColor: form.type === tp ? (tp === "income" ? "#22c55e" : "#ef4444") : "var(--border)", background: form.type === tp ? (tp === "income" ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)") : "transparent", color: form.type === tp ? (tp === "income" ? "#22c55e" : "#ef4444") : "#64748b" }}>
                          {tp.charAt(0).toUpperCase() + tp.slice(1)}
                        </button>
                      ))}
                    </div>
                    <select style={styles.select} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                      {CATEGORIES.filter(c => form.type === "income" ? c.name === "Income" : c.name !== "Income").map(c => (
                        <option key={c.name} value={c.name}>{c.icon} {c.name}</option>
                      ))}
                    </select>
                    <input style={styles.input} placeholder="Description" value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} />
                    <input style={styles.input} type="number" placeholder="Amount (ZAR)" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                    <input style={styles.input} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                    <button style={styles.btn(form.type === "income" ? "#22c55e" : "#6366f1")} onClick={addTransaction}>+ Add Transaction</button>
                  </div>
                </div>
              </div>

              <div style={styles.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={styles.cardTitle}>All Transactions ({filtered.length})</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <select style={{ ...styles.select, width: "auto" }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                      <option>All</option>
                      {CATEGORIES.map(c => <option key={c.name}>{c.name}</option>)}
                    </select>
                    <select style={{ ...styles.select, width: "auto" }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                      <option value="date">By Date</option>
                      <option value="amount">By Amount</option>
                    </select>
                  </div>
                </div>
                <div style={{ maxHeight: 480, overflowY: "auto" }}>
                  {filtered.length === 0 && <div style={{ color: "#475569", fontSize: 13, padding: "1rem 0" }}>No transactions found.</div>}
                  {filtered.map(t => {
                    const cat = CATEGORIES.find(c => c.name === t.category);
                    return (
                      <div key={t.id} style={{ ...styles.txRow, paddingRight: 4 }}>
                        <div style={styles.pill(cat?.color || "#94a3b8")}>{cat?.icon}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, color: "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.desc}</div>
                          <div style={{ fontSize: 11, color: "#475569", fontFamily: "'DM Mono', monospace" }}>{t.category} · {t.date}</div>
                        </div>
                        <span style={styles.tag(t.type)}>{t.type}</span>
                        <div style={{ fontSize: 14, fontFamily: "'DM Mono', monospace", color: t.type === "income" ? "#22c55e" : "#f1f5f9", fontWeight: 600, minWidth: 70, textAlign: "right" }}>{t.type === "income" ? "+" : "-"}{fmt(t.amount)}</div>
                        <button onClick={() => deleteTx(t.id)} style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", fontSize: 14, padding: "0 4px", fontFamily: "monospace" }} title="Delete">✕</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* BUDGETS */}
          {tab === "budgets" && (
            <div style={{ display: "grid", gridTemplateColumns: "400px 1fr", gap: 20 }} className="main-section">
              <div style={styles.card}>
                <div style={styles.cardTitle}>Set Monthly Budgets</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {CATEGORIES.filter(c => c.name !== "Income").map(c => (
                    <div key={c.name}>
                      <label style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 6, marginBottom: 5, fontFamily: "'DM Mono', monospace" }}>
                        <span style={{ color: c.color }}>{c.icon}</span> {c.name}
                      </label>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ color: "#475569", fontSize: 12, fontFamily: "'DM Mono', monospace" }}>R</span>
                        <input style={{ ...styles.input }} type="number" placeholder="0" value={budgetForm[c.name] || ""} onChange={e => setBudgetForm(f => ({ ...f, [c.name]: parseFloat(e.target.value) || 0 }))} />
                      </div>
                    </div>
                  ))}
                  <button style={{ ...styles.btn("#6366f1"), marginTop: 8 }} onClick={saveBudgets}>Save Budgets</button>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={styles.card}>
                  <div style={styles.cardTitle}>Budget Overview</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                    {[
                      { label: "Total Budget", val: fmt(totalBudget), color: "#6366f1" },
                      { label: "Total Spent", val: fmt(budgetUsed), color: "#ef4444" },
                      { label: "Remaining", val: fmt(Math.max(totalBudget - budgetUsed, 0)), color: "#22c55e" },
                      { label: "Utilisation", val: `${Math.round(budgetPct)}%`, color: budgetPct > 90 ? "#ef4444" : "#06b6d4" },
                    ].map(s => (
                      <div key={s.label} style={{ background: "#0f172a", borderRadius: 10, padding: "14px 16px" }}>
                        <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: s.color, fontFamily: "'Space Grotesk', sans-serif" }}>{s.val}</div>
                      </div>
                    ))}
                  </div>
                  <BarChart budgets={budgets} spending={spendByCategory} />
                </div>

                <div style={styles.card}>
                  <div style={styles.cardTitle}>Category Breakdown</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {Object.keys(budgets).filter(c => budgets[c] > 0).map(c => {
                      const cat = CATEGORIES.find(x => x.name === c);
                      const spent = spendByCategory[c] || 0;
                      const bgt = budgets[c];
                      const over = spent > bgt;
                      return (
                        <div key={c} style={{ background: "#0f172a", borderRadius: 10, padding: "12px 14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                            <span style={{ fontSize: 12, color: cat?.color, display: "flex", alignItems: "center", gap: 5 }}>{cat?.icon} {c}</span>
                            {over && <span style={{ fontSize: 10, background: "rgba(239,68,68,0.15)", color: "#ef4444", padding: "2px 6px", borderRadius: 4, fontFamily: "'DM Mono', monospace" }}>OVER</span>}
                          </div>
                          <div style={{ fontSize: 15, fontWeight: 700, color: over ? "#ef4444" : "#f1f5f9", fontFamily: "'Space Grotesk', sans-serif" }}>{fmt(spent)}</div>
                          <div style={{ fontSize: 11, color: "#475569", fontFamily: "'DM Mono', monospace" }}>of {fmt(bgt)}</div>
                          <div style={{ height: 3, background: "#1e293b", borderRadius: 2, marginTop: 8, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${Math.min((spent / bgt) * 100, 100)}%`, background: over ? "#ef4444" : cat?.color, borderRadius: 2 }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
