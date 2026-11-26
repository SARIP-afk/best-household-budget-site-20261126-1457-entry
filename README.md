# Hearth Ledger — the Alvarez family budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/SARIP-afk/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/SARIP-afk/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for a family of four (Maya, Daniel, Sofia and Leo
Alvarez), built for the make.fun bounty
**best-household-budget-site-20261126-1457** ("Make the best household budget
site"). Static files only: no build step, no network requests, works in
desktop Chrome and on a phone.

## What's inside

Six sections, every one reached from the top navigation:

- **Dashboard** — November at a glance: income, spent, saved and left-to-spend
  cards, spending by category, upcoming bills, savings-goal progress and the
  latest transactions.
- **Budget** — the monthly plan vs actual spending per category, with editable
  planned amounts (totals recalculate live) and the 50 / 30 / 20 rule check.
- **Transactions** — all 43 November transactions with search, category
  filter and sorting, plus an add-transaction form that updates every total
  on the site.
- **Bills** — 12 recurring bills with due dates, autopay flags and
  mark-paid toggles; paid/open totals update as you tick them.
- **Savings goals** — four goals (emergency fund, Bali holiday, new fridge,
  education fund) with progress bars and $25 / $50 / $100 top-ups, plus a
  form to start a new goal.
- **Reports** — planned-vs-spent bar chart and spending-share donut chart
  (canvas), an October-vs-November comparison table, and four concrete
  next steps.

## The numbers

Income is $5,850/month (Maya $3,400 + Daniel $2,450). In November the family
spent $3,453.70 across 41 transactions, moved $800.00 to savings, and has
$1,596.30 left unspent. Total money out, savings transfers included, is
$4,253.70 across 43 transactions. Every figure on the site is computed from the transaction
rows in `app/data.js` — category actuals are sums of the month's transactions,
bill totals are sums of the bills, goal progress is saved ÷ target — so the
totals can never disagree with the lists. October figures on the Reports page
are the family's real October actuals, kept in the same file for the
month-over-month comparison.

## Run it

```sh
node serve.ts            # serves app/ on http://localhost:8080
```

User edits (added transactions, bill ticks, goal top-ups, planned-budget
changes) are kept in the browser's localStorage only — nothing leaves the
device.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with the vendored
make.fun library, exactly as the starter kit does.

## License

MIT — see LICENSE.
