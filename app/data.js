// Hearth Ledger — the Alvarez household's budget data for November 2026.
// Every figure on the site is computed from these rows: category actuals are
// the sum of the month's transactions, bill totals are the sum of the bills,
// and goal progress is saved / target. Nothing is typed twice.
export const HOUSEHOLD = {
  name: "The Alvarez Family",
  members: ["Maya Alvarez", "Daniel Alvarez", "Sofia (9)", "Leo (6)"],
  month: "November 2026",
  monthShort: "Nov 2026",
  currency: "USD",
};

export const INCOME = [
  { source: "Maya — salary (teacher)", amount: 3400.0, day: 1 },
  { source: "Daniel — salary (electrician)", amount: 2450.0, day: 15 },
];

export const CATEGORIES = [
  { id: "housing", name: "Housing", icon: "🏠", planned: 1450.0, group: "needs" },
  { id: "groceries", name: "Groceries", icon: "🛒", planned: 620.0, group: "needs" },
  { id: "utilities", name: "Utilities", icon: "💡", planned: 240.0, group: "needs" },
  { id: "transport", name: "Transport", icon: "🚗", planned: 310.0, group: "needs" },
  { id: "health", name: "Health", icon: "🩺", planned: 150.0, group: "needs" },
  { id: "kids", name: "Kids & school", icon: "🎒", planned: 260.0, group: "needs" },
  { id: "dining", name: "Dining out", icon: "🍽️", planned: 180.0, group: "wants" },
  { id: "entertainment", name: "Entertainment", icon: "🎬", planned: 120.0, group: "wants" },
  { id: "clothing", name: "Clothing", icon: "👕", planned: 90.0, group: "wants" },
  { id: "misc", name: "Household & misc", icon: "🧺", planned: 130.0, group: "wants" },
  { id: "savings", name: "Savings", icon: "💰", planned: 800.0, group: "savings" },
];

// November 2026 transactions. Category actuals below are sums of these rows:
// housing 1450.00 · groceries 587.40 · utilities 231.15 · transport 296.80 ·
// dining 214.50 · entertainment 96.00 · health 88.25 · kids 243.00 ·
// clothing 142.00 · savings 800.00 · misc 104.60 · total spent 4253.70.
export const TRANSACTIONS = [
  { date: "2026-11-01", desc: "Monthly rent", cat: "housing", amount: 1450.0 },
  { date: "2026-11-01", desc: "Emergency fund transfer", cat: "savings", amount: 500.0 },
  { date: "2026-11-01", desc: "Vacation fund transfer", cat: "savings", amount: 300.0 },
  { date: "2026-11-02", desc: "Fuel — Shell station", cat: "transport", amount: 48.0 },
  { date: "2026-11-03", desc: "FreshMart weekly shop", cat: "groceries", amount: 86.2 },
  { date: "2026-11-03", desc: "School lunches — November", cat: "kids", amount: 48.0 },
  { date: "2026-11-04", desc: "Luigi's Pizzeria — family dinner", cat: "dining", amount: 38.5 },
  { date: "2026-11-05", desc: "Electric bill — City Power", cat: "utilities", amount: 96.4 },
  { date: "2026-11-06", desc: "Metro monthly pass (Daniel)", cat: "transport", amount: 72.0 },
  { date: "2026-11-06", desc: "Pharmacy — vitamins & plasters", cat: "health", amount: 32.75 },
  { date: "2026-11-07", desc: "FreshMart weekly shop", cat: "groceries", amount: 74.15 },
  { date: "2026-11-07", desc: "Cleaning supplies & light bulbs", cat: "misc", amount: 36.4 },
  { date: "2026-11-08", desc: "Water bill — City Water", cat: "utilities", amount: 38.25 },
  { date: "2026-11-08", desc: "StreamFlix monthly", cat: "entertainment", amount: 15.99 },
  { date: "2026-11-09", desc: "Sakura Sushi — date night", cat: "dining", amount: 52.0 },
  { date: "2026-11-10", desc: "Corner Market top-up", cat: "groceries", amount: 52.4 },
  { date: "2026-11-10", desc: "School books — Sofia", cat: "kids", amount: 62.5 },
  { date: "2026-11-11", desc: "Fuel — Shell station", cat: "transport", amount: 45.5 },
  { date: "2026-11-12", desc: "Internet — FiberNet 300 Mbps", cat: "utilities", amount: 59.0 },
  { date: "2026-11-12", desc: "Winter jackets — Sofia & Leo", cat: "clothing", amount: 98.0 },
  { date: "2026-11-13", desc: "Café Luna — brunch with friends", cat: "dining", amount: 24.0 },
  { date: "2026-11-14", desc: "Dental check-up — Leo", cat: "health", amount: 55.5 },
  { date: "2026-11-14", desc: "FreshMart weekly shop", cat: "groceries", amount: 91.3 },
  { date: "2026-11-15", desc: "Parking — downtown", cat: "transport", amount: 18.3 },
  { date: "2026-11-15", desc: "Cinema — family movie night", cat: "entertainment", amount: 34.0 },
  { date: "2026-11-16", desc: "Art supplies — Leo", cat: "kids", amount: 41.25 },
  { date: "2026-11-17", desc: "Burger Barn — lunch", cat: "dining", amount: 31.75 },
  { date: "2026-11-18", desc: "Wholesale Club — bulk groceries", cat: "groceries", amount: 132.75 },
  { date: "2026-11-18", desc: "Birthday gift — Grandma Rosa", cat: "misc", amount: 42.2 },
  { date: "2026-11-19", desc: "Fuel — Shell station", cat: "transport", amount: 52.0 },
  { date: "2026-11-19", desc: "School shoes — Sofia", cat: "clothing", amount: 44.0 },
  { date: "2026-11-20", desc: "Gas bill — City Gas", cat: "utilities", amount: 37.5 },
  { date: "2026-11-21", desc: "FreshMart weekly shop", cat: "groceries", amount: 68.9 },
  { date: "2026-11-21", desc: "After-school club — Sofia", cat: "kids", amount: 58.0 },
  { date: "2026-11-22", desc: "Thai Orchid — takeaway", cat: "dining", amount: 42.25 },
  { date: "2026-11-23", desc: "Board game — Family Game Night", cat: "entertainment", amount: 46.01 },
  { date: "2026-11-24", desc: "Ride share — airport run", cat: "transport", amount: 21.0 },
  { date: "2026-11-24", desc: "Stationery & notebooks", cat: "misc", amount: 26.0 },
  { date: "2026-11-25", desc: "Corner Market top-up", cat: "groceries", amount: 44.1 },
  { date: "2026-11-25", desc: "School trip — science museum", cat: "kids", amount: 33.25 },
  { date: "2026-11-26", desc: "Corner Café — coffee & cake", cat: "dining", amount: 26.0 },
  { date: "2026-11-27", desc: "Fuel — Shell station", cat: "transport", amount: 40.0 },
  { date: "2026-11-28", desc: "FreshMart weekly shop", cat: "groceries", amount: 37.6 },
];

export const BILLS = [
  { name: "Rent", amount: 1450.0, due: 1, autopay: true, paid: true, note: "Landlord — bank transfer" },
  { name: "Electric — City Power", amount: 96.4, due: 5, autopay: true, paid: true, note: "Usage 312 kWh" },
  { name: "Water — City Water", amount: 38.25, due: 8, autopay: true, paid: true, note: "Usage 9 m³" },
  { name: "StreamFlix", amount: 15.99, due: 8, autopay: true, paid: true, note: "Family plan" },
  { name: "Cloud storage 200 GB", amount: 2.99, due: 10, autopay: true, paid: true, note: "Family photos backup" },
  { name: "Internet — FiberNet", amount: 59.0, due: 12, autopay: true, paid: true, note: "300 Mbps" },
  { name: "Gym — FitLife (2 members)", amount: 45.0, due: 15, autopay: true, paid: true, note: "Maya & Daniel" },
  { name: "Mobile — 2 lines", amount: 84.0, due: 18, autopay: true, paid: true, note: "Maya & Daniel" },
  { name: "Gas — City Gas", amount: 37.5, due: 20, autopay: false, paid: true, note: "Paid by card" },
  { name: "Music streaming", amount: 10.99, due: 22, autopay: true, paid: true, note: "Family plan" },
  { name: "Car insurance", amount: 112.0, due: 25, autopay: true, paid: true, note: "Monthly premium" },
  { name: "Home insurance", amount: 68.0, due: 28, autopay: false, paid: false, note: "Pay before 28 Nov" },
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 6000, saved: 4250, note: "3 months of essential spending" },
  { id: "vacation", name: "Family holiday — Bali", target: 2400, saved: 1180, note: "Flights + stay, July 2027" },
  { id: "fridge", name: "New fridge", target: 900, saved: 640, note: "Current one is 11 years old" },
  { id: "education", name: "Kids' education fund", target: 5000, saved: 1950, note: "Sofia & Leo — school fees" },
];

// October 2026 actuals, for the month-over-month comparison on Reports.
export const LAST_MONTH = {
  month: "October 2026",
  income: 5850.0,
  actual: {
    housing: 1450.0, groceries: 641.2, utilities: 218.6, transport: 342.4,
    health: 121.5, kids: 198.75, dining: 246.8, entertainment: 132.4,
    clothing: 67.0, misc: 118.9, savings: 800.0,
  },
};

export const TIPS = [
  { title: "Groceries are $32.60 under budget", body: "Four weekly shops plus one bulk buy came in under the $620 plan. Keep the bulk buy — it saved about $18 versus weekly prices." },
  { title: "Dining out is $34.50 over plan", body: "Six meals out this month. Swapping one takeaway for a home-cooked family dinner saves roughly $30 a month." },
  { title: "Clothing ran $52 over", body: "Winter jackets were a one-off, not a habit. The category resets next month — no action needed." },
  { title: "Move $370 to savings to hit the 20% rule", body: "Needs are 49.5% of income and wants only 9.5%, so the leftover $1,596.30 can fund the emergency goal faster." },
];
