// Check every route of Hearth Ledger for JS errors and empty renders,
// verify the money math, and exercise the interactive controls.
import { chromium } from "playwright-core";
const base = process.argv[2] ?? "http://localhost:8080";
const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium-1187/chrome-linux/chrome`,
  args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
});
const routes = ["/", "/budget", "/transactions", "/bills", "/goals", "/reports", "/nope"];
let fail = 0;
for (const r of routes) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`${base}/#${r}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const text = (await page.evaluate(() => document.getElementById("app").innerText)).trim();
  const h1 = await page.evaluate(() => document.querySelector("h1")?.innerText ?? "(no h1)");
  const ok = errors.length === 0 && text.length > 200;
  if (!ok) fail++;
  console.log(r, "| h1:", h1, "| chars:", text.length, "| errors:", errors.length ? errors.join(" | ") : "none", "|", ok ? "OK" : "FAIL");
  await page.close();
}
// Money math on the dashboard: spent 4253.70, saved 800.00, left 1596.30
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${base}/#/`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const cards = await page.evaluate(() => [...document.querySelectorAll(".card strong")].map((e) => e.innerText));
console.log("dashboard cards:", JSON.stringify(cards));
const expect = ["$5,850.00", "$3,453.70", "$800.00", "$1,596.30"];
if (JSON.stringify(cards) !== JSON.stringify(expect)) { console.log("MATH FAIL: expected", JSON.stringify(expect)); fail++; } else console.log("math OK");
// Budget: edit Groceries planned 620 -> 700, total row must move
await page.goto(`${base}/#/budget`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const before = await page.evaluate(() => document.querySelector("tr.total td:nth-child(2)").innerText);
await page.fill("#plan-groceries", "700");
await page.dispatchEvent("#plan-groceries", "change");
await page.waitForTimeout(300);
const after = await page.evaluate(() => document.querySelector("tr.total td:nth-child(2)").innerText);
console.log("budget planned total:", before, "->", after, after === "$4,430.00" ? "OK" : "FAIL");
if (after !== "$4,430.00") fail++;
await page.click("#reset-plan");
await page.waitForTimeout(300);
// Transactions: search + add
await page.goto(`${base}/#/transactions`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.fill("#tx-search", "freshmart");
await page.waitForTimeout(300);
const n = await page.evaluate(() => document.querySelectorAll("#tx-body tr").length);
console.log("search 'freshmart' rows:", n, n === 5 ? "OK" : "FAIL");
if (n !== 5) fail++;
await page.fill("#tx-search", "");
await page.fill("#tx-form input[name=desc]", "Test market run");
await page.fill("#tx-form input[name=amount]", "12.34");
await page.click("#tx-form button[type=submit]");
await page.waitForTimeout(400);
const added = await page.evaluate(() => document.getElementById("tx-added").innerText);
console.log("add tx note:", added || "(empty)", added.includes("Test market run") ? "OK" : "FAIL");
if (!added.includes("Test market run")) fail++;
// Bills: mark Home insurance paid -> still-to-pay becomes $0.00
await page.goto(`${base}/#/bills`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const openBefore = await page.evaluate(() => document.querySelectorAll(".card.accent strong")[0].innerText);
await page.click("[data-bill='Home insurance']");
await page.waitForTimeout(300);
const openAfter = await page.evaluate(() => document.querySelectorAll(".card.accent strong")[0].innerText);
console.log("bills still to pay:", openBefore, "->", openAfter, openAfter === "$0.00" ? "OK" : "FAIL");
if (openAfter !== "$0.00") fail++;
// Goals: +$50 on emergency fund -> $4,300.00
await page.goto(`${base}/#/goals`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.click("[data-goal='emergency'][data-amt='50']");
await page.waitForTimeout(300);
const goal = await page.evaluate(() => document.querySelector(".goal-nums strong").innerText);
console.log("emergency fund after +50:", goal, goal === "$4,300.00" ? "OK" : "FAIL");
if (goal !== "$4,300.00") fail++;
// Reports charts rendered (non-blank canvas)
await page.goto(`${base}/#/reports`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const chartOk = await page.evaluate(() => {
  const c = document.getElementById("chart-bars");
  const ctx = c.getContext("2d");
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let nonBlank = 0;
  for (let i = 3; i < d.length; i += 4 * 997) if (d[i] > 0) nonBlank++;
  return nonBlank > 10;
});
console.log("bar chart drawn:", chartOk ? "OK" : "FAIL");
if (!chartOk) fail++;
await browser.close();
console.log(fail === 0 ? "ALL CHECKS PASSED" : `FAILURES: ${fail}`);
process.exit(fail === 0 ? 0 : 1);
