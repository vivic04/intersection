// Playthrough cases: you lead. Each step you pick what to ask or do; the data you see depends on what you pick.
// Every pick moves you on: strong (s:2), fine (s:1) or weak (s:0), always with the reason. Scenarios are realistic
// composites (made-up companies and numbers), not real events.
// Data: {bars:[title, [[label, value, shown]]]} | {table:[title, [head], [[row]]]} | {line:[title, [labels], [values], unit]} | {quote:[...]} | {note:"..."}
// Step fields: q (the question), o (options: t text, s score, why, show), update (new information that lands before this step).
// End: say (prompt for the recommendation out loud), strong (what a strong answer covers), path (the strong path), moves (technique ids).
IX.play = [
{ id: "p1", tag: "Product", title: "The AI summariser nobody uses", mins: 7,
  brief: "Your bank launched an AI tool that summarises long policy documents for staff. Three months in, only 12% of the 4,000 eligible staff have tried it. Your director asks you to figure out what to do.",
  moves: ["q6", "v14", "e13"],
  steps: [
    { q: "Where do you start?", o: [
      { t: "Ask for usage broken down by team and by how often people come back", s: 2, why: "You need to know who uses it and whether they return before you can explain why the rest don't.", show: { table: ["Usage by team", ["Team", "Tried it", "Still using after 2 weeks"], [["Compliance", "41%", "33%"], ["Operations", "9%", "2%"], ["Branch support", "6%", "1%"], ["Technology", "22%", "4%"]]] } },
      { t: "Look at how the competing vendor tools are doing", s: 0, why: "Competitors don't explain your own drop-off. Look inside first: who tried it and who stayed.", show: { note: "Two vendors offer similar tools. Neither shares usage data. You've learned nothing about your own users." } },
      { t: "Ask how much the tool costs to run", s: 1, why: "Cost matters later, for the recommendation. It doesn't tell you why people aren't using it.", show: { note: "About $180,000 a year, mostly model and hosting costs." } }] },
    { q: "Compliance keeps using it; most others tried it once. What next?", o: [
      { t: "Read exit interviews from people who tried it once and stopped", s: 2, why: "The people who tried and left are telling you exactly what disappointed them.", show: { bars: ["Why people stopped (40 interviews)", [["Can't check if it's right", 17], ["Slower than skimming myself", 11], ["Didn't know it existed", 6], ["Other", 6]]] } },
      { t: "Run a company-wide survey", s: 1, why: "It works, but takes weeks and gets polite answers. Talking to people who stopped is faster and sharper.", show: { note: "A survey would take three weeks to run and analyse." } },
      { t: "Send a reminder email to everyone", s: 0, why: "That treats awareness as the problem. Only 6 of 40 people said they didn't know about it.", show: { note: "Last month's reminder email got a 4% click rate." } }] },
    { q: "Why does Compliance stick when others don't?", o: [
      { t: "Their documents are long and they must cite sources, so they check the summary against the policy anyway", s: 2, why: "Right. They already have a habit of verifying, so the trust gap doesn't stop them. Others have no easy way to check.", show: { quote: ["\"I use it to find the right section, then I read that section myself.\" — Compliance analyst"] } },
      { t: "They were trained more", s: 1, why: "They did get one extra session, but training doesn't explain the trust complaint in the interviews.", show: { note: "Compliance had one extra training session at launch." } },
      { t: "They're more tech-savvy", s: 0, why: "Technology tried it more but dropped off almost as fast. Skill isn't the difference.", show: { note: "Technology: 22% tried, 4% stayed." } }] },
    { q: "What goes to the top of the backlog?", o: [
      { t: "Show the source passage next to every line of the summary", s: 2, why: "It fixes the biggest reason people left (17 of 40) and copies what Compliance already does by hand." },
      { t: "Switch to a faster model", s: 1, why: "Speed was the second reason, so it helps, but trust is the bigger blocker." },
      { t: "Run more training sessions", s: 0, why: "Training targets the smallest reason. The tool still couldn't be trusted." }] }],
  say: "In 30 seconds: what's going on, and what would you do first?",
  strong: "Adoption is stuck because people can't verify the summaries, not because they don't know about the tool. Compliance proves the fix: when people can check the source, they keep using it. Ship source citations first, measure two-week return use by team, then decide on speed.",
  path: ["Break usage down by team and return rate", "Talk to people who tried once and stopped", "Spot what's different about Compliance", "Prioritise source citations"] },

{ id: "p2", tag: "Metrics", title: "Monday's numbers fell 40%", mins: 6,
  brief: "Your manager pings at 9 am: \"Daily active users of the advisor assistant dropped 40% yesterday. Leadership will ask. What happened?\"",
  moves: ["q1", "q16", "q13"],
  steps: [
    { q: "What do you check first?", o: [
      { t: "Whether the drop is real: tracking, holidays and outages", s: 2, why: "Rule out the boring explanations before you build a story. Most sudden drops are data or calendar.", show: { table: ["Quick checks", ["Check", "Result"], [["Tracking release", "None this week"], ["Outages", "None reported"], ["Holiday", "Civic holiday in two provinces"]]] } },
      { t: "Which features people stopped using", s: 1, why: "Useful later, but you don't yet know whether the drop is even real.", show: { note: "Every feature dropped by roughly the same amount." } },
      { t: "Draft an apology and a re-engagement plan", s: 0, why: "Acting before diagnosing. You'd be fixing a problem you haven't confirmed exists." }] },
    { q: "A holiday in two provinces. What next?", o: [
      { t: "Split the drop by province", s: 2, why: "If the drop is concentrated where the holiday was, you have your answer.", show: { bars: ["Change in daily users by region", [["Ontario (holiday)", -71, "-71%"], ["BC (holiday)", -64, "-64%"], ["Quebec", -4, "-4%"], ["Prairies", -2, "-2%"], ["Atlantic", -3, "-3%"]]] } },
      { t: "Compare with the same day last year", s: 1, why: "Helpful, but last year's holiday fell on a different day, so it's a weaker comparison.", show: { note: "Last year the holiday fell on a Monday too, and usage dipped 35%." } },
      { t: "Assume it's the holiday and move on", s: 0, why: "Probably right, but you'd be guessing. Leadership will ask how you know." }] },
    { update: "Update: your manager adds, \"Ops says the drop in Quebec is also weird, though. Can you check?\"",
      q: "Quebec fell 4%. Do you dig in?", o: [
      { t: "Check whether 4% is normal day-to-day noise", s: 2, why: "Before chasing it, know your normal range. A 4% dip may just be a normal day.", show: { line: ["Quebec daily users, last 8 Mondays (index)", ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"], [100, 97, 103, 98, 101, 96, 102, 96], ""] } },
      { t: "Open an investigation with the Quebec team", s: 0, why: "That's expensive for a number that might be noise. Check the normal range first." },
      { t: "Mention it as unexplained", s: 1, why: "Honest, but you can do better in two minutes by checking the usual swing." }] },
    { q: "What do you tell your manager?", o: [
      { t: "\"It's the holiday: the drop is all in Ontario and BC. Quebec's dip is within normal range. No action needed; I'll confirm tomorrow's numbers recover.\"", s: 2, why: "Answer first, with evidence, and a check to close the loop." },
      { t: "\"Probably the holiday, but I'm not sure yet.\"", s: 1, why: "Too vague after you've done the work. Lead with the finding and the evidence." },
      { t: "\"Usage is falling and we need a plan.\"", s: 0, why: "Wrong conclusion. The evidence says this is a calendar effect." }] }],
  say: "Give the 20-second update you'd send your manager.",
  strong: "Answer first: the drop is the civic holiday. Evidence: it's concentrated in Ontario (-71%) and BC (-64%), where the holiday was. Quebec's -4% is inside its normal weekly swing. Next step: confirm tomorrow recovers.",
  path: ["Rule out tracking, outages and holidays", "Split by region", "Check the normal range before chasing small moves", "Lead with the answer and the evidence"] },

{ id: "p3", tag: "Strategy", title: "Should we build an AI money coach?", mins: 8,
  brief: "A Canadian bank is considering an AI \"money coach\" in its mobile app that suggests ways customers can save. The CEO asks: is it worth building?",
  moves: ["q4", "q18", "e4"],
  steps: [
    { q: "How do you structure the problem?", o: [
      { t: "Customer value, value to the bank, and risks, then a recommendation", s: 2, why: "Covers why customers would use it, why the bank should pay for it, and what could go wrong.", show: { note: "Good structure. The interviewer nods: \"Where do you want to start?\"" } },
      { t: "Start with which AI model to use", s: 0, why: "That's the how. Decide whether it's worth doing before choosing technology." },
      { t: "List the features it should have", s: 1, why: "Features come after you know who it's for and why the bank benefits." }] },
    { q: "What do you want to know about customers?", o: [
      { t: "How many customers struggle to save, and whether they'd trust advice from their bank", s: 2, why: "Need and trust decide whether anyone uses it.", show: { bars: ["Survey of 1,200 customers", [["Say they struggle to save", 58, "58%"], ["Would try savings tips in the app", 46, "46%"], ["Trust the bank's advice", 31, "31%"]]] } },
      { t: "Which age group is biggest", s: 1, why: "Useful for targeting, but it doesn't tell you if there's real need.", show: { note: "Largest segment: ages 35–54, 38% of active app users." } },
      { t: "Whether competitors have one", s: 1, why: "Worth knowing, but competitors having it doesn't prove customers want it.", show: { note: "Two of the big five banks have launched basic savings nudges." } }] },
    { q: "How does the bank make money from this?", o: [
      { t: "More deposits, more products per customer, and fewer customers leaving", s: 2, why: "Those are the levers. Size the biggest one.", show: { table: ["Pilot (10,000 users, 3 months)", ["Metric", "Coach users", "Others"], [["Avg deposit change", "+$410", "+$90"], ["Opened a new product", "6.1%", "4.0%"], ["Closed account", "0.8%", "1.3%"]]] } },
      { t: "Charge a monthly fee for the coach", s: 0, why: "Only 31% trust the bank's advice. A fee would kill adoption before you prove value." },
      { t: "Sell anonymised data", s: 0, why: "A trust and regulatory risk for a bank, and customers would hate it." }] },
    { update: "Update: legal flags that personalised savings suggestions could count as financial advice in some provinces.",
      q: "How do you handle the advice risk?", o: [
      { t: "Keep it to general education and nudges about the customer's own spending, with clear wording, and get legal sign-off on scope", s: 2, why: "You keep most of the value and stay clear of regulated advice." },
      { t: "Pause the project", s: 0, why: "Too early. You can scope around it rather than drop it." },
      { t: "Launch and fix it if regulators complain", s: 0, why: "For a bank, that's not an option." }] }],
  say: "Give the CEO your recommendation in 30 seconds.",
  strong: "Build it, scoped as savings nudges and education, not personalised advice. 58% struggle to save, and the pilot showed +$410 average deposits vs +$90, more products and fewer closures. Trust is low (31%), so keep it free, explain where tips come from, and get legal sign-off on scope. Roll out in stages and track deposits and retention.",
  path: ["Structure: customer value, bank value, risks", "Check need and trust", "Find the money levers and read the pilot", "Scope around the regulatory risk", "Recommend with numbers and a rollout plan"] },

{ id: "p4", tag: "AI evals", title: "The new model feels better", mins: 6,
  brief: "Your vendor released a newer model for the email-routing tool your team runs. Engineers tried it on a few emails and say it \"feels smarter\". Switching is one line of code. Your manager asks if you should switch.",
  moves: ["q19", "e4", "e24"],
  steps: [
    { q: "What do you ask for first?", o: [
      { t: "Results from our saved test set, run on both models", s: 2, why: "A fixed test set with known answers is the only fair comparison.", show: { table: ["Test set, 1,000 labelled emails", ["", "Current", "New"], [["Overall accuracy", "93%", "95%"], ["Complaints routed correctly", "91%", "84%"], ["Fraud reports routed correctly", "97%", "98%"]]] } },
      { t: "More examples from engineers", s: 0, why: "More hand-picked examples won't reveal weak spots. They're the cases people chose to try." },
      { t: "The price difference", s: 1, why: "Relevant to the decision, but only after you know whether it's actually better.", show: { note: "The new model costs 20% more per email." } }] },
    { q: "It's better overall but worse on complaints. What next?", o: [
      { t: "Look at which complaint emails it gets wrong", s: 2, why: "A drop on one slice could be a real problem or a labelling quirk. Read the failures.", show: { quote: ["Misrouted: \"I want to formally complain about my mortgage renewal\" → sent to Mortgages", "Misrouted: \"This is the third time I'm writing about my card\" → sent to Cards"] } },
      { t: "Switch anyway; overall accuracy went up", s: 0, why: "Averages hide failures. Complaints carry regulatory deadlines at a bank." },
      { t: "Ask the vendor why", s: 1, why: "Fine to ask, but you can learn faster by looking at the failures yourself." }] },
    { q: "What's happening in those failures?", o: [
      { t: "It routes by product mentioned and misses that the email is a complaint", s: 2, why: "That's the pattern: it follows the topic and misses the intent." },
      { t: "The emails are too long", s: 0, why: "Both examples are short." },
      { t: "The labels are wrong", s: 1, why: "Always worth checking, but these labels look right." }] },
    { q: "What do you recommend?", o: [
      { t: "Don't switch yet. Fix the complaint routing (a rule or prompt change), re-run the test set, then switch if complaints hold at 91% or better", s: 2, why: "You keep the gains and protect the slice that matters most." },
      { t: "Switch now and watch complaints closely", s: 0, why: "You already know it's worse there. Monitoring after the fact means missed complaints." },
      { t: "Never switch", s: 1, why: "Too strong. The new model is better elsewhere; fix the gap first." }] }],
  say: "Explain your decision to your manager in 20 seconds.",
  strong: "Not yet. On our test set the new model is better overall (95% vs 93%) but worse on complaints (84% vs 91%), because it routes by product and misses complaint intent. Fix that, re-run the test set, and switch once complaints are at least as good as today.",
  path: ["Compare on a fixed test set", "Break results down by type", "Read the failures", "Gate the switch on the slice that matters"] },

{ id: "p5", tag: "Product", title: "Feedback to backlog", mins: 7,
  brief: "You own a small internal tool that helps analysts build monthly reports. You have 120 feedback comments from the last quarter and one engineer for the next six weeks. Decide what to build.",
  moves: ["e13", "q6", "e1"],
  steps: [
    { q: "How do you make sense of 120 comments?", o: [
      { t: "Group them into themes and count how many people raise each", s: 2, why: "Themes and counts turn noise into priorities.", show: { bars: ["Feedback themes (120 comments)", [["Exports break formatting", 38], ["Want dark mode", 22], ["Slow to load big reports", 27], ["Want AI-written summaries", 19], ["Other", 14]]] } },
      { t: "Pick the comments from the most senior people", s: 0, why: "Seniority isn't frequency or impact. You'd build for the loudest, not the most common pain." },
      { t: "Ask the engineer what they'd like to build", s: 1, why: "Their effort estimates matter, but the user problem should lead." }] },
    { q: "What else do you need before deciding?", o: [
      { t: "Effort for each theme and how often each problem happens", s: 2, why: "Value and effort together give you a priority.", show: { table: ["Theme", ["Theme", "Effort", "How often it bites"], [["Export formatting", "2 weeks", "Every month-end"], ["Slow big reports", "3 weeks", "Weekly"], ["AI summaries", "4 weeks", "Nice to have"], ["Dark mode", "1 week", "Daily, cosmetic"]]] } },
      { t: "Which theme is most exciting", s: 0, why: "Excitement isn't a reason. Look at frequency, impact and effort." },
      { t: "What competitors offer", s: 1, why: "It can help, but your own users' pain and your effort budget decide this." }] },
    { q: "Six weeks, one engineer. What's the plan?", o: [
      { t: "Export formatting (2 weeks), then slow reports (3 weeks), with a week of buffer", s: 2, why: "The two most painful problems fit, ordered by frequency and effort, with slack for surprises." },
      { t: "AI summaries first, because they're innovative", s: 0, why: "Four weeks on a nice-to-have while month-end keeps breaking." },
      { t: "Dark mode first, because it's quick and visible", s: 1, why: "A quick win, but it skips the problems that hurt people every month." }] }],
  say: "Pitch the six-week plan in 20 seconds.",
  strong: "Fix the two problems that hurt the most: export formatting first (38 comments, every month-end, 2 weeks), then slow big reports (27 comments, weekly, 3 weeks), with a week of buffer. AI summaries and dark mode go next quarter.",
  path: ["Theme and count the feedback", "Add effort and frequency", "Order by pain per week of effort", "Keep a buffer"] },

{ id: "p6", tag: "Strategy", title: "Market sizing: AI meeting notes for advisors", mins: 7,
  brief: "A startup wants to sell an AI note-taker to financial advisors in Canada for $40 a month. The founder asks you: how big is the market?",
  moves: ["q15", "q18", "v13"],
  steps: [
    { q: "How do you approach it?", o: [
      { t: "Bottom-up: number of advisors × share who'd buy × price × 12", s: 2, why: "Bottom-up is checkable and shows your assumptions.", show: { note: "The interviewer: \"Good. What do you need to know?\"" } },
      { t: "Find a market research report", s: 1, why: "A good cross-check, but the interviewer wants your reasoning." },
      { t: "Guess a big round number", s: 0, why: "No structure, nothing to test." }] },
    { q: "Which number matters most first?", o: [
      { t: "How many advisors there are in Canada", s: 2, why: "That's the base everything multiplies from.", show: { table: ["Advisors in Canada (rough)", ["Type", "Count"], [["Bank branch advisors", "~45,000"], ["Independent / dealer", "~40,000"], ["Total", "~85,000"]]] } },
      { t: "How many meetings each advisor has", s: 1, why: "Useful for value, not for the size of the market." },
      { t: "How much advisors earn", s: 0, why: "Interesting, but it doesn't size the market." }] },
    { q: "What share would actually buy?", o: [
      { t: "Mostly independents. Bank advisors usually can't install their own tools, so assume ~25% of independents", s: 2, why: "Recognising who can buy is the insight. Banks decide centrally.", show: { note: "40,000 × 25% ≈ 10,000 advisors × $40 × 12 ≈ $4.8M a year." } },
      { t: "25% of all 85,000", s: 0, why: "Bank advisors can't buy on their own. You'd overstate the market several times over." },
      { t: "100%: everyone has meetings", s: 0, why: "Nobody gets 100% adoption." }] },
    { q: "So what's your answer?", o: [
      { t: "About $5M a year from independents, with a bigger prize if banks buy centrally, which is a different, slower sale", s: 2, why: "A number, the logic behind it, and the strategic fork." },
      { t: "About $40M a year", s: 0, why: "That assumes bank advisors buy individually." },
      { t: "\"It depends\"", s: 0, why: "Always give a number, then the assumptions." }] }],
  say: "Give the founder your number and the one decision it raises, in 30 seconds.",
  strong: "Roughly $5M a year: about 40,000 independent advisors, 25% adoption, $40 a month. Bank advisors (about 45,000) can't buy individually, so the big decision is whether to sell to banks centrally: bigger contracts, longer sales cycles, stricter security reviews.",
  path: ["Go bottom-up", "Get the advisor count", "Separate who can actually buy", "Answer with a number and the strategic fork"] },

{ id: "p7", tag: "AI risk", title: "Launching a customer chatbot", mins: 7,
  brief: "Leadership wants a customer chatbot that can answer \"anything about your accounts and our products\", launched in eight weeks. You're the product lead.",
  moves: ["e4", "v1", "e7"],
  steps: [
    { q: "What do you look at first?", o: [
      { t: "What customers actually ask today", s: 2, why: "Real questions tell you what a narrow, high-value launch looks like.", show: { bars: ["Top contact reasons (last 90 days)", [["Card lost or locked", 24, "24%"], ["Transfer limits", 15, "15%"], ["Fees explained", 12, "12%"], ["Mortgage questions", 9, "9%"], ["Everything else", 40, "40%"]]] } },
      { t: "Which AI vendor to use", s: 0, why: "Scope before tools." },
      { t: "What competitors' bots can do", s: 1, why: "Useful context, but your own customers' questions matter more." }] },
    { q: "What scope do you propose for launch?", o: [
      { t: "The top three topics (about half of contacts), answered only from approved content, with a handoff to a person", s: 2, why: "Big value, low risk, and you can expand once it's proven." },
      { t: "Everything, as leadership asked", s: 0, why: "\"Anything\" in eight weeks means untested answers about money. Remember the airline chatbot ruling." },
      { t: "Only mortgage questions", s: 1, why: "Lower volume and higher stakes. Start where volume is high and answers are simple." }] },
    { update: "Update: in testing, the bot answered a question about fees with an old fee amount 3% of the time.",
      q: "What do you do?", o: [
      { t: "Find the source of the stale answers, fix the content, add fee questions to the test set and re-test before launch", s: 2, why: "Fix the cause, then prove it with tests." },
      { t: "Launch anyway; 97% is good", s: 0, why: "Wrong fee amounts to customers is exactly what a bank can't afford." },
      { t: "Drop fees from scope", s: 1, why: "A reasonable fallback if you can't fix it in time, but try fixing the source first." }] },
    { q: "How do you know it's working after launch?", o: [
      { t: "Share of questions resolved without a person, customer rating, and a weekly audit of a sample of answers", s: 2, why: "Value, experience and safety, all measured." },
      { t: "Number of chats", s: 0, why: "Volume says nothing about whether it helped or was right." },
      { t: "Customer rating only", s: 1, why: "Good, but you also need resolution and accuracy checks." }] }],
  say: "Push back on \"answer anything in eight weeks\" in 30 seconds, and offer your plan.",
  strong: "Launch narrow: the top three topics cover about half of contacts. Answer only from approved content, hand off to a person when unsure, and fix the stale-fee issue before launch. Measure resolution rate, ratings and a weekly accuracy audit, then widen scope as it proves reliable.",
  path: ["Start from real customer questions", "Scope to high-volume, low-risk topics", "Fix failures at the source and re-test", "Measure value and safety"] },

{ id: "p8", tag: "Have a view", title: "\"What do you think we should do?\"", mins: 5,
  brief: "Your team runs three overlapping AI pilots, each with a few fans. Your manager says: \"We can only fund one next quarter. What do you think?\"",
  moves: ["v1", "v7", "v10"],
  steps: [
    { q: "What do you need before forming a view?", o: [
      { t: "Each pilot's results against the goal it was funded for", s: 2, why: "Judge each against its own promise.", show: { table: ["Pilot results", ["Pilot", "Promise", "Result"], [["Meeting notes", "Save 2 hrs/week", "Saves ~1.5 hrs"], ["Policy Q&A", "Cut tickets 20%", "Cut 6%"], ["Report drafts", "Halve drafting time", "Cut 55%"]]] } },
      { t: "Which pilot has the most fans", s: 0, why: "Fans are loud, not evidence." },
      { t: "Which is cheapest", s: 1, why: "Cost matters, but value first.", show: { note: "All three cost roughly the same." } }] },
    { q: "Report drafts beat its goal. What else do you check?", o: [
      { t: "How many people it could reach if expanded", s: 2, why: "A great result for 20 people may lose to a good result for 2,000.", show: { table: ["Reach if expanded", ["Pilot", "Potential users"], [["Meeting notes", "3,000"], ["Report drafts", "250"], ["Policy Q&A", "4,000"]]] } },
      { t: "Nothing; pick report drafts", s: 1, why: "Strong result, but you haven't checked scale." },
      { t: "Ask your manager which they like", s: 0, why: "They asked for your view." }] },
    { q: "Your call?", o: [
      { t: "Meeting notes: 1.5 hours a week for 3,000 people is far bigger impact. Report drafts stays small and self-funded", s: 2, why: "Impact × reach, with a plan for the runner-up." },
      { t: "Report drafts: best result", s: 1, why: "Best percentage, but only 250 people." },
      { t: "Fund all three a little", s: 0, why: "You were asked to choose one." }] }],
  say: "Answer \"what do you think?\" out loud: your call, why, how sure you are, and what would change your mind.",
  strong: "Fund meeting notes. It saves about 1.5 hours a week for up to 3,000 people, which is far more total time than report drafts' 55% for 250 people. I'm about 75% sure; I'd change my mind if the meeting-notes savings don't hold at larger scale. Keep report drafts going as a small team tool.",
  path: ["Judge each against its own goal", "Check reach, not just results", "Make one call with confidence and a trigger"] },

// ---- Weekend cases: longer, in parts, consulting style ----
{ id: "w1", tag: "Strategy", title: "Should the bank build its own AI assistant?", mins: 30, weekend: true,
  brief: "A large Canadian bank pays a vendor $6M a year for an AI assistant used by 20,000 employees. The CTO proposes building its own. The COO asks you to recommend: build, keep buying, or switch vendors.",
  moves: ["q15", "e7", "q17", "v13"],
  steps: [
    { q: "Part 1. How do you frame this?", o: [
      { t: "Cost over five years, capability and control, risk, and time to value", s: 2, why: "A complete build-vs-buy frame that the rest of the case can hang on." },
      { t: "Which option is cheapest this year", s: 0, why: "One year misses the build cost curve and switching costs." },
      { t: "Whether the engineers want to build it", s: 0, why: "Motivation matters, but it isn't the frame." }] },
    { q: "Part 2. What cost data do you want?", o: [
      { t: "Five-year cost of each option, including people and switching", s: 2, why: "Build costs are front-loaded; vendor costs grow with usage.", show: { table: ["Five-year cost ($M)", ["Option", "Y1", "Y2", "Y3", "Y4", "Y5", "Total"], [["Keep vendor", "6", "7", "8", "9", "10", "40"], ["Build", "12", "6", "5", "5", "5", "33"], ["Switch vendor", "7", "5", "5.5", "6", "6.5", "30"]]] } },
      { t: "Just next year's budget", s: 0, why: "Build looks twice as expensive in year one and cheaper over five." },
      { t: "Engineering salaries", s: 1, why: "Part of the build cost, but you need the full comparison." }] },
    { q: "Part 3. What's the main risk with building?", o: [
      { t: "Hiring and keeping AI engineers, and keeping up with fast model changes", s: 2, why: "Execution risk is the real threat to the build case.", show: { note: "The bank has 6 of the 25 AI engineers it would need; the market for them is tight." } },
      { t: "Employees won't like it", s: 1, why: "Possible, but adoption risk is similar for any option." },
      { t: "There's no risk", s: 0, why: "Every option has risk; building has the most." }] },
    { update: "Update: the current vendor offers a 30% discount for a three-year commitment.",
      q: "Part 4. How does the discount change things?", o: [
      { t: "Recalculate: about $28M over five years with less risk, so keep buying for now and build only the bank-specific parts", s: 2, why: "New information, new math. A hybrid captures control where it matters." },
      { t: "Ignore it; building is strategic", s: 0, why: "Strategy still has to survive the numbers." },
      { t: "Switch vendors anyway", s: 1, why: "It was cheapest before the discount; now it's close, and switching has its own risk." }] }],
  say: "Give the COO your recommendation in 60 seconds: the answer, three reasons, the main risk and the next step.",
  strong: "Keep the current vendor on the discounted three-year deal (about $28M over five years vs $33M to build), and build only the bank-specific pieces: internal data connections and guardrails. Reasons: cheaper, faster, and far lower execution risk while the bank has 6 of the 25 engineers it would need. Revisit build in year three as models and talent change. Next step: negotiate data and exit terms in the contract.",
  path: ["Frame: cost, control, risk, time", "Compare five-year costs", "Name the execution risk", "Re-run the math when new information lands", "Recommend a hybrid with a review point"] },

{ id: "w2", tag: "Product", title: "Launch plan: AI help for small-business clients", mins: 30, weekend: true,
  brief: "Your bank wants to launch an AI assistant for small-business clients that answers questions about cash flow and payments. You own the launch. Take it from idea to a 90-day plan.",
  moves: ["e8", "q6", "e4", "e24"],
  steps: [
    { q: "Part 1. Who is it for, and what job does it do?", o: [
      { t: "Owners of businesses with 1–20 staff who check cash flow weekly, to answer \"can I pay this bill now?\"", s: 2, why: "A specific user and a specific job make every later decision easier.", show: { bars: ["Top small-business questions (support logs)", [["When will this payment clear?", 31, "31%"], ["Can I afford this right now?", 22, "22%"], ["Why was I charged this fee?", 18, "18%"], ["Other", 29, "29%"]]] } },
      { t: "All business clients", s: 0, why: "Too broad to design for." },
      { t: "Large corporate clients", s: 1, why: "Different needs and they have relationship managers. Start where self-serve help matters most." }] },
    { q: "Part 2. What goes in version one?", o: [
      { t: "Payment status, a simple \"can I afford this\" view of balance and upcoming payments, and fee explanations", s: 2, why: "Covers about 70% of questions, using data the bank already has." },
      { t: "Full financial forecasting", s: 0, why: "Hard to get right, risky to get wrong, and not what most people ask." },
      { t: "Payment status only", s: 1, why: "Safe, but leaves value on the table." }] },
    { q: "Part 3. What could go wrong?", o: [
      { t: "Wrong balances or dates would damage trust, so answers must come straight from account data, never guessed", s: 2, why: "Name the worst failure and design it out." },
      { t: "Nothing; it's read-only", s: 0, why: "Read-only can still mislead someone into bouncing a payment." },
      { t: "Clients might not find it", s: 1, why: "Real, but smaller than giving wrong numbers." }] },
    { q: "Part 4. How will you measure success at 90 days?", o: [
      { t: "Weekly active owners, share of questions answered without a call, and support calls per client", s: 2, why: "Use, value and the business outcome, measured together." },
      { t: "Number of downloads", s: 0, why: "Downloads say nothing about value." },
      { t: "Satisfaction score only", s: 1, why: "Good, but add usage and call reduction." }] }],
  say: "Pitch the 90-day plan in 60 seconds: who it's for, what's in it, the biggest risk and how you'll measure it.",
  strong: "For owners of businesses with 1–20 staff who ask \"can I pay this now?\". Version one covers payment status, an affordability view and fee explanations, about 70% of support questions. The biggest risk is wrong numbers, so every answer comes from account data. Pilot with 500 clients for 30 days, then expand. Success: weekly active owners, questions answered without a call, and fewer support calls per client.",
  path: ["Pick a specific user and job", "Scope to the most common questions", "Design out the worst failure", "Measure use, value and outcome", "Stage the rollout"] }
];
