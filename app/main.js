// main.js — HomeLedger views and interactions.
// One page, four views reached by links: Dashboard, Expenses, Goals, Guide.
// All state lives in memory, seeded from data.js, so every view agrees.

import {
  HOUSEHOLD, INCOME, CATEGORIES, MONTHLY_SPENDING, GOALS, RECENT_EXPENSES,
  RULE_503020, TIPS, money, totalIncome, totalPlanned, totalActual, groupTotals,
} from './data.js';
import { donutChart, barChart, progressBar } from './charts.js';

const state = {
  categories: CATEGORIES.map((row) => ({ ...row })),
  recent: RECENT_EXPENSES.map((row) => ({ ...row })),
  goals: GOALS.map((row) => ({ ...row })),
  filter: 'all',
};

const app = document.getElementById('app');
const income = totalIncome();

function planned() {
  return state.categories.reduce((sum, row) => sum + row.planned, 0);
}
function actual() {
  return state.categories.reduce((sum, row) => sum + row.actual, 0);
}
function groupSum(group, field) {
  return state.categories.filter((row) => row.group === group).reduce((sum, row) => sum + row[field], 0);
}

function nav(active) {
  const links = [
    ['#/', 'Dashboard'],
    ['#/expenses', 'Expenses'],
    ['#/goals', 'Goals'],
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
  const left = income - spent;
  const rate = Math.round((left / income) * 1000) / 10;
  const over = state.categories.filter((row) => row.actual > row.planned);
  const donutRows = state.categories.map((row) => ({ label: row.name, value: row.actual, color: row.color }));
  const legend = state.categories.map((row) => `<li><i style="background:${row.color}"></i>${row.name}<b>${money(row.actual)}</b></li>`).join('');
  const alerts = over.length
    ? `<ul class="alerts">${over.map((row) => `<li><strong>${row.name}</strong> is ${money(row.actual - row.planned)} over plan (${money(row.actual)} of ${money(row.planned)}).</li>`).join('')}</ul>`
    : '<p>Every category is on plan this month.</p>';
  const goals = state.goals.map((goal) => {
    const pct = (goal.saved / goal.target) * 100;
    return `<li><span>${goal.name}</span>${progressBar(pct)}<b>${Math.round(pct)}% &middot; ${money(goal.saved)} of ${money(goal.target)}</b></li>`;
  }).join('');
  app.innerHTML = `
    ${nav('#/')}
    <section class="hero">
      <h1>${HOUSEHOLD.name} &mdash; ${HOUSEHOLD.month}</h1>
      <p>${HOUSEHOLD.members}. ${HOUSEHOLD.note}</p>
    </section>
    <section class="stats">
      ${card('Take-home pay', money(income), 'Maya $4,200 + Dan $2,650')}
      ${card('Spent so far', money(spent), `of ${money(planned())} planned`)}
      ${card('Left to save', money(left), `${rate}% savings rate`)}
      ${card('Six-month average', money(5840), 'Jun&ndash;Nov, peak Aug $6,110')}
    </section>
    <div class="cols">
      <section class="panel">
        <h2>Where November&rsquo;s money went</h2>
        <div class="donut-wrap">${donutChart(donutRows)}</div>
        <ul class="legend">${legend}</ul>
      </section>
      <section class="panel">
        <h2>Spending, last six months</h2>
        ${barChart(MONTHLY_SPENDING.map((row) => ({ label: row.month, value: row.spent })))}
        <p class="muted">August is the peak month: back-to-school costs for Sofia and Leo. November is running $50 under the six-month average.</p>
        <h2>Over plan this month</h2>
        ${alerts}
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
    const pct = Math.round((row.actual / row.planned) * 100);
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
    const cat = cats.find((c) => c.id === row.category);
    return `<li><span class="date">${row.date}</span><span class="desc">${row.description}</span><span class="cat">${cat ? cat.name : row.category}</span><b>${money(row.amount)}</b><button type="button" class="mini" data-del-recent="${row.description}">Remove</button></li>`;
  }).join('');
  app.innerHTML = `
    ${nav('#/expenses')}
    <section class="hero"><h1>Expenses &mdash; ${HOUSEHOLD.month}</h1>
    <p>Planned ${money(planned())}, spent ${money(actual())} so far, ${money(income - actual())} left to save. Add an expense and every total on the site updates at once.</p></section>
    <div class="filter" role="group" aria-label="Filter by group">
      <button type="button" data-filter="all" class="${state.filter === 'all' ? 'on' : ''}">All categories</button>
      <button type="button" data-filter="needs" class="${state.filter === 'needs' ? 'on' : ''}">Needs (${money(groupSum('needs', 'planned'))} planned)</button>
      <button type="button" data-filter="wants" class="${state.filter === 'wants' ? 'on' : ''}">Wants (${money(groupSum('wants', 'planned'))} planned)</button>
    </div>
    <section class="panel">
      <table class="expenses">
        <thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Remaining</th><th>Used</th><th></th></tr></thead>
        <tbody>${body}</tbody>
        <tfoot><tr><td>Total</td><td>${money(planned())}</td><td>${money(actual())}</td><td>${money(income - actual())} left to save</td><td></td><td></td></tr></tfoot>
      </table>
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
        <p class="muted">Adding an expense raises that category&rsquo;s &ldquo;spent&rdquo; figure and lowers the amount left to save on the dashboard.</p>
      </section>
      <section class="panel">
        <h2>Recent expenses</h2>
        <ul class="recent">${recent}</ul>
      </section>
    </div>`;
  app.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => { state.filter = btn.dataset.filter; render(); });
  });
  app.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = state.categories.find((c) => c.id === btn.dataset.del);
      if (row) { row.actual = 0; row.planned = 0; render(); }
    });
  });
  app.querySelectorAll('[data-del-recent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.recent = state.recent.filter((r) => r.description !== btn.dataset.delRecent);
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
    render();
  });
}

// ---------------------------------------------------------------- goals
function viewGoals() {
  const cards = state.goals.map((goal) => {
    const pct = (goal.saved / goal.target) * 100;
    const remaining = goal.target - goal.saved;
    const months = Math.ceil(remaining / goal.monthly);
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
    <p>${money(totalMonthly)} a month moves to these three goals on payday &mdash; exactly the ${money(income - planned())} the budget leaves over. Contributions are automatic; the buttons below are for extra windfalls.</p></section>
    <div class="goals">${cards}</div>
    <section class="panel">
      <h2>Start a new goal</h2>
      <form id="add-goal">
        <label>Goal name <input name="name" required maxlength="60" placeholder="e.g. New roof fund"></label>
        <label>Target ($) <input name="target" type="number" min="100" step="50" required placeholder="5000"></label>
        <label>Monthly ($) <input name="monthly" type="number" min="10" step="10" required placeholder="150"></label>
        <button class="btn" type="submit">Add goal</button>
      </form>
    </section>`;
  app.querySelectorAll('[data-add50]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = state.goals.find((g) => g.id === btn.dataset.add50);
      if (goal) { goal.saved = Math.min(goal.target, goal.saved + 50); render(); }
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
    render();
  });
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
      <p class="muted">The numbers on this page come from the Riveras&rsquo; own November budget: needs ${money(groupTotals('needs').planned)}, wants ${money(groupTotals('wants').planned)}, saving ${money(income - totalPlanned())} a month.</p>
    </section>`;
}

// ---------------------------------------------------------------- router
function render() {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/expenses')) viewExpenses();
  else if (hash.startsWith('#/goals')) viewGoals();
  else if (hash.startsWith('#/guide')) viewGuide();
  else viewDashboard();
  document.title = `HomeLedger — ${HOUSEHOLD.name}, ${HOUSEHOLD.month}`;
}

window.addEventListener('hashchange', render);
render();
