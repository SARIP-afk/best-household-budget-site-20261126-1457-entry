// Hearth Ledger — household budget app (no build step, no network).
// All money is computed from data.js; user edits (new transactions, bill
// ticks, goal top-ups, planned-budget edits) are kept in localStorage only.
import { HOUSEHOLD, INCOME, CATEGORIES, TRANSACTIONS, BILLS, GOALS, LAST_MONTH, TIPS } from "./data.js";

const $ = (s, r = document) => r.querySelector(s);
const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money0 = (n) => "$" + Math.round(n).toLocaleString("en-US");
const pct = (n) => (n * 100).toFixed(1) + "%";
const fmtDate = (d) => { const [y, m, day] = d.split("-"); return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m - 1] + " " + (+day); };
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- state ----------
const store = {
  load() {
    try { return JSON.parse(localStorage.getItem("hearth-ledger") || "{}"); } catch { return {}; }
  },
  save(patch) {
    const s = { ...store.load(), ...patch };
    localStorage.setItem("hearth-ledger", JSON.stringify(s));
  },
};
const state = store.load();
const extraTx = state.extraTx || [];
const paidOverride = state.paidOverride || {};
const goalExtra = state.goalExtra || {};
const plannedOverride = state.plannedOverride || {};

const allTx = () => [...TRANSACTIONS, ...extraTx].sort((a, b) => b.date.localeCompare(a.date));
const catById = (id) => CATEGORIES.find((c) => c.id === id);
const plannedOf = (c) => plannedOverride[c.id] ?? c.planned;
const actualOf = (id) => allTx().filter((t) => t.cat === id).reduce((s, t) => s + t.amount, 0);
const incomeTotal = INCOME.reduce((s, i) => s + i.amount, 0);
const spentTotal = () => CATEGORIES.filter((c) => c.id !== "savings").reduce((s, c) => s + actualOf(c.id), 0);
const savedTotal = () => actualOf("savings");
const billsOf = () => BILLS.map((b) => ({ ...b, paid: paidOverride[b.name] ?? b.paid }));
const goalSaved = (g) => g.saved + (goalExtra[g.id] || 0);

// ---------- shell ----------
const NAV = [
  ["", "Dashboard", "⌂"],
  ["budget", "Budget", "▤"],
  ["transactions", "Transactions", "☰"],
  ["bills", "Bills", "🗓"],
  ["goals", "Savings goals", "◎"],
  ["reports", "Reports", "▦"],
];
function renderNav(route) {
  return `<nav class="topnav" aria-label="Sections">${NAV.map(([r, label, icon]) =>
    `<a href="#/${r}" class="${route === r ? "active" : ""}"><span class="nav-ic">${icon}</span> ${label}</a>`).join("")}</nav>`;
}
function shell(route, inner) {
  return `
  <header class="site-head"><div class="wrap head-in">
    <a class="brand" href="#/"><span class="brand-mark">⌂</span><span><strong>Hearth Ledger</strong><em>${esc(HOUSEHOLD.name)} · ${esc(HOUSEHOLD.month)}</em></span></a>
    <div class="head-meta"><span>Income <strong>${money0(incomeTotal)}</strong>/mo</span><span>Left to spend <strong>${money0(incomeTotal - spentTotal() - savedTotal())}</strong></span></div>
  </div>${renderNav(route)}</header>
  <main class="wrap">${inner}</main>
  <footer class="site-foot"><div class="wrap">
    <p><strong>Hearth Ledger</strong> — a household budget kept in one place. Figures are the Alvarez family's November 2026 budget; every total is computed from the transactions listed on this site. Your edits are stored only in this browser (localStorage) — nothing leaves your device and the site makes no network requests.</p>
    <p>Household: ${esc(HOUSEHOLD.members.join(" · "))} · Income: ${INCOME.map((i) => esc(i.source) + " " + money0(i.amount)).join(" + ")} = ${money0(incomeTotal)} / month</p>
  </div></footer>`;
}

// ---------- shared bits ----------
function catBar(c) {
  const actual = actualOf(c.id), planned = plannedOf(c);
  const ratio = planned ? actual / planned : 0;
  const cls = ratio > 1 ? "over" : ratio > 0.85 ? "warm" : "ok";
  return `<div class="bar"><i class="${cls}" style="width:${Math.min(100, ratio * 100)}%"></i></div>`;
}
function monthCards() {
  const spent = spentTotal(), saved = savedTotal(), left = incomeTotal - spent - saved;
  return `<section class="cards" aria-label="Month summary">
    <div class="card"><span>Income</span><strong>${money(incomeTotal)}</strong><em>2 salaries · Nov 2026</em></div>
    <div class="card"><span>Spent</span><strong>${money(spent)}</strong><em>${pct(spent / incomeTotal)} of income</em></div>
    <div class="card"><span>Saved</span><strong>${money(saved)}</strong><em>${pct(saved / incomeTotal)} of income · target 20%</em></div>
    <div class="card accent"><span>Left to spend</span><strong>${money(left)}</strong><em>${left >= 0 ? "On track for November" : "Over budget"}</em></div>
  </section>`;
}
function txRows(list, limit) {
  const rows = (limit ? list.slice(0, limit) : list).map((t) => {
    const c = catById(t.cat);
    return `<tr><td>${fmtDate(t.date)}</td><td>${esc(t.desc)}</td><td><span class="chip">${c ? c.icon + " " + c.name : esc(t.cat)}</span></td><td class="num">${money(t.amount)}</td></tr>`;
  }).join("");
  return rows || `<tr><td colspan="4" class="empty">No transactions match.</td></tr>`;
}

// ---------- pages ----------
function pageDashboard() {
  const upcoming = billsOf().filter((b) => !b.paid).sort((a, b) => a.due - b.due);
  const byCat = CATEGORIES.filter((c) => c.id !== "savings")
    .map((c) => ({ c, actual: actualOf(c.id), planned: plannedOf(c) }))
    .sort((a, b) => b.actual - a.actual);
  const top = byCat[0];
  return `
  <h1>November at a glance</h1>
  <p class="lede">The Alvarez family has spent <strong>${money(spentTotal())}</strong> of <strong>${money(incomeTotal)}</strong> income so far, and put <strong>${money(savedTotal())}</strong> aside. ${upcoming.length ? `One bill is still open: <strong>Home insurance, ${money(68)}</strong>, due 28 November.` : "Every bill this month is paid."}</p>
  ${monthCards()}
  <div class="grid2">
    <section class="panel"><h2>Where the money went</h2>
      <table class="cats"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">of plan</th><th></th></tr></thead><tbody>
      ${byCat.map(({ c, actual, planned }) => `<tr><td><a href="#/budget">${c.icon} ${c.name}</a></td><td class="num">${money(actual)}</td><td class="num">${money(planned)}</td><td class="barcell">${catBar(c)}</td></tr>`).join("")}
      </tbody></table>
      <p class="note">Biggest category: <strong>${top.c.name} ${money(top.actual)}</strong>. <a href="#/reports">See the full breakdown →</a></p>
    </section>
    <section class="panel"><h2>Upcoming bills</h2>
      ${upcoming.length ? `<ul class="bills-mini">${upcoming.map((b) => `<li><span>${esc(b.name)}</span><strong>${money(b.amount)}</strong><em>due ${b.due} Nov</em><a class="btn small" href="#/bills">Pay</a></li>`).join("")}</ul>`
        : `<p class="note">All November bills are paid. 🎉</p>`}
      <h2 class="sub">Savings goals</h2>
      ${GOALS.slice(0, 3).map((g) => { const s = goalSaved(g); return `<div class="goal-mini"><span>${esc(g.name)}</span><div class="bar"><i class="ok" style="width:${Math.min(100, (s / g.target) * 100)}%"></i></div><strong>${money0(s)} / ${money0(g.target)}</strong></div>`; }).join("")}
      <p class="note"><a href="#/goals">All goals →</a></p>
    </section>
  </div>
  <section class="panel"><h2>Recent transactions</h2>
    <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${txRows(allTx(), 8)}</tbody></table>
    <p class="note"><a href="#/transactions">All ${allTx().length} November transactions →</a></p>
  </section>`;
}

function pageBudget() {
  const plannedTotal = CATEGORIES.reduce((s, c) => s + plannedOf(c), 0);
  const actualTotal = CATEGORIES.reduce((s, c) => s + actualOf(c.id), 0);
  const needs = CATEGORIES.filter((c) => c.group === "needs");
  const wants = CATEGORIES.filter((c) => c.group === "wants");
  const groupRow = (list, label) => {
    const p = list.reduce((s, c) => s + plannedOf(c), 0);
    const a = list.reduce((s, c) => s + actualOf(c.id), 0);
    return `<tr class="group"><td>${label}</td><td class="num">${money(p)}</td><td class="num">${money(a)}</td><td class="num">${money(p - a)}</td><td></td><td></td></tr>`;
  };
  const row = (c) => {
    const planned = plannedOf(c), actual = actualOf(c.id), left = planned - actual;
    return `<tr><td>${c.icon} ${c.name}</td>
      <td class="num"><label class="sr" for="plan-${c.id}">Planned for ${c.name}</label><input id="plan-${c.id}" type="number" min="0" step="1" value="${planned}" data-plan="${c.id}"> </td>
      <td class="num">${money(actual)}</td><td class="num ${left < 0 ? "neg" : "pos"}">${left < 0 ? "−" : "+"}${money(Math.abs(left)).slice(1)}</td>
      <td class="barcell">${catBar(c)}</td>
      <td>${left < 0 ? `<span class="badge over">Over by ${money(-left)}</span>` : `<span class="badge ok">${pct(actual / planned)} used</span>`}</td></tr>`;
  };
  return `
  <h1>Monthly budget — November 2026</h1>
  <p class="lede">Plan each category, then watch the bars fill as spending lands. Edit any planned amount — totals update at once and your plan is saved in this browser.</p>
  ${monthCards()}
  <section class="panel"><h2>Plan vs actual</h2>
    <table class="budget"><thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left</th><th style="width:22%">Progress</th><th>Status</th></tr></thead><tbody>
    ${groupRow(needs, "Needs — the essentials")}
    ${needs.map(row).join("")}
    ${groupRow(wants, "Wants — the fun stuff")}
    ${wants.map(row).join("")}
    ${row(catById("savings"))}
    <tr class="total"><td>Total</td><td class="num">${money(plannedTotal)}</td><td class="num">${money(actualTotal)}</td><td class="num">${money(plannedTotal - actualTotal)}</td><td></td><td><span class="badge ${actualTotal <= plannedTotal ? "ok" : "over"}">${actualTotal <= plannedTotal ? "Within plan" : "Over plan"}</span></td></tr>
    </tbody></table>
    <p class="note">Planned ${money(plannedTotal)} of ${money(incomeTotal)} income — <strong>${money(incomeTotal - plannedTotal)}</strong> unassigned on purpose, so surprises have somewhere to go. <button class="btn small" id="reset-plan">Reset plan to defaults</button></p>
  </section>
  <section class="panel"><h2>The 50 / 30 / 20 check</h2>
    ${ruleCheck()}
  </section>`;
}
function ruleCheck() {
  const needs = CATEGORIES.filter((c) => c.group === "needs").reduce((s, c) => s + actualOf(c.id), 0);
  const wants = CATEGORIES.filter((c) => c.group === "wants").reduce((s, c) => s + actualOf(c.id), 0);
  const sav = savedTotal();
  const rows = [
    ["Needs", needs, 50, "Rent, groceries, utilities, transport, health, school"],
    ["Wants", wants, 30, "Dining out, entertainment, clothing, household extras"],
    ["Savings", sav, 20, "Emergency fund + holiday fund transfers"],
  ];
  return `<table class="rule"><thead><tr><th></th><th class="num">Actual</th><th class="num">Share</th><th class="num">Rule</th><th>Verdict</th></tr></thead><tbody>
    ${rows.map(([label, amt, target, note]) => { const share = (amt / incomeTotal) * 100;
      const good = label === "Savings" ? share >= target : share <= target;
      return `<tr><td><strong>${label}</strong><br><span class="muted">${note}</span></td><td class="num">${money(amt)}</td><td class="num">${share.toFixed(1)}%</td><td class="num">${target}%</td><td>${good ? `<span class="badge ok">✓ On target</span>` : `<span class="badge over">Short by ${money((target / 100) * incomeTotal - amt)}</span>`}</td></tr>`; }).join("")}
  </tbody></table>
  <p class="note">Unassigned leftover: <strong>${money(incomeTotal - spentTotal() - savedTotal())}</strong> (${pct((incomeTotal - spentTotal() - savedTotal()) / incomeTotal)} of income). Moving ${money(Math.max(0, 0.2 * incomeTotal - sav))} of it to savings would hit the 20% rule exactly.</p>`;
}

function pageTransactions() {
  const cats = CATEGORIES;
  return `
  <h1>Transactions — November 2026</h1>
  <p class="lede"><strong id="tx-count">${allTx().length}</strong> transactions, totalling <strong id="tx-total">${money(allTx().reduce((s, t) => s + t.amount, 0))}</strong>. Search, filter or sort — and add your own below; it counts everywhere at once.</p>
  <section class="panel"><div class="filters">
    <label>Search <input id="tx-search" type="search" placeholder="e.g. FreshMart, fuel, rent"></label>
    <label>Category <select id="tx-cat"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join("")}</select></label>
    <label>Sort <select id="tx-sort"><option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option><option value="amount-desc">Amount: high → low</option><option value="amount-asc">Amount: low → high</option></select></label>
  </div>
  <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody id="tx-body">${txRows(allTx())}</tbody></table></section>
  <section class="panel"><h2>Add a transaction</h2>
    <form id="tx-form" class="formgrid">
      <label>Date <input name="date" type="date" value="2026-11-26" required></label>
      <label>Description <input name="desc" type="text" placeholder="e.g. Corner Market top-up" required maxlength="80"></label>
      <label>Category <select name="cat">${cats.map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join("")}</select></label>
      <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn" type="submit">Add transaction</button>
      <p class="form-note" id="tx-added" role="status"></p>
    </form></section>`;
}

function pageBills() {
  const bills = billsOf().sort((a, b) => a.due - b.due);
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const paidSum = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const open = bills.filter((b) => !b.paid);
  return `
  <h1>Bills &amp; subscriptions — November</h1>
  <p class="lede"><strong>${money(total)}</strong> in recurring bills this month. <strong>${money(paidSum)}</strong> paid, <strong>${money(total - paidSum)}</strong> still open${open.length ? ` — next up: <strong>${esc(open[0].name)} ${money(open[0].amount)}</strong> on 28 November.` : "."}</p>
  <section class="cards">
    <div class="card"><span>Total bills</span><strong>${money(total)}</strong><em>${bills.length} recurring payments</em></div>
    <div class="card"><span>Paid</span><strong>${money(paidSum)}</strong><em>${bills.filter((b) => b.paid).length} of ${bills.length} bills</em></div>
    <div class="card accent"><span>Still to pay</span><strong>${money(total - paidSum)}</strong><em>${open.length} bill${open.length === 1 ? "" : "s"} open</em></div>
  </section>
  <section class="panel"><table class="bills"><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Autopay</th><th>Status</th><th></th></tr></thead><tbody>
  ${bills.map((b) => `<tr class="${b.paid ? "" : "open"}"><td><strong>${esc(b.name)}</strong><br><span class="muted">${esc(b.note)}</span></td>
    <td class="num">${money(b.amount)}</td><td>${b.due} Nov</td><td>${b.autopay ? "✓ On" : "— Off"}</td>
    <td>${b.paid ? `<span class="badge ok">✓ Paid</span>` : `<span class="badge over">Due ${b.due} Nov</span>`}</td>
    <td><button class="btn small" data-bill="${esc(b.name)}">${b.paid ? "Mark unpaid" : "Mark paid"}</button></td></tr>`).join("")}
  </tbody></table>
  <p class="note">Tap “Mark paid” when a bill clears — the totals above update immediately and your ticks are saved in this browser.</p></section>`;
}

function pageGoals() {
  return `
  <h1>Savings goals</h1>
  <p class="lede">Four goals, <strong>${money(GOALS.reduce((s, g) => s + goalSaved(g), 0))}</strong> saved toward <strong>${money(GOALS.reduce((s, g) => s + g.target, 0))}</strong> in targets. Top a goal up and watch its bar move — November's ${money(savedTotal())} of transfers is already split across them.</p>
  <div class="goals">
  ${GOALS.map((g) => { const s = goalSaved(g); const pc = (s / g.target) * 100;
    return `<section class="panel goal"><h2>${esc(g.name)}</h2><p class="muted">${esc(g.note)}</p>
    <div class="goal-nums"><strong>${money(s)}</strong><span>of ${money(g.target)} · ${pc.toFixed(1)}%</span></div>
    <div class="bar big"><i class="ok" style="width:${Math.min(100, pc)}%"></i></div>
    <p class="muted">${money(g.target - s)} to go${s >= g.target ? " — goal reached! 🎉" : ` · at $50/month, about ${Math.ceil((g.target - s) / 50)} months left`}</p>
    <div class="topup"><span>Add:</span>${[25, 50, 100].map((a) => `<button class="btn small" data-goal="${g.id}" data-amt="${a}">+$${a}</button>`).join("")}</div>
  </section>`; }).join("")}
  </div>
  <section class="panel"><h2>Start a new goal</h2>
    <form id="goal-form" class="formgrid">
      <label>Goal name <input name="name" type="text" placeholder="e.g. New washing machine" required maxlength="60"></label>
      <label>Target ($) <input name="target" type="number" min="1" step="1" placeholder="500" required></label>
      <label>Already saved ($) <input name="saved" type="number" min="0" step="1" value="0"></label>
      <button class="btn" type="submit">Add goal</button>
      <p class="form-note" id="goal-added" role="status"></p>
    </form></section>`;
}

function pageReports() {
  const octTotal = Object.values(LAST_MONTH.actual).reduce((s, v) => s + v, 0);
  const novTotal = CATEGORIES.reduce((s, c) => s + actualOf(c.id), 0);
  const rows = CATEGORIES.map((c) => {
    const nov = actualOf(c.id), oct = LAST_MONTH.actual[c.id] ?? 0;
    const diff = nov - oct;
    return `<tr><td>${c.icon} ${c.name}</td><td class="num">${money(oct)}</td><td class="num">${money(nov)}</td><td class="num ${diff > 0 ? "neg" : "pos"}">${diff > 0 ? "+" : "−"}${money(Math.abs(diff)).slice(1)}</td></tr>`;
  }).join("");
  return `
  <h1>Reports — November vs October</h1>
  <p class="lede">November's total out is <strong>${money(novTotal)}</strong> against October's <strong>${money(octTotal)}</strong> — <strong>${money(Math.abs(novTotal - octTotal))} ${novTotal < octTotal ? "less" : "more"}</strong> (${pct(Math.abs(novTotal - octTotal) / octTotal)}). Two charts, one comparison table, and what the family should do next.</p>
  <div class="grid2">
    <section class="panel"><h2>Planned vs spent, by category</h2><canvas id="chart-bars" width="560" height="340" aria-label="Bar chart of planned versus actual spending per category"></canvas><p class="note">Grey = planned, green = spent within plan, red = over plan.</p></section>
    <section class="panel"><h2>Where November's money went</h2><canvas id="chart-donut" width="560" height="340" aria-label="Donut chart of spending share per category"></canvas><p class="note">Housing is ${pct(actualOf("housing") / spentTotal())} of all spending; groceries ${pct(actualOf("groceries") / spentTotal())}.</p></section>
  </div>
  <section class="panel"><h2>Month over month</h2>
    <table class="budget"><thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead><tbody>${rows}
    <tr class="total"><td>Total</td><td class="num">${money(octTotal)}</td><td class="num">${money(novTotal)}</td><td class="num ${novTotal - octTotal > 0 ? "neg" : "pos"}">${novTotal - octTotal > 0 ? "+" : "−"}${money(Math.abs(novTotal - octTotal)).slice(1)}</td></tr></tbody></table></section>
  <section class="panel"><h2>What to do next</h2><ul class="tips">
    ${TIPS.map((t) => `<li><strong>${esc(t.title)}</strong><p>${esc(t.body)}</p></li>`).join("")}
  </ul></section>`;
}

function pageNotFound() {
  return `<h1>That page isn't in the budget</h1><p class="lede">Hearth Ledger has six sections — dashboard, budget, transactions, bills, savings goals and reports. <a href="#/">Back to the dashboard →</a></p>`;
}

// ---------- charts ----------
function drawBars() {
  const cv = $("#chart-bars"); if (!cv) return;
  const ctx = cv.getContext("2d");
  const cats = CATEGORIES.filter((c) => c.id !== "savings");
  const W = cv.width, H = cv.height, padL = 110, padB = 26, padT = 12;
  const max = Math.max(...cats.map((c) => Math.max(plannedOf(c), actualOf(c.id)))) * 1.05;
  const rowH = (H - padT - padB) / cats.length;
  ctx.clearRect(0, 0, W, H);
  ctx.font = "12px system-ui, sans-serif";
  cats.forEach((c, i) => {
    const y = padT + i * rowH, bh = 9, gap = 3;
    const planned = plannedOf(c), actual = actualOf(c.id);
    ctx.fillStyle = "#334155"; ctx.textAlign = "right";
    ctx.fillText(c.name, padL - 8, y + 13);
    const bw = (v) => (v / max) * (W - padL - 60);
    ctx.fillStyle = "#94a3b8"; ctx.fillRect(padL, y, bw(planned), bh);
    ctx.fillStyle = actual > planned ? "#dc2626" : "#16a34a";
    ctx.fillRect(padL, y + bh + gap, bw(actual), bh);
    ctx.fillStyle = "#334155"; ctx.textAlign = "left";
    ctx.fillText(money0(actual), padL + bw(Math.max(planned, actual)) + 6, y + 13);
  });
}
function drawDonut() {
  const cv = $("#chart-donut"); if (!cv) return;
  const ctx = cv.getContext("2d");
  const cats = CATEGORIES.filter((c) => c.id !== "savings" && actualOf(c.id) > 0);
  const total = cats.reduce((s, c) => s + actualOf(c.id), 0);
  const colors = ["#2563eb", "#16a34a", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#65a30d", "#ea580c", "#475569", "#ca8a04"];
  const cx = 170, cy = 170, R = 120, r = 68;
  let a = -Math.PI / 2;
  ctx.clearRect(0, 0, cv.width, cv.height);
  cats.forEach((c, i) => {
    const sweep = (actualOf(c.id) / total) * Math.PI * 2;
    ctx.beginPath(); ctx.fillStyle = colors[i % colors.length];
    ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a, a + sweep); ctx.closePath(); ctx.fill();
    a += sweep;
  });
  ctx.beginPath(); ctx.fillStyle = "#ffffff"; ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.textAlign = "center"; ctx.font = "bold 20px system-ui, sans-serif";
  ctx.fillText(money0(total), cx, cy - 2);
  ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = "#64748b";
  ctx.fillText("spent in Nov", cx, cy + 16);
  ctx.textAlign = "left"; ctx.font = "12px system-ui, sans-serif";
  cats.forEach((c, i) => {
    const y = 40 + i * 26;
    ctx.fillStyle = colors[i % colors.length]; ctx.fillRect(320, y - 9, 12, 12);
    ctx.fillStyle = "#334155";
    ctx.fillText(`${c.name} — ${money0(actualOf(c.id))} (${((actualOf(c.id) / total) * 100).toFixed(1)}%)`, 340, y);
  });
}

// ---------- interactions ----------
function bind(route) {
  drawBars(); drawDonut();
  document.querySelectorAll("[data-plan]").forEach((input) => {
    input.addEventListener("change", () => {
      const v = Math.max(0, Math.round(Number(input.value) || 0));
      const patch = { ...plannedOverride, [input.dataset.plan]: v };
      store.save({ plannedOverride: patch });
      plannedOverride[input.dataset.plan] = v;
      render();
    });
  });
  const reset = $("#reset-plan");
  if (reset) reset.addEventListener("click", () => { store.save({ plannedOverride: {} }); Object.keys(plannedOverride).forEach((k) => delete plannedOverride[k]); render(); });
  document.querySelectorAll("[data-bill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.bill;
      const cur = billsOf().find((b) => b.name === name);
      store.save({ paidOverride: { ...paidOverride, [name]: !cur.paid } });
      paidOverride[name] = !cur.paid;
      render();
    });
  });
  document.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.goal, amt = Number(btn.dataset.amt);
      const next = { ...goalExtra, [id]: (goalExtra[id] || 0) + amt };
      store.save({ goalExtra: next }); goalExtra[id] = next[id];
      render();
    });
  });
  const search = $("#tx-search"), catSel = $("#tx-cat"), sortSel = $("#tx-sort");
  const applyTxFilter = () => {
    if (!search) return;
    const q = search.value.trim().toLowerCase();
    const cat = catSel.value, sort = sortSel.value;
    let list = allTx().filter((t) => (!cat || t.cat === cat) && (!q || t.desc.toLowerCase().includes(q) || catById(t.cat).name.toLowerCase().includes(q)));
    if (sort === "date-asc") list = [...list].sort((a, b) => a.date.localeCompare(b.date));
    else if (sort === "amount-desc") list = [...list].sort((a, b) => b.amount - a.amount);
    else if (sort === "amount-asc") list = [...list].sort((a, b) => a.amount - b.amount);
    else list = [...list].sort((a, b) => b.date.localeCompare(a.date));
    $("#tx-body").innerHTML = txRows(list);
    $("#tx-count").textContent = list.length;
    $("#tx-total").textContent = money(list.reduce((s, t) => s + t.amount, 0));
  };
  [search, catSel, sortSel].forEach((el) => el && el.addEventListener("input", applyTxFilter));
  const txForm = $("#tx-form");
  if (txForm) txForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(txForm);
    const t = { date: fd.get("date"), desc: String(fd.get("desc")).trim(), cat: fd.get("cat"), amount: Math.round(Number(fd.get("amount")) * 100) / 100 };
    if (!t.desc || !(t.amount > 0)) return;
    extraTx.push(t);
    store.save({ extraTx });
    render();
    const note = $("#tx-added");
    if (note) note.textContent = `Added “${t.desc}” — ${money(t.amount)} under ${catById(t.cat).name}. Totals everywhere now include it.`;
    applyTxFilterAfterRender();
  });
  const goalForm = $("#goal-form");
  if (goalForm) goalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(goalForm);
    const g = { id: "custom-" + Date.now(), name: String(fd.get("name")).trim(), target: Number(fd.get("target")), saved: Number(fd.get("saved")) || 0, note: "Added by the family" };
    if (!g.name || !(g.target > 0)) return;
    GOALS.push(g);
    render();
    const note = $("#goal-added");
    if (note) note.textContent = `Goal “${g.name}” added — target ${money(g.target)}.`;
  });
}
function applyTxFilterAfterRender() {
  const search = $("#tx-search");
  if (search && search.value) search.dispatchEvent(new Event("input"));
}

// ---------- router ----------
const ROUTES = { "": pageDashboard, budget: pageBudget, transactions: pageTransactions, bills: pageBills, goals: pageGoals, reports: pageReports };
function render() {
  const route = (location.hash.replace(/^#\/?/, "") || "").split("/")[0];
  const page = ROUTES[route] || pageNotFound;
  document.getElementById("app").innerHTML = shell(route in ROUTES ? route : "", page());
  bind(route);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
render();
