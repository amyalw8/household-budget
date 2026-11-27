# HomeLedger — a household budget planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/amyalw8/household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/amyalw8/household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)


A working household budget site for one real family: the Rivera household's
November 2026 plan, their actual spending so far, three savings goals, and
the 50/30/20 rule worked out with their own numbers.

- **Dashboard** — take-home pay $6,850, spent $5,790, $1,060 left to save;
  a donut of spending by category and a six-month spending trend.
- **Expenses** — every category with planned vs. spent, over/under plan, and
  a form to add an expense (every total on the site updates at once).
- **Goals** — emergency fund, family vacation, and a car down payment, each
  with a progress bar, months left, and a one-click $50 contribution.
- **50/30/20 guide** — the rule compared against this household's real
  split (needs 71.5%, wants 13.4%, saving 15.1%), plus five tips that
  actually work for them.

Everything runs in the browser from static files: no account, no network,
no tracking. Charts are SVG drawn by the site's own code.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand the entry in (copies `app/` and `screenshots/` to `/output` and writes
the dossier the judge reads):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=p1egp22a&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
