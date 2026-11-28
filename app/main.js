// main.js — HomeLedger views and interactions (v2).
// Six pages reached by links: Dashboard, Expenses, Bills, Goals, Insights,
// 50/30/20 guide. All state lives in memory, seeded from data.js, and every
// change is saved to localStorage, so the site remembers what the household
// did — reload and the added expenses, contributions and paid bills are
// still there. One rule everywhere: "left to save" is take-home pay minus
// planned spending ($6,850 − $5,815 = $1,035, 15.1%); what is actually spent
// is shown against the plan, never mixed into that figure.

import {
  HOUSEHOLD, INCOME, CATEGORIES, MONTHLY_SPENDING, GOALS, RECENT_EXPENSES,
  RULE_503020, TIPS, OCTOBER, BILLS, PAYDAYS,
  money, totalIncome, totalPlanned, totalActual, groupTotals,
} from './data.js';
import { donutChart, barChart, progressBar } from './charts.js';

const STORE_KEY = 'homeledger-v2';

function seedState() {
  return {
    categories: CATEGORIES.map((row) => ({ ...row })),
    recent: RECENT_EXPENSES.map((row) => ({ ...row })),
    goals: GOALS.map((row) => ({ ...row })),
    bills: BILLS.map((row) => ({ ...row })),
    names: Object.fromEntries([...CATEGORIES, ...BILLS].map((row) => [row.id, row.name])),
    filter: 'all',
  };
}

function loadState() {
  const state = seedState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return state;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.categories) && saved.categories.length) state.categories = saved.categories;
    if (Array.isArray(saved.recent)) state.recent = saved.recent;
    if (Array.isArray(saved.goals) && saved.goals.length) state.goals = saved.goals;
    if (Array.isArray(saved.bills) && saved.bills.length) {
      const byId = Object.fromEntries(saved.bills.map((b) => [b.id, b.status]));
      state.bills = state.bills.map((b) => ({ ...b, status: byId[b.id] === 'paid' ? 'paid' : b.status }));
    }
    if (saved.names && typeof saved.names === 'object') state.names = { ...state.names, ...saved.names };
  } catch (error) { /* storage unavailable or corrupt — fall back to the seed */ }
  return state;
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      categories: state.categories,
      recent: state.recent,
      goals: state.goals,
      bills: state.bills,
      names: state.names,
    }));
  } catch (error) { /* private mode or no storage — the site still works in memory */ }
}

function resetBudget() {
  try { localStorage.removeItem(STORE_KEY); } catch (error) { /* no storage */ }
  const fresh = seedState();
  state.categories = fresh.categories;
  state.recent = fresh.recent;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  state.names = fresh.names;
  state.filter = 'all';
  render();
}

const state = loadState();
const app = document.getElementById('app');
const income = totalIncome();

function planned() {
  return state.categories.reduce((sum, row) => sum + row.planned, 0);
}
function actual() {
  return state.categories.reduce((sum, row) => sum + row.actual, 0);
}
function leftToSave() {
  return income - planned();
}
function groupSum(group, field) {
  return state.categories.filter((row) => row.group === group).reduce((sum, row) => sum + row[field], 0);
}
function catName(id) {
  return state.names[id] || id;
}
function octoberActual(id) {
  const row = OCTOBER.find((r) => r.id === id);
  return row ? row.actual : 0;
}

function nav(active) {
  const links = [
    ['#/', 'Dashboard'],
    ['#/expenses', 'Expenses'],
    ['#/bills', 'Bills'],
    ['#/goals', 'Goals'],
    ['#/insights', 'Insights'],
    ['#/guide', '50/30/20 guide'],
  ];
  return `<nav class="nav" aria-label="Sections">${links.map(([href, label]) => `<a href="${href}" class="${active === href ? 'on' : ''}">${label}</a>`).join('')}</nav>`;
}

function card(label, value, sub) {
  return `<div class="stat"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong><span class="stat-sub">${sub}</span></div>`;
}

// ---------------------------------------------------------------- dashboard
function viewDashboard() {
  const spent = actual();
  const left = leftToSave();
  const rate = Math.round((left / income) * 1000) / 10;
  const under = planned() - spent;
  const avg = Math.round(MONTHLY_SPENDING.reduce((sum, row) => sum + row.spent, 0) / MONTHLY_SPENDING.length);
  const peak = MONTHLY_SPENDING.reduce((best, row) => (row.spent > best.spent ? row : best));
  const over = state.categories.filter((row) => row.actual > row.planned);
  const planNote = under >= 0 ? `${money(under)} under plan` : `${money(-under)} over plan`;
  const donutRows = state.categories.map((row) => ({ label: row.name, value: row.actual, color: row.color }));
  const legend = state.categories.map((row) => `<li><i style="background:${row.color}"></i>${row.name}<b>${money(row.actual)}</b></li>`).join('');
  const alerts = over.length
    ? `<ul class="alerts">${over.map((row) => `<li><strong>${row.name}</strong> is ${money(row.actual - row.planned)} over plan (${money(row.actual)} of ${money(row.planned)}).</li>`).join('')}</ul>`
    : '<p>Every category is on plan this month.</p>';
  const goals = state.goals.map((goal) => {
    const pct = goal.target ? (goal.saved / goal.target) * 100 : 0;
    return `<li><span>${goal.name}</span>${progressBar(pct)}<b>${Math.round(pct)}% &middot; ${money(goal.saved)} of ${money(goal.target)}</b></li>`;
  }).join('');
  const donut = spent > 0
    ? `<div class="donut-wrap">${donutChart(donutRows)}</div><ul class="legend">${legend}</ul>`
    : '<p class="muted">No categories left &mdash; reset the budget below to start over.</p>';
  app.innerHTML = `
    ${nav('#/')}
    <section class="hero">
      <h1>${HOUSEHOLD.name} &mdash; ${HOUSEHOLD.month}</h1>
      <p>${HOUSEHOLD.members}. ${HOUSEHOLD.note}</p>
    </section>
    <section class="stats">
      ${card('Take-home pay', money(income), 'Maya $4,200 + Dan $2,650')}
      ${card('Spent so far', money(spent), `of ${money(planned())} planned`)}
      ${card('Left to save', money(left), `${rate}% savings rate &middot; ${planNote}`)}
      ${card('Six-month average', money(avg), `Jun&ndash;Nov, peak ${peak.month} ${money(peak.spent)}`)}
    </section>
    <div class="cols">
      <section class="panel">
        <h2>Where November&rsquo;s money went</h2>
        ${donut}
      </section>
      <section class="panel">
        <h2>Spending, last six months</h2>
        ${barChart(MONTHLY_SPENDING.map((row) => ({ label: row.month, value: row.spent })))}
        <p class="muted">August is the peak month: back-to-school costs for Sofia and Leo. November is running ${money(avg - spent)} under the six-month average.</p>
        <h2>Over plan this month</h2>
        ${alerts}
        <p class="muted">Spent ${money(spent)} of ${money(planned())} planned &mdash; ${planNote} with three days left in November.</p>
        <p><a class="btn" href="#/expenses">See all expenses &rarr;</a></p>
      </section>
    </div>
    <section class="panel">
      <h2>Savings goals at a glance</h2>
      <ul class="goals-mini">${goals}</ul>
      <p><a class="btn" href="#/goals">Open goals &rarr;</a></p>
    </section>`;
}

// ---------------------------------------------------------------- expenses
function viewExpenses() {
  const cats = state.categories;
  const rows = cats.filter((row) => state.filter === 'all' || row.group === state.filter);
  const body = rows.map((row) => {
    const left = row.planned - row.actual;
    const pct = row.planned > 0 ? Math.round((row.actual / row.planned) * 100) : 0;
    const flag = row.actual > row.planned ? `<span class="over">+${money(row.actual - row.planned)} over</span>` : `<span class="under">${money(left)} left</span>`;
    return `<tr>
      <td><i class="dot" style="background:${row.color}"></i>${row.name}</td>
      <td>${money(row.planned)}</td>
      <td>${money(row.actual)}</td>
      <td>${flag}</td>
      <td>${progressBar(pct, row.actual > row.planned ? '#c25e4b' : '#2f6f4f')}<span class="muted">${pct}%</span></td>
      <td><button type="button" class="mini" data-del="${row.id}">Remove</button></td>
    </tr>`;
  }).join('');
  const recent = state.recent.map((row) => {
    return `<li><span class="date">${row.date}</span><span class="desc">${row.description}</span><span class="cat">${catName(row.category)}</span><b>${money(row.amount)}</b><button type="button" class="mini" data-del-recent="${row.description}">Remove</button></li>`;
  }).join('');
  app.innerHTML = `
    ${nav('#/expenses')}
    <section class="hero"><h1>Expenses &mdash; ${HOUSEHOLD.month}</h1>
    <p>Planned ${money(planned())}, spent ${money(actual())} so far, ${money(leftToSave())} left to save. Add an expense and every total on the site updates at once.</p></section>
    <div class="filter" role="group" aria-label="Filter by group">
      <button type="button" data-filter="all" class="${state.filter === 'all' ? 'on' : ''}">All categories</button>
      <button type="button" data-filter="needs" class="${state.filter === 'needs' ? 'on' : ''}">Needs (${money(groupSum('needs', 'planned'))} planned)</button>
      <button type="button" data-filter="wants" class="${state.filter === 'wants' ? 'on' : ''}">Wants (${money(groupSum('wants', 'planned'))} planned)</button>
    </div>
    <section class="panel">
      <table class="expenses">
        <thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Remaining</th><th>Used</th><th></th></tr></thead>
        <tbody>${body}</tbody>
        <tfoot><tr><td>Total</td><td>${money(planned())}</td><td>${money(actual())}</td><td>${money(leftToSave())} left to save</td><td></td><td></td></tr></tfoot>
      </table>
      ${rows.length === 0 ? '<p class="muted">No categories in this view &mdash; every category is removed or filtered out. Reset the budget below to bring them back.</p>' : ''}
      <p><button type="button" class="mini" data-reset>Reset to the Riveras&rsquo; November budget</button></p>
    </section>
    <div class="cols">
      <section class="panel">
        <h2>Add an expense</h2>
        <form id="add-expense">
          <label>Description <input name="description" required maxlength="80" placeholder="e.g. Weekly shop &mdash; FreshMart"></label>
          <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
          <label>Amount ($) <input name="amount" type="number" min="1" step="1" required placeholder="48"></label>
          <button class="btn" type="submit">Add expense</button>
        </form>
        <p class="muted">Adding an expense raises that category&rsquo;s &ldquo;spent&rdquo; figure and lowers the amount left to save on the dashboard. It is saved in this browser, so it is still here after a reload.</p>
      </section>
      <section class="panel">
        <h2>Recent expenses</h2>
        <ul class="recent">${recent.length ? recent : '<li class="muted">No recent expenses yet &mdash; add one and it shows up here.</li>'}</ul>
      </section>
    </div>`;
  app.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => { state.filter = btn.dataset.filter; render(); });
  });
  app.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.categories = state.categories.filter((c) => c.id !== btn.dataset.del);
      saveState();
      render();
    });
  });
  app.querySelectorAll('[data-del-recent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.recent = state.recent.filter((r) => r.description !== btn.dataset.delRecent);
      saveState();
      render();
    });
  });
  document.getElementById('add-expense').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const amount = Math.round(Number(form.get('amount')));
    const category = String(form.get('category'));
    const description = String(form.get('description')).trim();
    if (!description || !Number.isFinite(amount) || amount <= 0) return;
    const row = state.categories.find((c) => c.id === category);
    if (row) row.actual += amount;
    state.recent.unshift({ date: 'Nov 27', description, category, amount });
    saveState();
    render();
  });
}

// ---------------------------------------------------------------- bills
function viewBills() {
  const paid = state.bills.filter((b) => b.status === 'paid');
  const due = state.bills.filter((b) => b.status !== 'paid');
  const paidTotal = paid.reduce((sum, b) => sum + b.amount, 0);
  const dueTotal = due.reduce((sum, b) => sum + b.amount, 0);
  const allTotal = paidTotal + dueTotal;
  const rows = [...state.bills].sort((a, b) => Number(a.due.split(' ')[1]) - Number(b.due.split(' ')[1])).map((bill) => {
    const isPaid = bill.status === 'paid';
    return `<tr>
      <td>${bill.name}</td>
      <td>${money(bill.amount)}</td>
      <td>${bill.due}</td>
      <td>${bill.method}</td>
      <td>${isPaid ? '<span class="under">Paid</span>' : '<span class="over">Due ' + bill.due + '</span>'}</td>
      <td><button type="button" class="mini" data-bill="${bill.id}">${isPaid ? 'Mark unpaid' : 'Mark paid'}</button></td>
    </tr>`;
  }).join('');
  const paydays = PAYDAYS.map((row) => `<li><span>${row.who}</span><b>${money(row.amount)} on the ${row.when}</b></li>`).join('');
  app.innerHTML = `
    ${nav('#/bills')}
    <section class="hero"><h1>Bills &mdash; ${HOUSEHOLD.month}</h1>
    <p>The recurring bills inside this month&rsquo;s spending. Mark one paid or unpaid and the totals below move at once &mdash; and the change is saved in this browser.</p></section>
    <section class="stats">
      ${card('Bills paid', money(paidTotal), `${paid.length} of ${state.bills.length} bills`)}
      ${card('Still scheduled', money(dueTotal), due.length ? `${due.map((b) => b.name).join(', ')}` : 'Nothing left to pay')}
      ${card('All November bills', money(allTotal), `${money(allTotal)} of the ${money(actual())} spent so far`)}
      ${card('Day-to-day spending', money(actual() - allTotal), 'Everything that is not a bill')}
    </section>
    <section class="panel">
      <table class="expenses">
        <thead><tr><th>Bill</th><th>Amount</th><th>Due</th><th>How</th><th>Status</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="muted">These bills are ${money(allTotal)} of the ${money(actual())} spent so far &mdash; the rest is day-to-day spending: groceries, dining out, clothing and the rest.</p>
    </section>
    <section class="panel">
      <h2>Paydays</h2>
      <ul class="goals-mini">${paydays}</ul>
      <p class="muted">Four paydays cover the ${money(income)} take-home pay. The $1,035 for savings goals moves out on payday, before anything is spent.</p>
    </section>`;
  app.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.dataset.bill);
      if (bill) {
        bill.status = bill.status === 'paid' ? 'scheduled' : 'paid';
        saveState();
        render();
      }
    });
  });
}

// ---------------------------------------------------------------- goals
function viewGoals() {
  const cards = state.goals.map((goal) => {
    const pct = goal.target ? (goal.saved / goal.target) * 100 : 0;
    const remaining = goal.target - goal.saved;
    const months = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : 0;
    return `<article class="goal">
      <h3>${goal.name}</h3>
      <p class="muted">${goal.detail}</p>
      <p class="goal-nums"><strong>${money(goal.saved)}</strong> of ${money(goal.target)} &middot; ${Math.round(pct)}%</p>
      ${progressBar(pct)}
      <p>${money(remaining)} to go &middot; ${money(goal.monthly)}/month &middot; about ${months} month${months === 1 ? '' : 's'} left</p>
      <button type="button" class="btn" data-add50="${goal.id}">Add $50 now</button>
    </article>`;
  }).join('');
  const totalMonthly = state.goals.reduce((sum, goal) => sum + goal.monthly, 0);
  app.innerHTML = `
    ${nav('#/goals')}
    <section class="hero"><h1>Savings goals</h1>
    <p>${money(totalMonthly)} a month moves to these goals on payday &mdash; exactly the ${money(leftToSave())} the budget leaves over. Contributions are automatic; the buttons below are for extra windfalls.</p></section>
    <div class="goals">${cards}</div>
    <section class="panel">
      <h2>Start a new goal</h2>
      <form id="add-goal">
        <label>Goal name <input name="name" required maxlength="60" placeholder="e.g. New roof fund"></label>
        <label>Target ($) <input name="target" type="number" min="100" step="50" required placeholder="5000"></label>
        <label>Monthly ($) <input name="monthly" type="number" min="10" step="10" required placeholder="150"></label>
        <button class="btn" type="submit">Add goal</button>
      </form>
      <p class="muted">A new goal is saved in this browser, and its monthly amount joins the payday total above.</p>
    </section>`;
  app.querySelectorAll('[data-add50]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = state.goals.find((g) => g.id === btn.dataset.add50);
      if (goal) {
        goal.saved = Math.min(goal.target, goal.saved + 50);
        saveState();
        render();
      }
    });
  });
  document.getElementById('add-goal').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const name = String(form.get('name')).trim();
    const target = Math.round(Number(form.get('target')));
    const monthly = Math.round(Number(form.get('monthly')));
    if (!name || !Number.isFinite(target) || target <= 0 || !Number.isFinite(monthly) || monthly <= 0) return;
    state.goals.push({ id: `goal-${Date.now()}`, name, detail: 'A new goal, added by the household.', target, saved: 0, monthly });
    saveState();
    render();
  });
}

// ---------------------------------------------------------------- insights
function viewInsights() {
  const octTotal = OCTOBER.reduce((sum, row) => sum + row.actual, 0);
  const novTotal = actual();
  const diff = novTotal - octTotal;
  const diffPct = Math.round((diff / octTotal) * 1000) / 10;
  const movers = state.categories.map((c) => ({
    name: c.name, oct: octoberActual(c.id), nov: c.actual, change: c.actual - octoberActual(c.id),
  }));
  const up = movers.filter((m) => m.change > 0).sort((a, b) => b.change - a.change).slice(0, 3);
  const down = movers.filter((m) => m.change < 0).sort((a, b) => a.change - b.change).slice(0, 3);
  const over = state.categories.filter((c) => c.actual > c.planned);
  const overTotal = over.reduce((sum, c) => sum + (c.actual - c.planned), 0);
  const needs = groupTotals('needs');
  const wants = groupTotals('wants');
  const rows = [...movers].sort((a, b) => b.change - a.change).map((m) => {
    const flag = m.change > 0 ? `<span class="over">+${money(m.change)}</span>` : m.change < 0 ? `<span class="under">&minus;${money(-m.change)}</span>` : '<span class="muted">No change</span>';
    return `<tr><td>${m.name}</td><td>${money(m.oct)}</td><td>${money(m.nov)}</td><td>${flag}</td></tr>`;
  }).join('');
  const whatIf = overTotal > 50
    ? `If ${over.map((c) => c.name).join(', ')} come back to plan, the month ends ${money(overTotal)} better &mdash; $50 toward the Florida vacation and ${money(overTotal - 50)} toward the car down payment.`
    : overTotal > 0
      ? `If ${over.map((c) => c.name).join(', ')} come back to plan, the month ends ${money(overTotal)} better &mdash; the whole ${money(overTotal)} toward the Florida vacation.`
      : 'Every category is on plan this month &mdash; there is nothing to claw back.';
  app.innerHTML = `
    ${nav('#/insights')}
    <section class="hero"><h1>Insights &mdash; November vs October</h1>
    <p>What changed since last month, where the money actually goes, and the one move that would put the month back on plan. Every figure here is worked out from the budget itself.</p></section>
    <section class="stats">
      ${card('Spent in November', money(novTotal), `vs ${money(octTotal)} in October`)}
      ${card('Change vs October', (diff < 0 ? '−' : '+') + money(Math.abs(diff)), `${diffPct}% ${diff < 0 ? 'less' : 'more'} than last month`)}
      ${card('Over plan', money(overTotal), over.length ? `${over.map((c) => c.name).join(', ')}` : 'Nothing over plan')}
      ${card('Left to save', money(leftToSave()), `${Math.round((leftToSave() / income) * 1000) / 10}% savings rate`)}
    </section>
    <div class="cols">
      <section class="panel">
        <h2>Biggest increases since October</h2>
        ${up.length ? `<ul class="alerts">${up.map((m) => `<li><strong>${m.name}</strong> is up ${money(m.change)} (${money(m.oct)} &rarr; ${money(m.nov)}).</li>`).join('')}</ul>` : '<p>Nothing went up since October.</p>'}
        <h2>Biggest savings since October</h2>
        ${down.length ? `<ul class="alerts">${down.map((m) => `<li><strong>${m.name}</strong> is down ${money(-m.change)} (${money(m.oct)} &rarr; ${money(m.nov)}).</li>`).join('')}</ul>` : '<p>Nothing came down since October.</p>'}
        <h2>The one move</h2>
        <p>${whatIf}</p>
      </section>
      <section class="panel">
        <h2>Where the money goes</h2>
        <p class="rule-nums">Needs: <strong>${money(needs.actual)} (${Math.round((needs.actual / income) * 1000) / 10}%)</strong></p>
        ${progressBar((needs.actual / income) * 100, '#c25e4b')}
        <p class="rule-nums">Wants: <strong>${money(wants.actual)} (${Math.round((wants.actual / income) * 1000) / 10}%)</strong></p>
        ${progressBar((wants.actual / income) * 100)}
        <p class="rule-nums">Saving: <strong>${money(leftToSave())} (${Math.round((leftToSave() / income) * 1000) / 10}%)</strong></p>
        ${progressBar((leftToSave() / income) * 100)}
        <p class="muted">Needs run high for a family with two young kids &mdash; mortgage and after-school care alone are 40% of take-home pay. Wants are already lean at ${money(wants.actual)}; the saving rate is ${Math.round((leftToSave() / income) * 1000) / 10}%, and Leo starting full-day school in September ends the $900 after-school bill.</p>
        <p><a class="btn" href="#/guide">Read the 50/30/20 guide &rarr;</a></p>
      </section>
    </div>
    <section class="panel">
      <h2>Every category, October vs November</h2>
      <table class="expenses">
        <thead><tr><th>Category</th><th>October</th><th>November</th><th>Change</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td>Total</td><td>${money(octTotal)}</td><td>${money(novTotal)}</td><td>${diff < 0 ? '−' : '+'}${money(Math.abs(diff))}</td></tr></tfoot>
      </table>
    </section>`;
}

// ---------------------------------------------------------------- guide
function viewGuide() {
  const rows = RULE_503020.map((row) => `
    <article class="rule">
      <h3>${row.name} &mdash; target ${row.targetPct}% (${money(row.targetAmount)})</h3>
      <p class="rule-nums">This household: <strong>${row.actualPct}% (${money(row.actualAmount)})</strong></p>
      ${progressBar((row.actualAmount / income) * 100, row.actualAmount > row.targetAmount ? '#c25e4b' : '#2f6f4f')}
      <p>${row.note}</p>
    </article>`).join('');
  const tips = TIPS.map((tip) => `<li><strong>${tip.title}.</strong> ${tip.text}</li>`).join('');
  app.innerHTML = `
    ${nav('#/guide')}
    <section class="hero"><h1>The 50/30/20 rule, worked out for this household</h1>
    <p>Take-home pay is ${money(income)} a month. The rule says: about 50% to needs, 30% to wants, 20% to saving and paying down debt. Here is where the Riveras actually land &mdash; and what to do about it.</p></section>
    <div class="rules">${rows}</div>
    <section class="panel">
      <h2>Five things that actually work</h2>
      <ol class="tips">${tips}</ol>
      <p class="muted">The numbers on this page come from the Riveras&rsquo; own November budget: needs ${money(groupTotals('needs').planned)}, wants ${money(groupTotals('wants').planned)}, saving ${money(leftToSave())} a month.</p>
    </section>`;
}

// ---------------------------------------------------------------- router
function render() {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/expenses')) viewExpenses();
  else if (hash.startsWith('#/bills')) viewBills();
  else if (hash.startsWith('#/goals')) viewGoals();
  else if (hash.startsWith('#/insights')) viewInsights();
  else if (hash.startsWith('#/guide')) viewGuide();
  else viewDashboard();
  document.title = `HomeLedger — ${HOUSEHOLD.name}, ${HOUSEHOLD.month}`;
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-reset]')) resetBudget();
});

window.addEventListener('hashchange', render);
render();
