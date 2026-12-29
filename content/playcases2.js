// Case batch 2 (v49): product basics and classic strategy cases, plus weekend cases. Each has a track (product or
// strategy) so days alternate, and a concept card: the one tool the case teaches.
IX.play.push(...[
{
"id": "pb1",
"track": "product",
"tag": "Product basics",
"title": "Your first backlog",
"mins": 6,
"brief": "You've inherited the mobile banking app's feedback inbox: 412 comments from the last month. Your lead wants a ranked top 3 for sprint planning on Thursday.",
"moves": [
"e13",
"q16",
"c1"
],
"steps": [
{
"q": "Where do you start with 412 comments?",
"o": [
{
"t": "Group them into themes and count each",
"s": 2,
"why": "You can't rank what you haven't sorted. Themes plus counts turn noise into a list.",
"show": {
"bars": [
"Feedback themes (comments)",
[
[
"Login keeps timing out",
118
],
[
"Can't find e-transfer history",
86
],
[
"Want dark mode",
71
],
[
"Cheque deposit fails",
52
],
[
"Spending insights",
45
],
[
"Other",
40
]
]
]
}
},
{
"t": "Read the 20 angriest ones first",
"s": 1,
"why": "Angry comments show pain, but not how common it is. You'd overweight the loudest users.",
"show": {
"quote": [
"\"Third time the app logged me out mid-transfer. Switching banks.\"",
"\"Deposit failed again, had to go to a branch.\""
]
}
},
{
"t": "Ask engineering what's easiest to fix",
"s": 0,
"why": "Effort matters, but starting there ranks by convenience, not by what users need."
}
]
},
{
"q": "Counts aren't priority. What else do you need for each theme?",
"o": [
{
"t": "Reach, impact, confidence and effort (RICE)",
"s": 2,
"why": "A count is only reach. RICE adds how much it matters, how sure you are, and what it costs.",
"show": {
"table": [
"RICE inputs",
[
"Theme",
"Reach a month",
"Impact (0.5–3)",
"Confidence",
"Effort (weeks)"
],
[
[
"Login timeout",
"9,000",
"3",
"90%",
"2"
],
[
"E-transfer history",
"6,000",
"1",
"80%",
"1"
],
[
"Dark mode",
"15,000",
"0.5",
"100%",
"3"
],
[
"Cheque deposit",
"2,500",
"3",
"70%",
"4"
],
[
"Spending insights",
"12,000",
"1",
"50%",
"6"
]
]
]
}
},
{
"t": "Just effort: do the quick wins",
"s": 1,
"why": "Quick wins help momentum but ignore how much each one matters."
},
{
"t": "Let the team vote",
"s": 0,
"why": "Voting picks what's popular in the room, not what's best for users."
}
]
},
{
"q": "RICE = reach × impact × confidence ÷ effort. What's the order?",
"o": [
{
"t": "Login timeout, e-transfer history, dark mode",
"s": 2,
"why": "Login scores about 12,150, e-transfer 4,800, dark mode 2,500. Cheque deposit is painful but rarer and costly; insights is a low-confidence bet.",
"show": {
"bars": [
"RICE score",
[
[
"Login timeout",
12150,
"12,150"
],
[
"E-transfer history",
4800,
"4,800"
],
[
"Dark mode",
2500,
"2,500"
],
[
"Cheque deposit",
1313,
"1,313"
],
[
"Spending insights",
1000,
"1,000"
]
]
]
}
},
{
"t": "Dark mode, spending insights, login timeout",
"s": 0,
"why": "That's ranking by raw reach. Dark mode reaches the most people but barely changes their day.",
"show": {
"bars": [
"RICE score",
[
[
"Login timeout",
12150,
"12,150"
],
[
"E-transfer history",
4800,
"4,800"
],
[
"Dark mode",
2500,
"2,500"
],
[
"Cheque deposit",
1313,
"1,313"
],
[
"Spending insights",
1000,
"1,000"
]
]
]
}
},
{
"t": "Login timeout, cheque deposit, e-transfer history",
"s": 1,
"why": "Cheque deposit is severe, but rarer and four weeks of work, so it's fourth on RICE. Keep it on your radar.",
"show": {
"bars": [
"RICE score",
[
[
"Login timeout",
12150,
"12,150"
],
[
"E-transfer history",
4800,
"4,800"
],
[
"Dark mode",
2500,
"2,500"
],
[
"Cheque deposit",
1313,
"1,313"
],
[
"Spending insights",
1000,
"1,000"
]
]
]
}
}
]
},
{
"q": "Does that change your top 3?",
"o": [
{
"t": "Partly: login stays first, and cheque deposit moves up with the $35k a month as its impact",
"s": 2,
"why": "RICE starts the debate, it doesn't end it. A hard cost is new impact evidence, so re-score rather than ignore or panic."
},
{
"t": "No, RICE already decided",
"s": 0,
"why": "Treating the score as gospel. New evidence about impact should change the inputs."
},
{
"t": "Drop everything and fix cheque deposit",
"s": 1,
"why": "Overreacting. Login still hits 9,000 people a month with a severe problem."
}
],
"update": "Update: operations says failed cheque deposits send people to branches at $14 a visit, about $35,000 a month."
}
],
"say": "Give your lead the ranked top 3 in 20 seconds, with why.",
"strong": "Login timeout first: severe, 9,000 people a month, two weeks of work, top RICE score. E-transfer history second: quick and broad. Cheque deposit moves up over dark mode because failures cost about $35k a month in branch visits. Dark mode next sprint; spending insights needs research before it earns a slot.",
"path": [
"Theme and count the feedback",
"Gather reach, impact, confidence, effort",
"Rank with RICE, then sanity-check",
"Re-score when real cost evidence lands"
],
"concept": {
"n": "RICE",
"d": "Reach × Impact × Confidence ÷ Effort. A quick way to rank ideas so the loudest or easiest one doesn't win by default. Use it to start the debate, not end it."
}
},
{
"id": "pb2",
"track": "product",
"tag": "Metrics",
"title": "Where the budgeting app leaks",
"mins": 6,
"brief": "Your team's budgeting app gets 20,000 downloads a month, but only 1,800 people are still using it a week later. The head of product asks where you'd focus.",
"moves": [
"q1",
"q16",
"e17"
],
"steps": [
{
"q": "What do you ask for first?",
"o": [
{
"t": "The onboarding funnel, step by step",
"s": 2,
"why": "A funnel shows exactly where people leave. Fix the biggest leak, not the whole journey.",
"show": {
"bars": [
"Onboarding funnel (people)",
[
[
"Downloaded",
20000,
"20,000"
],
[
"Opened the app",
16000,
"16,000"
],
[
"Created an account",
11200,
"11,200"
],
[
"Linked a bank account",
3400,
"3,400"
],
[
"Set a budget",
2600,
"2,600"
],
[
"Active after 7 days",
1800,
"1,800"
]
]
]
}
},
{
"t": "App store reviews",
"s": 1,
"why": "Reviews explain feelings, not where in the journey people drop.",
"show": {
"quote": [
"\"Why does it need my bank password??\"",
"\"Looks nice but too many steps.\""
]
}
},
{
"t": "Ideas for features that keep people",
"s": 0,
"why": "Adding features before you know where people leave usually adds more steps."
}
]
},
{
"q": "Where's the biggest leak?",
"o": [
{
"t": "Linking a bank account: only 30% get through",
"s": 2,
"why": "11,200 down to 3,400. Every other step keeps 70–80%. That's the leak.",
"show": {
"table": [
"Step conversion",
[
"Step",
"Kept"
],
[
[
"Opened the app",
"80%"
],
[
"Created an account",
"70%"
],
[
"Linked a bank account",
"30%"
],
[
"Set a budget",
"76%"
],
[
"Active at day 7",
"69%"
]
]
]
}
},
{
"t": "Download to open: 4,000 people lost",
"s": 1,
"why": "Big in raw numbers, but keeping 80% is normal for app opens. Rates beat raw counts."
},
{
"t": "Day-7 activity: that's the goal metric",
"s": 0,
"why": "That's the outcome. The cause sits earlier in the funnel."
}
]
},
{
"q": "Why would people stop at linking their bank?",
"o": [
{
"t": "Split by where exactly they quit",
"s": 2,
"why": "Diagnose before you design. The pattern tells you whether it's trust, friction or a bug.",
"show": {
"bars": [
"Where people quit bank linking",
[
[
"On the 'enter bank password' screen",
58,
"58%"
],
[
"Bank not in the list",
22,
"22%"
],
[
"Connection error",
14,
"14%"
],
[
"Other",
6,
"6%"
]
]
]
}
},
{
"t": "Survey the people who left",
"s": 1,
"why": "Useful, but slow, and few reply. Look at behaviour first.",
"show": {
"note": "Survey: 6% replied. Top answer: \"didn't feel safe\"."
}
},
{
"t": "Remove bank linking entirely",
"s": 0,
"why": "That's the core of a budgeting app. Removing it guts the product."
}
]
},
{
"q": "What do you recommend?",
"o": [
{
"t": "Fix trust on the password screen (read-only access, bank logos, security note) and test 'skip for now' alongside",
"s": 2,
"why": "58% leave on the password step, which reads as trust. Tackle the biggest cause and test the cheap option too."
},
{
"t": "Ship 'skip for now' and call it done",
"s": 1,
"why": "Cheap and helpful, but leaves the main cause, trust, untouched. Manual users also tend to drift away."
},
{
"t": "Add more banks to the list",
"s": 0,
"why": "That only addresses 22%, and costs more than the trust fix."
}
],
"update": "Update: engineering says a 'skip for now, add transactions by hand' option takes one week."
}
],
"say": "Tell the head of product where to focus, in 30 seconds.",
"strong": "The leak is bank linking: only 30% get through, against 70–80% at every other step. 58% of them quit on the password screen, so it's mostly trust. Fix that screen first (read-only, encrypted, bank logos) and A/B test a 'skip for now' path. If linking goes from 30% to 45%, week-one actives rise by about half.",
"path": [
"Get the funnel",
"Find the worst conversion rate",
"Break down why people quit there",
"Fix the biggest cause, test the cheap option"
],
"concept": {
"n": "Funnel analysis",
"d": "Map each step a user must pass and the % who make it through. Fix the step with the worst conversion rate, not the one with the biggest raw drop."
}
},
{
"id": "pb3",
"track": "product",
"tag": "Metrics",
"title": "Growth that hides a leak",
"mins": 6,
"brief": "A meditation app's monthly active users grew 60% this year, and the CEO wants to double the marketing budget. You're asked to sanity-check it.",
"moves": [
"q18",
"q13",
"v14"
],
"steps": [
{
"q": "What do you look at before saying yes?",
"o": [
{
"t": "Retention by signup cohort",
"s": 2,
"why": "Total users can grow while each new group leaves faster. Cohorts show whether the bucket leaks.",
"show": {
"table": [
"% still active, by signup month",
[
"Cohort",
"Month 1",
"Month 3",
"Month 6"
],
[
[
"January",
"62%",
"41%",
"30%"
],
[
"April",
"58%",
"34%",
"22%"
],
[
"July",
"51%",
"26%",
"–"
],
[
"October",
"44%",
"–",
"–"
]
]
]
}
},
{
"t": "Cost to win each new user",
"s": 1,
"why": "Important, but meaningless until you know how long users stay.",
"show": {
"note": "Cost per new user rose from $8 to $14 this year."
}
},
{
"t": "Total users by quarter",
"s": 0,
"why": "That's the number that already looks good. It hides whether people stick.",
"show": {
"line": [
"Monthly active users (thousands)",
[
"Q1",
"Q2",
"Q3",
"Q4"
],
[
100,
122,
141,
160
],
""
]
}
}
]
},
{
"q": "What do the cohorts tell you?",
"o": [
{
"t": "Each new cohort keeps fewer people: month-1 retention fell from 62% to 44%",
"s": 2,
"why": "Growth comes from pouring in more users who leave faster. Doubling marketing pours faster into a leakier bucket."
},
{
"t": "It's fine, most apps lose people",
"s": 0,
"why": "The level isn't the issue, the trend is. It's worse every quarter."
},
{
"t": "Only the newest cohort looks bad",
"s": 1,
"why": "Look again: it's a steady slide across every cohort, not one bad month."
}
]
},
{
"q": "What could explain the slide?",
"o": [
{
"t": "Check what changed in where new users come from",
"s": 2,
"why": "Retention drops usually come from a different mix of users or a worse first week.",
"show": {
"table": [
"New users by source",
[
"Source",
"Share in Jan",
"Share in Oct",
"Month-1 retention"
],
[
[
"Friend referrals",
"45%",
"20%",
"71%"
],
[
"App store search",
"35%",
"30%",
"60%"
],
[
"Paid social ads",
"20%",
"50%",
"33%"
]
]
]
}
},
{
"t": "Survey why people leave",
"s": 1,
"why": "Useful colour, but slower and biased toward people who answer."
},
{
"t": "Ship more meditation content",
"s": 0,
"why": "A solution before a diagnosis."
}
]
},
{
"q": "What do you tell the CEO?",
"o": [
{
"t": "Don't double ads yet. Shift spend to referrals, fix the first week, revisit when month-1 retention is back above 55%",
"s": 2,
"why": "Ties the call to evidence and gives a clear trigger to revisit."
},
{
"t": "Double it, but monitor retention",
"s": 1,
"why": "Hedging. The data already says the extra money goes to the weakest channel."
},
{
"t": "Cut all marketing",
"s": 0,
"why": "Overcorrecting. Referral and search users stay well."
}
]
}
],
"say": "Give the CEO your answer in 30 seconds.",
"strong": "Not yet. Growth looks great, but every new cohort retains worse: month-1 is down from 62% to 44%. Paid social went from 20% to 50% of signups, and those users keep only 33%. Doubling ads buys more of them. Put the money into referrals and the first-week experience, and revisit when month-1 retention is back above 55%.",
"path": [
"Look at cohorts, not totals",
"Spot the trend across cohorts",
"Find what changed in the user mix",
"Recommend with a trigger to revisit"
],
"concept": {
"n": "Cohort retention",
"d": "Group users by when they joined and track what % are still active over time. Totals can rise while every new group sticks less: a warning sign."
}
},
{
"id": "pb4",
"track": "product",
"tag": "Metrics",
"title": "One number for the whole team",
"mins": 5,
"brief": "You're the first PM at a Toronto grocery delivery startup. The founders track 12 numbers in a weekly deck. They want one number the whole team rallies around.",
"moves": [
"q6",
"e24",
"e11"
],
"steps": [
{
"q": "What do you ask first?",
"o": [
{
"t": "What value customers get when the app works for them",
"s": 2,
"why": "A north star should measure the moment customers get value, so it can't be pumped up by vanity growth.",
"show": {
"quote": [
"Founder: \"People love that it saves them a weekly trip. Our best customers order every week.\""
]
}
},
{
"t": "What investors care about",
"s": 1,
"why": "Revenue matters, but it lags and teams can't move it day to day.",
"show": {
"note": "Investors mostly ask about revenue and repeat rate."
}
},
{
"t": "Which number is growing fastest",
"s": 0,
"why": "Picking the prettiest chart is how you get a vanity metric."
}
]
},
{
"q": "Which candidate is strongest?",
"o": [
{
"t": "Weekly orders delivered on time and complete",
"s": 2,
"why": "Captures the weekly habit and the quality at once, and every team can move it.",
"show": {
"table": [
"Candidates",
[
"Metric",
"Shows value?",
"Teams can move it?",
"Easy to game?"
],
[
[
"App downloads",
"No",
"Marketing only",
"Yes"
],
[
"Monthly revenue",
"Partly",
"Slowly",
"With discounts"
],
[
"Weekly on-time, complete orders",
"Yes",
"Every team",
"Hard"
]
]
]
}
},
{
"t": "Monthly revenue",
"s": 1,
"why": "Real, but lagging, and easy to pump with discounts."
},
{
"t": "App downloads",
"s": 0,
"why": "A classic vanity metric. Says nothing about value."
}
]
},
{
"q": "How do you stop the north star being gamed?",
"o": [
{
"t": "Pair it with guardrails: missing items, cost per delivery, refunds",
"s": 2,
"why": "A north star needs guardrails so you don't grow it by burning money or quality.",
"show": {
"table": [
"Guardrails",
[
"Metric",
"Today",
"Limit"
],
[
[
"Orders with missing items",
"9%",
"Under 3%"
],
[
"Cost per delivery",
"$11.40",
"Under $9"
],
[
"Refund rate",
"4%",
"Under 2%"
]
]
]
}
},
{
"t": "Only count orders with no complaints",
"s": 1,
"why": "Closer, but complaints undercount: many people just quietly leave."
},
{
"t": "Keep it to one number, simpler",
"s": 0,
"why": "Simple, but you'd reward growth even while quality drops."
}
],
"update": "Update: ops points out that 9% of orders arrive with missing items."
}
],
"say": "Pitch your north star to the founders in 20 seconds.",
"strong": "Our north star is weekly orders delivered on time and complete. It measures the weekly habit that keeps customers and the quality that earns it, and every team can move it. We watch three guardrails: missing items under 3%, cost per delivery under $9, refunds under 2%.",
"path": [
"Start from customer value",
"Test candidates: value, movable, hard to game",
"Add guardrails"
],
"concept": {
"n": "North star metric",
"d": "One number that captures the value customers get, that teams can move and that's hard to game. Pair it with a few guardrail metrics."
}
},
{
"id": "pb5",
"track": "product",
"tag": "Experiments",
"title": "The 0.3-point win",
"mins": 5,
"brief": "Your team tested a new checkout button on a ticketing site for one week. The designer is excited: \"Conversion went from 4.0% to 4.3%. Let's ship it!\"",
"moves": [
"q19",
"q16",
"e7"
],
"steps": [
{
"q": "What do you ask first?",
"o": [
{
"t": "How many people were in each group, and whether the gap is significant",
"s": 2,
"why": "A 0.3-point lift can easily be noise in a small sample.",
"show": {
"table": [
"Test results, one week",
[
"Group",
"Visitors",
"Purchases",
"Conversion"
],
[
[
"Old button",
"5,000",
"200",
"4.0%"
],
[
"New button",
"5,000",
"215",
"4.3%"
],
[
"Chance the new one is really better",
"",
"",
"About 77% (usual bar: 95%)"
]
]
]
}
},
{
"t": "What users said about the new button",
"s": 1,
"why": "Comments won't tell you whether a 0.3-point gap is real.",
"show": {
"quote": [
"\"Didn't notice a difference.\"",
"\"Button is easier to see.\""
]
}
},
{
"t": "Ship it, then check",
"s": 0,
"why": "You might be shipping noise and calling it a win."
}
]
},
{
"q": "77% isn't the usual 95% bar. What now?",
"o": [
{
"t": "Work out how many visitors you'd need to detect a lift this small",
"s": 2,
"why": "Sample size tells you whether to keep going or stop.",
"show": {
"note": "To reliably detect 4.0% vs 4.3% you'd need about 70,000 visitors per group: roughly 14 weeks at current traffic."
}
},
{
"t": "Call it: 77% is probably good enough",
"s": 1,
"why": "For a cheap change, maybe, but say plainly that it isn't proven."
},
{
"t": "Run it one more week",
"s": 0,
"why": "Another week gets 10,000 per group, still far short. You'd just be waiting for a lucky result."
}
]
},
{
"q": "What do you recommend?",
"o": [
{
"t": "Ship it as a low-risk change, say the lift is unproven, and save test traffic for bigger bets",
"s": 2,
"why": "A cheap, reversible change can ship, as long as nobody books the 0.3 points as a win. Spend test traffic on changes big enough to measure."
},
{
"t": "Keep testing for 14 weeks",
"s": 1,
"why": "Rigorous, but it ties up your test traffic on a tiny change for a quarter."
},
{
"t": "Ship it and report a 7.5% conversion lift",
"s": 0,
"why": "A relative lift on an unproven result. That's how teams fool themselves."
}
],
"update": "Update: the button is a one-line change and easy to roll back."
}
],
"say": "Explain to the designer why you're not celebrating yet, in 20 seconds, without killing their energy.",
"strong": "Nice idea, and it might be better. But with 5,000 visitors each, the 0.3-point gap is only about 77% likely to be real, not the usual 95%, and proving it would take about 14 weeks. It's cheap and reversible, so let's ship it, not call it a win, and use our test traffic on bigger changes we can actually measure.",
"path": [
"Check sample size and significance",
"Work out the sample you'd need",
"Decide by reversibility, report honestly"
],
"concept": {
"n": "Significance and sample size",
"d": "Small lifts need big samples. Before trusting a test, ask how likely the gap is just noise and how many users you'd need to tell."
}
},
{
"id": "pb6",
"track": "product",
"tag": "Product",
"title": "The $600k feature request",
"mins": 6,
"brief": "You're the PM for a small-business invoicing tool. Sales says the biggest prospect, a 400-location franchise worth $600k a year, will sign only if you build custom multi-location approval workflows within 8 weeks.",
"moves": [
"n2",
"q6",
"c24"
],
"steps": [
{
"q": "What do you ask first?",
"o": [
{
"t": "What problem the workflow is meant to solve",
"s": 2,
"why": "The request is a solution. The underlying need may be simpler.",
"show": {
"quote": [
"Franchise CFO: \"Store managers keep paying invoices head office hasn't approved. It costs us about $2M a year in errors.\""
]
}
},
{
"t": "How long engineering needs",
"s": 1,
"why": "You'll need it, but sizing the wrong thing is waste.",
"show": {
"note": "Engineering estimate: 10–12 weeks for the full custom workflow."
}
},
{
"t": "Say yes, $600k is huge",
"s": 0,
"why": "Committing before you understand the need or the cost."
}
]
},
{
"q": "What else do you need before deciding?",
"o": [
{
"t": "Whether other customers need this, and what it would push off the roadmap",
"s": 2,
"why": "Custom work is fine if it becomes product. If only one client needs it, it's a services project.",
"show": {
"table": [
"Context",
[
"Item",
"Detail"
],
[
[
"Customers with 10+ locations",
"38 (asked for approvals 21 times)"
],
[
"Our revenue today",
"$4.1M a year"
],
[
"Roadmap item it would delay",
"Mobile app, expected +$700k a year"
]
]
]
}
},
{
"t": "What competitors offer",
"s": 1,
"why": "Useful, but it doesn't tell you whether this is worth it for you.",
"show": {
"note": "Two competitors have basic approval rules; none handle multiple locations."
}
},
{
"t": "Ask sales to push the client on price",
"s": 0,
"why": "Negotiating before you know your own costs and options."
}
]
},
{
"q": "What do you propose?",
"o": [
{
"t": "An 8-week version: head-office approval rules for invoices over a limit, built as a feature for all multi-location customers; mobile slips 6 weeks",
"s": 2,
"why": "Solves the real pain, fits their deadline, helps 38 other customers, and names the trade-off."
},
{
"t": "Build the full custom workflow and delay mobile by a quarter",
"s": 1,
"why": "Wins the deal, but over-builds for one client and delays a bigger bet."
},
{
"t": "Decline: we don't do custom work",
"s": 0,
"why": "Principled, but ignores that 38 customers share the need."
}
]
}
],
"say": "Explain your proposal to the head of sales, who wants a straight yes.",
"strong": "We can say yes to what they need, not to everything they asked for. Their pain is unapproved payments costing about $2M a year. In 8 weeks we can ship head-office approval rules that fix that, and 38 other multi-location customers have asked for the same thing. The full custom build would take 12 weeks and delay mobile, worth about $700k a year, by a quarter. So we lead with the 8-week version, and mobile slips 6 weeks.",
"path": [
"Find the need behind the request",
"Check who else needs it and what it displaces",
"Offer the version that solves the need, name the trade-off"
],
"concept": {
"n": "Opportunity cost",
"d": "Every yes on the roadmap is a no to something else. Turn a client's request into the underlying need, check whether others share it, and name what slips."
}
},
{
"id": "pb7",
"track": "product",
"tag": "Product",
"title": "Twelve features, six weeks",
"mins": 5,
"brief": "A credit union wants a 'savings goals' feature (save for a trip, a car) live in 6 weeks for a spring campaign. The wish list has 12 items; engineering can build about 5 weeks of work in that time.",
"moves": [
"e8",
"e13",
"v7"
],
"steps": [
{
"q": "How do you start cutting?",
"o": [
{
"t": "Agree the one outcome the launch must prove",
"s": 2,
"why": "Scope follows the goal. Without one, every feature looks essential.",
"show": {
"note": "Agreed goal: 5,000 members create a goal and make a first deposit within 8 weeks of launch."
}
},
{
"t": "Ask each stakeholder for their top 3",
"s": 1,
"why": "Collects opinions, but you'll get twelve different top 3s."
},
{
"t": "Cut the hardest ones",
"s": 0,
"why": "Effort-first cuts can drop what actually matters."
}
]
},
{
"q": "Which features are must-haves for that outcome?",
"o": [
{
"t": "Map each one to the outcome: create a goal, deposit, see progress",
"s": 2,
"why": "Must-haves are what a member needs to reach the outcome. The rest are should or could.",
"show": {
"table": [
"Wish list against the goal",
[
"Feature",
"Needed for a first deposit?",
"Weeks"
],
[
[
"Create a goal with target and date",
"Yes",
"1"
],
[
"One-tap transfer to the goal",
"Yes",
"1.5"
],
[
"Progress bar",
"Yes",
"0.5"
],
[
"Push reminders",
"Helps",
"1"
],
[
"Round-up savings",
"No",
"2"
],
[
"Shared goals with a partner",
"No",
"2.5"
],
[
"Badges",
"No",
"1"
],
[
"AI savings tips",
"No",
"3"
]
]
]
}
},
{
"t": "Keep what marketing can advertise",
"s": 1,
"why": "Marketable features help the campaign, but not if members can't finish a deposit."
},
{
"t": "Keep AI tips: it's what's new",
"s": 0,
"why": "Novelty, not need. Three weeks for something that doesn't help a first deposit."
}
]
},
{
"q": "How do you respond?",
"o": [
{
"t": "Keep it out of v1, let the ad say 'shared goals coming soon', and add reminders instead",
"s": 2,
"why": "Must-haves plus reminders is 4 weeks, leaving buffer before a fixed date. 'Coming soon' keeps the story."
},
{
"t": "Add it and ask engineering for weekend work",
"s": 1,
"why": "Possible, but it wipes out your buffer on a launch date that can't move."
},
{
"t": "Swap the progress bar for shared goals",
"s": 0,
"why": "Drops a must-have and still runs over."
}
],
"update": "Update: marketing really wants 'shared goals' for the ad: couples saving for a wedding."
}
],
"say": "Tell the sponsor what's in v1 and what isn't, in 20 seconds.",
"strong": "V1 is goal setup, one-tap transfer, a progress bar and reminders: about 4 weeks of work, with buffer before a fixed launch. It's everything a member needs to make a first deposit, which is the campaign's goal. Shared goals, round-ups and AI tips come next, and the ad can tease shared goals as coming soon.",
"path": [
"Agree the outcome",
"Sort features by whether they serve it",
"Protect the buffer, offer a 'coming soon'"
],
"concept": {
"n": "MVP and MoSCoW",
"d": "An MVP is the smallest thing that proves the outcome. Sort features into Must, Should, Could and Won't-have-yet against that outcome."
}
},
{
"id": "pb8",
"track": "product",
"tag": "Pricing",
"title": "Pricing the AI feature",
"mins": 6,
"brief": "You run product for a note-taking app with 200,000 free users and 12,000 paying $8 a month. You've built AI meeting summaries. Each summary costs about 4 cents in model costs. How should you charge for it?",
"moves": [
"s16",
"q15",
"n10"
],
"steps": [
{
"q": "What do you need first?",
"o": [
{
"t": "How much value it creates, and for whom",
"s": 2,
"why": "Price from value, with cost as the floor.",
"show": {
"table": [
"Beta results (2,000 users)",
[
"Segment",
"Summaries a month",
"Said they'd pay"
],
[
[
"Freelancers and consultants",
"30",
"64%"
],
[
"Students",
"12",
"18%"
],
[
"Team managers",
"45",
"71%"
]
]
]
}
},
{
"t": "Competitor prices",
"s": 1,
"why": "A useful anchor, but it tells you their value, not yours.",
"show": {
"note": "Competitors charge $10–$20 a month extra for AI features."
}
},
{
"t": "Our cost, plus a margin",
"s": 0,
"why": "Cost-plus ignores what it's worth. You'd likely underprice."
}
]
},
{
"q": "Where should the feature live?",
"o": [
{
"t": "In paid plans, with a new higher tier for heavy users",
"s": 2,
"why": "Heavy users value it most. A higher tier captures that without punishing current payers.",
"show": {
"table": [
"Proposed plans",
[
"Plan",
"Price",
"AI summaries"
],
[
[
"Free",
"$0",
"3 a month, as a taste"
],
[
"Plus",
"$8",
"20 a month"
],
[
"Pro",
"$16",
"Unlimited"
]
]
]
}
},
{
"t": "Free for everyone, to drive growth",
"s": 1,
"why": "Could drive adoption, but it gets expensive fast across 200,000 free users.",
"show": {
"note": "If free users used it like beta users: about $40k a month in model costs."
}
},
{
"t": "A $3 add-on on any plan",
"s": 0,
"why": "Underprices it for heavy users and adds a confusing extra decision."
}
]
},
{
"q": "Is Pro at $16 safe if someone runs 200 summaries a month?",
"o": [
{
"t": "Yes: 200 × 4 cents is $8, so margin stays; add a fair-use cap for extreme outliers",
"s": 2,
"why": "Know your worst case. Even heavy use leaves margin, and a cap protects you."
},
{
"t": "No, cap Pro at 50 summaries",
"s": 1,
"why": "Safe, but caps annoy your most valuable users when the maths says you're fine."
},
{
"t": "Launch and see",
"s": 0,
"why": "Two minutes of arithmetic avoids a surprise bill."
}
]
}
],
"say": "Present the pricing to your CEO in 30 seconds.",
"strong": "Price from value: managers and consultants use it most, and most of them said they'd pay. Free gets 3 summaries as a taste, Plus at $8 includes 20 a month so current payers feel a gain, and a new Pro at $16 is unlimited. Even 200 summaries a month costs us $8, so Pro stays profitable, with a fair-use cap for outliers.",
"path": [
"Find the value by segment",
"Use tiers to capture heavy users",
"Check the worst-case cost"
],
"concept": {
"n": "Value-based pricing",
"d": "Price on what the product is worth to each segment, with cost only as the floor. Tiers let heavy users pay more for more value."
}
},
{
"id": "sb1",
"track": "strategy",
"tag": "Profitability",
"title": "The coffee chain's missing $1.2M",
"mins": 7,
"brief": "A 60-café Ontario coffee chain saw profit fall from $6M to $4.8M in a year, a 20% drop. The CEO asks why, and what to do.",
"moves": [
"q15",
"v14",
"c1"
],
"steps": [
{
"q": "How do you break it down?",
"o": [
{
"t": "Profit = revenue minus costs. See which side moved",
"s": 2,
"why": "The classic profit tree. Split before you speculate.",
"show": {
"table": [
"Last year vs this year ($M)",
[
"Item",
"Last year",
"This year"
],
[
[
"Revenue",
"60.0",
"61.2"
],
[
"Costs",
"54.0",
"56.4"
],
[
"Profit",
"6.0",
"4.8"
]
]
]
}
},
{
"t": "Look at what competitors are doing",
"s": 1,
"why": "Context, but you don't know yet where the problem is.",
"show": {
"note": "A national chain opened 14 cafés near ours this year."
}
},
{
"t": "Cut costs 10% across the board",
"s": 0,
"why": "A fix before a diagnosis."
}
]
},
{
"q": "Revenue rose 2%, costs rose 4.4%. Where next?",
"o": [
{
"t": "Break costs down by type",
"s": 2,
"why": "Costs drove the drop. Find which line moved.",
"show": {
"bars": [
"Cost change ($M)",
[
[
"Coffee beans",
1.5,
"+1.5"
],
[
"Staff",
0.6,
"+0.6"
],
[
"Rent",
0.2,
"+0.2"
],
[
"Milk and food",
0.1,
"+0.1"
],
[
"Marketing",
0,
"0"
]
]
]
}
},
{
"t": "Break revenue into price and volume",
"s": 1,
"why": "Worth doing later, but costs moved more.",
"show": {
"table": [
"Revenue drivers",
[
"Driver",
"Last year",
"This year"
],
[
[
"Transactions",
"10.0M",
"9.6M"
],
[
"Average ticket",
"$6.00",
"$6.38"
]
]
]
}
},
{
"t": "Dig into the 14 new competitor cafés",
"s": 0,
"why": "Interesting, but the numbers point at costs first."
}
]
},
{
"q": "Beans are up $1.5M. Why?",
"o": [
{
"t": "Split price per kilo from kilos used",
"s": 2,
"why": "Price vs volume again. One is the market, the other is waste or growth.",
"show": {
"table": [
"Coffee beans",
[
"Item",
"Last year",
"This year"
],
[
[
"Kilos bought",
"500,000",
"510,000"
],
[
"Price per kilo",
"$12.00",
"$14.70"
]
]
]
}
},
{
"t": "Check waste in the cafés",
"s": 1,
"why": "Reasonable, but kilos only rose 2%, in line with sales.",
"show": {
"note": "Kilos used rose 2%, in line with drinks sold."
}
},
{
"t": "Switch to a cheaper bean",
"s": 0,
"why": "A fix before you know whether the price jump will last."
}
]
},
{
"q": "What do you recommend?",
"o": [
{
"t": "Lock in bean prices with a 12-month contract, and test local offers near the new rival instead of raising prices again",
"s": 2,
"why": "Fixes the root cause and acts on the second signal in the data: fewer visits after the price rise."
},
{
"t": "Raise prices again to cover beans",
"s": 1,
"why": "Covers the cost, but visits already fell 4% after the last rise."
},
{
"t": "Close the 10 weakest cafés",
"s": 0,
"why": "Nothing in the data points at particular cafés."
}
],
"update": "Update: transactions are down 4% while the average ticket is up 6%. The chain raised prices in the spring."
}
],
"say": "Give the CEO the answer in 30 seconds, answer first.",
"strong": "Profit fell because costs rose faster than revenue, and most of that is coffee beans: price per kilo up 22.5%, adding $1.5M. Lock in prices with a 12-month contract. There's a second warning: visits are down 4% since the spring price rise, probably near the new competitor cafés, so test local offers there rather than raise prices again.",
"path": [
"Split profit into revenue and costs",
"Find the cost line that moved",
"Split it into price and volume",
"Recommend, and flag the second signal"
],
"concept": {
"n": "Profit tree",
"d": "Profit = revenue − costs. Revenue = price × volume; costs split into fixed and variable. Walk down the tree to the branch that moved before suggesting fixes."
}
},
{
"id": "sb2",
"track": "strategy",
"tag": "Market entry",
"title": "Should the grocer sell meal kits?",
"mins": 7,
"brief": "A mid-size Canadian grocery chain (120 stores) is thinking about launching its own meal-kit delivery service. The board wants a go or no-go.",
"moves": [
"q18",
"q4",
"e7"
],
"steps": [
{
"q": "How do you structure it?",
"o": [
{
"t": "Is the market attractive, who competes, what's our edge, do the economics work",
"s": 2,
"why": "A clean market-entry structure: worth it, who's there, can we win, does it pay.",
"show": {
"table": [
"Market snapshot",
[
"Item",
"Value"
],
[
[
"Canadian meal-kit market",
"About $500M a year"
],
[
"Growth",
"Shrinking about 3% a year since 2022"
],
[
"Competition",
"Two players hold about 80%"
],
[
"Customer churn",
"Half cancel within 3 months"
]
]
]
}
},
{
"t": "Survey our shoppers about interest",
"s": 1,
"why": "Useful later, but interest rarely equals buying.",
"show": {
"note": "41% said they'd be interested. Rule of thumb: 5–10% of 'interested' actually buy."
}
},
{
"t": "Copy the market leader",
"s": 0,
"why": "Skips whether to enter at all."
}
]
},
{
"q": "A shrinking market with high churn. What next?",
"o": [
{
"t": "What edge we'd have that the leaders don't",
"s": 2,
"why": "Entering a shrinking, concentrated market only works with a real advantage.",
"show": {
"table": [
"Us vs the leaders",
[
"Factor",
"Us",
"Leaders"
],
[
[
"Fresh food supply chain",
"Strong",
"Built from scratch"
],
[
"Stores for pickup",
"120",
"None"
],
[
"Delivery network",
"None",
"Mature"
],
[
"Brand for meal kits",
"Weak",
"Strong"
]
]
]
}
},
{
"t": "The economics of one box",
"s": 1,
"why": "Necessary, but first see whether there's any reason we'd win.",
"show": {
"note": "Leaders spend about $90 to win each customer; half leave within 3 months."
}
},
{
"t": "How fast we could launch",
"s": 0,
"why": "Speed doesn't matter if the answer is no."
}
]
},
{
"q": "What's the smart move?",
"o": [
{
"t": "No delivery kits. Test 'grab and cook' kits sold in 10 stores, using our supply chain",
"s": 2,
"why": "Plays to our strengths, avoids building delivery into a shrinking market, and is cheap to test."
},
{
"t": "Buy one of the two leaders",
"s": 1,
"why": "Gets delivery and brand fast, but buys into a declining market. Only at a low price."
},
{
"t": "Launch delivery nationally",
"s": 0,
"why": "Enters a shrinking, concentrated market where we lack delivery and brand."
}
],
"update": "Update: the CFO notes that prepared food in stores earns about 35% margins, versus 18% on groceries."
}
],
"say": "Give the board your go or no-go in 30 seconds.",
"strong": "No-go on delivery meal kits. The market is about $500M and shrinking 3% a year, two players hold 80%, half of customers cancel within three months, and we have no delivery network or meal-kit brand. But our fresh supply chain and 120 stores are a real edge, so test in-store grab-and-cook kits in 10 stores, where prepared food earns about 35% margins. Scale if they hit sales targets in three months.",
"path": [
"Market: size, growth, competition",
"Our edge vs the leaders",
"How to enter: build, buy, partner or test small"
],
"concept": {
"n": "Market entry",
"d": "Four questions: is the market attractive, who competes, what's our edge, do the economics work. Then how to enter: build, buy, partner or test small."
}
},
{
"id": "sb3",
"track": "strategy",
"tag": "Pricing",
"title": "The $3 gym price rise",
"mins": 6,
"brief": "A budget gym chain with 300,000 members at $15 a month wants to raise the price to $18. The CFO says it adds $10.8M a year. Is she right?",
"moves": [
"q17",
"q16",
"s16"
],
"steps": [
{
"q": "What's the first thing you question?",
"o": [
{
"t": "How many members would leave at $18",
"s": 2,
"why": "The CFO's maths assumes nobody leaves. Price changes always move volume.",
"show": {
"table": [
"Past price changes",
[
"Case",
"Change",
"Members lost"
],
[
[
"Our 2023 test, 10 regions",
"$12 → $14 (+17%)",
"5%"
],
[
"Rival gym, 2024",
"$15 → $20 (+33%)",
"18%"
]
]
]
}
},
{
"t": "What competitors charge",
"s": 1,
"why": "Good context for where $18 sits, but not how many would leave.",
"show": {
"bars": [
"Monthly price ($)",
[
[
"Us",
15,
"$15"
],
[
"Budget rival A",
15,
"$15"
],
[
"Budget rival B",
20,
"$20"
],
[
"Mid-range gyms",
45,
"$45"
]
]
]
}
},
{
"t": "Whether $18 covers rising costs",
"s": 0,
"why": "Costs don't tell you what members will accept."
}
]
},
{
"q": "Past tests suggest about 6% would leave. Still worth it?",
"o": [
{
"t": "Yes: 282,000 at $18 beats 300,000 at $15",
"s": 2,
"why": "Revenue goes from $54M to about $60.9M: +$6.9M, not +$10.8M. Still worth it, but smaller.",
"show": {
"table": [
"Revenue maths",
[
"Scenario",
"Members",
"Price",
"Revenue a year"
],
[
[
"Today",
"300,000",
"$15",
"$54.0M"
],
[
"$18, 6% leave",
"282,000",
"$18",
"$60.9M"
],
[
"CFO's view",
"300,000",
"$18",
"$64.8M"
]
]
]
}
},
{
"t": "Only if fewer than about 17% leave",
"s": 1,
"why": "Right instinct: that's the break-even. Now say what's likely.",
"show": {
"note": "Break-even: revenue only falls if more than about 17% of members leave."
}
},
{
"t": "No, losing members is always bad",
"s": 0,
"why": "The numbers say otherwise: revenue still rises by about $6.9M."
}
]
},
{
"q": "How do you roll it out?",
"o": [
{
"t": "$18 for new members now; existing members stay at $15 for a year, then move",
"s": 2,
"why": "Protects the at-risk group, tests real demand on new sign-ups, and still captures most of the upside."
},
{
"t": "Raise it for everyone at once",
"s": 1,
"why": "Fastest money, but hits the cancel-prone new members hardest."
},
{
"t": "Add a $3 premium tier with towels instead",
"s": 0,
"why": "Changes the question. Maybe later, but it doesn't answer this one."
}
],
"update": "Update: members who joined in the last 6 months cancel at twice the rate of long-time members."
}
],
"say": "Correct the CFO's number politely and give your recommendation.",
"strong": "The increase is worth doing, but it's closer to $6.9M than $10.8M, because past tests say about 6% of members leave after a rise like this. We'd only lose money if more than about 17% left. Roll it out to new members first and move existing members after a year, since newer members cancel twice as often.",
"path": [
"Question the 'nobody leaves' assumption",
"Rerun the maths with realistic losses and find break-even",
"Roll out to protect the riskiest group"
],
"concept": {
"n": "Price elasticity",
"d": "How much demand moves when price moves. Never assume volume stays flat: find the break-even point where lost customers cancel out the higher price."
}
},
{
"id": "sb4",
"track": "strategy",
"tag": "M&A",
"title": "Buy the bookkeeping startup?",
"mins": 7,
"brief": "A Canadian payments company that processes card payments for 40,000 small businesses can buy a bookkeeping software startup for $120M. The startup has $12M in revenue and isn't profitable. Should it buy?",
"moves": [
"q4",
"n1",
"q19"
],
"steps": [
{
"q": "Where do you start?",
"o": [
{
"t": "Why buy at all, and could we build or partner instead?",
"s": 2,
"why": "Start with the logic. Many deals fail because the 'why' is fuzzy.",
"show": {
"quote": [
"CEO: \"Our merchants leave for rivals that bundle payments and bookkeeping. Churn is 14% a year.\""
]
}
},
{
"t": "Is $120M fair for $12M of revenue?",
"s": 1,
"why": "Price matters, but before the why it's just a number.",
"show": {
"note": "Similar software companies sell for 6–10× revenue: $72M–$120M."
}
},
{
"t": "How fast we can close",
"s": 0,
"why": "Speed before deciding whether to do it at all."
}
]
},
{
"q": "What would justify the price?",
"o": [
{
"t": "Specific synergies, sized, with how sure we are",
"s": 2,
"why": "Synergies must be specific and sized. Cost savings are more reliable than revenue hopes.",
"show": {
"table": [
"Synergies by year 3 ($M a year)",
[
"Synergy",
"Estimate",
"Confidence"
],
[
[
"Sell bookkeeping to our merchants (10% at $50 a month)",
"2.4",
"Medium"
],
[
"Churn falls from 14% to 11% (about $2,500 revenue per merchant)",
"3.0",
"Medium"
],
[
"Shared support and hosting",
"3.0",
"High"
],
[
"Startup's customers move to our payments",
"1.5",
"Low"
],
[
"Total",
"9.9",
""
]
]
]
}
},
{
"t": "Count only cost savings",
"s": 1,
"why": "Conservative, but it ignores the main reason for the deal: churn."
},
{
"t": "Assume synergies will be big",
"s": 0,
"why": "Optimism is the most common way deals destroy value."
}
]
},
{
"q": "What do you recommend?",
"o": [
{
"t": "Partner now to prove bundling cuts churn; revisit buying, at a lower price, if it does",
"s": 2,
"why": "Tests the core belief cheaply and fast before betting $120M, and keeps the option to buy."
},
{
"t": "Buy at $120M: top of the range, but strategic",
"s": 1,
"why": "Defensible, but you'd pay top price before proving the churn effect."
},
{
"t": "Walk away completely",
"s": 0,
"why": "Ignores a real churn problem and a cheap way to test the fix."
}
],
"update": "Update: a bank partner offers a white-label bookkeeping tool you could bundle for $8 per merchant a month, live in 4 months."
}
],
"say": "Give the CEO your recommendation in 30 seconds.",
"strong": "Not at $120M yet. The logic is real: merchants leave for rivals that bundle bookkeeping, and churn is 14%. But the synergies we can size add up to about $10M a year by year three, mostly uncertain, and $120M is the top of the price range. Bundle the partner tool within 4 months to prove that bundling cuts churn. If it does, go back to the startup with a lower offer, or keep the partnership.",
"path": [
"Start with why buy, and the alternatives",
"Size synergies honestly",
"Test the core belief cheaply before paying"
],
"concept": {
"n": "M&A basics",
"d": "Ask why buy and whether you could build or partner, size synergies conservatively (costs before revenue), then compare the price with what it's worth to you."
}
},
{
"id": "sb5",
"track": "strategy",
"tag": "Growth",
"title": "A ski hill in summer",
"mins": 7,
"brief": "A ski resort two hours north of Toronto makes $40M a year, almost all of it December to March. The owners want $52M within three years: 30% growth.",
"moves": [
"q2",
"q8",
"e11"
],
"steps": [
{
"q": "How do you structure growth?",
"o": [
{
"t": "The growth levers: more visitors, more spend per visit, more visits, new seasons or products",
"s": 2,
"why": "A complete list of levers stops you jumping to one idea.",
"show": {
"table": [
"Revenue today ($M)",
[
"Stream",
"Revenue"
],
[
[
"Lift tickets and passes",
"22"
],
[
"Food and drink",
"7"
],
[
"Lessons and rentals",
"6"
],
[
"Lodging",
"4"
],
[
"Summer (hiking, weddings)",
"1"
]
]
]
}
},
{
"t": "Raise lift prices 30%",
"s": 1,
"why": "A real lever, but one of several, and risky alone.",
"show": {
"note": "Lift prices are already 10% above the nearest rival."
}
},
{
"t": "Build a water park",
"s": 0,
"why": "One idea, no structure."
}
]
},
{
"q": "Which lever looks most promising?",
"o": [
{
"t": "Summer: the mountain sits nearly empty 8 months a year",
"s": 2,
"why": "The biggest idle asset. Summer brings $1M today; peers make far more.",
"show": {
"bars": [
"Summer revenue at similar resorts ($M)",
[
[
"Us",
1,
"$1M"
],
[
"Resort in Quebec",
9,
"$9M"
],
[
"Resort in Vermont",
14,
"$14M"
]
]
]
}
},
{
"t": "Food and drink spend per skier",
"s": 1,
"why": "Can grow, but it's a smaller pool.",
"show": {
"note": "Skiers spend $18 on food on average; peers average $24."
}
},
{
"t": "More winter visitors",
"s": 0,
"why": "Weekends are already at capacity.",
"show": {
"note": "Weekend lift lines average 25 minutes."
}
}
]
},
{
"q": "Build the plan to $52M. What's the mix?",
"o": [
{
"t": "Bike park and summer events, midweek passes, food upgrades, a small peak-day price rise",
"s": 2,
"why": "Gets to about $12M across several levers, so no single bet carries the plan.",
"show": {
"table": [
"Path to $52M by year 3",
[
"Lever",
"$M a year"
],
[
[
"Bike park and summer events",
"5.0"
],
[
"Midweek passes and school groups",
"3.0"
],
[
"Food and drink upgrade",
"2.5"
],
[
"Peak-day price rise",
"1.5"
],
[
"Total",
"12.0"
]
]
]
}
},
{
"t": "All in on summer: three new attractions",
"s": 1,
"why": "Big upside, but concentrated risk and heavy capital."
},
{
"t": "Raise lift prices 30%",
"s": 0,
"why": "Already above rivals. You'd likely lose skiers."
}
],
"update": "Update: a mountain-bike park costs $6M to build; peers make about $5M a year from bikes and summer events within 3 years."
}
],
"say": "Pitch the growth plan to the owners in 30 seconds.",
"strong": "We get to $52M by using the mountain when it's empty. A $6M bike park plus summer events should bring about $5M, in line with peers. Midweek passes and school groups fill quiet winter days, about $3M. Better food lifts spend from $18 toward peers' $24, about $2.5M. A small peak-day price rise adds $1.5M. No single bet carries the plan.",
"path": [
"List every growth lever",
"Find the biggest idle asset",
"Build a mix that adds up"
],
"concept": {
"n": "Growth levers",
"d": "Revenue grows from more customers, more spend per customer, more frequent visits, or new products and seasons. List them all, size each, then build a mix."
}
},
{
"id": "sb6",
"track": "strategy",
"tag": "Market sizing",
"title": "EV chargers in condo garages",
"mins": 5,
"brief": "A startup wants to install EV chargers in Toronto condo parking garages. An investor asks: how big is this market in Toronto?",
"moves": [
"q15",
"q18",
"v10"
],
"steps": [
{
"q": "How do you approach it?",
"o": [
{
"t": "Bottom-up: buildings × parking spots × share needing chargers × price",
"s": 2,
"why": "Bottom-up is easier to defend than a percentage of a big number.",
"show": {
"table": [
"Inputs",
[
"Input",
"Estimate"
],
[
[
"Condo buildings in Toronto",
"About 2,500"
],
[
"Parking spots per building",
"About 200"
],
[
"Share of cars electric by 2030",
"About 25%"
],
[
"Installed price per charger",
"$3,000"
]
]
]
}
},
{
"t": "Top-down: Canadian charger market × Toronto's share",
"s": 1,
"why": "A good cross-check, but the share is hard to defend.",
"show": {
"note": "Canadian home and condo charger market: roughly $600M a year."
}
},
{
"t": "Search for a market report",
"s": 0,
"why": "The investor wants to see how you think."
}
]
},
{
"q": "Do the maths: 2,500 × 200 × 25% × $3,000.",
"o": [
{
"t": "About $375M of installs",
"s": 2,
"why": "500,000 spots, 125,000 needing chargers, at $3,000 each.",
"show": {
"note": "500,000 spots × 25% = 125,000 chargers × $3,000 = $375M."
}
},
{
"t": "About $3.75B",
"s": 0,
"why": "Off by 10×. A quarter of 500,000 spots is 125,000 chargers."
},
{
"t": "About $37.5M",
"s": 0,
"why": "Off by 10×. 125,000 chargers at $3,000 each is $375M."
}
]
},
{
"q": "How do you answer?",
"o": [
{
"t": "It's one-time, built over about 5 years, so about $75M a year; plus recurring revenue from a $20 monthly service, about $30M a year at scale",
"s": 2,
"why": "Separating one-time from recurring is exactly what investors want, and recurring is what they value."
},
{
"t": "Say you'll refine the numbers later",
"s": 1,
"why": "Honest, but you can split one-time and recurring in seconds."
},
{
"t": "It's $375M a year",
"s": 0,
"why": "Wrong: it's a one-time install base built up over years."
}
],
"update": "Update: the investor asks, \"Is that per year? And how do you make money after the install?\""
}
],
"say": "Give the investor your sizing in 30 seconds, with your biggest assumption.",
"strong": "About 500,000 condo parking spots in Toronto. If a quarter of cars are electric by 2030, that's 125,000 chargers at about $3,000 each: roughly $375M of installs over about five years, or $75M a year. The better business is recurring: a $20 monthly service per charger is $30M a year at scale. The assumption I'd test first is the 25% EV share.",
"path": [
"Build it bottom-up",
"Do the arithmetic out loud",
"Split one-time from recurring, name your key assumption"
],
"concept": {
"n": "Market sizing",
"d": "Build it bottom-up from units you can defend (buildings, spots, adoption, price), cross-check top-down, and separate one-time from recurring revenue."
}
},
{
"id": "sb7",
"track": "strategy",
"tag": "Competition",
"title": "The 4% savings rival",
"mins": 6,
"brief": "A new digital bank is offering 4.0% on savings. Your bank pays 1.5%. In two months, $800M has left your savings accounts. The head of deposits asks how to respond.",
"moves": [
"q16",
"q17",
"v14"
],
"steps": [
{
"q": "What do you check first?",
"o": [
{
"t": "Who is leaving, and what they're worth to us",
"s": 2,
"why": "Respond to the customers who matter, not to the headline.",
"show": {
"table": [
"Who's leaving",
[
"Segment",
"Share of outflow",
"Also hold other products with us"
],
[
[
"Savings-only rate chasers",
"70%",
"15%"
],
[
"Everyday banking customers",
"20%",
"90%"
],
[
"Wealthy clients",
"10%",
"95%"
]
]
]
}
},
{
"t": "Whether the rival can afford 4% for long",
"s": 1,
"why": "Good question. Promotional rates often end.",
"show": {
"note": "The rival's 4% is a 6-month promo, funded by venture capital."
}
},
{
"t": "Match 4% for everyone",
"s": 0,
"why": "Expensive: repricing all savings to stop a slice of it."
}
]
},
{
"q": "What would matching cost?",
"o": [
{
"t": "Model it: 2.5 points on all $20B of savings is about $500M a year",
"s": 2,
"why": "Compare the cost with what you're protecting.",
"show": {
"table": [
"Options, cost a year",
[
"Option",
"Cost",
"Protects"
],
[
[
"Match 4% for everyone",
"$500M",
"All $20B"
],
[
"Bonus rate for customers with 2+ products",
"$60M",
"Loyal, profitable customers"
],
[
"Match for 6 months",
"$250M",
"Everyone, briefly"
]
]
]
}
},
{
"t": "Work out the cost later",
"s": 1,
"why": "The cost is the decision."
},
{
"t": "Ignore cost, losing customers is worse",
"s": 0,
"why": "You'd spend $500M to keep deposits that are mostly unprofitable relationships."
}
]
},
{
"q": "What's your response?",
"o": [
{
"t": "Don't match. Give multi-product customers a bonus rate, and let pure rate chasers go",
"s": 2,
"why": "Protects profitable relationships for about $60M instead of $500M, and the rival's promo ends in 6 months."
},
{
"t": "Match for 6 months",
"s": 1,
"why": "Stops the bleeding, but costs about $250M and teaches customers to chase rates."
},
{
"t": "Launch our own digital bank",
"s": 0,
"why": "A multi-year bet that does nothing for the next two months."
}
]
}
],
"say": "Give the head of deposits your answer in 30 seconds.",
"strong": "Don't match. 70% of the money leaving comes from savings-only rate chasers who rarely hold other products with us. Matching for everyone would cost about $500M a year. Give a bonus rate to customers with two or more products, around $60M a year, and keep watching: the rival's 4% is a 6-month promo.",
"path": [
"Segment who's leaving",
"Cost the responses",
"Defend the profitable customers"
],
"concept": {
"n": "Competitive response",
"d": "Before reacting to a rival, ask who's actually leaving, what they're worth, and what responding costs. Defend profitable customers, not the whole market."
}
},
{
"id": "sb8",
"track": "strategy",
"tag": "Operations",
"title": "Clinic waits doubled",
"mins": 6,
"brief": "A walk-in clinic network's average wait went from 45 to 90 minutes in six months, though patient numbers rose only 10%. The operator asks you to cut waits without hiring more doctors.",
"moves": [
"e17",
"q1",
"v14"
],
"steps": [
{
"q": "What do you ask for first?",
"o": [
{
"t": "Time spent at each step of a visit",
"s": 2,
"why": "Waits come from the slowest step. Map the flow first.",
"show": {
"bars": [
"Minutes per patient, by step",
[
[
"Check-in",
4,
"4"
],
[
"Nurse triage",
6,
"6"
],
[
"Waiting for a doctor",
68,
"68"
],
[
"Doctor visit",
9,
"9"
],
[
"Checkout",
3,
"3"
]
]
]
}
},
{
"t": "Patient satisfaction scores",
"s": 1,
"why": "Confirms people are unhappy, not why.",
"show": {
"note": "Satisfaction fell from 4.2 to 3.1 out of 5."
}
},
{
"t": "Add chairs to the waiting room",
"s": 0,
"why": "Makes waiting more comfortable, not shorter."
}
]
},
{
"q": "Doctors are the bottleneck. Why did waits double with only 10% more patients?",
"o": [
{
"t": "Check what doctors spend their shifts on",
"s": 2,
"why": "If demand barely moved, something is eating doctor time.",
"show": {
"table": [
"Doctor time per 8-hour shift",
[
"Activity",
"6 months ago",
"Now"
],
[
[
"Seeing patients",
"6.5 h",
"5.0 h"
],
[
"New electronic records system",
"0.5 h",
"2.0 h"
],
[
"Other admin",
"1.0 h",
"1.0 h"
]
]
]
}
},
{
"t": "Check whether patients got sicker",
"s": 1,
"why": "Possible, but visit length didn't change.",
"show": {
"note": "Average doctor visit: 9 minutes, same as before."
}
},
{
"t": "Ask doctors to work faster",
"s": 0,
"why": "Pressure without understanding the cause."
}
]
},
{
"q": "What do you recommend?",
"o": [
{
"t": "Add scribes to give doctors back about 1.5 hours a shift, and route simple visits to nurses",
"s": 2,
"why": "Attacks the bottleneck, doctor time, with two levers and no new doctors."
},
{
"t": "Extend clinic hours",
"s": 1,
"why": "Adds capacity, but stretches the same overloaded doctors."
},
{
"t": "Switch to booked appointments",
"s": 0,
"why": "Moves the queue online without adding capacity."
}
],
"update": "Update: a scribe (an assistant who types notes) costs $55,000 a year per clinic, and nurses can handle about a third of visits, like prescription renewals."
}
],
"say": "Explain the cause and the fix to the operator in 30 seconds.",
"strong": "Waits doubled because doctors lost capacity, not because demand jumped. The new records system takes 2 hours a shift instead of 30 minutes, so patient time fell from 6.5 to 5 hours, about 23% less, while patients rose 10%. When the bottleneck runs near full, small changes double waits. Add scribes to give doctors back 1.5 hours a shift, and send simple visits like renewals to nurses.",
"path": [
"Map the flow and find the slowest step",
"Ask what's eating capacity there",
"Free the bottleneck"
],
"concept": {
"n": "Bottlenecks",
"d": "A process moves only as fast as its slowest step. Find it, free it, and remember that waits grow sharply once a step runs close to full capacity."
}
},
{
"id": "w3",
"track": "strategy",
"tag": "Profitability",
"title": "Fix or cut the Sudbury route?",
"mins": 30,
"brief": "A regional airline's Toronto–Sudbury route lost $3.2M last year after years of profit. The CEO wants to know whether to fix it or cut it.",
"moves": [
"q15",
"v7",
"c2"
],
"steps": [
{
"q": "Structure the problem.",
"o": [
{
"t": "Profit tree: revenue (passengers × fare) minus costs",
"s": 2,
"why": "Split before you guess.",
"show": {
"table": [
"Route P&L ($M)",
[
"Item",
"2 years ago",
"Last year"
],
[
[
"Revenue",
"24.0",
"20.8"
],
[
"Costs",
"22.5",
"24.0"
],
[
"Profit",
"1.5",
"−3.2"
]
]
]
}
},
{
"t": "Compare with the airline's other routes",
"s": 1,
"why": "Useful context, but doesn't explain this route.",
"show": {
"note": "Other routes are flat to slightly up."
}
},
{
"t": "Ask why customers stopped flying",
"s": 0,
"why": "Jumps to one branch before you know which side moved."
}
]
},
{
"q": "Both sides got worse. Where first?",
"o": [
{
"t": "Revenue: split passengers and average fare",
"s": 2,
"why": "Revenue fell $3.2M, more than costs rose. Start with the bigger move.",
"show": {
"table": [
"Revenue drivers",
[
"Driver",
"2 years ago",
"Last year"
],
[
[
"Passengers",
"160,000",
"148,000"
],
[
"Average fare",
"$150",
"$140.50"
]
]
]
}
},
{
"t": "Costs: split by type",
"s": 1,
"why": "Costs rose $1.5M, worth a look, but revenue moved more.",
"show": {
"bars": [
"Cost change ($M)",
[
[
"Fuel",
0.9,
"+0.9"
],
[
"Crew",
0.4,
"+0.4"
],
[
"Airport fees",
0.2,
"+0.2"
],
[
"Maintenance",
0,
"0"
]
]
]
}
},
{
"t": "Cut the number of flights",
"s": 0,
"why": "A fix before a diagnosis."
}
]
},
{
"q": "Passengers are down 7.5% and fares 6%. What do you look at?",
"o": [
{
"t": "Passengers and fares by type of traveller",
"s": 2,
"why": "A rival rarely takes everyone. Find who moved.",
"show": {
"table": [
"By traveller type",
[
"Type",
"Passengers 2 yrs ago",
"Last year",
"Average fare last year"
],
[
[
"Business (mining, government)",
"90,000",
"92,000",
"$170"
],
[
"Leisure and family",
"70,000",
"56,000",
"$92"
]
]
]
}
},
{
"t": "How the rival's costs compare",
"s": 1,
"why": "Important for what's possible later.",
"show": {
"note": "The rival flies a larger, newer plane: about 25% lower cost per seat."
}
},
{
"t": "Match the rival's $99 fares",
"s": 0,
"why": "A fare war with a rival whose cost per seat is 25% lower."
}
],
"update": "Update: a low-cost airline started flying the same route 14 months ago, with fares from $99."
},
{
"q": "Business travel held up; leisure left. What options do you lay out?",
"o": [
{
"t": "Fewer flights timed for business, a basic fare for spare seats, or exit, each with the numbers",
"s": 2,
"why": "Laying out sized options lets the CEO see the trade-offs.",
"show": {
"table": [
"Options: route profit a year ($M)",
[
"Option",
"Route profit"
],
[
[
"Today",
"−3.2"
],
[
"Cut from 6 to 4 daily flights at business times",
"+0.3"
],
[
"Basic $109 fare only",
"−1.0"
],
[
"Fewer flights plus basic fare on spare seats",
"+1.4"
],
[
"Exit (shared costs of $3M stay)",
"−3.0"
]
]
]
}
},
{
"t": "Just stay or exit",
"s": 1,
"why": "Too narrow. There are better middle options."
},
{
"t": "Ask the CEO what she prefers",
"s": 0,
"why": "She asked you for a view."
}
]
},
{
"q": "What's your recommendation?",
"o": [
{
"t": "Fix it: 4 daily flights timed for business travellers, spare seats at a basic fare, review in 6 months",
"s": 2,
"why": "Keeps the profitable segment, cuts cost where leisure left, and stays competitive on spare seats. Exiting still leaves $3M of shared costs."
},
{
"t": "Exit the route",
"s": 1,
"why": "Simple, but shared costs stay, and you hand loyal business travellers to the rival."
},
{
"t": "Match $99 fares everywhere",
"s": 0,
"why": "A fare war you'd lose against a 25% cost gap."
}
]
}
],
"say": "Present to the CEO in 60 seconds: answer, why, risks, next step.",
"strong": "Fix it, don't cut it. The route went from +$1.5M to −$3.2M because a low-cost rival took leisure travellers (down 20%) and fuel rose $0.9M. Business travellers, paying $170 on average, stayed. Cut from 6 to 4 daily flights timed for them and sell spare seats with a $109 basic fare, which brings the route back to about +$1.4M. Exiting would still leave $3M of shared costs. The risk is the rival targeting business times next, so review in 6 months.",
"path": [
"Profit tree",
"Start with the bigger move: revenue",
"Segment travellers",
"Lay out sized options",
"Recommend with a review point"
],
"concept": {
"n": "Segment the profit problem",
"d": "When revenue falls, split it by customer segment. Segments often have different stories, and the fix can keep the profitable one while cutting cost for the rest."
},
"weekend": true
},
{
"id": "w4",
"track": "product",
"tag": "Product design",
"title": "Design for first-time investors",
"mins": 30,
"brief": "Your bank wants to win Canadians aged 22–30 who have never invested. Design a product for them: who it's for, what it does first, and how you'd know it's working.",
"moves": [
"q6",
"q10",
"e8",
"e24"
],
"steps": [
{
"q": "Where do you start?",
"o": [
{
"t": "Split the users into segments and pick one",
"s": 2,
"why": "You can't design for everyone aged 22–30. Segments have different blockers.",
"show": {
"table": [
"Who are 22–30 non-investors?",
[
"Segment",
"Share",
"Main blocker"
],
[
[
"New grads with debt",
"35%",
"Paying off loans first"
],
[
"Savers with cash sitting idle",
"30%",
"Scared of losing it, don't know where to start"
],
[
"Gig or variable income",
"20%",
"Income too unpredictable"
],
[
"Newcomers to Canada",
"15%",
"Don't know TFSA, FHSA, RRSP"
]
]
]
}
},
{
"t": "Look at what competitors offer",
"s": 1,
"why": "Useful context, but it doesn't tell you who to serve.",
"show": {
"note": "Most investing apps target people who already invest."
}
},
{
"t": "Brainstorm features",
"s": 0,
"why": "Features before you know the user."
}
]
},
{
"q": "Which segment do you pick?",
"o": [
{
"t": "Savers with idle cash: real pain, money ready, clearest win",
"s": 2,
"why": "They have money and motivation. The blocker is confidence, which a product can fix.",
"show": {
"quote": [
"\"I have $8,000 in chequing earning nothing. I just don't want to mess it up.\"",
"\"Every app assumes I know what an ETF is.\""
]
}
},
{
"t": "New grads with debt",
"s": 1,
"why": "A big group, but the right advice is often 'pay the debt first'."
},
{
"t": "All of them",
"s": 0,
"why": "Designing for everyone builds for no one."
}
]
},
{
"q": "What are their biggest pain points?",
"o": [
{
"t": "Rank them by how often they come up in research",
"s": 2,
"why": "Evidence, not your own experience.",
"show": {
"bars": [
"Pain points (% of 40 interviews)",
[
[
"Fear of losing money",
78,
"78%"
],
[
"Don't know which account (TFSA, FHSA, RRSP)",
65,
"65%"
],
[
"Too much jargon",
60,
"60%"
],
[
"Don't know how much to invest",
45,
"45%"
],
[
"Fees unclear",
30,
"30%"
]
]
]
}
},
{
"t": "Ask the marketing team",
"s": 1,
"why": "They know messaging, not necessarily the pain."
},
{
"t": "Go with your own experience",
"s": 0,
"why": "You're not the user."
}
]
},
{
"q": "Design the first version.",
"o": [
{
"t": "A 3-minute guided start: 4 questions, a recommended account and simple portfolio, an honest 'bad year' range, start with $50",
"s": 2,
"why": "Hits the top three pains: fear, which account, jargon. A small start lowers the stakes."
},
{
"t": "An investing course first",
"s": 1,
"why": "Addresses jargon, but learning isn't starting. Most people stop before acting."
},
{
"t": "A full trading app with charts",
"s": 0,
"why": "Built for experienced investors, the opposite of this user."
}
]
},
{
"q": "How do you measure success?",
"o": [
{
"t": "North star: new investors still contributing monthly at day 90; watch drop-off in the suitability questions",
"s": 2,
"why": "Measures the habit, not sign-ups, and tracks the step compliance added.",
"show": {
"table": [
"Metrics",
[
"Type",
"Metric",
"Target"
],
[
[
"North star",
"New investors with a monthly contribution at day 90",
"40%"
],
[
"Funnel",
"Finish the guided start, including suitability",
"60%"
],
[
"Guardrail",
"Sell everything in the first downturn",
"Under 10%"
]
]
]
}
},
{
"t": "Accounts opened",
"s": 1,
"why": "Better than downloads, but many open and never fund."
},
{
"t": "App downloads",
"s": 0,
"why": "A vanity metric."
}
],
"update": "Update: compliance says any recommendation needs a suitability check (a risk questionnaire)."
}
],
"say": "Pitch your product in 60 seconds: user, problem, solution, metric.",
"strong": "For 22–30-year-olds with savings sitting in chequing who've never invested. Their blocker is fear and confusion, not money: 78% fear losing it and 65% don't know which account to use. 'First $50' is a three-minute guided start: four questions, with the suitability check in plain words, then a recommended account and a simple portfolio, an honest look at a bad year, and a $50 start. Success means 40% still contribute monthly at day 90, with fewer than 10% selling in the first downturn.",
"path": [
"Segment and pick one user",
"Rank pains by evidence",
"Design the smallest fix for the top pains",
"Measure the habit, with guardrails"
],
"concept": {
"n": "Product design case",
"d": "User → pain points → prioritise → solution → metric. Pick one segment, rank pains by evidence, design the smallest thing that fixes the top ones, and measure the habit you want."
},
"weekend": true
},
{
"id": "w5",
"track": "strategy",
"tag": "Market entry",
"title": "Telecom into home security",
"mins": 30,
"brief": "A Canadian telecom with 3 million home internet customers is considering launching smart home security (cameras, alarms, monitoring). The board wants a recommendation: enter or not, and how.",
"moves": [
"q4",
"e7",
"n1",
"c2"
],
"steps": [
{
"q": "How do you structure it?",
"o": [
{
"t": "Market, competition, our edge, economics, then how to enter",
"s": 2,
"why": "The full market-entry structure.",
"show": {
"table": [
"Market",
[
"Item",
"Value"
],
[
[
"Canadian home security market",
"About $2.2B a year"
],
[
"Growth",
"About 6% a year"
],
[
"Homes with monitored security",
"About 20%"
],
[
"Largest player's share",
"About 35%"
]
]
]
}
},
{
"t": "Survey our customers",
"s": 1,
"why": "Useful, but interest isn't buying.",
"show": {
"note": "28% of our internet customers say they're interested."
}
},
{
"t": "Pick a camera supplier",
"s": 0,
"why": "Execution before the decision."
}
]
},
{
"q": "What's our edge?",
"o": [
{
"t": "List the assets we already have that matter for security",
"s": 2,
"why": "An edge is something rivals can't copy fast.",
"show": {
"table": [
"Our assets",
[
"Asset",
"Why it matters"
],
[
[
"3M internet homes",
"A ready audience"
],
[
"2,000 technicians in homes daily",
"Cheap installs"
],
[
"Monthly billing",
"Easy add-on"
],
[
"Bundles",
"Customers stay longer"
]
]
]
}
},
{
"t": "Lower prices",
"s": 1,
"why": "Possible, but easy to copy."
},
{
"t": "Better cameras",
"s": 0,
"why": "Hardware is a commodity."
}
]
},
{
"q": "Do the economics work?",
"o": [
{
"t": "Unit economics per customer: price, running cost, upfront cost, how long they stay",
"s": 2,
"why": "Lifetime profit per customer tells you whether growth creates value.",
"show": {
"table": [
"Per customer",
[
"Item",
"Value"
],
[
[
"Price",
"$35 a month"
],
[
"Monitoring and support",
"$12 a month"
],
[
"Equipment and install",
"$450 once"
],
[
"Average stay, bundled",
"5 years"
],
[
"Average stay, on its own",
"3 years"
],
[
"Lifetime profit, bundled / on its own",
"About $930 / $380"
]
]
]
}
},
{
"t": "Total revenue if 5% sign up",
"s": 1,
"why": "A nice headline, but it says nothing about profit.",
"show": {
"note": "5% of our base: 150,000 × $35 × 12 = $63M a year."
}
},
{
"t": "Skip it, strategic fit is enough",
"s": 0,
"why": "Fit without economics is a hobby."
}
]
},
{
"q": "Build, buy or partner?",
"o": [
{
"t": "Compare all three on cost, time and control",
"s": 2,
"why": "Lay the options side by side before picking.",
"show": {
"table": [
"Ways in",
[
"Option",
"Cost",
"Time to launch",
"Control"
],
[
[
"Build",
"About $150M",
"18–24 months",
"Full"
],
[
"Buy the security firm",
"About $900M",
"Immediate",
"Full"
],
[
"Partner (white-label monitoring)",
"About $20M",
"6 months",
"Shared margin"
]
]
]
}
},
{
"t": "Buy: fastest scale",
"s": 1,
"why": "Fast, but a big bet before proving our customers will buy."
},
{
"t": "Build: keep it all",
"s": 1,
"why": "Full control, but two years late into a growing market."
}
],
"update": "Update: a security company with 400,000 monitored customers is for sale for about $900M."
},
{
"q": "What's your recommendation?",
"o": [
{
"t": "Enter through a partner, sell it as a bundle to our internet customers, decide on buying after a year",
"s": 2,
"why": "Uses our real edge, bundled customers are worth more, little capital, and the buy option stays open."
},
{
"t": "Buy the firm for $900M",
"s": 1,
"why": "Fast, but a huge bet before proof."
},
{
"t": "Don't enter",
"s": 0,
"why": "Ignores a growing market where we have real advantages."
}
]
}
],
"say": "Give the board your recommendation in 60 seconds.",
"strong": "Enter, but through a partner first. Home security is a $2.2B market growing 6% a year, and our edge is real: 3 million internet homes, 2,000 technicians already visiting homes, and monthly billing. Bundled customers stay about 5 years instead of 3, so lifetime profit is about $930 instead of $380. White-label monitoring gets us live in 6 months for about $20M. If we pass 100,000 customers in a year, consider buying the $900M firm from a position of proof.",
"path": [
"Market attractiveness",
"Our edge",
"Unit economics",
"Build, buy or partner",
"Recommend with a trigger"
],
"concept": {
"n": "Unit economics and lifetime value",
"d": "Lifetime value = monthly margin × months a customer stays − upfront cost. Compare it with the cost to win a customer, and see how bundling changes the stay."
},
"weekend": true
},
{
"id": "w6",
"track": "product",
"tag": "Product",
"title": "Fix the fitness app's first week",
"mins": 30,
"brief": "A fitness app has 1 million downloads, but only 8% of new users are still working out with it after 30 days. You're the new PM. Find the problem, pick a fix, and plan the test.",
"moves": [
"q1",
"e14",
"e24",
"q19"
],
"steps": [
{
"q": "Where do you start?",
"o": [
{
"t": "Look at the retention curve",
"s": 2,
"why": "See when people leave before asking why.",
"show": {
"line": [
"% of new users active, by day",
[
"Day 1",
"Day 3",
"Day 7",
"Day 14",
"Day 30"
],
[
55,
32,
20,
12,
8
],
"%"
]
}
},
{
"t": "Read reviews",
"s": 1,
"why": "Gives colour, not the shape of the problem.",
"show": {
"quote": [
"\"Workouts too hard on day one.\"",
"\"Forgot about it after a week.\""
]
}
},
{
"t": "Add social features",
"s": 0,
"why": "A solution before a diagnosis."
}
]
},
{
"q": "The steepest fall is in week one. What do you compare?",
"o": [
{
"t": "What people who stayed did in week one, versus people who left",
"s": 2,
"why": "The difference points to the habit that matters.",
"show": {
"table": [
"Week-one behaviour",
[
"Behaviour",
"Stayed to day 30",
"Left"
],
[
[
"Finished 3+ workouts in week one",
"74%",
"12%"
],
[
"Set a workout reminder",
"61%",
"18%"
],
[
"Picked 'beginner' level",
"58%",
"31%"
],
[
"Connected a friend",
"9%",
"4%"
]
]
]
}
},
{
"t": "Age and gender of who leaves",
"s": 1,
"why": "Worth a check, but nothing stands out.",
"show": {
"note": "Similar age and gender mix in both groups."
}
},
{
"t": "Survey everyone",
"s": 0,
"why": "Slow, and behaviour data is already there."
}
]
},
{
"q": "What's the 'aha' moment?",
"o": [
{
"t": "Three workouts in the first week",
"s": 2,
"why": "74% vs 12% is the biggest gap. It's a correlation, so you'll test it."
},
{
"t": "Setting a reminder",
"s": 1,
"why": "Real, but more likely a step toward three workouts than the moment itself."
},
{
"t": "Connecting a friend",
"s": 0,
"why": "Rare in both groups; the gap is small."
}
]
},
{
"q": "Design the fix.",
"o": [
{
"t": "A 7-day starter plan: three 10-minute beginner workouts, reminder set during onboarding",
"s": 2,
"why": "Targets the aha moment, removes the too-hard trap, and builds the reminder in."
},
{
"t": "Badges and streaks",
"s": 1,
"why": "Can help, but doesn't fix workouts being too hard."
},
{
"t": "Discount the premium plan",
"s": 0,
"why": "Paying users still leave if week one fails."
}
],
"update": "Update: 45% of new users pick 'intermediate' or 'advanced' on day one, and most of them never finish the first workout."
},
{
"q": "How do you test it?",
"o": [
{
"t": "A/B test on new users with a leading metric, a goal metric and a guardrail",
"s": 2,
"why": "Leading metrics move fast, the goal metric proves it, the guardrail keeps you honest.",
"show": {
"table": [
"Test plan",
[
"Item",
"Plan"
],
[
[
"Groups",
"Half of new users each"
],
[
"Leading metric",
"3 workouts in week one: 20% → 30%"
],
[
"Goal metric",
"Day-30 retention: 8% → 10%"
],
[
"Guardrail",
"'Too hard' feedback and injuries"
],
[
"Length",
"About 4 weeks of sign-ups"
]
]
]
}
},
{
"t": "Launch to everyone and compare with last month",
"s": 1,
"why": "Seasons (hello, January) would fool you."
},
{
"t": "Ask users whether they like it",
"s": 0,
"why": "Liking isn't staying."
}
]
}
],
"say": "Present your plan in 60 seconds: problem, insight, fix, test.",
"strong": "Only 8% are active at day 30, and the steepest fall is in week one. Users who finish three workouts in week one are far more likely to stay (74% of those who stayed versus 12% of those who left), and 45% start at a level that's too hard. The fix is a 7-day starter plan: three 10-minute beginner workouts with a reminder set during onboarding. We'd A/B test on new users, aiming to lift three-workout weeks from 20% to 30% and day-30 retention from 8% to 10%, with 'too hard' feedback as a guardrail.",
"path": [
"Retention curve",
"Compare stayers and leavers",
"Name the aha moment",
"Design for it",
"Test with leading and goal metrics"
],
"concept": {
"n": "Aha moment and activation",
"d": "Find the early action that separates users who stay from those who leave, then redesign onboarding so more people reach it. Test it, because correlation isn't cause."
},
"weekend": true
}
]);
// Tool cards for the first batch.
const CONCEPTS1 = {
  p1: { n: "Adoption funnel", d: "Aware → try → use again. When a tool isn't used, find the stage people stall at before adding features." },
  p2: { n: "Rule out the boring explanation", d: "Before explaining a metric move, check tracking, the calendar and outages, then split it by segment. Know your normal day-to-day noise." },
  p3: { n: "What would have to be true", d: "List the conditions a strategy needs to succeed, then test the shakiest one first, as cheaply as you can." },
  p4: { n: "Evals", d: "A fixed test set with clear pass criteria, run before and after a change, so 'it feels better' becomes something you can measure." },
  p5: { n: "From feedback to backlog", d: "Theme the raw feedback, size each theme, and write problems (not solutions) into the backlog." },
  p6: { n: "TAM, SAM, SOM", d: "The total market, the part you can serve, and the part you can realistically win. Investors care most about the last two." },
  p7: { n: "Pre-mortem for launches", d: "Imagine the launch failed and list why. Put guardrails on the biggest risks before you go live." },
  p8: { n: "Recommend with a trigger", d: "Make one call, say how confident you are, and name what would change your mind." },
  w1: { n: "Build vs buy", d: "Compare cost, time, control and whether it's core to your edge. Build what makes you different; buy or partner for the rest." },
  w2: { n: "Phased launch plan", d: "Pilot, learn, scale, with one metric and a go/no-go decision at each gate." },
};
IX.play.forEach(c => { if (!c.concept && CONCEPTS1[c.id]) c.concept = CONCEPTS1[c.id]; });
