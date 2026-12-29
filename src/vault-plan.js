// ============================================================================
// VAULT PLAN — the one file that carries Dan's real life into the app.
//
// Every entry has a `key`. The app applies each key exactly once per device and
// records it in `lifeos:appliedSeeds:v1`, so:
//   • adding something new = append one entry with a new key. It lands on the
//     phone at the next load and never re-applies.
//   • Dan editing or deleting something afterwards sticks — nothing is re-added.
//   • entries are additive by default; the few that must overwrite say so.
//
// Source of truth is the knowledge vault (DM-tuition/knowledge-vault):
// Personal/wiki/Year 13 Timetable.md · Personal/wiki/Calendar.md · Review.md ·
// Oxbridge-Prep/wiki/Live Workstreams.md. Keep this file in step with those.
// Last synced: 2026-09-09.
//
// Daily habit check-in (from 2026-10-20): `habitLog` entries carry yesterday's habits from the
// check-in chat — see Personal/wiki/Habit Log.md. `habitCfg` retunes a habit's quota/type.
// ============================================================================

// ---- bell times (school-wide; Thursday runs short lessons with no form) ----
const FORM = { t: 8 + 40 / 60, e: 9 };
const P  = [null, [9,10], [10,11], [11+20/60, 12+20/60], [13+20/60, 14+20/60], [14+20/60, 15+20/60]];
const TH = [null, [9+20/60, 10+15/60], [10+15/60, 11+10/60], [11.5, 12+25/60], [13.5, 14+25/60], [14+25/60, 15+20/60]];

const form   = ()      => ({ t: FORM.t, e: FORM.e, label: "Form · 13GH · S14", cat: "School" });
const lesson = (p, l)  => ({ t: p[0], e: p[1], label: l, cat: "School" });
const study  = (p)     => ({ t: p[0], e: p[1], label: "Private Study", cat: "Revision",
                             note: "Red dot on the card — timetabled study, not a free." });
const free   = (p)     => ({ t: p[0], e: p[1], label: "Free period", cat: "Other",
                             note: "~8 of these a week. Silent work that costs no evening: written interview problems, or A-level homework so the evening stays free." });
const games  = (p)     => ({ t: p[0], e: p[1], label: "Games · Field", cat: "Sport" });

// ---- the evening, placed off the timetable itself ----
// Early-finish days (nothing in P5) get the objective block straight after school and
// the gym after it; full days get the objective block at 16:30.
const objEarly = { t: 15,   e: 16,    label: "Objective block", cat: "Revision",
                   note: "The one thing that matters today. ESAT until 13 Oct — timed and marked, not read." };
const objLate  = { t: 16.5, e: 17.5,  label: "Objective block", cat: "Revision",
                   note: "The one thing that matters today. ESAT until 13 Oct — timed and marked, not read." };
const gym      = { t: 16.5, e: 17.75, label: "Gym · with Rory", cat: "Gym",
                   note: "First thing to sacrifice until mid-October — see the Oxford-only month decision." };
const football = { t: 19,   e: 20.5,  label: "6-a-side · Tom", cat: "Sport" };
const wind     = { t: 22,   e: 22.5,  label: "Wind-down · phone out of the room", cat: "Other",
                   note: "Lights out 10:30. The evening phone is the sleep problem — this block is the fix." };

// ---- Year 13 timetable, 2026/27 (transcribed 8 Sep 2026 from the printed card) ----
// Lessons only since 29 Oct: the evening blocks (objective, gym with Rory, 6-a-side at 19:00,
// wind-down) were ESAT-era guesses and the 6-a-side time was wrong. Evenings now come from the
// Sunday planner as `plan` entries, week by week — see knowledge-vault AI/PLANNER.md.
const MF = "Maths + F. Maths", PH = "Physics", EC = "Economics";
const Y13 = {
  "school-a-mon": { name: "Y13 A · Mon", color: "#E0529B", blocks: [
    form(), study(P[1]), lesson(P[2], `${MF} · S14`), lesson(P[3], `${PH} · PC3`),
    lesson(P[4], `${EC} · S20`), lesson(P[5], `${PH} · PC4`) ]},
  "school-a-tue": { name: "Y13 A · Tue", color: "#E0529B", blocks: [
    form(), lesson(P[1], `${EC} · S18`), free(P[2]), lesson(P[3], `${MF} · M5`),
    lesson(P[4], `${PH} · PC2`) ]},
  "school-a-wed": { name: "Y13 A · Wed", color: "#E0529B", blocks: [
    form(), lesson(P[1], `${PH} · PC2`), lesson(P[2], `${MF} · M5`), lesson(P[3], `${PH} · PC4`),
    lesson(P[4], `${EC} · S20`), games(P[5]) ]},
  "school-a-thu": { name: "Y13 A · Thu", color: "#E0529B", blocks: [
    lesson(TH[1], `${MF} · M5`), study(TH[2]), lesson(TH[3], `${PH} · PC4`),
    lesson(TH[4], `${MF} · S14`) ]},
  "school-a-fri": { name: "Y13 A · Fri", color: "#E0529B", blocks: [
    form(), lesson(P[1], `${MF} · S14`), study(P[2]), lesson(P[3], `${MF} · M5`),
    lesson(P[4], `${PH} · PC5`) ]},

  "school-b-mon": { name: "Y13 B · Mon", color: "#4FC3E0", blocks: [
    form(), study(P[1]), lesson(P[2], `${MF} · S14`), lesson(P[3], `${PH} · PC4`),
    lesson(P[4], `${EC} · S18`) ]},
  "school-b-tue": { name: "Y13 B · Tue", color: "#4FC3E0", blocks: [
    form(), lesson(P[1], `${EC} · S18`), free(P[2]), lesson(P[3], `${MF} · S14`),
    lesson(P[4], `${EC} · S18`) ]},
  "school-b-wed": { name: "Y13 B · Wed", color: "#4FC3E0", blocks: [
    form(), lesson(P[1], `${EC} · S20`), lesson(P[2], `${MF} · M5`), free(P[3]),
    lesson(P[4], `${EC} · S20`), games(P[5]) ]},
  "school-b-thu": { name: "Y13 B · Thu", color: "#4FC3E0", blocks: [
    lesson(TH[1], `${MF} · M5`), free(TH[2]), lesson(TH[3], `${PH} · PC4`),
    lesson(TH[4], `${MF} · S14`) ]},
  "school-b-fri": { name: "Y13 B · Fri", color: "#4FC3E0", blocks: [
    form(), lesson(P[1], `${MF} · S14`), free(P[2]), lesson(P[3], `${MF} · M5`),
    free(P[4]), lesson(P[5], `${EC} · S20`) ]},
};

// ---- extra day formats ----
const EXTRA_TYPES = {
  "esat-mock": { name: "ESAT Mock Day", color: "#E6B800", blocks: [
    { t: 9.5,  e: 10.25, label: "ESAT Maths 1 · timed", cat: "Revision", note: "27 MCQs / 40 min. No calculator, no negative marking." },
    { t: 10.5, e: 11.25, label: "ESAT Maths 2 · timed", cat: "Revision", note: "27 MCQs / 40 min." },
    { t: 11.5, e: 12.25, label: "ESAT Physics · timed", cat: "Revision", note: "27 MCQs / 40 min. Your strongest paper — protect the lead." },
    { t: 13.5, e: 15,    label: "Mark it + review every wrong answer", cat: "Revision", note: "The marking is the revision. Every miss goes on the weak-topic list." },
    wind ]},
  "match-day": { name: "Match Day", color: "#2F9E44", blocks: [
    { t: 10, e: 11.5, label: "Fixture / training", cat: "Sport" },
    objLate, wind ]},
  "tuition": { name: "Tuition Day", color: "#2BA8B8", blocks: [
    { t: 17, e: 18, label: "Isla · maths & physics", cat: "Work", note: "Grade 6 → 9. Log what was covered, gaps and homework straight after." },
    wind ]},
};

// ---- non-school formats -------------------------------------------------------------------
const OTHER_TYPES = {
  "weekend": { name: "Weekend", color: "#2F9E44", blocks: [] },
  "holiday": { name: "Holiday / Half-term", color: "#E6B800", blocks: [
    { t: 10, e: 12, label: "Deep work / revision", cat: "Revision" },
    { t: 16, e: 18, label: "Gym", cat: "Gym" }, wind ]},
  "rest":  { name: "Rest Day",  color: "#7B4FB5", blocks: [] },
  "blank": { name: "Blank Day", color: "#8C92A0", blocks: [] },
};

// What a brand-new device starts with, and what "Load my real timetable" restores.
export const DEFAULT_DAYTYPES = { ...Y13, ...OTHER_TYPES, ...EXTRA_TYPES };

// ============================================================================
// The ledger. Append new entries at the bottom; never edit or reuse an old key.
// ============================================================================
export const VAULT_PLAN = [
  // --- correct the Year 12 timetable and the wrong driving-test date --------
  { key: "y13-timetable-2026", kind: "dayTypes", replace: true, types: Y13 },
  { key: "y13-extra-formats",  kind: "dayTypes", types: EXTRA_TYPES },
  { key: "y13-week-anchor",    kind: "weekAnchor", monday: "2026-09-14",
    why: "w/c Mon 7 Sep 2026 is Week B, so the next Monday starts Week A." },
  { key: "fix-driving-14oct",  kind: "event-remove", date: "2026-10-14", text: "Driving test" },

  // --- calendar (Personal/wiki/Calendar.md, 9 Sep 2026) ---------------------
  { key: "ev-oxford-openday-1", kind: "event", date: "2026-09-17", text: "Oxford open day" },
  { key: "ev-oxford-openday-2", kind: "event", date: "2026-09-18", text: "Oxford open day" },
  { key: "ev-ucas-submit",      kind: "event", date: "2026-10-10", text: "UCAS — submit (target)" },
  { key: "ev-esat",             kind: "event", date: "2026-10-13", text: "★ ESAT exam" },
  { key: "ev-driving-test",     kind: "event", date: "2026-10-15", text: "Driving test" },
  { key: "ev-ucas-deadline",    kind: "event", date: "2026-10-15", text: "UCAS deadline — Oxford" },
  { key: "ev-hyrox",            kind: "event", date: "2026-10-25", text: "HYROX doubles w/ Ayaan (~)" },
  { key: "ev-ey-screening",     kind: "event", date: "2027-03-01", text: "EY screening opens (~) — decline before this" },

  // --- deadline radar ------------------------------------------------------
  { key: "kd-oxford-openday", kind: "keyDate", name: "Oxford open day", date: "2026-09-17" },
  { key: "kd-ucas",           kind: "keyDate", name: "UCAS submit",     date: "2026-10-10" },
  { key: "kd-esat",           kind: "keyDate", name: "ESAT",            date: "2026-10-13" },
  { key: "kd-ucas-deadline",  kind: "keyDate", name: "Oxford deadline", date: "2026-10-15" },
  { key: "kd-driving",        kind: "keyDate", name: "Driving test",    date: "2026-10-15" },
  { key: "kd-hyrox",          kind: "keyDate", name: "HYROX",           date: "2026-10-25" },

  // --- open loops ----------------------------------------------------------
  { key: "td-ucas-ref",   kind: "todo", star: true, due: "2026-09-09",
    text: "Request the UCAS reference from school — longest lead time on the board" },
  { key: "td-isa",        kind: "todo", star: true, due: "2026-09-12",
    text: "Open the Stocks & Shares ISA — the £10k has landed and is sitting idle" },
  { key: "td-esat-diag",  kind: "todo", star: true, due: "2026-09-12",
    text: "ESAT — sit the first scored, timed diagnostic" },
  { key: "td-esat-plan",  kind: "todo", star: true, due: "2026-09-13",
    text: "ESAT — turn the diagnostic into a topic plan across the free periods to 13 Oct" },
  { key: "td-teachers",   kind: "todo", due: "2026-09-11",
    text: "Confirm the SS / SI teacher names (they look swapped) + Thursday bell times" },
  { key: "td-football",   kind: "todo", due: "2026-09-11",
    text: "Tell Claude the football match + training days and gym days, so the week is real" },
  { key: "td-terms",      kind: "todo", due: "2026-09-13",
    text: "Add term dates + half-term to the Month tab" },
  { key: "td-decision",   kind: "todo", star: true, due: "2026-09-20",
    text: "Decide Oxford vs Cambridge — the open day (17th) is the input, call it straight after" },
  { key: "td-ps",         kind: "todo", star: true, due: "2026-09-20",
    text: "Personal statement — action the teacher feedback, revise the draft" },
  { key: "td-higgs",      kind: "todo", due: "2026-09-20",
    text: "Higgs setup — minimum viable, it only has to unblock the PS ending" },
  { key: "td-isla",       kind: "todo", due: "2026-09-13",
    text: "Isla — lock a regular weekly slot, log each session" },
  { key: "td-ucas-submit",kind: "todo", star: true, due: "2026-10-10",
    text: "UCAS — final check and submit (Oxford deadline 15 Oct)" },
  { key: "td-run-close",  kind: "todo", due: "2026-09-20",
    text: "100-mile run close-out — thank-yous and the Challenge Log entry (£660, CALM)" },
  { key: "td-apikey",     kind: "todo", star: true, due: "2026-10-18",
    text: "⚠ DM Tuition — move the site chatbot's API key server-side, then rotate it" },
  { key: "td-ey-decline", kind: "todo", due: "2027-01-15",
    text: "EY — decline in the Jan–Mar 2027 window, before pre-employment screening opens" },
  { key: "td-interview",  kind: "todo", due: "2026-10-19",
    text: "Oxford interview prep — becomes the whole job once ESAT is sat" },
  { key: "td-stamford",   kind: "todo",
    text: "Stamford House site — captain photos, real house email, verify the event data" },
  { key: "td-peaks",      kind: "todo",
    text: "Three Peaks 2027 — find the driver, then lock a weather window" },

  // --- appended 2026-09-09 -------------------------------------------------
  // The 4 Oct half marathon was seeded from the family calendar in July and is not real
  // (corrected in the vault 7 Sep) — HYROX at the end of October replaced it.
  { key: "fix-half-marathon-4oct", kind: "event-remove", date: "2026-10-04", text: "Half marathon" },

  // --- appended 2026-09-10 (Dan asked directly) ----------------------------
  { key: "td-gym-tracking", kind: "todo",
    text: "Get gym / HYROX training tracking set up — log sessions for the ~25 Oct HYROX" },

  // --- appended 2026-09-10 -------------------------------------------------
  // The Shopping List (Personal/wiki/Shopping/Shopping List.md) has existed since 7 Sep with nothing
  // bought. No due date invented — Dan never gave one.
  { key: "td-sauna-block", kind: "todo", star: true,
    text: "Buy the sauna/pool block — sauna hat, swim cap, goggles (~£60, 9 months overdue)" },

  // --- appended 2026-09-10 -------------------------------------------------
  // Approved off the Shopping List. The alarm clock is the phone-out-of-the-bedroom
  // mechanism; the socks are indicated by the 100-mile blisters, HYROX is ~25 Oct.
  { key: "td-alarm-clock", kind: "todo", star: true,
    text: "Buy an alarm clock + downstairs charger (~£20) — gets the phone out of the bedroom" },
  { key: "td-hyrox-socks", kind: "todo",
    text: "Buy anti-blister socks before HYROX (~25 Oct) — blisters on the 100-miler" },

  // --- appended 2026-09-15 -------------------------------------------------
  // Dan: "delete the Friday lessons and replace with open day, as well as Thursday evening."
  // Friday 18 Sep's four lessons are cancelled; Thursday is school as normal, then travel.
  // The two plain "Oxford open day" rows are replaced rather than edited (keys are immutable).
  { key: "fix-openday-17", kind: "event-remove", date: "2026-09-17", text: "Oxford open day" },
  { key: "fix-openday-18", kind: "event-remove", date: "2026-09-18", text: "Oxford open day" },
  { key: "ev-openday-thu", kind: "event", date: "2026-09-17",
    text: "School as normal (to 14:25), then travel to Oxford" },
  { key: "ev-openday-fri", kind: "event", date: "2026-09-18",
    text: "★ Oxford open day — no lessons, off school all day" },

  // --- appended 2026-09-16 -------------------------------------------------
  // Five-minute dump. Higgs costed at ~7h (3 sittings), PS is a full rewrite, so Higgs
  // is now the critical path. College choice surfaced as a new open item on the UCAS form.
  { key: "td-higgs-s1", kind: "todo", star: true, due: "2026-09-21",
    text: "Higgs sitting 1 (~2h) — Colab, data in, first mass plot. It should look like noise" },
  { key: "td-higgs-s2", kind: "todo", star: true, due: "2026-09-25",
    text: "Higgs sitting 2 (~2h) — apply the cuts, find the ~125 GeV bump. This is the result" },
  { key: "td-higgs-s3", kind: "todo", due: "2026-09-28",
    text: "Higgs sitting 3 (~2h, no code) — understand it well enough for interview" },
  { key: "td-ps-rewrite", kind: "todo", star: true, due: "2026-10-10",
    text: "Personal statement — full rewrite, AFTER Higgs gives you a finding to end on" },
  { key: "td-esat-data", kind: "todo", due: "2026-09-20",
    text: "Send the ESAT data — per-section, so 'didn't go amazingly' becomes a topic list" },
  { key: "td-colleges", kind: "todo", due: "2026-10-05",
    text: "Oxford college choice — it's on the UCAS form. Ask at the open day, decide by ~5 Oct" },

  // --- appended 2026-09-17 -------------------------------------------------
  // Dan raised the rosacea checkup himself. It has sat on Appearance and Grooming since
  // June 2026 unactioned; it is free and needs a phone call. No date given, none invented.
  { key: "td-rosacea-gp", kind: "todo", star: true,
    text: "Book a GP appointment about the rosacea — on file since June, costs nothing" },

  // --- appended 2026-10-15 -------------------------------------------------
  // The Decision closed on 13 Oct: Cambridge Natural Sciences at Queens'. Three to-dos
  // shipped in September are now about the wrong university, and a to-do cannot be edited
  // once applied — so they are retracted by key and replaced. `todo-remove` targets the
  // `seed` key of the entry that created the row; Dan's own to-dos are never touched.
  { key: "rm-td-decision", kind: "todo-remove", target: "td-decision" },
  { key: "rm-td-colleges", kind: "todo-remove", target: "td-colleges" },
  { key: "rm-td-interview", kind: "todo-remove", target: "td-interview" },
  { key: "td-cam-interview", kind: "todo", star: true,
    text: "Cambridge interview prep — NatSci at Queens'. December, date TBC" },

  // Driving test failed 15 Oct (two majors). DVSA enforces a 10-working-day wait, so the
  // earliest retest is ~29 Oct — an estimate, not a booking, so no date goes in.
  { key: "td-driving-rebook", kind: "todo", star: true,
    text: "Rebook the driving test — earliest ~29 Oct (10 working days after a fail)" },

  // --- appended 2026-10-16 -------------------------------------------------
  // The Obsidian Git token on the iPad expired, the iPad went stale without saying so, and a
  // commit from that stale copy reverted the vault on main (restored same day). The renewal
  // date is the thing that prevents a repeat, so it goes on the phone, not just in the vault.
  { key: "kd-gh-token", kind: "keyDate", name: "GitHub token expires", date: "2027-09-30" },
  { key: "td-gh-token-renew", kind: "todo", due: "2027-09-16", star: true,
    text: "Renew the GitHub token for Obsidian Git (expires 30 Sep) — classic token, repo scope" },

  // --- appended 2026-10-19 -------------------------------------------------
  // My Cambridge Application: everything submitted-ready except three items, which Dan
  // plans to finish tonight. Hard deadline Wed 22 Oct, 6pm UK time.
  { key: "td-mca-finish", kind: "todo", due: "2026-10-22", star: true,
    text: "Finish My Cambridge Application — photo, optional statement, A-level topics. Deadline 6pm" },

  // --- appended 2026-10-19 -------------------------------------------------
  // Dan: "for my holidays, on the month section, make it a distinct colour, so I don't have to
  // read the text of holiday — make the COLOUR holiday... maybe yellow." Holidays are now a
  // gold wash on the Month tab (kind "holiday"), not an event row. No text is added.
  // ⚠️ Dates are Claude's reading of "holiday from Friday this week, a whole week, until Monday
  // the week after" (said Mon 19 Oct): Fri 23 Oct through Sun 1 Nov, back at school Mon 2 Nov.
  // Both edges are unconfirmed — if Friday is a normal school day, or the Monday is also off,
  // this needs a holiday-remove + a new holiday entry.
  { key: "hol-half-term-oct26", kind: "holiday",
    start: "2026-10-23", end: "2026-11-01", label: "October half term" },

  // --- appended 2026-10-19 (second pass, after Dan saw the first) -----------
  // "Make it subtle but noticeable, not gold and crystal everywhere." And: "the holiday
  // itself, meaning off school, should be a colour, but if I'm going somewhere that should be
  // a different colour." So day colours are now typed — `off` (amber) and `away` (purple) —
  // and rendered as a faint tint plus a 3px bar along the top of the cell rather than a wash.
  // A day that is both shows both bars.
  { key: "hol-fix-oct26-restyle", kind: "holiday-remove", target: "hol-half-term-oct26" },

  // Half term CONFIRMED by Dan: half day Thu 22nd, Friday off, back Monday the 2nd.
  { key: "hol-half-term-oct26-v2", kind: "holiday", type: "off",
    start: "2026-10-23", end: "2026-11-01", label: "October half term" },
  { key: "ev-half-day-22oct", kind: "event", date: "2026-10-22", text: "Half day" },

  // HYROX: Dan, 19 Oct — "it's not the 27th, not the 25th. It's the 28th."
  { key: "fix-hyrox-25", kind: "event-remove", date: "2026-10-25", text: "HYROX doubles w/ Ayaan (~)" },
  { key: "fix-kd-hyrox-25", kind: "keyDate-remove", name: "HYROX", date: "2026-10-25" },
  { key: "ev-hyrox-28", kind: "event", date: "2026-10-28", text: "HYROX doubles w/ Ayaan" },
  { key: "kd-hyrox-28", kind: "keyDate", name: "HYROX", date: "2026-10-28" },

  // --- appended 2026-10-19 (third pass) ------------------------------------
  // Dan: "just before Christmas, the week before, I'm going away... the 19th to the 24th,
  // somewhere in the Bahamas — just say Bahamas."
  // ⚠️ His words were "I think I'm from the 19th to the 24th" — dates unconfirmed, and he has
  // offered to send the whole family calendar. Christmas school holiday dates still unknown,
  // so this is the trip only, not the end of term.
  { key: "hol-bahamas-dec26", kind: "holiday", type: "away",
    start: "2026-12-19", end: "2026-12-24", label: "Bahamas" },

  // HYROX is a single day — Dan travels there and back on the 28th, so no travel days.
  { key: "td-hyrox-time", kind: "todo", due: "2026-10-26",
    text: "HYROX (Wed 28th) — find out the actual start time and put it in" },

  // --- appended 2026-10-19 (fourth pass) -----------------------------------
  // Dan: "interview prep is highest priority." UCAS is in, the ESAT is sat, the college is
  // chosen — December interviews are the only thing left that the outcome depends on. So the
  // single vague "Cambridge interview prep" row is replaced with the actual work, dated to
  // half term (Fri 23 Oct – Sun 1 Nov), which is the biggest free block before December.
  { key: "rm-td-cam-interview-vague", kind: "todo-remove", target: "td-cam-interview" },

  // Mock dates have to be asked for AT SCHOOL, and school breaks up Thu 22nd (half day).
  { key: "td-mock-dates", kind: "todo", due: "2026-10-22", star: true,
    text: "Pin dates for the 4 mock interviews (2 school, 2 Blue Education) — ask before Thu" },

  // Integrity item: it is named in the submitted personal statement and is unfinished.
  { key: "td-six-easy-pieces", kind: "todo", due: "2026-11-01", star: true,
    text: "Finish Six Easy Pieces — it's in your submitted PS, so they can ask about it" },

  // Highest-yield single thing: most of the PS word count is the Higgs/Z analysis.
  { key: "td-higgs-outloud", kind: "todo", due: "2026-11-01", star: true,
    text: "Explain the Higgs/Z analysis out loud, unaided, in 5 min — the 1.9 sigma result" },

  { key: "td-natsci-partia", kind: "todo", due: "2026-11-01",
    text: "Know NatSci Part IA: which 3 sciences + maths you'd pick, and why. They ask" },

  { key: "td-why-natsci-rehearse", kind: "todo", due: "2026-11-01",
    text: "Rehearse 'why NatSci, not Oxford Physics' out loud — reasoning, not a script" },

  { key: "td-think-aloud", kind: "todo", due: "2026-11-08",
    text: "Unseen-problem practice, narrating every step — thinking aloud IS the interview" },

  { key: "td-theory-breaks", kind: "todo", due: "2026-11-08",
    text: "Spacetime-light theory: be able to say where it breaks, not just what it is" },

  // Driving test is rebooked (30 Mar 2027), so the rebook row has been overtaken.
  { key: "rm-td-driving-rebook", kind: "todo-remove", target: "td-driving-rebook" },
  { key: "kd-driving-retest", kind: "keyDate", name: "Driving retest", date: "2027-03-30" },

  // --- appended 2026-10-20 -------------------------------------------------
  // Dan: "check off things I've completed on the to do list, and on the Life OS as well."
  // Only rows the VAULT EVIDENCES as finished are ticked — nothing is assumed done. Ticked,
  // not deleted, so the list still shows he did them. Anything he ticked himself already is
  // skipped by the `!t.done` guard, and his own rows are untouchable (these target seed keys).
  { key: "done-higgs-s1", kind: "todo-done", target: "td-higgs-s1" },   // Higgs run 22 Sep
  { key: "done-higgs-s2", kind: "todo-done", target: "td-higgs-s2" },   // the result, 22 Sep
  { key: "done-ps-rewrite", kind: "todo-done", target: "td-ps-rewrite" }, // PS done 6 Oct, submitted 14 Oct
  { key: "done-sauna-block", kind: "todo-done", target: "td-sauna-block" }, // block 100% closed (Bought.md)

  // Not done — overtaken by events, so retired rather than ticked. Ticking these would be a lie.
  { key: "rm-td-hyrox-socks", kind: "todo-remove", target: "td-hyrox-socks" },  // "I have trainers, don't need socks" (15 Sep)
  { key: "rm-td-esat-data", kind: "todo-remove", target: "td-esat-data" },      // ESAT now sat; official results pending
  // --- appended 2026-10-20 · daily habit check-in ------------------------------
  // Mon 19 Oct, from Dan's ramble: bed 22:30, up 07:15, felt refreshed · ~1.5h leisure screen
  // · upper gym + swim + sauna · eggs / soup / spag bol at mum's (homemade apple pie) · no ice
  // bath, no reps (both lapsed over summer) · "about 7.5 out of 10".
  { key: "hl-2026-10-19", kind: "habitLog", date: "2026-10-19", rating: 7.5,
    habits: { sleep8: true, eatwell: true, exercise: true, screen: true } },

  // No Garmin connector exists for Claude (checked 20 Oct). Garmin → Strava auto-sync works, but
  // Claude's Strava connector turned out to need a paid Strava subscription — see below.
  { key: "td-garmin-strava", kind: "todo", due: "2026-10-25",
    text: "Garmin Connect → link Strava so workouts auto-sync (sleep still read off the watch)" },

  // --- appended 2026-10-20 -------------------------------------------------
  // Twelve gap questions answered. Only the dated/commitment ones belong in the app.
  { key: "ev-cup-navratri", kind: "event", date: "2026-10-21", text: "School cup game · Navratri (eve)" },

  // Term end is DAN'S GUESS, not the school calendar: "couldn't tell you... the Friday before
  // the 19th". 19 Dec 2026 is a Saturday, so Fri 18 Dec. Flagged, and worth confirming.
  { key: "ev-term-end-guess", kind: "event", date: "2026-12-18", text: "Last day of term (~ unconfirmed)" },

  // HYROX start time: Dan says morning, and that the specifics don't matter. Retire the chase.
  { key: "rm-td-hyrox-time", kind: "todo-remove", target: "td-hyrox-time" },

  // ISA: unblocked - doing it with Mum, "very soon". No date given, so none invented.
  { key: "td-isa-date", kind: "todo", star: true,
    text: "ISA with Mum - agree an actual date. 'Very soon' has drifted 6 weeks already" },
  // --- appended 2026-10-20 · workouts onto the timeline ------------------------
  // Dan: "the workouts I do on Strava, if it's a swim then make sure it's represented on my
  // Life OS." Times weren't given, so the blocks sit after school and say so — drag to fix.
  { key: "wo-2026-10-19-gym", kind: "workout", date: "2026-10-19", t: 17.5, e: 18.5, cat: "Gym",
    label: "Gym · upper", note: "From the habit check-in. Time approximate." },
  { key: "wo-2026-10-19-swim", kind: "workout", date: "2026-10-19", t: 18.5, e: 19, cat: "Sport",
    label: "Swim + sauna", note: "From the habit check-in. Time approximate." },

  // Claude's Strava connector is subscribers-only (checked 20 Oct: "not eligible"), so linking
  // Garmin → Strava alone gets Claude nothing. Retire that row; replace it with the real choice.
  { key: "rm-td-garmin-strava", kind: "todo-remove", target: "td-garmin-strava" },
  { key: "td-strava-sub", kind: "todo", due: "2026-10-25",
    text: "Strava: subscribe (lets Claude read workouts) or keep telling the check-in — decide" },

  // --- appended 2026-10-21 -------------------------------------------------
  // My Cambridge Application submitted 21 Oct, a day inside the deadline.
  { key: "rm-td-mca-finish", kind: "todo-remove", target: "td-mca-finish" },
  // --- appended 2026-10-21 · habit check-in, Tue 20 Oct --------------------------
  // Bed 22:30, 7h32 asleep (Garmin 80) — under 8h, so Sleep 8hrs+ stays unticked · mum's, ate
  // well · football 20–21 at BTH · ~1h screen · ice baths stopped · "about 8 out of 10".
  { key: "hl-2026-10-20", kind: "habitLog", date: "2026-10-20", rating: 8,
    habits: { eatwell: true, exercise: true, screen: true } },
  { key: "wo-2026-10-20-football", kind: "workout", date: "2026-10-20", t: 20, e: 21, cat: "Sport",
    label: "Football · BTH", note: "From the habit check-in." },
  { key: "td-garmin-connect", kind: "todo",
    text: "Connect Garmin to Claude — needs a computer, do it when you're at one" },
  // --- appended 2026-10-22 · habit check-in, Wed 21 Oct ---------------------------
  // Tracker change (Dan, 22 Oct): Sleep 8hrs+ → "In bed by 22:30" (key `bed`); Ice Bath removed.
  // Back-fill `bed` for the two nights already logged — both were 22:30 exactly.
  { key: "hl-bed-2026-10-19", kind: "habitLog", date: "2026-10-19", habits: { bed: true } },
  { key: "hl-bed-2026-10-20", kind: "habitLog", date: "2026-10-20", habits: { bed: true } },

  // Wed 21 Oct: Navaratri, home ~01:00, bed ~01:40, 6h12 asleep (Garmin 58), up 08:30 · mum's,
  // ate well · away football match in Liverpool (won) + Total Fitness pool and 20-min sauna +
  // Navaratri dancing · ~40 min screen · "8.5 out of 10". Workout times weren't given.
  { key: "hl-2026-10-21", kind: "habitLog", date: "2026-10-21", rating: 8.5,
    habits: { eatwell: true, exercise: true, screen: true } },
  { key: "wo-2026-10-21-football", kind: "workout", date: "2026-10-21", t: 14.5, e: 16.5, cat: "Sport",
    label: "Football match · Liverpool (won)", note: "From the habit check-in. Time approximate." },
  { key: "wo-2026-10-21-swim", kind: "workout", date: "2026-10-21", t: 18, e: 18.5, cat: "Sport",
    label: "Swim · Total Fitness", note: "A few laps. From the habit check-in. Time approximate." },
  { key: "wo-2026-10-21-sauna", kind: "workout", date: "2026-10-21", t: 18.5, e: 18.85, cat: "Gym",
    label: "Sauna · 20 min", note: "From the habit check-in. Time approximate." },
  { key: "wo-2026-10-21-navaratri", kind: "workout", date: "2026-10-21", t: 20.5, e: 24, cat: "Social",
    label: "Navaratri", note: "Dancing — 'surprisingly energetic'. Home ~01:00. Time approximate." },

  // Strava decided: "I'm not paying for Strava, that's not gonna happen." Ticked, not deleted.
  { key: "done-td-strava-sub", kind: "todo-done", target: "td-strava-sub" },
  // --- appended 2026-10-24 · habit check-in, Thu 22 + Fri 23 Oct (+ Sat so far) -------
  // Thu 22: two tests (physics went well, maths didn't), half day, Rudy's pizza, ISOC football
  // tournament (watched), Pepe's in Broadheath with the guys, then chose Dad's over Mum's —
  // junk food, late bed. No exercise. "Probably a 6."
  { key: "hl-2026-10-22", kind: "habitLog", date: "2026-10-22", rating: 6, habits: {} },
  // Fri 23: "a true BS day" — at Dad's, woke late, film + YouTube, junk all day, heavy screen
  // time. He scored it 0; the app's score runs 1–10, so it's flagged BS day and left unscored.
  { key: "hl-2026-10-23", kind: "habitLog", date: "2026-10-23", bs: true, habits: {} },
  // Sat 24 (so far): woke 10:00, then a mock HYROX at the gym from 12:00. Rest of the day
  // gets logged at tomorrow's check-in.
  { key: "wo-2026-10-24-mock-hyrox", kind: "workout", date: "2026-10-24", t: 12, e: 13.5, cat: "Gym",
    label: "Mock HYROX", note: "4 days before the real one (Wed 28). From the check-in. End time approximate." },
  // --- appended 2026-10-26 · half-term plan ------------------------------------
  // First mock booked by Dan 24 Oct (Blue Education, 16:30–17:30, 45 min interview). Was vault-only.
  { key: "ev-mock-blue-30oct", kind: "event", date: "2026-10-30", text: "Mock interview · Blue Education 16:30" },
  { key: "kd-mock-blue-30oct", kind: "keyDate", name: "First mock", date: "2026-10-30" },
  // Half-term plan set 26 Oct (vault: Personal/wiki/Calendar.md). One anchor per day.
  { key: "td-six-easy-pieces-ht", kind: "todo", due: "2026-10-27", star: true,
    text: "Finish Six Easy Pieces — it's in the submitted PS" },
  { key: "td-higgs-out-loud-ht", kind: "todo", due: "2026-10-29", star: true,
    text: "Higgs/Z analysis out loud, unaided, 5 min — recorded" },
  { key: "td-natsci-ia-ht", kind: "todo", due: "2026-10-29",
    text: "NatSci Part IA: pick 3 sciences + maths, say why" },
  { key: "td-mock-debrief-30oct", kind: "todo", due: "2026-10-30",
    text: "Debrief the mock within an hour — tell Claude what went wrong" },
  { key: "td-gym-redesign-ht", kind: "todo", due: "2026-10-29",
    text: "Redesign the gym routine with Claude (incl. a cardio day)" },
  { key: "td-stamford-site-ht", kind: "todo", due: "2026-11-01",
    text: "Stamford site: captain photos, house email, check event dates" },
  // --- appended 2026-10-26 (second pass) · plan rebuilt around problem-solving practice ------
  { key: "rm-td-higgs-out-loud-ht", kind: "todo-remove", target: "td-higgs-out-loud-ht" },
  { key: "rm-td-natsci-ia-ht", kind: "todo-remove", target: "td-natsci-ia-ht" },
  { key: "ev-halloween-party-28oct", kind: "event", date: "2026-10-28", text: "Halloween party (evening)" },
  { key: "ev-football-31oct", kind: "event", date: "2026-10-31", text: "Football 14:00" },
  { key: "td-problems-mon", kind: "todo", due: "2026-10-26", star: true,
    text: "Library: 2 x 90 min unseen problems, talking aloud" },
  { key: "td-stamford-asks", kind: "todo", due: "2026-10-26",
    text: "Message Ayaan/school: captain photos, house email, House Shout date" },
  { key: "td-problems-tue", kind: "todo", due: "2026-10-27", star: true,
    text: "Library: 2 x 90 min unseen problems" },
  { key: "td-hyrox-prep-tue", kind: "todo", due: "2026-10-27",
    text: "HYROX kit + carbs dinner, bed 22:30" },
  { key: "td-problems-thu", kind: "todo", due: "2026-10-29", star: true,
    text: "Library: 2 x 90 min unseen problems" },
  { key: "td-practice-mock-fri", kind: "todo", due: "2026-10-30", star: true,
    text: "Practice mock with Claude, 45 min, before the 16:30" },
  { key: "td-formet-cap", kind: "todo", due: "2026-11-01",
    text: "Formet: 2-3h cap, then stop" },
  // --- appended 2026-10-27 · habit check-in, Sat 24 – Mon 26 Oct --------------------
  // Sat 24: up ~10, junk breakfast, then the full HYROX solo with Rory at the gym from 12
  // (stations doubled — home ~16:00, so the mock-HYROX block shipped 24 Oct is short),
  // Spurs game, Rory + Maz round for UFC 333, late bed. "6 out of 10".
  { key: "hl-2026-10-24", kind: "habitLog", date: "2026-10-24", rating: 6, habits: { exercise: true } },
  // Sun 25: at mum's — ate well, up ~12, bed ~02:00, TV all day. Rest day after the HYROX
  // (deliberate). "Probably 4 out of 10." Not flagged BS: he called it one, then "not a complete BS day".
  { key: "hl-2026-10-25", kind: "habitLog", date: "2026-10-25", rating: 4, habits: { eatwell: true } },
  // Mon 26: up ~11, easy HYROX session with Ian at 12, pool + sauna, Pizza Anna, ~2h at the
  // library (interview prep + organising, then the Stamford House website), walk round
  // Timperley with Julian, healthy dinner, bed ~01:00. "Let's just say 7."
  { key: "hl-2026-10-26", kind: "habitLog", date: "2026-10-26", rating: 7, habits: { eatwell: true } },
  { key: "wo-2026-10-26-hyrox", kind: "workout", date: "2026-10-26", t: 12, e: 13, cat: "Gym",
    label: "HYROX session (easy) · with Ian", note: "Calm, nothing too fatiguing. Time approximate." },
  { key: "wo-2026-10-26-swim", kind: "workout", date: "2026-10-26", t: 13, e: 13.5, cat: "Sport",
    label: "Swim", note: "From the habit check-in. Time approximate." },
  { key: "wo-2026-10-26-sauna", kind: "workout", date: "2026-10-26", t: 13.5, e: 13.85, cat: "Gym",
    label: "Sauna", note: "From the habit check-in. Time approximate." },
  // --- appended 2026-10-29 · habit check-in, Tue 27 + Wed 28 Oct ------------------
  // Tue 27: rest day before HYROX at mum's — slept and ate well, but no work. "A BS day… 4 out of 10."
  { key: "hl-2026-10-27", kind: "habitLog", date: "2026-10-27", rating: 4, bs: true, habits: { eatwell: true } },
  // Wed 28: HYROX doubles in Birmingham, 13:10 start (finish time not given yet); Dave's Hot
  // Chicken after; Halloween party; bed ~03:00. Day score not given yet.
  { key: "hl-2026-10-28", kind: "habitLog", date: "2026-10-28", habits: {} },
  { key: "wo-2026-10-28-hyrox", kind: "workout", date: "2026-10-28", t: 13 + 10/60, e: 14 + 10/60, cat: "Sport",
    label: "HYROX doubles · Birmingham", note: "Start 13:10 (Dan). End assumes ~1hr — finish time to come." },
  // Mum flies to Vietnam Fri 30 Oct ("tomorrow, I think") — two weeks at Dad's from then.
  { key: "ev-dads-fortnight", kind: "event", date: "2026-10-30",
    text: "Mum flies to Vietnam (tbc) — 2 weeks at Dad's starts" },
  // HYROX doubles finish: 1hr 17min (Dan, 29 Oct) — target was sub-1hr. Stretch the block.
  { key: "wo-edit-2026-10-28-hyrox", kind: "workout-edit", date: "2026-10-28",
    label: "HYROX doubles · Birmingham", e: 13 + 10/60 + 77/60, note: "Start 13:10, finished in 1:17:00 (target sub-1hr)." },

  // --- appended 2026-10-29 -------------------------------------------------
  // Gym bag and school bag have sat on the Shopping List since 10 Sep. Dan named the
  // procrastination himself. Half term ends Sun 1 Nov; no due date invented, he hasn't
  // given a day. Starred so it sits at the top of the To Do list.
  { key: "td-shop-run-oct", kind: "todo", star: true,
    text: "The shopping run — gym bag, school bag, weight belt, Umbro tops + trackies, shorts, alarm clock + charger" },
  // --- appended 2026-10-29 · gym routine set (vault: Personal/wiki/Knowledge/Gym routine.md) ---
  { key: "td-dips-test-29oct", kind: "todo", due: "2026-10-29",
    text: "Test max strict dips in today's gym session; tell Claude the number" },
  // --- appended 2026-10-29 · session A done (time approximate: Dan said "3-4") -------------
  { key: "wo-2026-10-29-gym-a", kind: "workout", date: "2026-10-29", t: 15, e: 16, cat: "Gym",
    label: "Gym A (upper)", note: "Weighted pull-up 15kg x9, dips +10kg x13, muscle-ups. Times approximate." },
  // --- appended 2026-10-29 · Fri 30 Oct filled in -----------------------------
  // Booking email: the Blue Education mock is 17:00–17:45 on Zoom, not 16:30 (Dan's 24 Oct
  // dictation). The keyDate carries no time, so it stays. The practice-mock row said
  // "before the 16:30", so it is retracted and re-shipped. No Zoom code or password here.
  { key: "fix-mock-blue-1630", kind: "event-remove", date: "2026-10-30", text: "Mock interview · Blue Education 16:30" },
  { key: "ev-mock-blue-30oct-1700", kind: "event", date: "2026-10-30",
    text: "★ Mock interview · Blue Education · Zoom 17:00–17:45 (link opens 16:45)" },
  { key: "rm-td-practice-mock-fri", kind: "todo-remove", target: "td-practice-mock-fri" },
  { key: "td-practice-mock-fri-1700", kind: "todo", due: "2026-10-30", star: true,
    text: "Practice mock with Claude, 45 min, before the 17:00 mock" },
  // --- appended 2026-10-29 · the Sunday planner, first run (planning chat) -------------
  // School templates are now lessons only (see Y13 above); the planner owns everything else.
  // `plan` = blocks onto a day · `plan-remove` = retract a plan's untouched blocks for that day.
  // Keys are wp-<date>; a re-plan adds `plan-remove` for the old key, then a new wp-<date>-v2.
  { key: "y13-timetable-lessons-only", kind: "dayTypes", replace: true,
    types: { ...Y13, weekend: { name: "Weekend", color: "#2F9E44", blocks: [] } } },

  // Week of Mon 2 Nov — Week B, back at school, at Dad's (Mum in Vietnam to ~13 Nov).
  // Vault: Personal/wiki/Week Plan.md. Sleep ASSUMED (no Garmin feed): bed 22:30, up 06:45.
  // Priorities: interview reps daily (4–18 Dec), gym A/B/skills Mon/Wed/Fri, A-level homework.
  { key: "wp-2026-11-02", kind: "plan", date: "2026-11-02", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other", note: "5 min stretch · handstand 5–7 min · 1 pull-up set + 1 push-up set, 2 short of failure." },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other", note: "From Dad's — travel time assumed ~30 min. Tell the planner the real one." },
    { t: 14.5, e: 15.25, label: "Travel · snack", cat: "Other" },
    { t: 15.5, e: 16.33, label: "Gym A (upper)", cat: "Gym", note: "Weighted pull-up aim +17.5–20 kg · dip +12.5–15 kg · incline DB press. Full list: Gym routine." },
    { t: 17, e: 18, label: "Interview problems — out loud", cat: "Revision", note: "2–3 unseen problems, talk the whole way, record one. Claude can play the interviewer." },
    { t: 18, e: 19, label: "Dinner", cat: "Other" },
    { t: 19, e: 20, label: "A-level homework", cat: "Revision", note: "Whatever is due first. Nothing due → Further Maths past-paper questions." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  { key: "wp-2026-11-03", kind: "plan", date: "2026-11-03", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other", note: "Archer push-ups today (board is at home — at Dad's? plain if not)." },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 15, e: 16.5, label: "Interview problems + A-level homework", cat: "Revision", note: "45 min problems out loud, then 45 min homework. School finishes 14:20 (P5 free)." },
    { t: 17.5, e: 18.25, label: "Dinner (early, before football)", cat: "Other" },
    { t: 20, e: 21, label: "6-a-side · Tom", cat: "Sport" },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30 — straight home after the game." },
  ]},
  { key: "wp-2026-11-04", kind: "plan", date: "2026-11-04", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 16, e: 16.83, label: "Gym B (legs heavier)", cat: "Gym", note: "Light muscle-ups first, then squat 6–8, RDL, weighted chin-up, OHP. Games is P5 — go easy on legs there." },
    { t: 17.25, e: 18.25, label: "Interview problems — out loud", cat: "Revision" },
    { t: 18.25, e: 19, label: "Dinner", cat: "Other" },
    { t: 19, e: 20, label: "A-level homework", cat: "Revision" },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other" },
  ]},
  { key: "wp-2026-11-05", kind: "plan", date: "2026-11-05", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.5, label: "Breakfast · leave for school", cat: "Other", note: "Thursday starts 09:20 — no form." },
    { t: 15, e: 16.5, label: "Interview problems + A-level homework", cat: "Revision", note: "School finishes 14:25 (P5 free)." },
    { t: 18, e: 19, label: "Dinner", cat: "Other" },
    { t: 21, e: 22, label: "Football training", cat: "Sport", note: "Home ~22:20. Bed by 23:00 is the realistic target tonight, not 22:30." },
    { t: 22.5, e: 23, label: "Wind-down · bed", cat: "Other" },
  ]},
  { key: "wp-2026-11-06", kind: "plan", date: "2026-11-06", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 16, e: 16.67, label: "Gym skills (no legs)", cat: "Gym", note: "Weighted muscle-ups first, front lever tucks, handstand holds, pull-up + dip sets, L-sit, prehab." },
    { t: 17, e: 18, label: "Interview problems — out loud", cat: "Revision" },
    { t: 18.5, e: 19.5, label: "Dinner", cat: "Other" },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Match tomorrow at 14:00." },
  ]},
  { key: "wp-2026-11-07", kind: "plan", date: "2026-11-07", blocks: [
    { t: 8.75, e: 9, label: "Stretch", cat: "Other", note: "Up ~08:30 (assumed)." },
    { t: 10, e: 11.5, label: "Interview problems + A-level catch-up", cat: "Revision", note: "45 + 45. Library if Dad's is too loud." },
    { t: 12, e: 12.75, label: "Lunch (carbs)", cat: "Other" },
    { t: 14, e: 16, label: "Football match", cat: "Sport", note: "Club or school — one of the two, as every Saturday." },
    { t: 22.5, e: 23, label: "Wind-down", cat: "Other" },
  ]},
  { key: "wp-2026-11-08", kind: "plan", date: "2026-11-08", blocks: [
    { t: 9, e: 9.25, label: "Stretch", cat: "Other" },
    { t: 10, e: 10.33, label: "Answer the planner's questions", cat: "Other", note: "In the Planning and Calendar chat. 10 minutes — it builds next week from your answers." },
    { t: 10.5, e: 12, label: "Interview problems + A-level", cat: "Revision" },
    { t: 18, e: 18.5, label: "School-week setup", cat: "Other", note: "Bag, kit, gym clothes for Mon + Wed." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other" },
  ]},

  // --- appended 2026-11-02 · Week A confirmed (Dan, 2 Nov): half term paused the rota ------------
  // The straight count from 14 Sep made w/c 2 Nov Week B; it's A. Re-anchor, then fix today, which
  // was already opened under B (lessons only — planned and own blocks kept).
  { key: "y13-week-anchor-2nov", kind: "weekAnchor", monday: "2026-11-02",
    why: "Rota paused over half term — w/c 2 Nov is Week A (Dan, 2 Nov)." },
  { key: "fix-2026-11-02-week-a", kind: "dayType-set", date: "2026-11-02", type: "school-a-mon" },
  // Week A clashes: Mon has P5 Physics to 15:20 (travel + gym slide later); Fri ends 14:20 (gym earlier).
  { key: "rm-wp-2026-11-02-pm", kind: "plan-remove", date: "2026-11-02", target: "wp-2026-11-02",
    labels: ["Travel · snack", "Gym A (upper)"] },
  { key: "wp-2026-11-02-v2", kind: "plan", date: "2026-11-02", blocks: [
    { t: 15 + 20/60, e: 15 + 40/60, label: "Travel · snack", cat: "Other" },
    { t: 15 + 40/60, e: 16.5, label: "Gym A (upper)", cat: "Gym", note: "Weighted pull-up aim +17.5–20 kg · dip +12.5–15 kg · incline DB press. Week A: P5 Physics runs to 15:20." },
  ]},
  { key: "rm-wp-2026-11-06-gym", kind: "plan-remove", date: "2026-11-06", target: "wp-2026-11-06",
    labels: ["Gym skills (no legs)"] },
  { key: "wp-2026-11-06-v2", kind: "plan", date: "2026-11-06", blocks: [
    { t: 14 + 40/60, e: 15.5, label: "Gym skills (no legs)", cat: "Gym", note: "Week A Friday ends 14:20 (P5 free). Weighted muscle-ups first, front lever tucks, handstand holds, pull-up + dip sets, L-sit, prehab." },
  ]},
  // --- appended 2026-11-02 · To Do split into Big picture + Daily (Dan, 2 Nov) ---------------
  // "It's clouded with small random things." Rows reality has moved past are retracted (ESAT, UCAS,
  // Higgs, half-term days, duplicates); the five interview-prep rows fold into one Big item, since the
  // detail lives in Cambridge Interview Prep.md and the Week Plan blocks. Everything else is filed.
  { key: "rm2-td-ucas-ref", kind: "todo-remove", target: "td-ucas-ref" },
  { key: "rm2-td-esat-diag", kind: "todo-remove", target: "td-esat-diag" },
  { key: "rm2-td-esat-plan", kind: "todo-remove", target: "td-esat-plan" },
  { key: "rm2-td-teachers", kind: "todo-remove", target: "td-teachers" },
  { key: "rm2-td-football", kind: "todo-remove", target: "td-football" },
  { key: "rm2-td-terms", kind: "todo-remove", target: "td-terms" },
  { key: "rm2-td-ps", kind: "todo-remove", target: "td-ps" },
  { key: "rm2-td-higgs", kind: "todo-remove", target: "td-higgs" },
  { key: "rm2-td-isla", kind: "todo-remove", target: "td-isla" },
  { key: "rm2-td-ucas-submit", kind: "todo-remove", target: "td-ucas-submit" },
  { key: "rm2-td-higgs-s3", kind: "todo-remove", target: "td-higgs-s3" },
  { key: "rm2-td-gym-tracking", kind: "todo-remove", target: "td-gym-tracking" },
  { key: "rm2-td-alarm-clock", kind: "todo-remove", target: "td-alarm-clock" },
  { key: "rm2-td-isa", kind: "todo-remove", target: "td-isa" },
  { key: "rm2-td-stamford-site-ht", kind: "todo-remove", target: "td-stamford-site-ht" },
  { key: "rm2-td-six-easy-pieces", kind: "todo-remove", target: "td-six-easy-pieces" },
  { key: "rm2-td-higgs-outloud", kind: "todo-remove", target: "td-higgs-outloud" },
  { key: "rm2-td-natsci-partia", kind: "todo-remove", target: "td-natsci-partia" },
  { key: "rm2-td-why-natsci-rehearse", kind: "todo-remove", target: "td-why-natsci-rehearse" },
  { key: "rm2-td-think-aloud", kind: "todo-remove", target: "td-think-aloud" },
  { key: "rm2-td-theory-breaks", kind: "todo-remove", target: "td-theory-breaks" },
  { key: "rm2-td-gym-redesign-ht", kind: "todo-remove", target: "td-gym-redesign-ht" },
  { key: "rm2-td-problems-mon", kind: "todo-remove", target: "td-problems-mon" },
  { key: "rm2-td-problems-tue", kind: "todo-remove", target: "td-problems-tue" },
  { key: "rm2-td-problems-thu", kind: "todo-remove", target: "td-problems-thu" },
  { key: "rm2-td-hyrox-prep-tue", kind: "todo-remove", target: "td-hyrox-prep-tue" },
  { key: "rm2-td-formet-cap", kind: "todo-remove", target: "td-formet-cap" },
  { key: "rm2-td-dips-test-29oct", kind: "todo-remove", target: "td-dips-test-29oct" },
  { key: "rm2-td-practice-mock-fri-1700", kind: "todo-remove", target: "td-practice-mock-fri-1700" },
  { key: "rm2-td-stamford-asks", kind: "todo-remove", target: "td-stamford-asks" },
  { key: "big-td-mock-dates", kind: "todo-list", target: "td-mock-dates", list: "big" },
  { key: "big-td-six-easy-pieces-ht", kind: "todo-list", target: "td-six-easy-pieces-ht", list: "big" },
  { key: "big-td-isa-date", kind: "todo-list", target: "td-isa-date", list: "big" },
  { key: "big-td-stamford", kind: "todo-list", target: "td-stamford", list: "big" },
  { key: "big-td-peaks", kind: "todo-list", target: "td-peaks", list: "big" },
  { key: "big-td-ey-decline", kind: "todo-list", target: "td-ey-decline", list: "big" },
  { key: "big-td-apikey", kind: "todo-list", target: "td-apikey", list: "big" },
  { key: "td-big-interview", kind: "todo", list: "big", star: true,
    text: "Cambridge interview (4–18 Dec): daily unseen problems out loud, Higgs/Z unaided in 5 min, Part IA choice, why NatSci" },
  { key: "td-big-dofe", kind: "todo", list: "big",
    text: "DofE Gold: finish the award (tell Claude what is left to sign off)" },
  { key: "td-big-gym", kind: "todo", list: "big",
    text: "Gym routine: run it 4 weeks, log every set, review ~26 Nov (Gym routine page)" },
  // --- appended 2026-11-02 · Big items reworded from Dan's answers ---------------------------
  // "I mean optimising the gym routine that I have so it works best for me." / DofE: "I need to
  // sort out the admin of submitting everything."
  { key: "rm-td-big-gym", kind: "todo-remove", target: "td-big-gym" },
  { key: "td-big-gym-optimise", kind: "todo", list: "big",
    text: "Optimise the gym routine so it works best for you: log every set, then tune exercises, volume and days with Claude" },
  { key: "rm-td-big-dofe", kind: "todo-remove", target: "td-big-dofe" },
  { key: "td-big-dofe-admin", kind: "todo", list: "big",
    text: "DofE Gold admin: get every section signed off and submitted on eDofE (evidence, assessor reports)" },
  // --- appended 2026-11-04 · habit check-in, backlog 30 Oct – 3 Nov (at Dad's) ----------
  // Dan: "Sunday and Friday were BS days… Friday was probably like a zero. Saturday was probably
  // like a 4" (football game most of the day), "Sunday… like a 2". Friday's 0 can't be stored
  // on a 1–10 scale, so it carries the BS flag only.
  { key: "hl-2026-10-30", kind: "habitLog", date: "2026-10-30", bad: { bs: true }, habits: {} },
  { key: "hl-2026-10-31", kind: "habitLog", date: "2026-10-31", rating: 4, habits: { exercise: true } },
  { key: "hl-2026-11-01", kind: "habitLog", date: "2026-11-01", rating: 2, bad: { bs: true }, habits: {} },
  // Mon 2: Gym A, watched Rocky (~2h screen), decent dinner but junk snacking after — Eat Well
  // left unticked for the snacking. "About 7.5."
  { key: "hl-2026-11-02", kind: "habitLog", date: "2026-11-02", rating: 7.5,
    habits: { exercise: true, screen: true } },
  // Tue 3: football 20–21, little screen, bed 23:00 (Garmin 82, 7h45, up 07:15). "8 out of 10."
  { key: "hl-2026-11-03", kind: "habitLog", date: "2026-11-03", rating: 8, habits: { screen: true } },
  { key: "wo-2026-11-03-football", kind: "workout", date: "2026-11-03", t: 20, e: 21, cat: "Sport",
    label: "Football", note: "From the habit check-in." },
  // --- appended 2026-11-05 · to-do review with Dan ------------------------------------------
  // Dan kept: interview, Six Easy Pieces, gym optimise, DofE admin, Stamford site, mock debrief,
  // shopping run (halfway), rosacea GP, Garmin. Everything else shipped here is off his list.
  { key: "rm3-td-mock-dates", kind: "todo-remove", target: "td-mock-dates" },
  { key: "rm3-td-isa-date", kind: "todo-remove", target: "td-isa-date" },
  { key: "rm3-td-apikey", kind: "todo-remove", target: "td-apikey" },
  { key: "rm3-td-peaks", kind: "todo-remove", target: "td-peaks" },
  { key: "rm3-td-ey-decline", kind: "todo-remove", target: "td-ey-decline" },   // decline window stays on Calendar
  { key: "rm3-td-run-close", kind: "todo-remove", target: "td-run-close" },
  // GitHub token: "don't bring it up until two weeks before" — off the list, onto the Month tab.
  { key: "rm3-td-gh-token-renew", kind: "todo-remove", target: "td-gh-token-renew" },
  { key: "ev-gh-token-renew-2027", kind: "event", date: "2027-09-16",
    text: "Renew GitHub token for Obsidian Git (expires 30 Sep) — classic token, repo scope" },
  // --- appended 2026-11-05 · LinkedIn backlog (vault: Personal/wiki/LinkedIn Posts.md) -------
  { key: "td-linkedin-posts", kind: "todo", list: "big",
    text: "LinkedIn posts: 100-miler (owed since Sep), HYROX, Higgs project, EY offer, Trafford sports mela" },
  // --- appended 2026-11-08 · Sunday planner: week of Mon 9 Nov (Week B) ---------------------
  // Vault: Personal/wiki/Week Plan.md. Interview blocks target Mock 1's gap (potential-energy curve,
  // intermolecular forces); gym blocks sized to routine v8 (A ~80, B ~85, Fri ~50 min); pool + sauna on
  // rest days; weekend mornings anchored early (the last two Dad's weekends became BS days).
  { key: "wp-2026-11-09", kind: "plan", date: "2026-11-09", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 14 + 20/60, e: 15, label: "Travel · snack", cat: "Other", note: "Week B Monday: P5 free, school ends 14:20." },
    { t: 15, e: 16 + 20/60, label: "Gym A (upper)", cat: "Gym", note: "~80 min incl. warm-up (routine v8). Log every set — the optimisation runs on those numbers." },
    { t: 17, e: 18, label: "Interview problems — out loud", cat: "Revision", note: "Mock 1 follow-up: U″ at the minimum is the effective spring constant → bond vibration frequency. Sketch, derive, say it aloud; record one." },
    { t: 18, e: 19, label: "Dinner", cat: "Other" },
    { t: 19, e: 20, label: "A-level homework", cat: "Revision", note: "Whatever is due first." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  { key: "wp-2026-11-10", kind: "plan", date: "2026-11-10", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 15, e: 16.5, label: "Interview problems + A-level homework", cat: "Revision", note: "45 min: one-page primer on intermolecular forces (London/Van der Waals, dipole–dipole, hydrogen bonding), then explain it aloud — the gap Mock 1 found. Then 45 min homework." },
    { t: 16.75, e: 17.5, label: "Pool + sauna", cat: "Sport", note: "Rest-day recovery — the routine moved pool + sauna off gym days. Optional." },
    { t: 17.75, e: 18.5, label: "Dinner (early, before football)", cat: "Other" },
    { t: 20, e: 21, label: "6-a-side · Tom", cat: "Sport" },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  { key: "wp-2026-11-11", kind: "plan", date: "2026-11-11", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 15 + 20/60, e: 15.75, label: "Travel · snack", cat: "Other", note: "Games is P5, school ends 15:20." },
    { t: 15.75, e: 17.25, label: "Gym B (legs heavier)", cat: "Gym", note: "~85 min incl. warm-up. Games was P5 — keep the squat honest, not heroic. Log every set." },
    { t: 17.5, e: 18.25, label: "Dinner", cat: "Other" },
    { t: 18.5, e: 19.5, label: "Interview problems — out loud", cat: "Revision", note: "Asymmetric well → thermal expansion: explain unprompted why the average separation grows with temperature. This was the follow-up Mock 1 left on the table." },
    { t: 19.5, e: 20.25, label: "A-level homework", cat: "Revision", note: "45 min. P3 is free today too — do the rest there." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  { key: "wp-2026-11-12", kind: "plan", date: "2026-11-12", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.5, label: "Breakfast · leave for school", cat: "Other" },
    { t: 15, e: 16.5, label: "Interview problems + A-level homework", cat: "Revision", note: "Primer: bonding (ionic, covalent, metallic) + bond energy vs kT → why things melt and boil. Explain aloud, then homework." },
    { t: 18, e: 19, label: "Dinner", cat: "Other" },
    { t: 21, e: 22, label: "Football training", cat: "Sport", note: "Home ~22:20 — bed ~23:00 tonight." },
    { t: 22.5, e: 23, label: "Wind-down · bed", cat: "Other" },
  ]},
  { key: "wp-2026-11-13", kind: "plan", date: "2026-11-13", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 15 + 20/60, e: 15 + 40/60, label: "Travel · snack", cat: "Other", note: "School ends 15:20 (P5 Economics)." },
    { t: 15 + 40/60, e: 16.5, label: "Gym skills (no legs)", cat: "Gym", note: "~50 min. Weighted pull-up + dip day (routine v7). No legs before Saturday." },
    { t: 17, e: 17.75, label: "Interview problems — out loud", cat: "Revision", note: "Mock-style: sketch one unseen function, find its features, say what physics it could be. Record it and listen back." },
    { t: 18.5, e: 19.5, label: "Dinner", cat: "Other" },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  { key: "wp-2026-11-14", kind: "plan", date: "2026-11-14", blocks: [
    { t: 8.75, e: 9, label: "Stretch", cat: "Other", note: "Up ~08:30 (assumed)." },
    { t: 10, e: 11.5, label: "Interview problems + A-level catch-up", cat: "Revision", note: "Out the door by 09:45 — the last two weekends at Dad's slid into BS days. Topic: Lennard-Jones 6–12, why the attraction goes as r⁻⁶ (induced dipoles). Library if Dad's is loud." },
    { t: 12, e: 12.75, label: "Lunch (carbs)", cat: "Other" },
    { t: 14, e: 16, label: "Football match", cat: "Sport", note: "Club or school — time assumed 14:00." },
    { t: 22.5, e: 23, label: "Wind-down", cat: "Other" },
  ]},
  { key: "wp-2026-11-15", kind: "plan", date: "2026-11-15", blocks: [
    { t: 9, e: 9.25, label: "Stretch", cat: "Other" },
    { t: 10, e: 10 + 20/60, label: "Answer the planner's questions", cat: "Other", note: "In the Planning and Calendar chat — next week is built from the answers." },
    { t: 10.5, e: 12, label: "Interview problems + A-level", cat: "Revision", note: "Listen back to the week's recordings; name the weakest answer — that's next week's target." },
    { t: 13, e: 14, label: "Pool + sauna", cat: "Sport", note: "Rest day." },
    { t: 18, e: 18.5, label: "School-week setup", cat: "Other", note: "Bag, kit, gym clothes for Mon + Wed." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  // --- appended 2026-11-09 · habit check-in, scores only (detail to follow from Dan) ---
  { key: "hl-2026-11-04", kind: "habitLog", date: "2026-11-04", rating: 6.5, habits: {} },
  { key: "hl-2026-11-05", kind: "habitLog", date: "2026-11-05", rating: 8, habits: {} },
  { key: "hl-2026-11-06", kind: "habitLog", date: "2026-11-06", rating: 8, habits: {} },
  { key: "hl-2026-11-07", kind: "habitLog", date: "2026-11-07", rating: 6.5, habits: {} },
  { key: "hl-2026-11-08", kind: "habitLog", date: "2026-11-08", rating: 8.5, habits: {} },
  // --- appended 2026-11-09 · Utsav Charity Run (ADS × Trafford Hindu Society) ---------------
  // Sun 15 Nov 14:00, Stamford Park, 11,048 m. Sunday re-planned: the 13:00 pool slot gives way.
  { key: "ev-utsav-run-15nov", kind: "event", date: "2026-11-15",
    text: "🏃 Utsav Charity Run — Stamford Park, 14:00 (11,048 m). Dan organising" },
  { key: "kd-utsav-run", kind: "keyDate", name: "Utsav run", date: "2026-11-15" },
  { key: "td-utsav-reels-riyan", kind: "todo", due: "2026-11-10", star: true,
    text: "Film Utsav run promo reels with Riyan" },
  { key: "td-utsav-park-check", kind: "todo", due: "2026-11-11",
    text: "Utsav run: confirm meeting point + postcode, and check whether the park needs booking" },
  { key: "rm-wp-2026-11-15", kind: "plan-remove", date: "2026-11-15", target: "wp-2026-11-15" },
  { key: "wp-2026-11-15-v2", kind: "plan", date: "2026-11-15", blocks: [
    { t: 9, e: 9.25, label: "Stretch", cat: "Other" },
    { t: 10, e: 10 + 20/60, label: "Answer the planner's questions", cat: "Other", note: "In the Planning and Calendar chat." },
    { t: 10.5, e: 12, label: "Interview problems + A-level", cat: "Revision", note: "Listen back to the week's recordings; name the weakest answer." },
    { t: 12, e: 12.75, label: "Lunch (carbs)", cat: "Other" },
    { t: 13, e: 14, label: "Utsav run set-up · Stamford Park", cat: "Other", note: "Organiser: meeting point, first-aid kit, JustGiving QR." },
    { t: 14, e: 16, label: "Utsav Charity Run · 11,048 m", cat: "Sport", note: "End time assumed (~2h incl. walkers)." },
    { t: 18, e: 18.5, label: "School-week setup", cat: "Other", note: "Bag, kit, gym clothes for Mon + Wed." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  // --- appended 2026-11-10 · Utsav show date (Dan: "Utsav is on the 27th") ----------------
  { key: "ev-utsav-show-27nov", kind: "event", date: "2026-11-27",
    text: "🪔 Utsav: Trafford Hindu Society show (announce run total)" },
  { key: "td-utsav-headcount-post", kind: "todo", due: "2026-11-12",
    text: "Utsav run: post the 'X people signed up' headcount (numbers from Riyan's form)" },
  // --- appended 2026-11-10 · Dan's answers (9 Nov): school game Sat MORNING; Sunday games too ----------
  // Times not given — assumed and marked. Sunday games "will probably be more regular" from now.
  { key: "rm-wp-2026-11-14-v1", kind: "plan-remove", date: "2026-11-14", target: "wp-2026-11-14",
    labels: ["Interview problems + A-level catch-up", "Lunch (carbs)", "Football match"] },
  { key: "wp-2026-11-14-v2", kind: "plan", date: "2026-11-14", blocks: [
    { t: 9.5, e: 12, label: "School football match", cat: "Sport", note: "Morning game (Dan, 9 Nov) — kick-off time assumed ~10:00; tell the planner the real one." },
    { t: 12.5, e: 13.25, label: "Lunch", cat: "Other" },
    { t: 14, e: 15.5, label: "Interview problems + A-level catch-up", cat: "Revision", note: "Moved to the afternoon for the match. Topic: Lennard-Jones 6–12, why the attraction goes as r⁻⁶ (induced dipoles)." },
  ]},
  { key: "rm-wp-2026-11-15-v1", kind: "plan-remove", date: "2026-11-15", target: "wp-2026-11-15",
    labels: ["Answer the planner's questions", "Interview problems + A-level", "Pool + sauna"] },
  // --- appended 2026-11-10 · Sun 15 Nov re-planned around the Utsav run (Dan organising, 14:00) -------
  // v2 had assumed a Sunday match; with the run that day, no match is planned this Sunday.
  { key: "rm-wp-2026-11-15-v2", kind: "plan-remove", date: "2026-11-15", target: "wp-2026-11-15-v2" },
  { key: "wp-2026-11-15-v3", kind: "plan", date: "2026-11-15", blocks: [
    { t: 9.5, e: 9.84, label: "Answer the planner's questions", cat: "Other", note: "In the Planning and Calendar chat." },
    { t: 10.5, e: 12, label: "Interview problems + A-level", cat: "Revision", note: "Listen back to the week's recordings; name the weakest answer — that's next week's target." },
    { t: 12, e: 12.75, label: "Lunch", cat: "Other" },
    { t: 13, e: 14, label: "Stamford Park set-up", cat: "Work", note: "Utsav Charity Run — you're organising. Meeting point + postcode: see the ADS page." },
    { t: 14, e: 16, label: "Utsav Charity Run (11,048 m)", cat: "Sport", note: "ADS × Trafford Hindu Society. One metre per £1 Utsav raised last year. Pack-down included." },
  ]},
  // --- appended 2026-11-10 · Dan: no football Tue/Thu this week; real kick-off times; travel ---------
  // "I'm not doing football training this week on Tuesday or Thursday... I've definitely got some extra
  // space to lock in more on interviews." Sat: meet 12:30, kick-off 14:00. Sun: meet 09:15, kick-off 10:00.
  { key: "rm-wp-2026-11-10-fb", kind: "plan-remove", date: "2026-11-10", target: "wp-2026-11-10",
    labels: ["6-a-side · Tom", "Dinner (early, before football)"] },
  { key: "wp-2026-11-10-v2", kind: "plan", date: "2026-11-10", blocks: [
    { t: 18, e: 18.75, label: "Dinner", cat: "Other" },
    { t: 19.5, e: 20.5, label: "Interview problems — out loud", cat: "Revision", note: "Extra block — no 6-a-side this week. Mock-style: one unseen problem, talk the whole way, record it." },
  ]},
  { key: "rm-wp-2026-11-12-fb", kind: "plan-remove", date: "2026-11-12", target: "wp-2026-11-12",
    labels: ["Football training", "Wind-down · bed"] },
  { key: "wp-2026-11-12-v2", kind: "plan", date: "2026-11-12", blocks: [
    { t: 19.5, e: 20.5, label: "Interview problems — out loud", cat: "Revision", note: "Extra block — no training this week. Explain the Lennard-Jones curve start to finish, unprompted: shape, minimum, force, spring constant, thermal expansion." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30 — no late training tonight." },
  ]},
  { key: "rm-wp-2026-11-14-v2", kind: "plan-remove", date: "2026-11-14", target: "wp-2026-11-14-v2" },
  { key: "wp-2026-11-14-v3", kind: "plan", date: "2026-11-14", blocks: [
    { t: 10, e: 11.5, label: "Interview problems + A-level catch-up", cat: "Revision", note: "Topic: Lennard-Jones 6–12, why the attraction goes as r⁻⁶ (induced dipoles)." },
    { t: 11.75, e: 12.25, label: "Lunch (carbs)", cat: "Other" },
    { t: 12.5, e: 16, label: "School football match", cat: "Sport", note: "Meet 12:30, kick-off 14:00 (Dan, 10 Nov)." },
  ]},
  { key: "rm-wp-2026-11-15-am", kind: "plan-remove", date: "2026-11-15", target: "wp-2026-11-15-v3",
    labels: ["Answer the planner's questions", "Interview problems + A-level", "Lunch"] },
  { key: "rm-wp-2026-11-15-stretch", kind: "plan-remove", date: "2026-11-15", target: "wp-2026-11-15", labels: ["Stretch"] },
  { key: "wp-2026-11-15-v4", kind: "plan", date: "2026-11-15", blocks: [
    { t: 8.5, e: 8.75, label: "Stretch", cat: "Other" },
    { t: 9.25, e: 11.75, label: "Sunday football match", cat: "Sport", note: "Meet 09:15, kick-off 10:00 (Dan, 10 Nov)." },
    { t: 12, e: 12.75, label: "Lunch + answer the planner's questions", cat: "Other", note: "In the Planning and Calendar chat — 10 minutes." },
    { t: 16.5, e: 17.5, label: "Interview recordings review", cat: "Revision", note: "Listen back to the week's recordings; name the weakest answer — that's next week's target." },
  ]},
  // --- appended 2026-11-10 · fix: key clash on Sun 15 ----------------------------------------------
  // Two sessions both wrote "wp-2026-11-15-v2" (the Utsav session's applied; the planner's never did and
  // is removed). The planner's rm-wp-2026-11-15-v2 then also cleared the Utsav session's evening blocks.
  // Put those back. Rule for re-plans: grep for the key before appending.
  { key: "wp-2026-11-15-v5", kind: "plan", date: "2026-11-15", blocks: [
    { t: 18, e: 18.5, label: "School-week setup", cat: "Other", note: "Bag, kit, gym clothes for Mon + Wed." },
    { t: 22, e: 22.5, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 22:30." },
  ]},
  // --- appended 2026-11-12 · Ironman 2027 entry decision (vault: ADS/wiki/Ironman 2027.md) ---
  { key: "td-ironman-entry-decision", kind: "todo", due: "2026-11-18", star: true, list: "big",
    text: "Ironman 2027: decide Leeds (15 Aug) vs Vichy (22 Aug) with Ian + Varish — Leeds Flex90 entry ends 18 Nov, Vichy 25 Nov" },
  // --- appended 2026-11-12 · gym chat: Dan asked for the gym setup on his to-do list ----------
  { key: "td-gym-app-setup-12nov", kind: "todo", due: "2026-11-12", star: true,
    text: "Set up the gym tracking app and enter Gym A, Gym B and Skills" },
  { key: "td-gym-specifics-chat", kind: "todo", due: "2026-11-15",
    text: "Gym chat with Claude: specifics (Y raise, Tuesday sessions, missing numbers)" },
  { key: "td-gym-review-26nov", kind: "todo", due: "2026-11-26",
    text: "Gym routine 4-week review with Claude: send app screenshots first" },
  // --- appended 2026-11-12 · Ironman to-do: "Ian" was dictation for Ayaan ---
  { key: "rm-td-ironman-entry-decision", kind: "todo-remove", target: "td-ironman-entry-decision" },
  { key: "td-ironman-entry-decision-v2", kind: "todo", due: "2026-11-18", star: true, list: "big",
    text: "Ironman 2027 (ADS): decide Leeds (15 Aug) vs Vichy (22 Aug) with Ayaan + Varish — Leeds Flex90 entry ends 18 Nov, Vichy 25 Nov" },
  // --- appended 2026-11-12 · gym chat: exercise ticks (times not given, so no timeline blocks) ---
  // Tue 10 Nov back + biceps at PureGym with Aryaman and Rory · Wed 11 Nov Gym B · Thu 12 Nov 1 km swim.
  { key: "hl-ex-2026-11-10-gymchat", kind: "habitLog", date: "2026-11-10", habits: { exercise: true } },
  { key: "hl-ex-2026-11-11-gymchat", kind: "habitLog", date: "2026-11-11", habits: { exercise: true } },
  { key: "hl-ex-2026-11-12-gymchat", kind: "habitLog", date: "2026-11-12", habits: { exercise: true } },
  // --- appended 2026-11-12 · IRONMAN Leeds chosen (vault: ADS/wiki/Ironman 2027.md) ---
  { key: "ev-ironman-leeds-2027", kind: "event", date: "2027-08-15", text: "IRONMAN Leeds — full distance, Roundhay Park (Dan, Ayaan, Varish)" },
  { key: "kd-ironman-leeds-2027", kind: "keyDate", name: "Ironman Leeds", date: "2027-08-15" },
  { key: "rm-td-ironman-entry-decision-v2", kind: "todo-remove", target: "td-ironman-entry-decision-v2" },
  { key: "td-ironman-leeds-enter", kind: "todo", due: "2026-11-18", star: true, list: "big",
    text: "Enter IRONMAN Leeds (£752.64) — Dan, Ayaan + Varish all by Wed 18 Nov for Flex90" },
  { key: "td-ironman-swim-lessons", kind: "todo", due: "2026-11-30", list: "big",
    text: "Ironman: book front-crawl lessons / masters swim squad — 3 swims a week from December" },
  // --- appended 2026-11-12 · this morning's swim; Thursday 07:30 swim is now a regular slot ----
  { key: "wo-2026-11-12-swim", kind: "workout", date: "2026-11-12", t: 7.5, e: 8.5, cat: "Sport",
    label: "Swim 1 km", note: "Late school start. Now a regular Thursday slot (Google Calendar, from 19 Nov)." },
  // --- appended 2026-11-12 · monthly Garmin export (recurring in Google Calendar on the 12th) ---
  { key: "td-garmin-export-12nov", kind: "todo", due: "2026-11-14",
    text: "Garmin export (requested 12 Nov): when the email lands, upload the file to the Gym routine chat" },
  { key: "td-garmin-export-12dec", kind: "todo", due: "2026-12-12",
    text: "Monthly Garmin data export (last 30 days) → send to Claude with Hevy screenshots" },
  // --- appended 2026-11-12 · habit check-in, scores only ---
  { key: "hl-2026-11-09", kind: "habitLog", date: "2026-11-09", rating: 7.5, habits: {} },
  { key: "hl-2026-11-10", kind: "habitLog", date: "2026-11-10", rating: 7.5, habits: {} },
  { key: "hl-2026-11-11", kind: "habitLog", date: "2026-11-11", rating: 7, habits: {} },
  // --- appended 2026-11-12 · first Garmin export (vault: Personal/wiki/Garmin Data.md) ----------
  // Real sleep from 19 Oct (the start of app tracking) replaces the 8h assumption. `date` = wake date.
  // No bed ticks added: not one night since 19 Oct was he asleep by 22:30 (earliest 23:04).
  { key: "sl-2026-10-20", kind: "sleep", date: "2026-10-20", bed: "23:04", wake: "06:13", hours: 5.83, score: 58 },
  { key: "sl-2026-10-21", kind: "sleep", date: "2026-10-21", bed: "23:24", wake: "07:10", hours: 7.53, score: 80 },
  { key: "sl-2026-10-22", kind: "sleep", date: "2026-10-22", bed: "01:31", wake: "08:00", hours: 6.2, score: 58 },
  { key: "sl-2026-10-23", kind: "sleep", date: "2026-10-23", bed: "01:56", wake: "08:26", hours: 6.0, score: 49 },
  { key: "sl-2026-10-24", kind: "sleep", date: "2026-10-24", bed: "02:04", wake: "09:57", hours: 6.37, score: 44 },
  { key: "sl-2026-10-25", kind: "sleep", date: "2026-10-25", bed: "01:40", wake: "11:53", hours: 9.5, score: 69 },
  { key: "sl-2026-10-26", kind: "sleep", date: "2026-10-26", bed: "01:59", wake: "10:16", hours: 7.25, score: 54 },
  { key: "sl-2026-10-27", kind: "sleep", date: "2026-10-27", bed: "01:36", wake: "10:16", hours: 7.85, score: 68 },
  { key: "sl-2026-10-28", kind: "sleep", date: "2026-10-28", bed: "01:07", wake: "08:15", hours: 7.12, score: 80 },
  { key: "sl-2026-10-29", kind: "sleep", date: "2026-10-29", bed: "03:48", wake: "09:34", hours: 5.65, score: 53 },
  { key: "sl-2026-10-30", kind: "sleep", date: "2026-10-30", bed: "01:56", wake: "12:15", hours: 8.87, score: 58 },
  { key: "sl-2026-10-31", kind: "sleep", date: "2026-10-31", bed: "03:03", wake: "10:10", hours: 6.5, score: 67 },
  { key: "sl-2026-11-01", kind: "sleep", date: "2026-11-01", bed: "01:48", wake: "10:46", hours: 8.88, score: 77 },
  { key: "sl-2026-11-02", kind: "sleep", date: "2026-11-02", bed: "02:59", wake: "07:06", hours: 3.97, score: 43 },
  { key: "sl-2026-11-03", kind: "sleep", date: "2026-11-03", bed: "00:41", wake: "07:24", hours: 6.6, score: 61 },
  { key: "sl-2026-11-04", kind: "sleep", date: "2026-11-04", bed: "23:29", wake: "07:24", hours: 7.75, score: 82 },
  { key: "sl-2026-11-05", kind: "sleep", date: "2026-11-05", bed: "23:36", wake: "06:51", hours: 6.42, score: 59 },
  { key: "sl-2026-11-06", kind: "sleep", date: "2026-11-06", bed: "00:32", wake: "07:05", hours: 6.53, score: 63 },
  { key: "sl-2026-11-07", kind: "sleep", date: "2026-11-07", bed: "01:22", wake: "11:30", hours: 9.5, score: 81 },
  { key: "sl-2026-11-08", kind: "sleep", date: "2026-11-08", bed: "01:17", wake: "08:52", hours: 7.38, score: 74 },
  // Sessions already logged with guessed times → Garmin's real times (matched by label).
  { key: "we-g-2026-10-19-swim", kind: "workout-edit", date: "2026-10-19", label: "Swim + sauna", t: 17.03, e: 17.32, note: "Garmin: 875 m, 17:02–17:19. Sauna not recorded." },
  { key: "we-g-2026-10-21-swim", kind: "workout-edit", date: "2026-10-21", label: "Swim · Total Fitness", t: 18.25, e: 18.35, note: "Garmin: 250 m, 18:15–18:21." },
  { key: "we-g-2026-10-24-hyrox", kind: "workout-edit", date: "2026-10-24", label: "Mock HYROX", t: 12.45, e: 14.17, note: "Garmin: 12:27–14:10, 103 min, avg HR 149." },
  { key: "we-g-2026-10-26-hyrox", kind: "workout-edit", date: "2026-10-26", label: "HYROX session (easy) · with Ian", t: 12.15, e: 13.33, note: "With Ayaan. Garmin: 12:09–13:20, avg HR 123." },
  { key: "we-g-2026-10-26-swim", kind: "workout-edit", date: "2026-10-26", label: "Swim", t: 13.75, e: 13.95, note: "Garmin: 300 m, 13:45–13:58." },
  { key: "we-g-2026-10-26-sauna", kind: "workout-edit", date: "2026-10-26", label: "Sauna", t: 13.95, e: 14.3, note: "After the swim. Time approximate." },
  { key: "we-g-2026-10-28-hyrox", kind: "workout-edit", date: "2026-10-28", label: "HYROX doubles · Birmingham", t: 13.17, e: 14.52, note: "Garmin: 13:10–14:31, avg HR 168. Official finish 1:17:00." },
  { key: "we-g-2026-11-03-football", kind: "workout-edit", date: "2026-11-03", label: "Football", t: 20.08, e: 21.1, note: "Garmin: 20:05–21:06, avg HR 143." },
  { key: "we-g-2026-11-12-swim", kind: "workout-edit", date: "2026-11-12", label: "Swim 1 km", t: 7.92, e: 8.72, note: "Garmin: 1,000 m 07:55–08:20, then 250 m to 08:42. Regular Thursday slot from 19 Nov." },
  // Planned gym blocks that happened → actual times.
  { key: "we-g-2026-11-02-gym", kind: "workout-edit", date: "2026-11-02", label: "Gym A (upper)", t: 15.85, e: 17.03, note: "Garmin (logged as Cardio): 15:51–17:02." },
  { key: "we-g-2026-11-06-gym", kind: "workout-edit", date: "2026-11-06", label: "Gym skills (no legs)", t: 15.42, e: 16.27, note: "Garmin: 15:25–16:16." },
  { key: "we-g-2026-11-09-gym", kind: "workout-edit", date: "2026-11-09", label: "Gym A (upper)", t: 15, e: 16.03, note: "Garmin: 15:00–16:01." },
  // Sessions the app never had.
  { key: "wo-g-2026-10-29-swim", kind: "workout", date: "2026-10-29", t: 16.97, e: 17.07, cat: "Sport", label: "Swim 275 m", note: "Garmin, 16:58." },
  { key: "wo-g-2026-11-02-swim", kind: "workout", date: "2026-11-02", t: 17.4, e: 17.5, cat: "Sport", label: "Swim 275 m", note: "Garmin, 17:24." },
  { key: "wo-g-2026-11-06-swim", kind: "workout", date: "2026-11-06", t: 16.43, e: 16.53, cat: "Sport", label: "Swim 325 m", note: "Garmin, 16:26." },
  { key: "wo-g-2026-11-09-swim", kind: "workout", date: "2026-11-09", t: 16.63, e: 16.8, cat: "Sport", label: "Swim 350 m", note: "Garmin, 16:38." },
  { key: "wo-g-2026-11-10-gym", kind: "workout", date: "2026-11-10", t: 15.05, e: 16.42, cat: "Gym", label: "Back + biceps · PureGym", note: "With Aryaman and Rory. Garmin: 15:03–16:25." },
  // The export arrived; Garmin now reaches Claude by monthly export (Dec one stays).
  { key: "dn-td-garmin-export-12nov", kind: "todo-done", target: "td-garmin-export-12nov" },
  { key: "dn-td-garmin-connect", kind: "todo-done", target: "td-garmin-connect" },
  // --- appended 2026-11-12 · Garmin backfill to the start of the data + bed rule 23:00 (+15) ------
  // Dan: "change the bedtime requirement to 11 and give a 15 minute leeway" and fill every day the
  // export covers. Bed ticked when Garmin has him asleep by 23:15 (night of = the evening's date).
  // Summer holiday tinted off so the old days don't open with school lessons on them.
  { key: "hol-summer-2026", kind: "holiday", type: "off", start: "2026-07-18", end: "2026-09-06", label: "Summer holidays" },
  // Real sleep, 6 Aug → 19 Oct (20 Oct onward shipped earlier today).
  { key: "sl-2026-08-06", kind: "sleep", date: "2026-08-06", bed: "01:54", wake: "11:59", hours: 7.95, score: 48 },
  { key: "sl-2026-08-07", kind: "sleep", date: "2026-08-07", bed: "02:53", wake: "10:35", hours: 6.57, score: 44 },
  { key: "sl-2026-08-08", kind: "sleep", date: "2026-08-08", bed: "01:36", wake: "11:13", hours: 9.05, score: 80 },
  { key: "sl-2026-08-09", kind: "sleep", date: "2026-08-09", bed: "02:10", wake: "06:14", hours: 3.97, score: 45 },
  { key: "sl-2026-08-10", kind: "sleep", date: "2026-08-10", bed: "00:50", wake: "10:52", hours: 9.0, score: 76 },
  { key: "sl-2026-08-11", kind: "sleep", date: "2026-08-11", bed: "02:11", wake: "09:12", hours: 6.48, score: 64 },
  { key: "sl-2026-08-12", kind: "sleep", date: "2026-08-12", bed: "00:36", wake: "08:33", hours: 7.07, score: 50 },
  { key: "sl-2026-08-13", kind: "sleep", date: "2026-08-13", bed: "01:02", wake: "08:36", hours: 6.48, score: 48 },
  { key: "sl-2026-08-14", kind: "sleep", date: "2026-08-14", bed: "01:50", wake: "10:04", hours: 5.38, score: 38 },
  { key: "sl-2026-08-15", kind: "sleep", date: "2026-08-15", bed: "01:54", wake: "06:39", hours: 4.72, score: 55 },
  { key: "sl-2026-08-16", kind: "sleep", date: "2026-08-16", bed: "01:50", wake: "07:53", hours: 3.78, score: 40 },
  { key: "sl-2026-08-17", kind: "sleep", date: "2026-08-17", bed: "01:52", wake: "08:48", hours: 6.22, score: 65 },
  { key: "sl-2026-08-18", kind: "sleep", date: "2026-08-18", bed: "01:15", wake: "06:04", hours: 4.75, score: 61 },
  { key: "sl-2026-08-19", kind: "sleep", date: "2026-08-19", bed: "23:50", wake: "08:42", hours: 7.72, score: 71 },
  { key: "sl-2026-08-20", kind: "sleep", date: "2026-08-20", bed: "23:59", wake: "10:23", hours: 8.27, score: 51 },
  { key: "sl-2026-08-21", kind: "sleep", date: "2026-08-21", bed: "00:26", wake: "07:46", hours: 7.3, score: 72 },
  { key: "sl-2026-08-23", kind: "sleep", date: "2026-08-23", bed: "00:32", wake: "07:58", hours: 6.88, score: 54 },
  { key: "sl-2026-08-24", kind: "sleep", date: "2026-08-24", bed: "01:07", wake: "09:14", hours: 7.23, score: 63 },
  { key: "sl-2026-08-25", kind: "sleep", date: "2026-08-25", bed: "00:25", wake: "09:15", hours: 8.72, score: 86 },
  { key: "sl-2026-08-26", kind: "sleep", date: "2026-08-26", bed: "01:52", wake: "12:06", hours: 9.77, score: 80 },
  { key: "sl-2026-08-28", kind: "sleep", date: "2026-08-28", bed: "02:01", wake: "11:33", hours: 9.0, score: 80 },
  { key: "sl-2026-08-29", kind: "sleep", date: "2026-08-29", bed: "02:23", wake: "08:43", hours: 6.27, score: 69 },
  { key: "sl-2026-08-30", kind: "sleep", date: "2026-08-30", bed: "02:57", wake: "11:53", hours: 8.53, score: 81 },
  { key: "sl-2026-08-31", kind: "sleep", date: "2026-08-31", bed: "03:46", wake: "07:32", hours: 3.75, score: 41 },
  { key: "sl-2026-09-01", kind: "sleep", date: "2026-09-01", bed: "00:13", wake: "07:29", hours: 6.77, score: 69 },
  { key: "sl-2026-09-02", kind: "sleep", date: "2026-09-02", bed: "00:36", wake: "07:30", hours: 6.55, score: 59 },
  { key: "sl-2026-09-03", kind: "sleep", date: "2026-09-03", bed: "01:04", wake: "07:49", hours: 6.75, score: 66 },
  { key: "sl-2026-09-04", kind: "sleep", date: "2026-09-04", bed: "02:26", wake: "09:14", hours: 6.55, score: 67 },
  { key: "sl-2026-09-05", kind: "sleep", date: "2026-09-05", bed: "01:32", wake: "09:27", hours: 7.73, score: 80 },
  { key: "sl-2026-09-06", kind: "sleep", date: "2026-09-06", bed: "02:21", wake: "10:04", hours: 6.97, score: 63 },
  { key: "sl-2026-09-07", kind: "sleep", date: "2026-09-07", bed: "23:39", wake: "06:28", hours: 6.32, score: 63 },
  { key: "sl-2026-09-08", kind: "sleep", date: "2026-09-08", bed: "23:53", wake: "06:41", hours: 4.37, score: 33 },
  { key: "sl-2026-09-09", kind: "sleep", date: "2026-09-09", bed: "23:49", wake: "05:49", hours: 5.82, score: 66 },
  { key: "sl-2026-09-10", kind: "sleep", date: "2026-09-10", bed: "23:33", wake: "07:30", hours: 7.75, score: 71 },
  { key: "sl-2026-09-11", kind: "sleep", date: "2026-09-11", bed: "23:36", wake: "06:45", hours: 7.07, score: 67 },
  { key: "sl-2026-09-12", kind: "sleep", date: "2026-09-12", bed: "00:16", wake: "09:33", hours: 7.87, score: 59 },
  { key: "sl-2026-09-13", kind: "sleep", date: "2026-09-13", bed: "00:21", wake: "06:39", hours: 6.27, score: 70 },
  { key: "sl-2026-09-14", kind: "sleep", date: "2026-09-14", bed: "00:53", wake: "09:40", hours: 7.97, score: 57 },
  { key: "sl-2026-09-15", kind: "sleep", date: "2026-09-15", bed: "23:59", wake: "07:33", hours: 7.45, score: 77 },
  { key: "sl-2026-09-16", kind: "sleep", date: "2026-09-16", bed: "00:22", wake: "07:22", hours: 6.65, score: 69 },
  { key: "sl-2026-09-17", kind: "sleep", date: "2026-09-17", bed: "23:19", wake: "05:54", hours: 6.47, score: 56 },
  { key: "sl-2026-09-18", kind: "sleep", date: "2026-09-18", bed: "22:55", wake: "07:07", hours: 7.78, score: 81 },
  { key: "sl-2026-09-19", kind: "sleep", date: "2026-09-19", bed: "00:15", wake: "09:12", hours: 8.68, score: 87 },
  { key: "sl-2026-09-20", kind: "sleep", date: "2026-09-20", bed: "02:18", wake: "09:58", hours: 7.25, score: 73 },
  { key: "sl-2026-09-21", kind: "sleep", date: "2026-09-21", bed: "00:47", wake: "07:00", hours: 5.7, score: 58 },
  { key: "sl-2026-09-22", kind: "sleep", date: "2026-09-22", bed: "22:28", wake: "06:40", hours: 7.87, score: 68 },
  { key: "sl-2026-09-23", kind: "sleep", date: "2026-09-23", bed: "23:40", wake: "06:50", hours: 7.03, score: 79 },
  { key: "sl-2026-09-24", kind: "sleep", date: "2026-09-24", bed: "22:38", wake: "07:10", hours: 8.18, score: 72 },
  { key: "sl-2026-09-25", kind: "sleep", date: "2026-09-25", bed: "23:28", wake: "06:59", hours: 6.83, score: 61 },
  { key: "sl-2026-09-26", kind: "sleep", date: "2026-09-26", bed: "23:28", wake: "07:47", hours: 7.5, score: 62 },
  { key: "sl-2026-09-27", kind: "sleep", date: "2026-09-27", bed: "00:07", wake: "08:37", hours: 8.48, score: 87 },
  { key: "sl-2026-09-28", kind: "sleep", date: "2026-09-28", bed: "00:06", wake: "06:50", hours: 5.9, score: 62 },
  { key: "sl-2026-09-29", kind: "sleep", date: "2026-09-29", bed: "23:04", wake: "07:17", hours: 8.08, score: 63 },
  { key: "sl-2026-09-30", kind: "sleep", date: "2026-09-30", bed: "23:44", wake: "07:16", hours: 7.13, score: 66 },
  { key: "sl-2026-10-01", kind: "sleep", date: "2026-10-01", bed: "22:41", wake: "07:50", hours: 8.65, score: 68 },
  { key: "sl-2026-10-02", kind: "sleep", date: "2026-10-02", bed: "22:50", wake: "06:11", hours: 6.48, score: 46 },
  { key: "sl-2026-10-03", kind: "sleep", date: "2026-10-03", bed: "01:21", wake: "07:29", hours: 6.13, score: 71 },
  { key: "sl-2026-10-04", kind: "sleep", date: "2026-10-04", bed: "23:47", wake: "09:47", hours: 8.87, score: 71 },
  { key: "sl-2026-10-05", kind: "sleep", date: "2026-10-05", bed: "00:38", wake: "07:17", hours: 6.63, score: 75 },
  { key: "sl-2026-10-06", kind: "sleep", date: "2026-10-06", bed: "23:37", wake: "07:00", hours: 7.15, score: 62 },
  { key: "sl-2026-10-07", kind: "sleep", date: "2026-10-07", bed: "23:27", wake: "08:00", hours: 7.78, score: 68 },
  { key: "sl-2026-10-08", kind: "sleep", date: "2026-10-08", bed: "23:50", wake: "08:41", hours: 8.37, score: 63 },
  { key: "sl-2026-10-09", kind: "sleep", date: "2026-10-09", bed: "23:40", wake: "08:53", hours: 8.72, score: 83 },
  { key: "sl-2026-10-10", kind: "sleep", date: "2026-10-10", bed: "01:21", wake: "07:48", hours: 6.08, score: 58 },
  { key: "sl-2026-10-11", kind: "sleep", date: "2026-10-11", bed: "23:33", wake: "08:31", hours: 8.67, score: 83 },
  { key: "sl-2026-10-12", kind: "sleep", date: "2026-10-12", bed: "00:16", wake: "08:39", hours: 7.93, score: 80 },
  { key: "sl-2026-10-19", kind: "sleep", date: "2026-10-19", bed: "01:30", wake: "07:22", hours: 5.62, score: 62 },
  // Bed by 23:00 (asleep by 23:15): 7 of 87 nights.
  { key: "hl-bed23-2026-09-17", kind: "habitLog", date: "2026-09-17", habits: { bed: true } },  // asleep 22:55
  { key: "hl-bed23-2026-09-21", kind: "habitLog", date: "2026-09-21", habits: { bed: true } },  // asleep 22:28
  { key: "hl-bed23-2026-09-23", kind: "habitLog", date: "2026-09-23", habits: { bed: true } },  // asleep 22:38
  { key: "hl-bed23-2026-09-28", kind: "habitLog", date: "2026-09-28", habits: { bed: true } },  // asleep 23:04
  { key: "hl-bed23-2026-09-30", kind: "habitLog", date: "2026-09-30", habits: { bed: true } },  // asleep 22:41
  { key: "hl-bed23-2026-10-01", kind: "habitLog", date: "2026-10-01", habits: { bed: true } },  // asleep 22:50
  { key: "hl-bed23-2026-10-19", kind: "habitLog", date: "2026-10-19", habits: { bed: true } },  // asleep 23:04
  // Every workout before 19 Oct (later ones shipped earlier today). Each ticks Exercise.
  { key: "wo-g-23901745069", kind: "workout", date: "2026-08-08", t: 16.78, e: 17.3, cat: "Gym", label: "Cardio", note: "Garmin: 16:47, 31 min, avg HR 119" },
  { key: "wo-g-23941729036", kind: "workout", date: "2026-08-11", t: 9.87, e: 10.59, cat: "Gym", label: "Gym", note: "Garmin: 09:52, 43 min, avg HR 106" },
  { key: "wo-g-23941729643", kind: "workout", date: "2026-08-11", t: 10.6, e: 11.75, cat: "Sport", label: "Run 10.2 km", note: "Garmin: 10:36, 69 min, avg HR 155" },
  { key: "wo-g-23941729941", kind: "workout", date: "2026-08-11", t: 12.28, e: 12.4, cat: "Sport", label: "Swim 350 m", note: "Garmin: 12:17, 7 min, avg HR 143" },
  { key: "wo-g-23941730622", kind: "workout", date: "2026-08-11", t: 19.48, e: 20.8, cat: "Sport", label: "Basketball", note: "Garmin: 19:29, 79 min, avg HR 124" },
  { key: "wo-g-23947067834", kind: "workout", date: "2026-08-12", t: 9.87, e: 10.74, cat: "Sport", label: "Run 9.3 km", note: "Garmin: 09:52, 52 min, avg HR 158" },
  { key: "wo-g-23952120682", kind: "workout", date: "2026-08-12", t: 17.68, e: 17.81, cat: "Sport", label: "Swim 350 m", note: "Garmin: 17:41, 8 min, avg HR 104" },
  { key: "wo-g-23953064902", kind: "workout", date: "2026-08-12", t: 18.78, e: 19.05, cat: "Sport", label: "Basketball", note: "Garmin: 18:47, 16 min, avg HR 107" },
  { key: "wo-g-23966861467", kind: "workout", date: "2026-08-13", t: 19.77, e: 20.87, cat: "Sport", label: "Football", note: "Garmin: 19:46, 66 min, avg HR 141" },
  { key: "wo-g-24007818950", kind: "workout", date: "2026-08-17", t: 9.8, e: 11.05, cat: "Sport", label: "Run 9.4 km", note: "Garmin: 09:48, 75 min, avg HR 152" },
  { key: "wo-g-24008029338", kind: "workout", date: "2026-08-17", t: 11.2, e: 11.38, cat: "Sport", label: "Swim 475 m", note: "Garmin: 11:12, 11 min, avg HR 125" },
  { key: "wo-g-24012474204", kind: "workout", date: "2026-08-17", t: 16.35, e: 17.9, cat: "Sport", label: "Football", note: "Garmin: 16:21, 93 min, avg HR 110" },
  { key: "wo-g-24020035466", kind: "workout", date: "2026-08-18", t: 9.43, e: 9.93, cat: "Sport", label: "Run 5.1 km", note: "Garmin: 09:26, 30 min, avg HR 138" },
  { key: "wo-g-24028039298", kind: "workout", date: "2026-08-18", t: 20.27, e: 21.0, cat: "Sport", label: "Run 4.0 km", note: "Garmin: 20:16, 44 min, avg HR 155" },
  { key: "wo-g-24094662191", kind: "workout", date: "2026-08-21", t: 9.2, e: 12.5, cat: "Activity", label: "Walk 24.4 km", note: "101-mile challenge (ADS). Garmin: 09:12, 198 min, avg HR 134" },
  { key: "wo-g-24094667804", kind: "workout", date: "2026-08-21", t: 12.52, e: 24, cat: "Sport", label: "Run 75.4 km", note: "101-mile challenge (ADS). Garmin: 12:31, 791 min, avg HR 122. Ran on past midnight." },
  { key: "wo-g-24094667804-b", kind: "workout", date: "2026-08-22", t: 0, e: 1.7, cat: "Sport", label: "Run 75.4 km (continued)", note: "101-mile challenge (ADS). Garmin: 12:31, 791 min, avg HR 122" },
  { key: "wo-g-24094669268", kind: "workout", date: "2026-08-22", t: 5.03, e: 6.58, cat: "Activity", label: "Walk 8.2 km", note: "101-mile challenge (ADS). Garmin: 05:02, 93 min, avg HR 98" },
  { key: "wo-g-24097658443", kind: "workout", date: "2026-08-22", t: 7.03, e: 15.78, cat: "Activity", label: "Walk 43.3 km", note: "101-mile challenge (ADS). Garmin: 07:02, 525 min, avg HR 101" },
  { key: "wo-g-24097260106", kind: "workout", date: "2026-08-24", t: 14.12, e: 14.92, cat: "Gym", label: "Gym", note: "Garmin: 14:07, 48 min, avg HR 96" },
  { key: "wo-g-24097658985", kind: "workout", date: "2026-08-24", t: 15.4, e: 15.5, cat: "Sport", label: "Swim 250 m", note: "Garmin: 15:24, 6 min, avg HR 97" },
  { key: "wo-g-24188414949", kind: "workout", date: "2026-08-31", t: 19.42, e: 20.69, cat: "Activity", label: "Walk 5.6 km", note: "Garmin: 19:25, 76 min, avg HR 81" },
  { key: "wo-g-24301706694", kind: "workout", date: "2026-09-07", t: 15.23, e: 15.41, cat: "Sport", label: "Swim 475 m", note: "Garmin: 15:14, 11 min, avg HR 99" },
  { key: "wo-g-24301707424", kind: "workout", date: "2026-09-08", t: 20.13, e: 21.05, cat: "Sport", label: "Football", note: "Garmin: 20:08, 55 min, avg HR 161" },
  { key: "wo-g-24309854559", kind: "workout", date: "2026-09-10", t: 14.97, e: 15.09, cat: "Gym", label: "Gym", note: "Garmin: 14:58, 7 min, avg HR 92" },
  { key: "wo-g-24385207392", kind: "workout", date: "2026-09-16", t: 16.73, e: 16.85, cat: "Sport", label: "Swim 400 m", note: "Garmin: 16:44, 7 min, avg HR 135" },
  { key: "wo-g-24478267804", kind: "workout", date: "2026-09-23", t: 16.63, e: 16.8, cat: "Sport", label: "Swim 375 m", note: "Garmin: 16:38, 10 min, avg HR 145" },
  { key: "wo-g-24816444542", kind: "workout", date: "2026-10-03", t: 13.73, e: 13.83, cat: "Sport", label: "Swim 250 m", note: "Garmin: 13:44, 6 min, avg HR 134" },
  { key: "wo-g-24816445062", kind: "workout", date: "2026-10-09", t: 14.97, e: 15.05, cat: "Sport", label: "Swim 275 m", note: "Garmin: 14:58, 5 min, avg HR 116" },
  { key: "wo-g-24816445662", kind: "workout", date: "2026-10-10", t: 12.1, e: 12.2, cat: "Sport", label: "Swim 275 m", note: "Garmin: 12:06, 6 min, avg HR 140" },
  // --- appended 2026-11-12 · day scores: real 0s + estimates for unscored past days ---------------
  // Dan: "for the days that I didn't track, assume slightly worse than the general local trend, but only
  // for the past". Real 0/10 BS days (23 + 30 Oct) stored as 0 now the scale allows it. Estimates:
  // gaps with 3+ scored neighbours (±3 days) = their mean − 0.5; else tracked mean (6.0) − 0.5,
  // ±0.5 for whether Garmin recorded exercise, smoothed over 7 days. est:true → hollow dot, and any
  // real score (app or check-in) replaces it.
  { key: "rt-2026-10-23", kind: "rating", date: "2026-10-23", value: 0 },
  { key: "rt-2026-10-30", kind: "rating", date: "2026-10-30", value: 0 },
  { key: "rte-2026-08-06", kind: "rating", date: "2026-08-06", value: 5, est: true },
  { key: "rte-2026-08-07", kind: "rating", date: "2026-08-07", value: 5, est: true },
  { key: "rte-2026-08-08", kind: "rating", date: "2026-08-08", value: 5.5, est: true },
  { key: "rte-2026-08-09", kind: "rating", date: "2026-08-09", value: 5.5, est: true },
  { key: "rte-2026-08-10", kind: "rating", date: "2026-08-10", value: 5.5, est: true },
  { key: "rte-2026-08-11", kind: "rating", date: "2026-08-11", value: 5.5, est: true },
  { key: "rte-2026-08-12", kind: "rating", date: "2026-08-12", value: 5.5, est: true },
  { key: "rte-2026-08-13", kind: "rating", date: "2026-08-13", value: 5.5, est: true },
  { key: "rte-2026-08-14", kind: "rating", date: "2026-08-14", value: 5.5, est: true },
  { key: "rte-2026-08-15", kind: "rating", date: "2026-08-15", value: 5.5, est: true },
  { key: "rte-2026-08-16", kind: "rating", date: "2026-08-16", value: 5.5, est: true },
  { key: "rte-2026-08-17", kind: "rating", date: "2026-08-17", value: 5.5, est: true },
  { key: "rte-2026-08-18", kind: "rating", date: "2026-08-18", value: 5.5, est: true },
  { key: "rte-2026-08-19", kind: "rating", date: "2026-08-19", value: 5.5, est: true },
  { key: "rte-2026-08-20", kind: "rating", date: "2026-08-20", value: 5.5, est: true },
  { key: "rte-2026-08-21", kind: "rating", date: "2026-08-21", value: 5.5, est: true },
  { key: "rte-2026-08-22", kind: "rating", date: "2026-08-22", value: 5.5, est: true },
  { key: "rte-2026-08-23", kind: "rating", date: "2026-08-23", value: 5.5, est: true },
  { key: "rte-2026-08-24", kind: "rating", date: "2026-08-24", value: 5.5, est: true },
  { key: "rte-2026-08-25", kind: "rating", date: "2026-08-25", value: 5.5, est: true },
  { key: "rte-2026-08-26", kind: "rating", date: "2026-08-26", value: 5, est: true },
  { key: "rte-2026-08-27", kind: "rating", date: "2026-08-27", value: 5, est: true },
  { key: "rte-2026-08-28", kind: "rating", date: "2026-08-28", value: 5, est: true },
  { key: "rte-2026-08-29", kind: "rating", date: "2026-08-29", value: 5, est: true },
  { key: "rte-2026-08-30", kind: "rating", date: "2026-08-30", value: 5, est: true },
  { key: "rte-2026-08-31", kind: "rating", date: "2026-08-31", value: 5, est: true },
  { key: "rte-2026-09-01", kind: "rating", date: "2026-09-01", value: 5, est: true },
  { key: "rte-2026-09-02", kind: "rating", date: "2026-09-02", value: 5, est: true },
  { key: "rte-2026-09-03", kind: "rating", date: "2026-09-03", value: 5, est: true },
  { key: "rte-2026-09-04", kind: "rating", date: "2026-09-04", value: 5, est: true },
  { key: "rte-2026-09-05", kind: "rating", date: "2026-09-05", value: 5.5, est: true },
  { key: "rte-2026-09-06", kind: "rating", date: "2026-09-06", value: 5.5, est: true },
  { key: "rte-2026-09-07", kind: "rating", date: "2026-09-07", value: 5.5, est: true },
  { key: "rte-2026-09-08", kind: "rating", date: "2026-09-08", value: 5.5, est: true },
  { key: "rte-2026-09-09", kind: "rating", date: "2026-09-09", value: 5.5, est: true },
  { key: "rte-2026-09-10", kind: "rating", date: "2026-09-10", value: 5.5, est: true },
  { key: "rte-2026-09-11", kind: "rating", date: "2026-09-11", value: 5.5, est: true },
  { key: "rte-2026-09-12", kind: "rating", date: "2026-09-12", value: 5, est: true },
  { key: "rte-2026-09-13", kind: "rating", date: "2026-09-13", value: 5.5, est: true },
  { key: "rte-2026-09-14", kind: "rating", date: "2026-09-14", value: 5, est: true },
  { key: "rte-2026-09-15", kind: "rating", date: "2026-09-15", value: 5, est: true },
  { key: "rte-2026-09-16", kind: "rating", date: "2026-09-16", value: 5, est: true },
  { key: "rte-2026-09-17", kind: "rating", date: "2026-09-17", value: 5, est: true },
  { key: "rte-2026-09-18", kind: "rating", date: "2026-09-18", value: 5, est: true },
  { key: "rte-2026-09-19", kind: "rating", date: "2026-09-19", value: 5, est: true },
  { key: "rte-2026-09-20", kind: "rating", date: "2026-09-20", value: 5, est: true },
  { key: "rte-2026-09-21", kind: "rating", date: "2026-09-21", value: 5, est: true },
  { key: "rte-2026-09-22", kind: "rating", date: "2026-09-22", value: 5, est: true },
  { key: "rte-2026-09-23", kind: "rating", date: "2026-09-23", value: 5, est: true },
  { key: "rte-2026-09-24", kind: "rating", date: "2026-09-24", value: 5, est: true },
  { key: "rte-2026-09-25", kind: "rating", date: "2026-09-25", value: 5, est: true },
  { key: "rte-2026-09-26", kind: "rating", date: "2026-09-26", value: 5, est: true },
  { key: "rte-2026-09-27", kind: "rating", date: "2026-09-27", value: 5, est: true },
  { key: "rte-2026-09-28", kind: "rating", date: "2026-09-28", value: 5, est: true },
  { key: "rte-2026-09-29", kind: "rating", date: "2026-09-29", value: 5, est: true },
  { key: "rte-2026-09-30", kind: "rating", date: "2026-09-30", value: 5, est: true },
  { key: "rte-2026-10-01", kind: "rating", date: "2026-10-01", value: 5, est: true },
  { key: "rte-2026-10-02", kind: "rating", date: "2026-10-02", value: 5, est: true },
  { key: "rte-2026-10-03", kind: "rating", date: "2026-10-03", value: 5, est: true },
  { key: "rte-2026-10-04", kind: "rating", date: "2026-10-04", value: 5, est: true },
  { key: "rte-2026-10-05", kind: "rating", date: "2026-10-05", value: 5, est: true },
  { key: "rte-2026-10-06", kind: "rating", date: "2026-10-06", value: 5.5, est: true },
  { key: "rte-2026-10-07", kind: "rating", date: "2026-10-07", value: 5.5, est: true },
  { key: "rte-2026-10-08", kind: "rating", date: "2026-10-08", value: 5.5, est: true },
  { key: "rte-2026-10-09", kind: "rating", date: "2026-10-09", value: 5.5, est: true },
  { key: "rte-2026-10-10", kind: "rating", date: "2026-10-10", value: 5.5, est: true },
  { key: "rte-2026-10-11", kind: "rating", date: "2026-10-11", value: 5.5, est: true },
  { key: "rte-2026-10-12", kind: "rating", date: "2026-10-12", value: 5.5, est: true },
  { key: "rte-2026-10-13", kind: "rating", date: "2026-10-13", value: 5, est: true },
  { key: "rte-2026-10-14", kind: "rating", date: "2026-10-14", value: 5, est: true },
  { key: "rte-2026-10-15", kind: "rating", date: "2026-10-15", value: 5, est: true },
  { key: "rte-2026-10-16", kind: "rating", date: "2026-10-16", value: 5, est: true },
  { key: "rte-2026-10-17", kind: "rating", date: "2026-10-17", value: 5.5, est: true },
  { key: "rte-2026-10-18", kind: "rating", date: "2026-10-18", value: 7.5, est: true },
  { key: "rte-2026-10-28", kind: "rating", date: "2026-10-28", value: 3.5, est: true },
  { key: "rte-2026-10-29", kind: "rating", date: "2026-10-29", value: 3, est: true },
  // --- appended 2026-11-12 · day-score estimates v2, from his logs (Dan: "use my daily logs and stuff
  // to assist that estimation"). Same "slightly worse than the local trend" rule, with local trends from
  // his own scored days: school weekdays 7.5 → 7 · weekends/holidays ~4.4 → 4–4.5, +0.5 if Garmin shows
  // training. Days the vault has evidence for are scored from it, `why` says what. Replaces v1 (rte-*).
  { key: "rte2-2026-08-06", kind: "rating", date: "2026-08-06", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-07", kind: "rating", date: "2026-08-07", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-08", kind: "rating", date: "2026-08-08", value: 5, est: true, why: "summer holiday, trained" },
  { key: "rte2-2026-08-09", kind: "rating", date: "2026-08-09", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-10", kind: "rating", date: "2026-08-10", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-11", kind: "rating", date: "2026-08-11", value: 6, est: true, why: "first check-in in 9 days; run, swim and basketball" },
  { key: "rte2-2026-08-12", kind: "rating", date: "2026-08-12", value: 5, est: true, why: "summer holiday, trained" },
  { key: "rte2-2026-08-13", kind: "rating", date: "2026-08-13", value: 5, est: true, why: "summer holiday, trained" },
  { key: "rte2-2026-08-14", kind: "rating", date: "2026-08-14", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-15", kind: "rating", date: "2026-08-15", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-16", kind: "rating", date: "2026-08-16", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-17", kind: "rating", date: "2026-08-17", value: 5, est: true, why: "summer holiday, trained" },
  { key: "rte2-2026-08-18", kind: "rating", date: "2026-08-18", value: 5, est: true, why: "summer holiday, trained" },
  { key: "rte2-2026-08-19", kind: "rating", date: "2026-08-19", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-20", kind: "rating", date: "2026-08-20", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-21", kind: "rating", date: "2026-08-21", value: 8.5, est: true, why: "101-mile challenge, day 1" },
  { key: "rte2-2026-08-22", kind: "rating", date: "2026-08-22", value: 9, est: true, why: "finished the 101 miles" },
  { key: "rte2-2026-08-23", kind: "rating", date: "2026-08-23", value: 5, est: true, why: "recovery day after the 101" },
  { key: "rte2-2026-08-24", kind: "rating", date: "2026-08-24", value: 5, est: true, why: "check-in: 'no system yet'; gym + swim" },
  { key: "rte2-2026-08-25", kind: "rating", date: "2026-08-25", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-26", kind: "rating", date: "2026-08-26", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-27", kind: "rating", date: "2026-08-27", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-28", kind: "rating", date: "2026-08-28", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-29", kind: "rating", date: "2026-08-29", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-30", kind: "rating", date: "2026-08-30", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-08-31", kind: "rating", date: "2026-08-31", value: 5, est: true, why: "summer holiday, trained" },
  { key: "rte2-2026-09-01", kind: "rating", date: "2026-09-01", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-09-02", kind: "rating", date: "2026-09-02", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-09-03", kind: "rating", date: "2026-09-03", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-09-04", kind: "rating", date: "2026-09-04", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-09-05", kind: "rating", date: "2026-09-05", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-09-06", kind: "rating", date: "2026-09-06", value: 4, est: true, why: "summer holiday: by your own 8 Sep post-mortem, late, TV, no rhythm" },
  { key: "rte2-2026-09-07", kind: "rating", date: "2026-09-07", value: 7.5, est: true, why: "EY offer accepted; first day back at school" },
  { key: "rte2-2026-09-08", kind: "rating", date: "2026-09-08", value: 8, est: true, why: "18th birthday; timetable filed, long open dump" },
  { key: "rte2-2026-09-09", kind: "rating", date: "2026-09-09", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-09-10", kind: "rating", date: "2026-09-10", value: 7, est: true, why: "school day, trained" },
  { key: "rte2-2026-09-11", kind: "rating", date: "2026-09-11", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-09-12", kind: "rating", date: "2026-09-12", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-09-13", kind: "rating", date: "2026-09-13", value: 5.5, est: true, why: "canal working party" },
  { key: "rte2-2026-09-14", kind: "rating", date: "2026-09-14", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-09-15", kind: "rating", date: "2026-09-15", value: 6.5, est: true, why: "ESAT past paper, 'didn't go amazingly'" },
  { key: "rte2-2026-09-16", kind: "rating", date: "2026-09-16", value: 7, est: true, why: "pre-Oxford dump; ESAT ~2h a day" },
  { key: "rte2-2026-09-17", kind: "rating", date: "2026-09-17", value: 7.5, est: true, why: "Oxford open day (evening)" },
  { key: "rte2-2026-09-18", kind: "rating", date: "2026-09-18", value: 7.5, est: true, why: "Oxford open day" },
  { key: "rte2-2026-09-19", kind: "rating", date: "2026-09-19", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-09-20", kind: "rating", date: "2026-09-20", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-09-21", kind: "rating", date: "2026-09-21", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-09-22", kind: "rating", date: "2026-09-22", value: 8, est: true, why: "whole Higgs analysis done in one evening" },
  { key: "rte2-2026-09-23", kind: "rating", date: "2026-09-23", value: 7, est: true, why: "school day, trained" },
  { key: "rte2-2026-09-24", kind: "rating", date: "2026-09-24", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-09-25", kind: "rating", date: "2026-09-25", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-09-26", kind: "rating", date: "2026-09-26", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-09-27", kind: "rating", date: "2026-09-27", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-09-28", kind: "rating", date: "2026-09-28", value: 6.5, est: true, why: "ESAT Lab export: Maths 2 is the crisis" },
  { key: "rte2-2026-09-29", kind: "rating", date: "2026-09-29", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-09-30", kind: "rating", date: "2026-09-30", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-01", kind: "rating", date: "2026-10-01", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-02", kind: "rating", date: "2026-10-02", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-03", kind: "rating", date: "2026-10-03", value: 5, est: true, why: "term weekend, trained" },
  { key: "rte2-2026-10-04", kind: "rating", date: "2026-10-04", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-10-05", kind: "rating", date: "2026-10-05", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-06", kind: "rating", date: "2026-10-06", value: 7.5, est: true, why: "personal statement finished" },
  { key: "rte2-2026-10-07", kind: "rating", date: "2026-10-07", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-08", kind: "rating", date: "2026-10-08", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-09", kind: "rating", date: "2026-10-09", value: 7.5, est: true, why: "UAT-UK specimen sat; technique sheet to 91 entries" },
  { key: "rte2-2026-10-10", kind: "rating", date: "2026-10-10", value: 7.5, est: true, why: "specimen re-sits: Maths 1 23/27, Physics 27/27" },
  { key: "rte2-2026-10-11", kind: "rating", date: "2026-10-11", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-10-12", kind: "rating", date: "2026-10-12", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-13", kind: "rating", date: "2026-10-13", value: 7.5, est: true, why: "ESAT sat (~72% self-estimate); decision closed: Cambridge" },
  { key: "rte2-2026-10-14", kind: "rating", date: "2026-10-14", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-15", kind: "rating", date: "2026-10-15", value: 5.5, est: true, why: "driving test failed (two majors); statement submitted" },
  { key: "rte2-2026-10-16", kind: "rating", date: "2026-10-16", value: 7, est: true, why: "school day: you lock in inside structure" },
  { key: "rte2-2026-10-17", kind: "rating", date: "2026-10-17", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-10-18", kind: "rating", date: "2026-10-18", value: 4.5, est: true, why: "term weekend (BS days cluster here)" },
  { key: "rte2-2026-10-28", kind: "rating", date: "2026-10-28", value: 6.5, est: true, why: "HYROX doubles 1:17 (target sub-1h), then Rohan's party" },
  { key: "rte2-2026-10-29", kind: "rating", date: "2026-10-29", value: 6, est: true, why: "library in the morning, dinner out with mum before she flew" },
  // --- appended 2026-11-12 · discipline trend made true (Dan: "my Garmin data ... informs you on what
  // the truth is"). `known` = habits the check-in actually assessed (from the Habit Log table), so an
  // unticked one reads as a real miss, not unknown. Garmin overrules a stated bedtime: 20 Oct asleep 23:24.
  { key: "hl-off-bed-2026-10-20", kind: "habitLog", date: "2026-10-20", habits: {}, off: ["bed"] },
  { key: "hl-known-2026-10-19", kind: "habitLog", date: "2026-10-19", habits: {}, known: ["eatwell", "exercise", "screen"] },
  { key: "hl-known-2026-10-20", kind: "habitLog", date: "2026-10-20", habits: {}, known: ["eatwell", "exercise", "screen"] },
  { key: "hl-known-2026-10-21", kind: "habitLog", date: "2026-10-21", habits: {}, known: ["eatwell", "exercise", "screen"] },
  { key: "hl-known-2026-10-22", kind: "habitLog", date: "2026-10-22", habits: {}, known: ["eatwell", "exercise"] },
  { key: "hl-known-2026-10-23", kind: "habitLog", date: "2026-10-23", habits: {}, known: ["eatwell", "exercise", "screen"] },
  { key: "hl-known-2026-10-24", kind: "habitLog", date: "2026-10-24", habits: {}, known: ["eatwell", "exercise"] },
  { key: "hl-known-2026-10-25", kind: "habitLog", date: "2026-10-25", habits: {}, known: ["eatwell", "exercise", "screen"] },
  { key: "hl-known-2026-10-26", kind: "habitLog", date: "2026-10-26", habits: {}, known: ["eatwell", "exercise"] },
  { key: "hl-known-2026-10-27", kind: "habitLog", date: "2026-10-27", habits: {}, known: ["eatwell", "exercise"] },
  { key: "hl-known-2026-10-28", kind: "habitLog", date: "2026-10-28", habits: {}, known: ["eatwell", "exercise"] },
  { key: "hl-known-2026-10-30", kind: "habitLog", date: "2026-10-30", habits: {}, known: ["eatwell", "exercise"] },
  { key: "hl-known-2026-10-31", kind: "habitLog", date: "2026-10-31", habits: {}, known: ["exercise"] },
  { key: "hl-known-2026-11-01", kind: "habitLog", date: "2026-11-01", habits: {}, known: ["exercise"] },
  { key: "hl-known-2026-11-02", kind: "habitLog", date: "2026-11-02", habits: {}, known: ["eatwell", "exercise", "screen"] },
  { key: "hl-known-2026-11-03", kind: "habitLog", date: "2026-11-03", habits: {}, known: ["eatwell", "exercise", "screen"] },
  // "Last week or so I've had a pretty very healthy diet" (Dan, 12 Nov) -> Eat Well 5-11 Nov.
  { key: "hl-eat-2026-11-05", kind: "habitLog", date: "2026-11-05", habits: { eatwell: true } },
  { key: "hl-eat-2026-11-06", kind: "habitLog", date: "2026-11-06", habits: { eatwell: true } },
  { key: "hl-eat-2026-11-07", kind: "habitLog", date: "2026-11-07", habits: { eatwell: true } },
  { key: "hl-eat-2026-11-08", kind: "habitLog", date: "2026-11-08", habits: { eatwell: true } },
  { key: "hl-eat-2026-11-09", kind: "habitLog", date: "2026-11-09", habits: { eatwell: true } },
  { key: "hl-eat-2026-11-10", kind: "habitLog", date: "2026-11-10", habits: { eatwell: true } },
  { key: "hl-eat-2026-11-11", kind: "habitLog", date: "2026-11-11", habits: { eatwell: true } },
  // New Library habit (12 Nov). Known library days so far: 26 Oct (~2h, interview prep), 29 Oct (morning).
  { key: "hl-lib-2026-10-26", kind: "habitLog", date: "2026-10-26", habits: { library: true } },
  { key: "hl-lib-2026-10-29", kind: "habitLog", date: "2026-10-29", habits: { library: true } },
  // --- appended 2026-11-12 · Garmin data export cadence (Dan exports by hand; window is 30 days) ---
  { key: "td-garmin-export-2026-12", kind: "todo", due: "2026-12-08", list: "small",
    text: "Garmin export (last 30 days) — do it every 4 weeks so there's no gap; next one early Jan" },
  // --- appended 2026-11-12 · weekend bedtime, library history + scoring, 4 Nov gym --------------
  // Dan: "12 o'clock on Fridays and Saturdays" -> Fri/Sat nights tick if Garmin has him asleep by 00:15.
  { key: "hl-bedwk-2026-09-18", kind: "habitLog", date: "2026-09-18", habits: { bed: true } },  // asleep 00:15
  { key: "hl-bedwk-2026-09-25", kind: "habitLog", date: "2026-09-25", habits: { bed: true } },  // asleep 23:28
  { key: "hl-bedwk-2026-09-26", kind: "habitLog", date: "2026-09-26", habits: { bed: true } },  // asleep 00:07
  { key: "hl-bedwk-2026-10-03", kind: "habitLog", date: "2026-10-03", habits: { bed: true } },  // asleep 23:47
  { key: "hl-bedwk-2026-10-10", kind: "habitLog", date: "2026-10-10", habits: { bed: true } },  // asleep 23:33
  // (5 weekend nights newly qualify.)
  // Library: "during ESAT pretty much every day, other than Sundays, never on a Sunday, and occasionally
  // on Saturdays" -> every school day 7 Sep - 12 Oct (term started 7 Sep), except Fri 18 Sep (Oxford
  // open day). Hours and verdict unknown, so +1 each. Saturdays left unticked ("occasionally").
  { key: "hl-lib-2026-09-07", kind: "habitLog", date: "2026-09-07", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-08", kind: "habitLog", date: "2026-09-08", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-09", kind: "habitLog", date: "2026-09-09", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-10", kind: "habitLog", date: "2026-09-10", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-11", kind: "habitLog", date: "2026-09-11", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-14", kind: "habitLog", date: "2026-09-14", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-15", kind: "habitLog", date: "2026-09-15", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-16", kind: "habitLog", date: "2026-09-16", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-17", kind: "habitLog", date: "2026-09-17", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-21", kind: "habitLog", date: "2026-09-21", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-22", kind: "habitLog", date: "2026-09-22", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-23", kind: "habitLog", date: "2026-09-23", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-24", kind: "habitLog", date: "2026-09-24", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-25", kind: "habitLog", date: "2026-09-25", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-28", kind: "habitLog", date: "2026-09-28", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-29", kind: "habitLog", date: "2026-09-29", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-09-30", kind: "habitLog", date: "2026-09-30", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-01", kind: "habitLog", date: "2026-10-01", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-02", kind: "habitLog", date: "2026-10-02", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-05", kind: "habitLog", date: "2026-10-05", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-06", kind: "habitLog", date: "2026-10-06", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-07", kind: "habitLog", date: "2026-10-07", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-08", kind: "habitLog", date: "2026-10-08", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-09", kind: "habitLog", date: "2026-10-09", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-12", kind: "habitLog", date: "2026-10-12", habits: { library: true }, known: ["library"] },
  { key: "hl-lib2-2026-10-26", kind: "habitLog", date: "2026-10-26", habits: { library: true }, library: { hours: 2, productive: true } },  // interview prep + Stamford site
  // Wed 4 Nov: "I've done every session since last week. Been consistent." -> Gym B happened.
  { key: "hl-ex-2026-11-04", kind: "habitLog", date: "2026-11-04", habits: { exercise: true }, known: ["exercise"] },
  // --- appended 2026-11-12 · library detail (Dan: "during ESAT, it was basically just library ... except
  // for the last 2 days"; since then "genuinely 5 out of 5 days a week ... every school day") -----------
  // ESAT block 7 Sep - 8 Oct: 3h+ locked in (+2). Last two school days before the exam (Fri 9, Mon 12 Oct): no library.
  { key: "hl-lib3-2026-09-07", kind: "habitLog", date: "2026-09-07", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-08", kind: "habitLog", date: "2026-09-08", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-09", kind: "habitLog", date: "2026-09-09", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-10", kind: "habitLog", date: "2026-09-10", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-11", kind: "habitLog", date: "2026-09-11", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-14", kind: "habitLog", date: "2026-09-14", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-15", kind: "habitLog", date: "2026-09-15", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-16", kind: "habitLog", date: "2026-09-16", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-17", kind: "habitLog", date: "2026-09-17", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-21", kind: "habitLog", date: "2026-09-21", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-22", kind: "habitLog", date: "2026-09-22", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-23", kind: "habitLog", date: "2026-09-23", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-24", kind: "habitLog", date: "2026-09-24", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-25", kind: "habitLog", date: "2026-09-25", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-28", kind: "habitLog", date: "2026-09-28", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-29", kind: "habitLog", date: "2026-09-29", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-09-30", kind: "habitLog", date: "2026-09-30", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-10-01", kind: "habitLog", date: "2026-10-01", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-10-02", kind: "habitLog", date: "2026-10-02", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-10-05", kind: "habitLog", date: "2026-10-05", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-10-06", kind: "habitLog", date: "2026-10-06", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-10-07", kind: "habitLog", date: "2026-10-07", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib3-2026-10-08", kind: "habitLog", date: "2026-10-08", habits: { library: true }, library: { hours: 3, productive: true }, known: ["library"] },
  { key: "hl-lib-off-2026-10-09", kind: "habitLog", date: "2026-10-09", habits: {}, off: ["library"] },
  { key: "hl-lib-off-2026-10-12", kind: "habitLog", date: "2026-10-12", habits: {}, off: ["library"] },
  // After the ESAT: every school day (hours + verdict unknown, so +1). Half term 23 Oct - 1 Nov excluded; today not filled.
  { key: "hl-lib-2026-10-14", kind: "habitLog", date: "2026-10-14", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-15", kind: "habitLog", date: "2026-10-15", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-16", kind: "habitLog", date: "2026-10-16", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-19", kind: "habitLog", date: "2026-10-19", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-20", kind: "habitLog", date: "2026-10-20", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-21", kind: "habitLog", date: "2026-10-21", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-10-22", kind: "habitLog", date: "2026-10-22", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-02", kind: "habitLog", date: "2026-11-02", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-03", kind: "habitLog", date: "2026-11-03", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-04", kind: "habitLog", date: "2026-11-04", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-05", kind: "habitLog", date: "2026-11-05", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-06", kind: "habitLog", date: "2026-11-06", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-09", kind: "habitLog", date: "2026-11-09", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-10", kind: "habitLog", date: "2026-11-10", habits: { library: true }, known: ["library"] },
  { key: "hl-lib-2026-11-11", kind: "habitLog", date: "2026-11-11", habits: { library: true }, known: ["library"] },
  // --- appended 2026-11-13 · habit check-in, Thu 12 Nov ---
  // 1k swim in the morning, good school day, library (lost time on Garmin setup), home at 5
  // to make brownies, then a terrible diet. Early bed (time to confirm). "A 5.5."
  { key: "hl-2026-11-12", kind: "habitLog", date: "2026-11-12", rating: 5.5, habits: {} },
  // Thu 12 Nov, per the 12 Nov protocol: early bed (taken as before 23:00, Garmin overrides),
  // diet failed after brownies, ~2h library mostly on Garmin = "pissed about" → library 0.
  { key: "hl-2026-11-12-v2", kind: "habitLog", date: "2026-11-12", habits: { bed: true },
    known: ["bed", "eatwell", "exercise", "library"], library: { hours: 2, productive: false } },
  // --- appended 2026-11-13 · Dan's answers ---
  // Correction: Thu 12 Nov bed was 23:15, then 20 min phone, struggled to sleep, ~6h asleep in
  // ~8h in bed — not "early" enough for the 23:00/23:15 rule. Bed off; screen known (YouTube+phone).
  { key: "hl-2026-11-12-v3", kind: "habitLog", date: "2026-11-12", off: ["bed"], known: ["bed"], habits: {} },
  // Mum back from Vietnam Sun 15 Nov; Dan back at hers next week.
  { key: "ev-mum-back-2026-11-15", kind: "event", date: "2026-11-15", text: "Mum back from Vietnam — back to Mum's" },
  // --- appended 2026-11-13 · Dan: Sat match is the MORNING (at school 08:30, back ~12) ---------
  { key: "rm-wp-2026-11-14-v3", kind: "plan-remove", date: "2026-11-14", target: "wp-2026-11-14-v3" },
  { key: "rm-wp-2026-11-14-stretch", kind: "plan-remove", date: "2026-11-14", target: "wp-2026-11-14", labels: ["Stretch"] },
  { key: "wp-2026-11-14-v4", kind: "plan", date: "2026-11-14", blocks: [
    { t: 8.5, e: 12, label: "School football match", cat: "Sport", note: "At school 08:30, back ~12:00 (Dan, 13 Nov)." },
    { t: 12.25, e: 13, label: "Pool: recover after the match", cat: "Sport" },
    { t: 13, e: 13.5, label: "Lunch (carbs)", cat: "Other" },
    { t: 13.75, e: 15.75, label: "Library: interview problems out loud + A-level", cat: "Revision", note: "Topic: Lennard-Jones 6–12, why the attraction goes as r⁻⁶." },
    { t: 16.5, e: 18.5, label: "Rock climbing (optional)", cat: "Sport", note: "Dan: 'maybe some rock climbing'." },
  ]},
  // Dan, 13 Nov: "add the snacking as well" — after-dinner snacking, separate from Eat Well.
  { key: "bh-snacking", kind: "badHabit", habit: "snacking", label: "Late snacking" },
  // --- appended 2026-11-13 · Ironman: stay Sat night before the race ---
  { key: "td-ironman-book-sat-night", kind: "todo", due: "2026-11-30", list: "big",
    text: "Book Sat 14 Aug 2027 night near Roundhay Park for Dan, Ayaan + Varish (cancellable rate)" },
  // --- appended 2026-11-13 · Black Friday buy (Shopping List) ---------------------------------
  { key: "td-parallettes-black-friday", kind: "todo", due: "2026-11-27",
    text: "Black Friday: buy GORNATION wooden parallettes, 30 cm (£53 full price) — gornation.com" },
  // --- appended 2026-11-13 · Ironman Leeds: all three entered; milestones (vault: ADS/wiki/Ironman 2027.md) ---
  { key: "rm-td-ironman-leeds-enter", kind: "todo-remove", target: "td-ironman-leeds-enter" },
  { key: "td-ironman-charity", kind: "todo", due: "2026-11-30", star: true, list: "big",
    text: "Ironman: pick the charity + set up Tiltify with Ayaan & Varish" },
  { key: "td-ironman-bike", kind: "todo", due: "2027-02-28", list: "big",
    text: "Ironman: own/long-term bike sorted — compact + 11-32/34, bike fit, clip-ins, turbo" },
  { key: "td-ironman-btf", kind: "todo", due: "2027-03-31", list: "big",
    text: "British Triathlon Core membership (£35 under-25) — race licence + training insurance" },
  { key: "td-ironman-wetsuit", kind: "todo", due: "2027-04-30", list: "big",
    text: "Ironman: wetsuit bought or season-rented, tried in the pool" },
  { key: "td-ironman-tuneup", kind: "todo", due: "2027-04-30", list: "big",
    text: "Book an Olympic-distance tune-up tri for late Jun / early Jul" },
  { key: "ev-ironman-flex90-cutoff", kind: "event", date: "2027-07-01", text: "Ironman Leeds: last day to defer/transfer/refund (Flex90)" },
  // --- appended 2026-11-13 · Ironman withdrawal tiers from Dan's screenshot of the policy ---
  { key: "fix-ironman-flex90-cutoff", kind: "event-remove", date: "2027-07-01", text: "Ironman Leeds: last day to defer/transfer/refund (Flex90)" },
  { key: "ev-ironman-withdraw-50", kind: "event", date: "2027-04-17", text: "Ironman Leeds: last day for 50% refund / defer to 2028 / transfer (Flex90)" },
  { key: "ev-ironman-withdraw-25", kind: "event", date: "2027-07-01", text: "Ironman Leeds: last day for 25% refund (Flex90) — nothing after" },
  // --- appended 2026-11-13 · Friday Skills missed; Dan promised it for Saturday after football ---
  { key: "td-skills-sat-14nov", kind: "todo", due: "2026-11-14", star: true,
    text: "Gym Skills after the match (~16:30) — the promise. Floor: front lever, muscle-ups, weighted pull-up/dip" },
  // --- appended 2026-11-13 · Ironman: swim baseline 2 km/55 min → no lessons; bike is the gap, brought forward ---
  { key: "rm-td-ironman-swim-lessons", kind: "todo-remove", target: "td-ironman-swim-lessons" },
  { key: "rm-td-ironman-bike", kind: "todo-remove", target: "td-ironman-bike" },
  { key: "td-ironman-bike-v2", kind: "todo", due: "2027-01-31", star: true, list: "big",
    text: "Ironman: bike sorted (biggest gap) — compact + 11-32/34, fit, clip-ins, turbo. Boxing Day sales" },
  // 14 Nov: the redesigned countdown strip had no interview line. Window, not a date —
  // no invite yet (brief rule). Mocks stay out until their dates are known.
  { key: "kd-interview-window", kind: "keyDate", name: "Interview window opens", date: "2026-12-04" },
  // 14 Nov: Dan's own score for Fri 13 ("I was a bum, 6/10 because I kept the streak").
  { key: "rt-2026-11-13", kind: "rating", date: "2026-11-13", value: 6 },
  // 14 Nov: Saturday library session (Dan typing from the library, ~14:00).
  { key: "hl-2026-11-14-lib", kind: "habitLog", date: "2026-11-14", habits: { library: true }, known: ["library"] },
  // 14 Nov: interview plan to 4 Dec (Oxbridge-Prep → Cambridge Interview Prep, "Status 2026-11-14").
  { key: "td-swap-mocks-julian-rohan", kind: "todo", due: "2026-11-18", star: true, list: "big",
    text: "Ask Julian + Rohan: swap mock interviews w/c 23 Nov (25 min each way)" },
  { key: "td-alevel-gaps-fields-shm-thermal", kind: "todo", due: "2026-11-22", list: "big",
    text: "Interview: close claimed A-level gaps: fields, SHM, thermal physics (one per evening)" },
  { key: "td-ps-defend-sheet", kind: "todo", due: "2026-11-29", list: "big",
    text: "Interview: 45-min one-page sheet: every PS line I can defend" },

  // ── Sunday planner, 15 Nov: week of Mon 16 Nov (Week A). Interview plan w/c 16 Nov:
  // the daily hour Mon–Thu, close the claimed A-level gaps (fields, SHM, thermal), curve sketching ×2,
  // ask Julian + Rohan for swap mocks, finish Six Easy Pieces. Tue/Thu football assumed back on.
  { key: "wp-2026-11-16", kind: "plan", date: "2026-11-16", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other", note: "Lift from Dad's, or the bus from Mum's — bus time assumed." },
    { t: 15 + 20/60, e: 15.75, label: "Travel · snack", cat: "Other", note: "Week A Monday: school ends 15:20 (P5 Physics)." },
    { t: 15.75, e: 17 + 5/60, label: "Gym A (upper)", cat: "Gym", note: "~80 min incl. warm-up (routine v8). Start a watch activity so the export catches it." },
    { t: 17.25, e: 18, label: "A-level gap: fields", cat: "Revision", note: "Claimed on the MCA topics list. Gravitational vs electric, field vs potential, 1/r vs 1/r² — explain aloud as if asked cold." },
    { t: 18, e: 18.75, label: "Dinner", cat: "Other" },
    { t: 19, e: 20, label: "Interview hour — out loud", cat: "Revision", note: "The daily hour: 0–5 one Fermi question aloud · 5–45 two unseen problems, 20 min each, phone recording, narrating (stuck → say what you'd want to know, take one hint aloud) · 45–60 play back 3 min, log one silence. No AI for the attempt. Write on the whiteboard notebook while talking." },
    { t: 20, e: 20.25, label: "Text Julian + Rohan: swap mocks next week", cat: "Other", note: "Two live mocks w/c 23 Nov, 25 min each way. To-do due Wed 18." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00. Garmin median since half term is asleep 00:32." },
  ]},
  { key: "wp-2026-11-17", kind: "plan", date: "2026-11-17", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other", note: "Bus time assumed if at Mum's." },
    { t: 14 + 20/60, e: 14.75, label: "Travel · snack", cat: "Other", note: "Week A Tuesday: P5 free, school ends 14:20." },
    { t: 14.75, e: 15.75, label: "Library · interview hour — out loud", cat: "Revision", note: "The daily hour: 0–5 one Fermi question aloud · 5–45 two unseen problems, 20 min each, phone recording, narrating (stuck → say what you'd want to know, take one hint aloud) · 45–60 play back 3 min, log one silence. No AI for the attempt. Write on the whiteboard notebook while talking." },
    { t: 15.75, e: 16.5, label: "Library · A-level gap: SHM", cat: "Revision", note: "Claimed gap. a = −ω²x from F = −kx; energy swapping; damped and driven (resonance curve — a 'what is this graph?' classic)." },
    { t: 16.5, e: 17.75, label: "Library · A-level homework", cat: "Revision", note: "Whatever is due first. 3h in the library = +2 if it was productive." },
    { t: 18, e: 18.75, label: "Dinner (before football)", cat: "Other" },
    { t: 20, e: 21, label: "6-a-side · Tom", cat: "Sport", note: "Assumed back on this week — it was off w/c 9 Nov only. Already a recurring calendar event." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "wp-2026-11-18", kind: "plan", date: "2026-11-18", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 15 + 20/60, e: 15.75, label: "Travel · snack", cat: "Other", note: "Games P5, school ends 15:20." },
    { t: 15.75, e: 17.25, label: "Gym B (lower + pull)", cat: "Gym", note: "~85 min (routine v8). Wed 11 Nov's session never reached the watch — start an activity." },
    { t: 17.5, e: 18.25, label: "Dinner", cat: "Other" },
    { t: 18.5, e: 19.5, label: "Interview hour — out loud", cat: "Revision", note: "The daily hour: 0–5 one Fermi question aloud · 5–45 two unseen problems, 20 min each, phone recording, narrating (stuck → say what you'd want to know, take one hint aloud) · 45–60 play back 3 min, log one silence. No AI for the attempt. Write on the whiteboard notebook while talking." },
    { t: 19.5, e: 20.25, label: "A-level gap: thermal physics", cat: "Revision", note: "Claimed gap. Specific heat vs latent heat, ideal gas from kinetic theory, ½mc² = 3/2 kT. Ties to Maxwell–Boltzmann on sight." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "wp-2026-11-19", kind: "plan", date: "2026-11-19", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch", cat: "Other" },
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport", note: "Every Thursday (late school start). Ironman base." },
    { t: 8.5, e: 9 + 20/60, label: "Breakfast · to school", cat: "Other", note: "School starts 09:20 on Thursdays." },
    { t: 14 + 25/60, e: 14 + 50/60, label: "Travel · snack", cat: "Other", note: "Thursday: 55-min lessons, P5 free, school ends 14:25." },
    { t: 14 + 50/60, e: 15 + 50/60, label: "Library · interview hour — out loud", cat: "Revision", note: "The daily hour: 0–5 one Fermi question aloud · 5–45 two unseen problems, 20 min each, phone recording, narrating (stuck → say what you'd want to know, take one hint aloud) · 45–60 play back 3 min, log one silence. No AI for the attempt. Write on the whiteboard notebook while talking." },
    { t: 15 + 50/60, e: 16 + 35/60, label: "Library · curve sketching set 1", cat: "Revision", note: "The maths interview's most common opener. Four unseen functions: intercepts, asymptotes, limits, symmetry — say each step aloud." },
    { t: 16 + 35/60, e: 17.75, label: "Library · A-level homework", cat: "Revision" },
    { t: 18, e: 18.75, label: "Dinner — proper meal, no baking", cat: "Other", note: "Last Thursday went to brownies and junk from 17:00." },
    { t: 21, e: 22, label: "Football training", cat: "Sport", note: "Assumed back on this week; time assumed 21:00. Home ~22:20, so bed slips past 23:00 tonight." },
    { t: 22.5, e: 23, label: "Wind-down · bed", cat: "Other" },
  ]},
  { key: "wp-2026-11-20", kind: "plan", date: "2026-11-20", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8.25, label: "Breakfast · leave for school", cat: "Other" },
    { t: 14 + 20/60, e: 14.75, label: "Travel · snack", cat: "Other", note: "Week A Friday: P5 free, school ends 14:20." },
    { t: 14.75, e: 15 + 35/60, label: "Gym skills (no legs)", cat: "Gym", note: "~50 min. Straight from school — last Friday's was skipped. Floor if wrecked: front lever + muscle-ups + weighted pull-up ⇄ dip, ~20 min. Never zero." },
    { t: 15.75, e: 16.5, label: "Pool + sauna", cat: "Sport", note: "After the Friday skills session (routine)." },
    { t: 17, e: 17.75, label: "Six Easy Pieces", cat: "Revision", note: "Finish it this week — the one PS line he can't defend yet." },
    { t: 18.5, e: 19.5, label: "Dinner", cat: "Other" },
    { t: 23.5, e: 24, label: "Wind-down · phone out of the room", cat: "Other", note: "Friday: bed midnight." },
  ]},
  { key: "wp-2026-11-21", kind: "plan", date: "2026-11-21", blocks: [
    { t: 7.75, e: 8.25, label: "Breakfast · to school", cat: "Other", note: "Time assumed." },
    { t: 8.5, e: 12, label: "School match", cat: "Sport", note: "Assumed like 14 Nov: at school 08:30, back ~12:00. Fixture unconfirmed." },
    { t: 12.25, e: 13, label: "Pool + sauna", cat: "Sport", note: "Saturday recovery after the game (routine)." },
    { t: 13, e: 13.75, label: "Lunch", cat: "Other" },
    { t: 13.75, e: 15.75, label: "Library · curve sketching set 2 + homework", cat: "Revision", note: "45 min sketching aloud, then homework due Monday. Out the door, not at home — weekends at home slide." },
    { t: 23.5, e: 24, label: "Wind-down", cat: "Other", note: "Saturday: bed midnight." },
  ]},
  { key: "wp-2026-11-22", kind: "plan", date: "2026-11-22", blocks: [
    { t: 8.25, e: 9, label: "Breakfast · to the match", cat: "Other" },
    { t: 9.25, e: 11.75, label: "Football match", cat: "Sport", note: "Assumed like 15 Nov: meet 09:15, kick-off 10:00. Fixture unconfirmed." },
    { t: 12, e: 12.75, label: "Lunch · answer the planner's questions", cat: "Other" },
    { t: 13.5, e: 14.5, label: "Mock-style problem — recorded", cat: "Revision", note: "One 20-min unseen problem under interview conditions, then watch the whole recording. Warm-up for the live mocks w/c 23 Nov." },
    { t: 14.5, e: 15.5, label: "A-level homework", cat: "Revision", note: "Anything due Monday." },
    { t: 18, e: 18.5, label: "Week setup", cat: "Other", note: "Bag, kit, check the Week tab for w/c 23 Nov (Week B)." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00 (school tomorrow)." },
  ]},

  // --- appended 2026-11-16 · Dan's answers to the 15 Nov planner questions ---
  // Back at Mum's from Sun 15; bus ~08:10. No 6-a-side or training last week, unlikely this week.
  // Sat 21: no school match, a football / kho-kho tournament instead (time not given). Sun 22 match stands.
  // Sat 14: skills NOT done (forgot gym shirts), 1 km swim instead; library ~2h, ~1h30 interview research.
  { key: "hl-2026-11-14-v2", kind: "habitLog", date: "2026-11-14", habits: { exercise: true, library: true },
    known: ["exercise", "library"], library: { hours: 2, productive: true } },
  { key: "rm-wp-2026-11-17-fb", kind: "plan-remove", date: "2026-11-17", target: "wp-2026-11-17" },
  { key: "wp-2026-11-17-v2", kind: "plan", date: "2026-11-17", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other", note: "From Mum's (Dan, 15 Nov: bus ~08:10)." },
    { t: 14 + 20/60, e: 14.75, label: "Travel · snack", cat: "Other", note: "Week A Tuesday: P5 free, school ends 14:20." },
    { t: 14.75, e: 15.75, label: "Library · interview hour — out loud", cat: "Revision", note: "The daily hour: 0–5 one Fermi question aloud · 5–45 two unseen problems, 20 min each, phone recording, narrating (stuck → say what you'd want to know, take one hint aloud) · 45–60 play back 3 min, log one silence. No AI for the attempt. Write on the whiteboard notebook while talking." },
    { t: 15.75, e: 16.5, label: "Library · A-level gap: SHM", cat: "Revision", note: "Claimed gap. a = −ω²x from F = −kx; energy swapping; damped and driven (resonance curve — a 'what is this graph?' classic)." },
    { t: 16.5, e: 17.75, label: "Library · A-level homework", cat: "Revision", note: "Whatever is due first. 3h in the library = +2 if it was productive." },
    { t: 18, e: 18.75, label: "Dinner", cat: "Other" },
    { t: 19.5, e: 20.25, label: "Pool + sauna (optional)", cat: "Sport", note: "Rest day, and the 6-a-side is off this week." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "rm-wp-2026-11-19-fb", kind: "plan-remove", date: "2026-11-19", target: "wp-2026-11-19" },
  { key: "wp-2026-11-19-v2", kind: "plan", date: "2026-11-19", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch", cat: "Other" },
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport", note: "Every Thursday (late school start). Ironman base." },
    { t: 8.5, e: 9 + 20/60, label: "Breakfast · to school", cat: "Other", note: "School starts 09:20 on Thursdays." },
    { t: 14 + 25/60, e: 14 + 50/60, label: "Travel · snack", cat: "Other", note: "Thursday: 55-min lessons, P5 free, school ends 14:25." },
    { t: 14 + 50/60, e: 15 + 50/60, label: "Library · interview hour — out loud", cat: "Revision", note: "The daily hour: 0–5 one Fermi question aloud · 5–45 two unseen problems, 20 min each, phone recording, narrating (stuck → say what you'd want to know, take one hint aloud) · 45–60 play back 3 min, log one silence. No AI for the attempt. Write on the whiteboard notebook while talking." },
    { t: 15 + 50/60, e: 16 + 35/60, label: "Library · curve sketching set 1", cat: "Revision", note: "The maths interview's most common opener. Four unseen functions: intercepts, asymptotes, limits, symmetry — say each step aloud." },
    { t: 16 + 35/60, e: 17.75, label: "Library · A-level homework", cat: "Revision" },
    { t: 18, e: 18.75, label: "Dinner — proper meal, no baking", cat: "Other", note: "Last Thursday went to brownies and junk from 17:00." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00 — no training this week, so tonight it's possible." },
  ]},
  { key: "rm-wp-2026-11-21-match", kind: "plan-remove", date: "2026-11-21", target: "wp-2026-11-21" },
  { key: "wp-2026-11-21-v2", kind: "plan", date: "2026-11-21", blocks: [
    { t: 8.5, e: 9.25, label: "Breakfast", cat: "Other", note: "Up ~08:30 (assumed)." },
    { t: 10, e: 15, label: "Football / kho-kho tournament", cat: "Sport", note: "Dan, 15 Nov. Time not given — 10:00–15:00 assumed. Replaces the school match." },
    { t: 15.5, e: 16.25, label: "Pool + sauna (optional)", cat: "Sport", note: "Recovery after the tournament." },
    { t: 23.5, e: 24, label: "Wind-down", cat: "Other", note: "Saturday: bed midnight." },
  ]},
  { key: "rm-wp-2026-11-22-v1", kind: "plan-remove", date: "2026-11-22", target: "wp-2026-11-22" },
  { key: "wp-2026-11-22-v2", kind: "plan", date: "2026-11-22", blocks: [
    { t: 8.25, e: 9, label: "Breakfast · to the match", cat: "Other" },
    { t: 9.25, e: 11.75, label: "Football match", cat: "Sport", note: "Meet 09:15, kick-off 10:00 (confirmed as like last week, Dan 15 Nov)." },
    { t: 12, e: 12.75, label: "Lunch · answer the planner's questions", cat: "Other" },
    { t: 13.5, e: 14.5, label: "Mock-style problem — recorded", cat: "Revision", note: "One 20-min unseen problem under interview conditions, then watch the whole recording. Warm-up for the live mocks w/c 23 Nov." },
    { t: 14.5, e: 15.25, label: "Curve sketching set 2", cat: "Revision", note: "Moved from Saturday (tournament). 45 min, every step aloud." },
    { t: 15.25, e: 16.25, label: "A-level homework", cat: "Revision", note: "Anything due Monday." },
    { t: 18, e: 18.5, label: "Week setup", cat: "Other", note: "Bag, kit, check the Week tab for w/c 23 Nov (Week B)." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00 (school tomorrow)." },
  ]},
  // 16 Nov: Dan booked a school mock interview with a teacher, Thu P2 (10:15–11:10).
  { key: "ev-mock2-teacher-19nov", kind: "event", date: "2026-11-19", text: "🎤 Mock interview 2 — teacher, P2 10:15–11:10" },
  { key: "kd-mock2-19nov", kind: "keyDate", name: "Mock interview 2", date: "2026-11-19" },
  { key: "td-mock2-debrief", kind: "todo", due: "2026-11-19", star: true,
    text: "Debrief mock 2 in the 14:50 library block: every question, silences, hints" },
  // --- appended 2026-11-17 · Dan doesn't use Google Calendar, so the monthly Garmin export lives here ---
  { key: "td-garmin-export-12jan", kind: "todo", due: "2027-01-12",
    text: "Monthly Garmin data export (last 30 days) → send to Claude with Hevy screenshots" },
  { key: "td-garmin-export-12feb", kind: "todo", due: "2027-02-12",
    text: "Monthly Garmin data export (last 30 days) → send to Claude with Hevy screenshots" },
  { key: "td-garmin-export-12mar", kind: "todo", due: "2027-03-12",
    text: "Monthly Garmin data export (last 30 days) → send to Claude with Hevy screenshots" },
  // --- appended 2026-11-17 · habit check-in, Mon 16 Nov ---
  // "Pretty perfect… I kind of did everything" (ESAT results in the same day). Only miss: bed late,
  // then didn't get up for breakfast Tue. "8.5." Gym A + library per the plan.
  { key: "hl-2026-11-16", kind: "habitLog", date: "2026-11-16", rating: 8.5,
    habits: { eatwell: true, exercise: true }, known: ["bed", "eatwell", "exercise", "library"] },

  // --- appended 2026-11-17 · Planning chat: captures from another chat that never reached the app ---
  // Dan, 17 Nov: dinner is always LAST (school → gym/library/activities → home → dinner → sleep).
  // Julian reciprocal mock today; Wed 18 school match vs Sale Grammar (time tbc) + Dan presents the
  // assembly; Sat 21 Zonals (THS football/kho-kho, Birmingham, meet 06:30, all day); Thu 19 P2 mock
  // with Mr Squire. Alumni asked for a mock (no reply yet); Blue Education still owes 2.
  { key: "ev-assembly-18nov", kind: "event", date: "2026-11-18", text: "🎙 Dan presents the school assembly" },
  { key: "ev-match-sale-18nov", kind: "event", date: "2026-11-18", text: "⚽ School match vs Sale Grammar (time tbc)" },
  { key: "ev-zonals-21nov", kind: "event", date: "2026-11-21", text: "🏅 Zonals — THS football/kho-kho, Birmingham, meet 06:30 (all day)" },
  { key: "ev-mock-julian-17nov", kind: "event", date: "2026-11-17", text: "🎤 Reciprocal mock with Julian" },
  { key: "rm-wp-2026-11-17-v2", kind: "plan-remove", date: "2026-11-17", target: "wp-2026-11-17-v2" },
  { key: "wp-2026-11-17-v3", kind: "plan", date: "2026-11-17", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 14 + 20/60, e: 14.75, label: "Travel · snack", cat: "Other" },
    { t: 14.75, e: 15.75, label: "Library · reciprocal mock with Julian", cat: "Revision", note: "Today's interview rep. Take turns as interviewer. Afterwards, note every question you fumbled, where you went silent, and any hint you needed." },
    { t: 15.75, e: 16.5, label: "Library · plan tomorrow's assembly", cat: "Other", note: "Dan presents the assembly on Wed 18." },
    { t: 16.5, e: 17.75, label: "Library · A-level homework", cat: "Revision", note: "SHM gap dropped today: the mock and the assembly took its slot." },
    { t: 18, e: 18.75, label: "Pool + sauna (optional)", cat: "Sport" },
    { t: 19, e: 19.75, label: "Home · dinner", cat: "Other", note: "Dinner last (Dan, 17 Nov)." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "rm-wp-2026-11-18-v1", kind: "plan-remove", date: "2026-11-18", target: "wp-2026-11-18" },
  { key: "wp-2026-11-18-v2", kind: "plan", date: "2026-11-18", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other", note: "Assembly today: you're presenting." },
    { t: 15 + 20/60, e: 17.5, label: "School match vs Sale Grammar", cat: "Sport", note: "Time not given, so 15:30–17:30 is assumed. Replaces Gym B this week, because the lock-in rule puts football first." },
    { t: 17.75, e: 18.25, label: "Mock 2 run-up", cat: "Revision", note: "The Lennard-Jones question cold and out loud, then the 5-min Z/Higgs run-through. Nothing new after this." },
    { t: 18.5, e: 19.25, label: "Home · dinner", cat: "Other", note: "Dinner last." },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00: mock tomorrow." },
  ]},
  { key: "rm-wp-2026-11-19-v2", kind: "plan-remove", date: "2026-11-19", target: "wp-2026-11-19-v2" },
  { key: "wp-2026-11-19-v3", kind: "plan", date: "2026-11-19", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch", cat: "Other" },
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport" },
    { t: 8.5, e: 9 + 20/60, label: "Breakfast · to school", cat: "Other", note: "Bring the whiteboard notebook." },
    { t: 10.25, e: 11 + 10/60, label: "🎤 Mock interview 2 — Mr Squire", cat: "Revision", note: "P2. Ask to clarify, narrate everything, take hints out loud." },
    { t: 14 + 25/60, e: 14 + 50/60, label: "Travel · snack", cat: "Other" },
    { t: 14 + 50/60, e: 15 + 20/60, label: "Library · debrief mock 2", cat: "Revision", note: "Write down every question, where you went silent, and what the hint was. Send it to the planning chat, because it steers next week's reps." },
    { t: 15 + 20/60, e: 16 + 5/60, label: "Library · A-level gap: thermal physics", cat: "Revision", note: "Moved from Wed (match). Specific vs latent heat, kinetic theory, ½mc² = 3/2 kT." },
    { t: 16 + 5/60, e: 16 + 50/60, label: "Library · curve sketching set 1", cat: "Revision" },
    { t: 16 + 50/60, e: 17 + 50/60, label: "Library · A-level homework", cat: "Revision" },
    { t: 18.25, e: 19, label: "Home · dinner — proper meal, no baking", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "rm-wp-2026-11-20-v1", kind: "plan-remove", date: "2026-11-20", target: "wp-2026-11-20", labels: ["Wind-down · phone out of the room"] },
  { key: "wp-2026-11-20-v2", kind: "plan", date: "2026-11-20", blocks: [
    { t: 22, e: 22.5, label: "Wind-down · bag packed for Zonals", cat: "Other", note: "Up ~05:45 for the 06:30 meet tomorrow, so bed 22:30, not midnight." },
  ]},
  { key: "rm-wp-2026-11-21-v2", kind: "plan-remove", date: "2026-11-21", target: "wp-2026-11-21-v2" },
  { key: "wp-2026-11-21-v3", kind: "plan", date: "2026-11-21", blocks: [
    { t: 5.75, e: 6.5, label: "Up · breakfast · to the meet", cat: "Other", note: "Up 05:45 (assumed)." },
    { t: 6.5, e: 19, label: "Zonals — THS football/kho-kho, Birmingham", cat: "Sport", note: "Meet 06:30, all day. Finish and return times not given, so 19:00 home is assumed." },
    { t: 19.25, e: 20, label: "Home · dinner", cat: "Other" },
    { t: 22, e: 22.5, label: "Wind-down", cat: "Other", note: "Early night: Sunday match meets at 09:15." },
  ]},
  // --- appended 2026-11-17 · Mon 16 Nov detail: library 2h productive (+1, under the 3h bar) ---
  { key: "hl-2026-11-16-v2", kind: "habitLog", date: "2026-11-16",
    habits: { library: true }, known: ["library"], library: { hours: 2, productive: true } },
  { key: "td-utsav-confirm-total", kind: "todo", due: "2026-11-26", list: "small",
    text: "Utsav run: check the real JustGiving total (~£100?) before announcing it at Utsav on 27 Nov" },

  // --- appended 2026-11-17 · Dan: Wed match away, ~13:00 KO; Gym B → Thursday (light legs);
  // Zonals "not serious", home ~18–19:00; Wed 25 Nov national cup vs BTH at home (time tbc).
  { key: "ev-cup-bth-25nov", kind: "event", date: "2026-11-25", text: "⚽ National Cup vs BTH — home, school (time tbc)" },
  { key: "rm-wp-2026-11-18-v2", kind: "plan-remove", date: "2026-11-18", target: "wp-2026-11-18-v2" },
  { key: "wp-2026-11-18-v3", kind: "plan", date: "2026-11-18", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other", note: "Assembly today: you're presenting." },
    { t: 12 + 20/60, e: 16, label: "Away match vs Sale Grammar", cat: "Sport", note: "Kick-off ~13:00, away (Dan, 17 Nov). Leaving after P3 and back ~16:00 are assumed. Misses P4–P5." },
    { t: 16.5, e: 17.5, label: "Interview hour + mock 2 run-up", cat: "Revision", note: "First the Lennard-Jones question cold and out loud, then the 5-min Z/Higgs run-through, then one unseen problem. Nothing new after this." },
    { t: 18, e: 18.75, label: "Home · dinner", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00: mock tomorrow." },
  ]},
  { key: "rm-wp-2026-11-19-v3", kind: "plan-remove", date: "2026-11-19", target: "wp-2026-11-19-v3" },
  { key: "wp-2026-11-19-v4", kind: "plan", date: "2026-11-19", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch", cat: "Other" },
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport" },
    { t: 8.5, e: 9 + 20/60, label: "Breakfast · to school", cat: "Other", note: "Bring the whiteboard notebook." },
    { t: 10.25, e: 11 + 10/60, label: "🎤 Mock interview 2 — Mr Squire", cat: "Revision", note: "P2. Ask to clarify, narrate everything, take hints out loud." },
    { t: 14 + 25/60, e: 14 + 50/60, label: "Travel · snack", cat: "Other" },
    { t: 14 + 50/60, e: 15 + 20/60, label: "Library · debrief mock 2", cat: "Revision", note: "Every question, where you went silent, and what the hint was. Send it to the planning chat." },
    { t: 15 + 20/60, e: 16 + 5/60, label: "Library · A-level gap: thermal physics", cat: "Revision", note: "Specific vs latent heat, kinetic theory, ½mc² = 3/2 kT." },
    { t: 16.25, e: 17 + 40/60, label: "Gym B — light legs", cat: "Gym", note: "Moved from Wed (match). Dan: light on legs. Full pull work, legs at ~half load, because the match was yesterday and Zonals is Saturday." },
    { t: 18, e: 18.75, label: "Home · dinner — proper meal, no baking", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "rm-wp-2026-11-21-v3", kind: "plan-remove", date: "2026-11-21", target: "wp-2026-11-21-v3" },
  { key: "wp-2026-11-21-v4", kind: "plan", date: "2026-11-21", blocks: [
    { t: 5.75, e: 6.5, label: "Up · breakfast · to the meet", cat: "Other", note: "Up 05:45 (assumed)." },
    { t: 6.5, e: 18, label: "Zonals — THS football/kho-kho, Birmingham", cat: "Sport", note: "Meet 06:30. Not serious (Dan). Home ~18:00–19:00." },
    { t: 18.75, e: 19.5, label: "Home · dinner", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down", cat: "Other", note: "Sunday match meets at 09:15." },
  ]},
  { key: "rm-wp-2026-11-22-v2", kind: "plan-remove", date: "2026-11-22", target: "wp-2026-11-22-v2", labels: ["Curve sketching set 2"] },
  { key: "wp-2026-11-22-v3", kind: "plan", date: "2026-11-22", blocks: [
    { t: 14.5, e: 15.25, label: "Curve sketching (Thu's set moved here)", cat: "Revision", note: "Thursday's slot went to Gym B. One 45-min set, every step aloud." },
  ]},
  // 17 Nov: assembly logistics from Mr Cammack's email
  { key: "fix-assembly-18nov", kind: "event-remove", date: "2026-11-18", text: "🎙 Dan presents the school assembly" },
  { key: "ev-assembly-18nov-v2", kind: "event", date: "2026-11-18", text: "🎙 Y8 assembly — meet Mr Cammack at Stamford Hall 08:40" },
  { key: "td-email-deck-cammack", kind: "todo", due: "2026-11-17", star: true, list: "small",
    text: "Email the assembly deck (PPTX + PDF) to Mr Cammack tonight" },
  { key: "fix-cup-bth-25nov", kind: "event-remove", date: "2026-11-25", text: "⚽ National Cup vs BTH — home, school (time tbc)" },
  { key: "ev-cup-bth-25nov-v2", kind: "event", date: "2026-11-25", text: "⚽ National Cup vs BTH — home, KO ~13:00" },

  // --- appended 2026-11-17 · Dan: Y13 mocks 19–29 Jan 2027; A-level dates from the FINAL Pearson
  // Edexcel GCE Summer 2027 and AQA May/June 2027 timetables (am 09:00, pm 13:30). FM options assumed
  // FS1 (3B) + D1 (3D) from "Further Statistics + Decision" — if he takes FS2/D2 (4B/4D) it's Mon 21 Jun pm.
  { key: "ev-y13-mocks-start-2027", kind: "event", date: "2027-01-19", text: "📝 Y13 mocks begin (19–29 Jan)" },
  { key: "ev-y13-mocks-end-2027", kind: "event", date: "2027-01-29", text: "📝 Y13 mocks end" },
  { key: "kd-y13-mocks-2027", kind: "keyDate", name: "Y13 mocks", date: "2027-01-19" },
  { key: "kd-alevels-2027", kind: "keyDate", name: "A-levels start", date: "2027-05-10" },
  { key: "kd-last-alevel-2027", kind: "keyDate", name: "Last A-level", date: "2027-06-16" },
  { key: "ev-alevel-contingency-2027", kind: "event", date: "2027-06-23", text: "A-level contingency day (only used if exams are disrupted)" },
  { key: "ev-alevel-results-2027", kind: "event", date: "2027-08-12", text: "🎓 A-level results day" },
  { key: "kd-alevel-results-2027", kind: "keyDate", name: "A-level results", date: "2027-08-12" },
  { key: "ev-alevel-2027-05-10", kind: "event", date: "2027-05-10", text: "📝 09:00 Economics Paper 1 — Markets and market failure (AQA 7136/1, 2h)" },
  { key: "ev-alevel-2027-05-12", kind: "event", date: "2027-05-12", text: "📝 13:30 Further Maths — Core Pure 1 (Edexcel 9FM0/01, 1h30)" },
  { key: "ev-alevel-2027-05-17", kind: "event", date: "2027-05-17", text: "📝 13:30 Economics Paper 2 — National and international economy (AQA 7136/2, 2h)" },
  { key: "ev-alevel-2027-05-20", kind: "event", date: "2027-05-20", text: "📝 13:30 Further Maths — Core Pure 2 (Edexcel 9FM0/02, 1h30)" },
  { key: "ev-alevel-2027-05-21", kind: "event", date: "2027-05-21", text: "📝 09:00 Physics Paper 1 (AQA 7408/1, 2h)" },
  { key: "ev-alevel-2027-05-26", kind: "event", date: "2027-05-26", text: "📝 13:30 Maths Paper 1 — Pure 1 (Edexcel 9MA0/01, 2h)" },
  { key: "ev-alevel-2027-05-27", kind: "event", date: "2027-05-27", text: "📝 13:30 Physics Paper 2 (AQA 7408/2, 2h)" },
  { key: "ev-alevel-2027-06-07", kind: "event", date: "2027-06-07", text: "📝 09:00 Economics Paper 3 — Economic principles and issues (AQA 7136/3, 2h)" },
  { key: "ev-alevel-2027-06-08", kind: "event", date: "2027-06-08", text: "📝 09:00 Physics Paper 3 (AQA 7408/3, 2h — incl. Engineering Physics)" },
  { key: "ev-alevel-2027-06-09", kind: "event", date: "2027-06-09", text: "📝 13:30 Maths Paper 2 — Pure 2 (Edexcel 9MA0/02, 2h)" },
  { key: "ev-alevel-2027-06-10", kind: "event", date: "2027-06-10", text: "📝 13:30 Further Maths — Further Statistics 1 (Edexcel 9FM0/3B, 1h30) · option assumed" },
  { key: "ev-alevel-2027-06-15", kind: "event", date: "2027-06-15", text: "📝 13:30 Further Maths — Decision 1 (Edexcel 9FM0/3D, 1h30) · option assumed" },
  { key: "ev-alevel-2027-06-16", kind: "event", date: "2027-06-16", text: "📝 13:30 Maths Paper 3 — Statistics & Mechanics (Edexcel 9MA0/03, 2h) · last A-level → school ends" },

  // --- appended 2026-11-17 · AGSB term dates 2026-27 (school's own PDF) + exam/interview windows
  // on the Month tab (Dan: "highlight the window... a clearer image of the next few months").
  { key: "fix-term-end-guess", kind: "event-remove", date: "2026-12-18", text: "Last day of term (~ unconfirmed)" },
  { key: "ev-term-end-17dec", kind: "event", date: "2026-12-17", text: "🏁 Last day of term (ends 12:20)" },
  { key: "ev-spring-term-4jan", kind: "event", date: "2027-01-04", text: "🏫 Spring term starts" },
  { key: "hol-xmas-2026", kind: "holiday", type: "off", start: "2026-12-18", end: "2027-01-03", label: "Christmas holidays" },
  { key: "hol-feb-ht-2027", kind: "holiday", type: "off", start: "2027-02-13", end: "2027-02-21", label: "February half term" },
  { key: "hol-easter-2027", kind: "holiday", type: "off", start: "2027-03-26", end: "2027-04-11", label: "Easter holidays" },
  { key: "hol-may-bh-2027", kind: "holiday", type: "off", start: "2027-05-03", end: "2027-05-03", label: "May bank holiday (school closed)" },
  { key: "hol-may-ht-2027", kind: "holiday", type: "off", start: "2027-05-29", end: "2027-06-06", label: "May half term" },
  { key: "hol-after-alevels-2027", kind: "holiday", type: "off", start: "2027-06-17", end: "2027-08-31", label: "School's over (after the last A-level)" },
  { key: "win-interviews-2026", kind: "holiday", type: "interview", start: "2026-12-04", end: "2026-12-18", label: "Cambridge interview window" },
  { key: "win-mocks-2027", kind: "holiday", type: "exam", start: "2027-01-19", end: "2027-01-29", label: "Y13 mocks" },
  { key: "win-alevels-2027", kind: "holiday", type: "exam", start: "2027-05-10", end: "2027-06-16", label: "A-levels" },
  // FM options confirmed (Dan, 17 Nov: four FM papers — CP1, CP2, Further Stats, Decision; checked against the spec).
  { key: "fix-alevel-2027-06-10", kind: "event-remove", date: "2027-06-10", text: "📝 13:30 Further Maths — Further Statistics 1 (Edexcel 9FM0/3B, 1h30) · option assumed" },
  { key: "ev-alevel-2027-06-10-v2", kind: "event", date: "2027-06-10", text: "📝 13:30 Further Maths — Further Statistics 1 (Edexcel 9FM0/3B, 1h30)" },
  { key: "fix-alevel-2027-06-15", kind: "event-remove", date: "2027-06-15", text: "📝 13:30 Further Maths — Decision 1 (Edexcel 9FM0/3D, 1h30) · option assumed" },
  { key: "ev-alevel-2027-06-15-v2", kind: "event", date: "2027-06-15", text: "📝 13:30 Further Maths — Decision 1 (Edexcel 9FM0/3D, 1h30)" },
  // 19 Nov: Queens' invited Dan to interview. Full details due by 30 Nov.
  { key: "ev-queens-invite-19nov", kind: "event", date: "2026-11-19", text: "🎉 Invited to interview — Queens' NatSci" },
  { key: "ev-queens-details-due", kind: "event", date: "2026-11-30", text: "Queens' interview details due (date, time, no. of interviews) → attendance form" },
  { key: "td-interview-photo-id", kind: "todo", due: "2026-11-30", star: true,
    text: "Interview photo ID: find passport (or school ID) and keep it with interview kit" },
  { key: "td-school-question-log", kind: "todo", due: "2026-11-22", star: true,
    text: "Get the school's past interview-question log from Mr Squire" },
  // 19 Nov: interview is online. Test the set-up before the window opens.
  { key: "td-online-interview-setup", kind: "todo", due: "2026-12-02", star: true,
    text: "Online interview: full-dress tech run — room, wired/hotspot, camera eye level, ID, writing-to-camera" },
  // 20 Nov: interview plan (Oxbridge-Prep → Interview Plan Nov-Dec).
  { key: "td-book-blue-ed-mocks", kind: "todo", due: "2026-11-27", star: true,
    text: "Book both remaining Blue Education mocks (online) — w/c 30 Nov + w/c 7 Dec" },
  { key: "td-rohan-swap-mock", kind: "todo", due: "2026-11-29", list: "big",
    text: "Swap mock with Rohan (25 min each way)" },
  { key: "td-bed-2300-from-29nov", kind: "todo", due: "2026-11-29", star: true,
    text: "Interview run-in: bed 23:00 hard from Sun 29 Nov" },
  // --- appended 2026-11-20 · Thu 19 Nov: Gym B happened (Dan), app had exercise unticked; bed ~23:50 ---
  { key: "hl-2026-11-19", kind: "habitLog", date: "2026-11-19",
    habits: { exercise: true }, known: ["bed", "exercise"] },

  // ── Sunday planner, 22 Nov: week of Mon 23 Nov (Week B) = Interview Plan "Week 1 · VOLUME".
  // Target: 8 problems out loud + 2 live mocks. Dinner last (17 Nov). Tue/Thu football assumed off.
  { key: "wp-2026-11-23", kind: "plan", date: "2026-11-23", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 12 + 20/60, e: 12 + 35/60, label: "Lunch: ask Mr Squire for the past-question log", cat: "Other", note: "To-do was due Sun 22. It's resource #1 in the interview plan: real AGSB questions." },
    { t: 14 + 20/60, e: 14.5, label: "Snack · to the library", cat: "Other", note: "Week B Monday: P5 free, out at 14:20." },
    { t: 14.5, e: 16, label: "Library · daily hour: MECHANICS", cat: "Revision", note: "Redo Julian's leaking Atwood machine cleanly, out loud, then one Isaac C1–C2 mechanics problem. The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated → 15 min playback (log one silence, check one limit). Default pair: one Isaac C1–C2 + one from the school log or a real interview question. No AI for the attempt." },
    { t: 16.25, e: 17 + 35/60, label: "Gym A (upper)", cat: "Gym", note: "~80 min (routine v8)." },
    { t: 17.75, e: 18, label: "Book both Blue Education mocks", cat: "Other", note: "Online, for w/c 30 Nov and w/c 7 Dec. Due Fri 27. Paid service, so book it yourself." },
    { t: 18.25, e: 19, label: "Home · dinner", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "wp-2026-11-24", kind: "plan", date: "2026-11-24", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 14 + 20/60, e: 14.5, label: "Snack · to the library", cat: "Other", note: "P5 free, out at 14:20." },
    { t: 14.5, e: 15.5, label: "Library · daily hour: MATHS", cat: "Revision", note: "Curve sketching + calculus/series (Maths 2 style, the lowest ESAT section). NRICH / STEP Support. The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated → 15 min playback (log one silence, check one limit). Default pair: one Isaac C1–C2 + one from the school log or a real interview question. No AI for the attempt." },
    { t: 15.5, e: 16.5, label: "Library · swap mock with Julian (#2)", cat: "Revision", note: "25 min each way. Time assumed — arrange it with him. If he can't, a second daily-hour pair instead." },
    { t: 16.5, e: 17.5, label: "Library · A-level homework", cat: "Revision", note: "3h in the library = library +2 if productive." },
    { t: 17.75, e: 18.5, label: "Pool + sauna (optional)", cat: "Sport", note: "Rest day before the cup game." },
    { t: 18.75, e: 19.5, label: "Home · dinner", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00 — big game tomorrow." },
  ]},
  { key: "wp-2026-11-25", kind: "plan", date: "2026-11-25", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch (no sets)", cat: "Other", note: "Match day: keep it light." },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 12 + 20/60, e: 15, label: "⚽ National Cup vs BTH (home)", cat: "Sport", note: "KO ~13:00 (Dan, 17 Nov). Meeting after P3 and finishing ~15:00 are assumed." },
    { t: 16, e: 16.75, label: "Six Easy Pieces", cat: "Revision", note: "Finish it this week — the one statement claim you can't defend. Light work after the game." },
    { t: 17, e: 17.75, label: "Pool + sauna (recovery)", cat: "Sport" },
    { t: 18, e: 18.75, label: "Home · dinner", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "wp-2026-11-26", kind: "plan", date: "2026-11-26", blocks: [
    { t: 7, e: 7.25, label: "Morning: front lever + stretch", cat: "Other" },
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport" },
    { t: 8.5, e: 9 + 20/60, label: "Breakfast · to school", cat: "Other" },
    { t: 14 + 25/60, e: 14 + 40/60, label: "Snack · to the library", cat: "Other", note: "Thursday: P5 free, out at 14:25." },
    { t: 14 + 40/60, e: 15 + 40/60, label: "Library · daily hour: THERMAL / E&M", cat: "Revision", note: "Thermal, E&M or circuits + one Chemistry Primer topic. The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated → 15 min playback (log one silence, check one limit). Default pair: one Isaac C1–C2 + one from the school log or a real interview question. No AI for the attempt." },
    { t: 15 + 40/60, e: 16 + 20/60, label: "Library · A-level homework", cat: "Revision" },
    { t: 16.5, e: 18, label: "Gym B (lower + pull)", cat: "Gym", note: "Moved from Wed (cup game), like last week. Legs at ~half load if there's a Saturday match." },
    { t: 18.25, e: 19, label: "Home · dinner", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00." },
  ]},
  { key: "wp-2026-11-27", kind: "plan", date: "2026-11-27", blocks: [
    { t: 7, e: 7.25, label: "Morning: handstand + stretch + sets", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 13 + 20/60, e: 14 + 20/60, label: "P4 free · daily hour: ESTIMATION", cat: "Revision", note: "Week B Friday P4 is free. Fermi-heavy + one statement topic (antimatter, mass spec, accelerators, quantum). Last day to book Blue Education. The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated → 15 min playback (log one silence, check one limit). Default pair: one Isaac C1–C2 + one from the school log or a real interview question. No AI for the attempt." },
    { t: 15 + 20/60, e: 15.75, label: "Travel · snack", cat: "Other", note: "School ends 15:20 (P5 Economics)." },
    { t: 15.75, e: 16 + 35/60, label: "Gym skills (no legs)", cat: "Gym", note: "~50 min. Floor if short on time: front lever + muscle-ups + weighted pull-up ⇄ dip, ~20 min." },
    { t: 18, e: 22.5, label: "🪔 Utsav 2026 show", cat: "Social", note: "Times assumed. Announce the Utsav run's total on stage." },
    { t: 23.5, e: 24, label: "Wind-down", cat: "Other", note: "Friday: bed midnight." },
  ]},
  { key: "wp-2026-11-28", kind: "plan", date: "2026-11-28", blocks: [
    { t: 8.5, e: 9.25, label: "Breakfast", cat: "Other", note: "Up ~08:30 (assumed). No Saturday fixture known." },
    { t: 10, e: 10.75, label: "Weekend mock (45 min)", cat: "Revision", note: "A full mock alone: Claude as interviewer giving hints, or 2 recorded problems back to back." },
    { t: 11, e: 12, label: "Mechanics ×2: Isaac C1–C2", cat: "Revision", note: "The week's second mechanics session (the gap). Out loud." },
    { t: 12.25, e: 13, label: "Lunch", cat: "Other" },
    { t: 14, e: 14.75, label: "Pool + sauna (optional)", cat: "Sport" },
    { t: 23.5, e: 24, label: "Wind-down", cat: "Other", note: "Saturday: bed midnight." },
  ]},
  { key: "wp-2026-11-29", kind: "plan", date: "2026-11-29", blocks: [
    { t: 8.25, e: 9, label: "Breakfast · to the match", cat: "Other" },
    { t: 9.25, e: 11.75, label: "Football match", cat: "Sport", note: "Assumed like the last two Sundays: meet 09:15, KO 10:00. Fixture unconfirmed." },
    { t: 12, e: 12.75, label: "Lunch · answer the planner's questions", cat: "Other" },
    { t: 13.5, e: 14, label: "Statement sheet (30 min)", cat: "Revision", note: "Every line of the PS, one sentence of defence each." },
    { t: 14.25, e: 15.25, label: "Swap mock with Rohan (online)", cat: "Revision", note: "25 min each way. Time assumed — arrange it with him this week." },
    { t: 15.5, e: 16.5, label: "A-level homework", cat: "Revision", note: "Anything due Monday." },
    { t: 18, e: 18.5, label: "Week setup", cat: "Other", note: "Queens' details due by Mon 30. Check the Week tab for w/c 30 Nov (Week A)." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 22.5, e: 23, label: "Wind-down · phone out of the room", cat: "Other", note: "Bed 23:00 HARD from tonight (interview run-in)." },
  ]},

  // --- appended 2026-11-23 · Dan: Utsav 18:00–23:00; Jude's party 21:00–24:00, he leaves Utsav a
  // little early and is at Jude's ~23:00–00:00. Wed cup: home, done ~15:00 ✓. Sat 28 unknown;
  // he's asking Julian and Rohan about the swap mocks.
  { key: "ev-jude-party-27nov", kind: "event", date: "2026-11-27", text: "🎉 Jude's party (~23:00–00:00, after Utsav)" },
  { key: "rm-wp-2026-11-27-eve", kind: "plan-remove", date: "2026-11-27", target: "wp-2026-11-27", labels: ["🪔 Utsav 2026 show", "Wind-down"] },
  { key: "wp-2026-11-27-v2", kind: "plan", date: "2026-11-27", blocks: [
    { t: 18, e: 22.75, label: "🪔 Utsav 2026 show", cat: "Social", note: "18:00–23:00 (Dan). Announce the Utsav run's total on stage. Leave a little early for Jude's." },
    { t: 23, e: 24, label: "🎉 Jude's party", cat: "Social", note: "Party runs 21:00–24:00; you're there ~23:00–00:00 (Dan, 23 Nov). Bed ~00:30, so Saturday starts late." },
  ]},
  { key: "rm-wp-2026-11-28-am", kind: "plan-remove", date: "2026-11-28", target: "wp-2026-11-28", labels: ["Breakfast", "Weekend mock (45 min)", "Mechanics ×2: Isaac C1–C2"] },
  { key: "wp-2026-11-28-v2", kind: "plan", date: "2026-11-28", blocks: [
    { t: 9.25, e: 10, label: "Breakfast", cat: "Other", note: "Up ~09:00 after Jude's. Saturday fixture unknown (Dan, 23 Nov): re-plan if one appears." },
    { t: 10.5, e: 11.25, label: "Weekend mock (45 min)", cat: "Revision", note: "A full mock alone: Claude as interviewer giving hints, or 2 recorded problems back to back." },
    { t: 11.25, e: 12.25, label: "Mechanics ×2: Isaac C1–C2", cat: "Revision", note: "The week's second mechanics session. Out loud." },
  ]},
  // --- appended 2026-11-23 · to-do session -------------------------------------------------
  // Dan: "book my Queens' tech check by today, currently the form is down" / "finish 6 easy
  // pieces by Sunday this week. I must be honest I haven't started it."
  { key: "td-queens-techcheck", kind: "todo", due: "2026-11-23", star: true,
    text: "Book the Queens' interview tech check TODAY (form was down this morning — keep retrying; email Admissions if it's still down)" },
  { key: "rm-td-six-easy-pieces-ht", kind: "todo-remove", target: "td-six-easy-pieces-ht" },
  { key: "td-six-easy-pieces-29nov", kind: "todo", list: "big", due: "2026-11-29", star: true,
    text: "Read Six Easy Pieces by Sun 29 Nov — not started; one chapter a day Mon–Sat, Sun spare. It's in your PS" },
  // 23 Nov: Rohan swap done; he set homework.
  { key: "rm-td-rohan-swap-mock", kind: "todo-remove", target: "td-rohan-swap-mock" },
  { key: "td-rohan-hw-x1x", kind: "todo", due: "2026-11-24",
    text: "Rohan's homework: differentiate + sketch x^(1/x) — limits at 0 and ∞" },
  // --- appended 2026-11-23 · Dan: "put on the to do to set up my hevy app" (the 12 Nov one never got done) ---
  { key: "rm-td-gym-app-setup-12nov", kind: "todo-remove", target: "td-gym-app-setup-12nov" },
  { key: "td-hevy-setup-24nov", kind: "todo", due: "2026-11-24", star: true,
    text: "Set up Hevy: enter Gym A, Gym B and Skills as routines, then log every set from Wednesday's Gym B" },
  // 23 Nov: Dan booked both remaining Blue Education mocks (Tom Wade, online).
  { key: "rm-td-book-blue-ed-mocks", kind: "todo-remove", target: "td-book-blue-ed-mocks" },
  { key: "ev-mock-blueed-27nov", kind: "event", date: "2026-11-27", text: "🎤 Mock interview — Blue Ed (Tom Wade) 18:30–19:15, online · ⚠️ Utsav show same evening" },
  { key: "kd-mock-blueed-27nov", kind: "keyDate", name: "Mock (Blue Ed)", date: "2026-11-27" },
  { key: "ev-mock-blueed-2dec", kind: "event", date: "2026-12-02", text: "🎤 Mock interview — Blue Ed (Tom Wade) 18:30–19:15, online · full-dress tech run" },
  { key: "kd-mock-blueed-2dec", kind: "keyDate", name: "Mock (Blue Ed) 2", date: "2026-12-02" },
  { key: "td-utsav-clash-27nov", kind: "todo", due: "2026-11-25", star: true,
    text: "Check Utsav show time vs 18:30 Blue Ed mock on Fri 27 — rebook on Calendly if they clash" },
  // 23 Nov: Dan moved the 27 Nov mock to Mon 7 Dec (Utsav clash resolved).
  { key: "rm-ev-mock-blueed-27nov", kind: "event-remove", date: "2026-11-27", text: "🎤 Mock interview — Blue Ed (Tom Wade) 18:30–19:15, online · ⚠️ Utsav show same evening" },
  { key: "rm-td-utsav-clash-27nov", kind: "todo-remove", target: "td-utsav-clash-27nov" },
  { key: "ev-mock-blueed-7dec", kind: "event", date: "2026-12-07", text: "🎤 Mock interview — Blue Ed (Tom Wade) 18:30–19:15, online" },
  { key: "kd-mock-blueed-7dec", kind: "keyDate", name: "Mock (Blue Ed) 3", date: "2026-12-07" },
  // --- appended 2026-11-24 · protein tub from Harron (vault: Personal/wiki/Nutrition.md) ---
  { key: "td-beefxp-check-24nov", kind: "todo", due: "2026-11-24",
    text: "Beef-XP tub: check the best-before date and that the powder isn't clumped" },
  // --- appended 2026-11-24 · Sleep page (vault: Personal/wiki/Sleep.md) — Dan: "Sure 8:30 I'll try" ---
  { key: "hc-wake-2wk-24nov", kind: "habitCfg", habit: "wake", cfg: { per: 2, type: "build" } },
  { key: "td-alarm-clock-24nov", kind: "todo", due: "2026-11-28", star: true,
    text: "Buy a cheap alarm clock (~£10) so the phone can charge outside the bedroom (it never moved after the 14 Nov promise)" },
  // 24 Nov pm: clock bought but junk → the watch is the alarm (vault: Sleep.md, night routine v1).
  { key: "rm-td-alarm-clock-24nov", kind: "todo-remove", target: "td-alarm-clock-24nov" },
  { key: "td-watch-alarm-24nov", kind: "todo", due: "2026-11-24", star: true,
    text: "Tonight 22:30: set the Garmin alarm for 07:00, phone on charge OUTSIDE the room. Lights out 23:00" },
  // --- appended 2026-11-24 · Dan: "I just set everything up on HEVY" ---
  { key: "done-td-hevy-setup-24nov", kind: "todo-done", target: "td-hevy-setup-24nov" },
  // 24 Nov: Queens' tech check booked (Zoom details in Dan's email).
  { key: "ev-queens-techcheck-30nov", kind: "event", date: "2026-11-30", text: "💻 Queens' interview TECH CHECK 15:45–15:50 (Zoom) — from HOME, home Wi-Fi" },
  { key: "kd-queens-techcheck", kind: "keyDate", name: "Queens' tech check", date: "2026-11-30" },
  { key: "td-techcheck-get-home", kind: "todo", due: "2026-11-27", star: true,
    text: "Tech check Mon 15:45 vs school ending 15:20: ask to leave P5 early or rebook a later slot" },
  // 25 Nov: Dan decided to leave school early on Mon 30 for the tech check.
  { key: "rm-td-techcheck-get-home", kind: "todo-remove", target: "td-techcheck-get-home" },
  { key: "td-techcheck-tell-school", kind: "todo", due: "2026-11-27", star: true,
    text: "Tell school/P5 teacher you're leaving early Mon 30 for the Queens' tech check (15:45)" },

  // ── Sunday planner, 29 Nov: week of Mon 30 Nov (Week A) = Interview Plan "Week 2 · details land,
  // go full-dress". Queens' details due Mon 30 → the rest of the week gets re-planned around the real
  // date the day they land (4–6 Dec = this week becomes the taper). Bed 23:00 hard from Sun 29.
  { key: "wp-2026-11-30", kind: "plan", date: "2026-11-30", blocks: [
    { t: 7, e: 7.25, label: "Up 07:00 · handstand + stretch", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other", note: "Bring ID to keep with the interview kit." },
    { t: 9, e: 10, label: "P1 study · daily hour: MECHANICS", cat: "Revision", note: "The mechanics list in order (19 → 10 → 15). The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 15 min playback (log one silence, check one limit). No AI for the attempt." },
    { t: 14 + 50/60, e: 15.5, label: "Leave P5 early · home", cat: "Other", note: "You told school you're leaving early (25 Nov)." },
    { t: 15.5, e: 16, label: "💻 Queens' tech check 15:45 (Zoom)", cat: "Revision", note: "From home: home Wi-Fi, the device, room and camera you'll interview with. ID on the desk. Join the waiting room at 15:40." },
    { t: 16, e: 16.25, label: "Check email: Queens' details?", cat: "Other", note: "Due today. When they land: fill in the attendance form the same day and send the date to the planning chat → the rest of the week gets re-planned." },
    { t: 16.5, e: 17 + 50/60, label: "Gym A (upper)", cat: "Gym", note: "~80 min. Log it in Hevy." },
    { t: 18.25, e: 19, label: "Home · dinner", cat: "Other", note: "Nothing to eat after it." },
    { t: 22, e: 23, label: "Night routine → lights out 23:00", cat: "Other", note: "Night routine v1: 22:00 paper list for tomorrow · 22:15 bag packed · 22:30 phone on charge OUTSIDE the room, watch alarm 07:00 · 22:35 shower · 22:45 bed + paper book · 23:00 lights out." },
  ]},
  { key: "wp-2026-12-01", kind: "plan", date: "2026-12-01", blocks: [
    { t: 7, e: 7.25, label: "Up 07:00 · front lever + stretch", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 14 + 20/60, e: 14.5, label: "Snack · to the library", cat: "Other", note: "Week A Tuesday: P5 free, out at 14:20." },
    { t: 14.5, e: 15.5, label: "Library · daily hour: SHM + ORBITS", cat: "Revision", note: "List order 16 → 4 → 12. The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 15 min playback (log one silence, check one limit). No AI for the attempt." },
    { t: 15.5, e: 16.25, label: "Library · statement sheet: last pass", cat: "Revision", note: "Every PS line with one sentence of defence; Six Easy Pieces lines first." },
    { t: 16.25, e: 17.5, label: "Library · A-level homework", cat: "Revision" },
    { t: 17.75, e: 18.5, label: "Pool + sauna (optional)", cat: "Sport", note: "Rest day." },
    { t: 18.75, e: 19.5, label: "Home · dinner", cat: "Other" },
    { t: 22, e: 23, label: "Night routine → lights out 23:00", cat: "Other", note: "Night routine v1: 22:00 paper list for tomorrow · 22:15 bag packed · 22:30 phone on charge OUTSIDE the room, watch alarm 07:00 · 22:35 shower · 22:45 bed + paper book · 23:00 lights out." },
  ]},
  { key: "wp-2026-12-02", kind: "plan", date: "2026-12-02", blocks: [
    { t: 7, e: 7.25, label: "Up 07:00 · handstand + stretch", cat: "Other" },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 15 + 20/60, e: 15.75, label: "Travel · snack", cat: "Other", note: "Games P5, school ends 15:20." },
    { t: 15.75, e: 17.25, label: "Gym B — legs light", cat: "Gym", note: "~85 min. Keep legs light: mock tonight, and the interview could be Fri." },
    { t: 17.5, e: 18.25, label: "Home · early dinner", cat: "Other", note: "Before the mock, so dinner isn't last tonight." },
    { t: 18.25, e: 18.5, label: "Set up: room, ID, writing method", cat: "Revision", note: "Exactly as for the real one." },
    { t: 18.5, e: 19.25, label: "🎤 Mock — Blue Ed (Tom Wade), FULL DRESS", cat: "Revision", note: "Online, in the real setup. Clarify, narrate, write while talking, take hints out loud." },
    { t: 19.5, e: 20, label: "Debrief the mock", cat: "Revision", note: "Every question, where you went silent, what the hint was → Interview Problems Compiled (send it to the chat)." },
    { t: 22, e: 23, label: "Night routine → lights out 23:00", cat: "Other", note: "Night routine v1: 22:00 paper list for tomorrow · 22:15 bag packed · 22:30 phone on charge OUTSIDE the room, watch alarm 07:00 · 22:35 shower · 22:45 bed + paper book · 23:00 lights out." },
  ]},
  { key: "wp-2026-12-03", kind: "plan", date: "2026-12-03", blocks: [
    { t: 7, e: 7.25, label: "Up 07:00 · front lever + stretch", cat: "Other" },
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport" },
    { t: 8.5, e: 9 + 20/60, label: "Breakfast · to school", cat: "Other" },
    { t: 10 + 15/60, e: 11 + 10/60, label: "P2 study · daily hour: MOCK GAPS", cat: "Revision", note: "Whatever last night's mock exposed, first. The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 15 min playback (log one silence, check one limit). No AI for the attempt." },
    { t: 14 + 25/60, e: 14 + 40/60, label: "Snack · to the library", cat: "Other", note: "P5 free, out at 14:25." },
    { t: 14 + 40/60, e: 15 + 40/60, label: "Library · daily hour 2: CIRCUITS + graphs", cat: "Revision", note: "Circuits list 14 → 7 → 13, then one 'what is this graph?'." },
    { t: 15 + 40/60, e: 17, label: "Library · A-level homework", cat: "Revision" },
    { t: 17.5, e: 18.25, label: "Home · dinner", cat: "Other" },
    { t: 22, e: 23, label: "Night routine → lights out 23:00", cat: "Other", note: "Night routine v1: 22:00 paper list for tomorrow · 22:15 bag packed · 22:30 phone on charge OUTSIDE the room, watch alarm 07:00 · 22:35 shower · 22:45 bed + paper book · 23:00 lights out." },
  ]},
  { key: "wp-2026-12-04", kind: "plan", date: "2026-12-04", blocks: [
    { t: 7, e: 7.25, label: "Up 07:00 · handstand + stretch", cat: "Other", note: "Interview window opens today." },
    { t: 7.25, e: 8 + 10/60, label: "Breakfast · bus 08:10", cat: "Other" },
    { t: 10, e: 11, label: "P2 study · daily hour: ESTIMATION + PS", cat: "Revision", note: "Fermi-heavy + one statement topic out loud. The daily hour: 5 min Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 15 min playback (log one silence, check one limit). No AI for the attempt." },
    { t: 14 + 20/60, e: 14.75, label: "Travel · snack", cat: "Other", note: "Week A Friday: P5 free, out at 14:20." },
    { t: 14.75, e: 15 + 35/60, label: "Gym skills (no legs)", cat: "Gym", note: "~50 min." },
    { t: 15.75, e: 16.5, label: "Pool + sauna", cat: "Sport" },
    { t: 18.5, e: 19.25, label: "Home · dinner", cat: "Other" },
    { t: 23, e: 24, label: "Wind-down → lights out 00:00", cat: "Other", note: "Friday: midnight." },
  ]},
  { key: "wp-2026-12-05", kind: "plan", date: "2026-12-05", blocks: [
    { t: 8.5, e: 9.25, label: "Up by 08:30 · breakfast", cat: "Other", note: "Weekend wake habit. No Saturday fixture known." },
    { t: 10, e: 10.75, label: "Weekend mock (45 min), full setup", cat: "Revision", note: "Claude as interviewer with hints, or 2 recorded problems back to back, in the interview room." },
    { t: 11, e: 12, label: "Buoyancy pair (2 → 20) + one mechanics", cat: "Revision" },
    { t: 12.25, e: 13, label: "Lunch", cat: "Other" },
    { t: 14, e: 14.75, label: "Pool + sauna (optional)", cat: "Sport" },
    { t: 23, e: 24, label: "Wind-down → lights out 00:00", cat: "Other" },
  ]},
  { key: "wp-2026-12-06", kind: "plan", date: "2026-12-06", blocks: [
    { t: 8.25, e: 9, label: "Breakfast · to the match", cat: "Other" },
    { t: 9.25, e: 11.75, label: "Football match", cat: "Sport", note: "Assumed like the usual Sunday: meet 09:15, KO 10:00. Unconfirmed." },
    { t: 12, e: 12.75, label: "Lunch · planner questions", cat: "Other" },
    { t: 13.5, e: 14.5, label: "Daily hour: weakest topic from the week", cat: "Revision" },
    { t: 14.5, e: 15.5, label: "A-level homework", cat: "Revision" },
    { t: 17.5, e: 18, label: "Prep for tomorrow's mock (Blue Ed #3, 18:30)", cat: "Other" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 22, e: 23, label: "Night routine → lights out 23:00", cat: "Other", note: "Night routine v1: 22:00 paper list for tomorrow · 22:15 bag packed · 22:30 phone on charge OUTSIDE the room, watch alarm 07:00 · 22:35 shower · 22:45 bed + paper book · 23:00 lights out." },
  ]},
  // 1 Dec: Queens' full interview details landed (email 10:35 + personal page).
  { key: "ev-interview-queens-0935", kind: "event", date: "2026-12-11", text: "🎤 CAMBRIDGE INTERVIEW (Queens', Zoom) 09:35–10:05 — Hendry + Jones (chemistry). Photo ID, whiteboard, pen + paper. Join 09:32" },
  { key: "ev-interview-queens-1220", kind: "event", date: "2026-12-11", text: "🎤 CAMBRIDGE INTERVIEW (Queens', Zoom) 12:20–12:50 — Williams + Challinor (physics/maths). Join 12:17" },
  { key: "kd-interview-queens", kind: "keyDate", name: "🎤 Cambridge interviews", date: "2026-12-11" },
  { key: "ev-queens-attendance-4dec", kind: "event", date: "2026-12-04", text: "📋 Queens' Interview Attendance Form — deadline 09:00" },
  { key: "ev-queens-topics-lock-9dec", kind: "event", date: "2026-12-09", text: "🔒 Queens' topics boxes lock 09:35 / 12:20 (submit by Sun 6)" },
  { key: "td-queens-attendance", kind: "todo", due: "2026-12-01", star: true, list: "small",
    text: "Fill in the Queens' Interview Attendance Form (deadline 09:00 Fri 4 Dec — do it today)" },
  { key: "td-queens-topics", kind: "todo", due: "2026-12-06", star: true, list: "small",
    text: "Enter 3 topics in EACH interview box on the Queens' page + Save changes (locks Wed 9)" },
  { key: "td-queens-guidance", kind: "todo", due: "2026-12-02", list: "small",
    text: "Read Queens' Guidance for candidates + Candidate Checklist (links on the personal page)" },
  { key: "td-zoom-whiteboard", kind: "todo", due: "2026-12-02", star: true, list: "small",
    text: "Practise the Zoom whiteboard: move around, erase, pen tool (use it in Wed's mock)" },
  { key: "td-school-absent-11dec", kind: "todo", due: "2026-12-04", list: "small",
    text: "Tell school you're absent Fri 11 Dec (Cambridge interviews 09:35 + 12:20)" },
  { key: "td-zoom-links-check", kind: "todo", due: "2026-12-07", list: "small",
    text: "Check the Queens' personal page for the Zoom joining links (again Thu 10)" },
  // 1 Dec: interview prep onto the TIMELINE (Dan: "visually plotted, not just a to-do list; don't double it up").
  // Days already planned (1–6 Dec) get ADD-ONLY "iv-" entries; no block here repeats one already shipped
  // (Wed's mock, set-up and debrief stay as wp-2026-12-02 shipped them). 7–11 Dec had no plan yet.
  // Sunday planner (6 Dec): the 7–11 Dec interview blocks are already on the timeline under iv- keys; add around them, don't repeat them.
  { key: "iv-2026-12-01", kind: "plan", date: "2026-12-01", blocks: [
    { t: 14 + 20/60, e: 14 + 40/60, label: "📋 Queens' admin: attendance form · Guidance + Checklist · email school re Fri 11", cat: "Revision", note: "Attendance form deadline 09:00 Fri 4 — do it now. Guidance + Candidate Checklist are the blue links on the personal page. Tell school you're absent Fri 11 Dec." },
  ]},
  { key: "iv-2026-12-02", kind: "plan", date: "2026-12-02", blocks: [
    { t: 18, e: 18.25, label: "Zoom whiteboard drill: pen · erase · move", cat: "Revision", note: "Queens' asked for this specifically. Then use the whiteboard in tonight's mock." },
    { t: 19.25, e: 19.5, label: "Ask Tom: make Mon 7 mock chemistry-flavoured", cat: "Other", note: "Your 09:35 panel is a chemist (Jones) + chemical oceanographer (Hendry): data, graphs, chemistry they explain." },
  ]},
  { key: "iv-2026-12-03", kind: "plan", date: "2026-12-03", blocks: [
    { t: 17, e: 17 + 20/60, label: "Chemistry Primer: one topic, out loud", cat: "Revision", note: "For the 09:35 panel. Physics lens: energy, equilibrium, rates, gases, isotopes, mass spec." },
  ]},
  { key: "iv-2026-12-04", kind: "plan", date: "2026-12-04", blocks: [
    { t: 8 + 50/60, e: 9, label: "📋 Attendance form deadline 09:00 — confirm it's sent", cat: "Other" },
    { t: 17, e: 17 + 20/60, label: "Chemistry Primer: one topic, out loud", cat: "Revision" },
  ]},
  { key: "iv-2026-12-05", kind: "plan", date: "2026-12-05", blocks: [
    { t: 13, e: 13.5, label: "📝 Draft both topic lists (3 for 09:35, 3 for 12:20)", cat: "Revision", note: "Ideas: 09:35 mass spec, seismic waves; 12:20 Higgs/Z analysis, accelerators, antimatter. Your call." },
    { t: 13.5, e: 13 + 50/60, label: "Chemistry Primer: one topic, out loud", cat: "Revision" },
  ]},
  { key: "iv-2026-12-06", kind: "plan", date: "2026-12-06", blocks: [
    { t: 12.75, e: 13.25, label: "📝 SUBMIT both Queens' topic boxes + Save changes", cat: "Revision", note: "Each box saves separately. Locks Wed 9 (09:35 / 12:20); no amendments after." },
  ]},
  { key: "iv-2026-12-07", kind: "plan", date: "2026-12-07", blocks: [
    { t: 16, e: 16 + 10/60, label: "Check Queens' page for Zoom links", cat: "Other" },
    { t: 18.25, e: 18.5, label: "Set up: room, ID, whiteboard, paper + pen", cat: "Revision" },
    { t: 18.5, e: 19.25, label: "🎤 Mock — Blue Ed (Tom Wade), chemistry-flavoured", cat: "Revision", note: "Rehearsal for the 09:35 panel. Whiteboard on." },
    { t: 19.5, e: 20, label: "Debrief the mock", cat: "Revision", note: "Every question, where you went silent, what the hint was → Interview Problems Compiled." },
  ]},
  { key: "iv-2026-12-08", kind: "plan", date: "2026-12-08", blocks: [
    { t: 16, e: 16.75, label: "🎤 FULL MOCK (T−3), exact setup", cat: "Revision", note: "Real room, device, whiteboard, ID. If a free period sits near 09:35, do it then instead." },
    { t: 16.75, e: 17, label: "Debrief the mock", cat: "Revision" },
  ]},
  { key: "iv-2026-12-09", kind: "plan", date: "2026-12-09", blocks: [
    { t: 16, e: 17, label: "T−2: easy problems only · re-read statement + your 6 topics", cat: "Revision", note: "Topic boxes locked this morning. No new material." },
  ]},
  { key: "iv-2026-12-10", kind: "plan", date: "2026-12-10", blocks: [
    { t: 16, e: 16.5, label: "T−1: two easy problems, out loud", cat: "Revision" },
    { t: 16.5, e: 17, label: "Kit check: Zoom links · whiteboard · ID · paper + pen · clothes", cat: "Revision" },
    { t: 21.5, e: 22.5, label: "Night routine → lights out 22:30", cat: "Other", note: "Up 06:30 tomorrow." },
  ]},
  { key: "iv-2026-12-11", kind: "plan", date: "2026-12-11", blocks: [
    { t: 6.5, e: 7.5, label: "Up 06:30 · shower · breakfast (NO SCHOOL)", cat: "Other", note: "Lessons under this are a timetable artefact — you're at home all day." },
    { t: 8.5, e: 8.75, label: "Warm-up: one easy problem out loud", cat: "Revision" },
    { t: 9.25, e: 9.5, label: "Set up: ID, paper + pen, water, Zoom open", cat: "Revision" },
    { t: 9.5, e: 10 + 5/60, label: "🎤 INTERVIEW — Hendry + Jones (09:35)", cat: "Revision", note: "Join 09:32. Chemistry-flavoured. Clarify, narrate, write while talking, take every hint out loud." },
    { t: 10 + 5/60, e: 10.25, label: "10-min written debrief", cat: "Revision", note: "Questions + where you stalled. Then no post-mortem." },
    { t: 10.25, e: 11.25, label: "Food · walk · water", cat: "Other" },
    { t: 11.5, e: 11 + 50/60, label: "One easy problem out loud", cat: "Revision" },
    { t: 12, e: 12.25, label: "Set up again", cat: "Revision" },
    { t: 12.25, e: 12 + 50/60, label: "🎤 INTERVIEW — Williams + Challinor (12:20)", cat: "Revision", note: "Join 12:17. Physics + maths." },
    { t: 13, e: 14, label: "Full debrief → Interview Problems Compiled", cat: "Revision", note: "Every question, every hint, while it's fresh." },
  ]},

  // ── 1 Dec, planning chat: Dan sent a screenshot of Fri 11 Dec — lessons under a dozen micro-blocks.
  // "Make it so this doesn't happen again. When adding stuff also make sure you're taking stuff away…
  // simplify it and include the main actual activities." Every day 1–11 Dec is rebuilt with
  // `replace: true` (clears all earlier unedited wp-/iv- blocks) and only the main activities;
  // set-up, warm-ups, meals, travel and wind-downs go into notes, not blocks. Fri 11 drops school.
  { key: "wp2-2026-12-01", kind: "plan", date: "2026-12-01", replace: true, blocks: [
    { t: 14 + 20/60, e: 14 + 50/60, label: "📋 Queens' admin: attendance form + guidance", cat: "Revision", note: "Attendance form deadline 09:00 Fri 4: do it today. Read Guidance + Candidate Checklist. Email school: absent Fri 11." },
    { t: 15, e: 17.5, label: "Library: daily hour (SHM + orbits) + homework", cat: "Revision", note: "Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 3-min playback. No AI for the attempt. Then homework." },
  ]},
  { key: "wp2-2026-12-02", kind: "plan", date: "2026-12-02", replace: true, blocks: [
    { t: 15.75, e: 17.25, label: "Gym B — legs light", cat: "Gym" },
    { t: 18.5, e: 19.25, label: "🎤 Mock — Blue Ed (Tom Wade), full dress", cat: "Revision", note: "From 18:15: drill the Zoom whiteboard (pen, erase, move), then set up the real room, ID, paper. Afterwards: debrief every question, and ask Tom to make Mon 7's mock chemistry-flavoured." },
  ]},
  { key: "wp2-2026-12-03", kind: "plan", date: "2026-12-03", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km", cat: "Sport" },
    { t: 10.25, e: 11 + 10/60, label: "P2 study: daily hour on the mock's gaps", cat: "Revision", note: "Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 3-min playback. No AI for the attempt." },
    { t: 14 + 40/60, e: 17, label: "Library: Chemistry Primer topic + homework", cat: "Revision", note: "One primer topic out loud for the 09:35 chemistry panel (energy, equilibrium, rates, gases, isotopes, mass spec), then homework." },
  ]},
  { key: "wp2-2026-12-04", kind: "plan", date: "2026-12-04", replace: true, blocks: [
    { t: 10, e: 11, label: "P2 study: daily hour (estimation + PS)", cat: "Revision", note: "Attendance form deadline is 09:00 today: confirm it's sent. Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 3-min playback. No AI for the attempt." },
    { t: 14.75, e: 15 + 35/60, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 15.75, e: 16.5, label: "Pool + sauna", cat: "Sport" },
    { t: 17, e: 17.5, label: "Chemistry Primer: one topic, out loud", cat: "Revision" },
  ]},
  { key: "wp2-2026-12-05", kind: "plan", date: "2026-12-05", replace: true, blocks: [
    { t: 10, e: 10.75, label: "🎤 Weekend mock, full setup", cat: "Revision", note: "Claude as interviewer with hints, or 2 recorded problems back to back, in the interview room, whiteboard on." },
    { t: 11, e: 12, label: "Draft both topic lists + Chemistry Primer topic", cat: "Revision", note: "3 topics for 09:35 (chemistry panel), 3 for 12:20 (physics/maths). Submit by Sun 6." },
  ]},
  { key: "wp2-2026-12-06", kind: "plan", date: "2026-12-06", replace: true, blocks: [
    { t: 9.25, e: 11.75, label: "Football match", cat: "Sport", note: "Assumed: meet 09:15, KO 10:00. Unconfirmed." },
    { t: 13, e: 14, label: "📝 SUBMIT both Queens' topic boxes + daily hour", cat: "Revision", note: "Each box saves separately; they lock Wed 9. Then one daily-hour problem pair." },
    { t: 14, e: 15, label: "A-level homework", cat: "Revision" },
  ]},
  { key: "wp2-2026-12-07", kind: "plan", date: "2026-12-07", replace: true, blocks: [
    { t: 9, e: 10, label: "P1 study: daily hour", cat: "Revision", note: "Week B Monday. Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 3-min playback. No AI for the attempt." },
    { t: 14.75, e: 16, label: "Gym A (upper)", cat: "Gym", note: "Out at 14:20 (P5 free). Check the Queens' page for the Zoom links today." },
    { t: 18.5, e: 19.25, label: "🎤 Mock — Blue Ed (Tom Wade), chemistry-flavoured", cat: "Revision", note: "Rehearsal for the 09:35 panel. Whiteboard on, real setup. Debrief afterwards." },
  ]},
  { key: "wp2-2026-12-08", kind: "plan", date: "2026-12-08", replace: true, blocks: [
    { t: 14.5, e: 15.5, label: "Library: daily hour", cat: "Revision", note: "Out at 14:20. Fermi aloud → 2 unseen problems × 20 min, recorded, narrated, writing while talking → 3-min playback. No AI for the attempt." },
    { t: 16, e: 16.75, label: "🎤 FULL MOCK (T−3), exact setup", cat: "Revision", note: "At home: real room, device, whiteboard, ID. Debrief straight after." },
  ]},
  { key: "wp2-2026-12-09", kind: "plan", date: "2026-12-09", replace: true, blocks: [
    { t: 15.75, e: 17, label: "Gym B — light", cat: "Gym", note: "Last gym before Friday. Keep it easy." },
    { t: 17.25, e: 18, label: "T−2: easy problems + re-read statement and topics", cat: "Revision", note: "Topic boxes locked this morning. Nothing new." },
  ]},
  { key: "wp2-2026-12-10", kind: "plan", date: "2026-12-10", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport" },
    { t: 16, e: 17, label: "T−1: two easy problems + kit check", cat: "Revision", note: "Zoom links, whiteboard, ID, paper + pen, clothes out." },
    { t: 22, e: 22.5, label: "Lights out 22:30", cat: "Other", note: "Up 06:30 tomorrow." },
  ]},
  { key: "wp2-2026-12-11", kind: "plan", date: "2026-12-11", replace: true, noSchool: true, blocks: [
    { t: 9.5, e: 10 + 5/60, label: "🎤 INTERVIEW 1 — Hendry + Jones (09:35)", cat: "Revision", note: "No school today. One easy problem out loud at 08:30; set up by 09:15 (ID, whiteboard, paper + pen, water, Zoom); join 09:32. Chemistry-flavoured panel. Clarify, narrate, write while talking, take every hint out loud. 10-min written notes after, then food and a walk." },
    { t: 12.25, e: 12 + 50/60, label: "🎤 INTERVIEW 2 — Williams + Challinor (12:20)", cat: "Revision", note: "Physics + maths. One easy problem at 11:30, set up again at 12:00, join 12:17." },
    { t: 13, e: 14, label: "Debrief → Interview Problems Compiled", cat: "Revision", note: "Every question and every hint, while it's fresh." },
  ]},
  // 1 Dec, Dan's five musts (mocks · A-level solid · PS complete · depth areas · well spoken): Six Easy
  // Pieces one chapter a night (the PS hole), plus depth-topic blocks. Add-only (no replace), so they sit on top of the wp2- re-plan; nothing here repeats a wp2 block.
  { key: "iv2-2026-12-02", kind: "plan", date: "2026-12-02", blocks: [ { t: 21, e: 21 + 40/60, label: "Six Easy Pieces: chapter 1" , cat: "Revision", note: "Named in your statement and still unread. One chapter a night; 2-sentence spoken summary after." } ]},
  { key: "iv2-2026-12-03", kind: "plan", date: "2026-12-03", blocks: [ { t: 21, e: 21 + 40/60, label: "Six Easy Pieces: chapter 2" , cat: "Revision", note: "Named in your statement and still unread. One chapter a night; 2-sentence spoken summary after." },
    { t: 20, e: 20.75, label: "Depth area 1: build the 10-min explanation", cat: "Revision", note: "Higgs/Z analysis is the front-runner. From memory, out loud, recorded; then answer 3 follow-ups you'd ask. 2-min spoken summary at the end." } ]},
  { key: "iv2-2026-12-04", kind: "plan", date: "2026-12-04", blocks: [ { t: 21, e: 21 + 40/60, label: "Six Easy Pieces: chapter 3" , cat: "Revision", note: "Named in your statement and still unread. One chapter a night; 2-sentence spoken summary after." } ]},
  { key: "iv2-2026-12-05", kind: "plan", date: "2026-12-05", blocks: [ { t: 21, e: 21 + 40/60, label: "Six Easy Pieces: chapter 4" , cat: "Revision", note: "Named in your statement and still unread. One chapter a night; 2-sentence spoken summary after." },
    { t: 15, e: 15.75, label: "Depth area 2: build the 10-min explanation", cat: "Revision", note: "Mass spec / accelerators / antimatter, whichever you pick. Same drill: from memory, recorded, 3 follow-ups, 2-min summary." } ]},
  { key: "iv2-2026-12-06", kind: "plan", date: "2026-12-06", blocks: [ { t: 21, e: 21 + 40/60, label: "Six Easy Pieces: chapter 5" , cat: "Revision", note: "Named in your statement and still unread. One chapter a night; 2-sentence spoken summary after." } ]},
  { key: "iv2-2026-12-07", kind: "plan", date: "2026-12-07", blocks: [ { t: 21, e: 21 + 40/60, label: "Six Easy Pieces: chapter 6" , cat: "Revision", note: "Named in your statement and still unread. One chapter a night; 2-sentence spoken summary after." } ]},
  { key: "iv2-2026-12-09", kind: "plan", date: "2026-12-09", blocks: [
    { t: 18, e: 18.5, label: "Both depth areas: 5-min versions, out loud", cat: "Revision" } ]},
  // 1 Dec: Dan won't read Six Easy Pieces cover to cover ("very basic… you could easily teach me").
  // Chapter-a-night blocks retracted; replaced by one taught crib + statement drills (claim → spoken answer → why-chain).
  { key: "rm-iv2-sep-2026-12-02", kind: "plan-remove", date: "2026-12-02", target: "iv2-2026-12-02", labels: ["Six Easy Pieces: chapter 1"] },
  { key: "rm-iv2-sep-2026-12-03", kind: "plan-remove", date: "2026-12-03", target: "iv2-2026-12-03", labels: ["Six Easy Pieces: chapter 2"] },
  { key: "rm-iv2-sep-2026-12-04", kind: "plan-remove", date: "2026-12-04", target: "iv2-2026-12-04", labels: ["Six Easy Pieces: chapter 3"] },
  { key: "rm-iv2-sep-2026-12-05", kind: "plan-remove", date: "2026-12-05", target: "iv2-2026-12-05", labels: ["Six Easy Pieces: chapter 4"] },
  { key: "rm-iv2-sep-2026-12-06", kind: "plan-remove", date: "2026-12-06", target: "iv2-2026-12-06", labels: ["Six Easy Pieces: chapter 5"] },
  { key: "rm-iv2-sep-2026-12-07", kind: "plan-remove", date: "2026-12-07", target: "iv2-2026-12-07", labels: ["Six Easy Pieces: chapter 6"] },
  { key: "iv3-2026-12-02", kind: "plan", date: "2026-12-02", blocks: [
    { t: 21, e: 21 + 40/60, label: "Six Easy Pieces crib with Claude (ch 1 + ch 6 properly)", cat: "Revision", note: "Ch 1 Atoms in motion + ch 6 Quantum behaviour are the ones your statement leans on; 2–5 at one line each. End with your own 2-min take, out loud." } ]},
  { key: "iv3-2026-12-04", kind: "plan", date: "2026-12-04", blocks: [
    { t: 21, e: 21 + 40/60, label: "Statement drill 1: uncertainty, superposition, antimatter", cat: "Revision", note: "Each claim: 60-sec spoken answer, recorded. Then Claude asks 'why?' until you hit your edge; practise saying where your understanding stops." } ]},
  { key: "iv3-2026-12-06", kind: "plan", date: "2026-12-06", blocks: [
    { t: 21, e: 21 + 40/60, label: "Statement drill 2: mass spec, Gauss, accelerators (derive them)", cat: "Revision", note: "On the whiteboard: r = mv/qB and the velocity selector; Gauss for sphere/line/plane; why synchrotrons and superconducting magnets." } ]},
  { key: "iv3-2026-12-08", kind: "plan", date: "2026-12-08", blocks: [
    { t: 20, e: 20 + 40/60, label: "Statement grilling: every line, why-chains (Claude)", cat: "Revision", note: "Whole UCAS + MCA statement, line by line. MIT lectures and the Geneva MOOC included: know one thing you learned from each." } ]},
  // 1 Dec: new items from Queens' Guidance + Checklist (Oxbridge-Prep → Interview Checklist). Existing ID and tech-run to-dos not repeated.
  { key: "td-iv-a4-felttip", kind: "todo", due: "2026-12-02", list: "small",
    text: "Interview kit: plain white A4 (several sheets) + a NEW thick black felt tip / marker" },
  { key: "td-iv-paper-backup", kind: "todo", due: "2026-12-05", list: "small",
    text: "Practise the paper backup: hold working up to the camera (readable?) + photograph and upload a page" },
  { key: "td-iv-family-wifi", kind: "todo", due: "2026-12-10", list: "small",
    text: "Tell family Fri 11 times (09:15–10:15, 12:00–13:00): nobody streams on the Wi-Fi; note on the door" },
  { key: "td-iv-links-on-paper", kind: "todo", due: "2026-12-10", list: "small",
    text: "Write Zoom links + passcodes and Queens' admissions number (01223 335600) on paper" },
  // 1 Dec: Dan — "lots of volume available, organise where that time goes". Full re-plan of 1–10 Dec (replace: true,
  // complete day sets). Volume heavy to Sun 6, taper from Wed 9. Booked human mocks swap into a problems block. Fri 11 stays wp2.
  { key: "wp3-2026-12-01", kind: "plan", date: "2026-12-01", replace: true, blocks: [
    { t: 14.3333, e: 14.8333, label: "📋 Queens' admin: attendance form + email school", cat: "Revision", note: "Attendance form deadline 09:00 Fri 4. Email school: absent Fri 11 Dec." },
    { t: 15, e: 17.5, label: "Library: problems on the whiteboard + homework", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 19, e: 20, label: "A-level patch: mechanics", cat: "Revision", note: "Statics → dynamics → collisions, against the 5-step checklist. Then one Clavis mechanics question (19 monkey/bananas)." },
    { t: 20, e: 20.75, label: "Chemistry refresh 1: bonding + periodic trends", cat: "Revision", note: "Basic A-level only: ionic/covalent/metallic, electronegativity, trends down a group. Explain each out loud." },
  ]},
  { key: "wp3-2026-12-02", kind: "plan", date: "2026-12-02", replace: true, blocks: [
    { t: 15.75, e: 16.75, label: "Gym B — light", cat: "Gym", note: "Light: mock tonight." },
    { t: 17, e: 18.25, label: "Problems: 3 unseen, whiteboard", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence. Doubles as the whiteboard warm-up before the mock." },
    { t: 18.5, e: 19.25, label: "🎤 Mock — Blue Ed (Tom Wade), full dress", cat: "Revision", note: "iPad + Pencil, whiteboard on, ID, paper. Ask Tom to make Mon 7 chemistry/data-flavoured. Score /14 after." },
    { t: 19.5, e: 20.5, label: "Redo the mock's worst question + log it", cat: "Revision", note: "Clean version, out loud → Interview Problems Compiled." },
    { t: 21, e: 21.6667, label: "Six Easy Pieces crib with Claude (ch 1 + 6)", cat: "Revision", note: "Ch 1 Atoms in motion + ch 6 Quantum behaviour properly; 2–5 one line each. Finish with your own 2-min take." },
  ]},
  { key: "wp3-2026-12-03", kind: "plan", date: "2026-12-03", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport" },
    { t: 10.25, e: 11.1667, label: "P2: 2 unseen problems", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 14.6667, e: 17, label: "Library: SHM + orbits patch → 3 problems", cat: "Revision", note: "Patch first (SHM, circular motion, Kepler/orbits, 40 min), then Clavis 16 → 4 → 12 out loud. Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 17, e: 17.75, label: "Chemistry refresh 2: energetics + equilibrium", cat: "Revision", note: "Enthalpy, bond enthalpies, Hess; Le Chatelier, Kc. Link to physics: energy and entropy." },
    { t: 19, e: 20, label: "A-level homework", cat: "Revision" },
    { t: 20, e: 20.75, label: "Depth area 1: Higgs/Z, 10-min explanation", cat: "Revision", note: "From memory, recorded; then 3 follow-ups you'd ask. 2-min spoken summary at the end." },
  ]},
  { key: "wp3-2026-12-04", kind: "plan", date: "2026-12-04", replace: true, blocks: [
    { t: 10, e: 11, label: "P2: 2 unseen problems", cat: "Revision", note: "Attendance form deadline 09:00 today: confirm it's sent. Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 14.75, e: 15.5833, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 16, e: 17.75, label: "Fields patch (gravity + electric) → problems", cat: "Revision", note: "Patch 45 min (field lines, potential, inverse-square, Gauss), then 2 problems out loud." },
    { t: 18, e: 18.75, label: "Chemistry refresh 3: rates + acids/bases", cat: "Revision", note: "Collision theory, Arrhenius idea, Maxwell–Boltzmann; pH, strong vs weak." },
    { t: 21, e: 21.6667, label: "Statement drill 1: uncertainty · superposition · antimatter", cat: "Revision", note: "60-sec spoken answer per claim, recorded; then Claude asks 'why?' until you hit your edge." },
  ]},
  { key: "wp3-2026-12-05", kind: "plan", date: "2026-12-05", replace: true, blocks: [
    { t: 10, e: 10.75, label: "🎤 Mock (Claude or a human), full setup", cat: "Revision", note: "Swap in a booked human mock if one lands today. Score /14." },
    { t: 11, e: 13, label: "Mechanics marathon + cold redos", cat: "Revision", note: "Clavis 19 → 10 → 15 → 11 → 18, then redo two problems from Tue–Thu cold. Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 14, e: 15, label: "Maths: Cavendish paper M1–M6, out loud", cat: "Revision", note: "√101, x³+y³, sketching, xˣ, Fibonacci-geometric, ∫tan⁻¹x. No calculator." },
    { t: 15, e: 15.75, label: "Depth area 2: 10-min explanation", cat: "Revision", note: "Mass spec / accelerators / antimatter. Same drill: from memory, recorded, 3 follow-ups, 2-min summary." },
    { t: 16, e: 17, label: "Chemistry refresh 4: data + trends tables", cat: "Revision", note: "e.g. halogen bond lengths/energies, why F–F is weak. Practise the paper backup: hold work up to the camera, photo + upload." },
    { t: 17, e: 17.5, label: "Draft both topic lists (3 + 3)", cat: "Revision", note: "09:35 Hendry/Jones · 12:20 Williams/Challinor." },
  ]},
  { key: "wp3-2026-12-06", kind: "plan", date: "2026-12-06", replace: true, blocks: [
    { t: 9.25, e: 11.75, label: "Football match", cat: "Sport", note: "Assumed: meet 09:15, KO 10:00. Unconfirmed. Your call whether it's worth the risk this week." },
    { t: 13, e: 14.5, label: "Problems: thermal + circuits", cat: "Revision", note: "Thermal patch, then Clavis 14 → 7 → 13. Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 14.5, e: 15, label: "📝 SUBMIT both Queens' topic boxes", cat: "Revision", note: "Save changes under EACH box. Locks Wed 9." },
    { t: 15, e: 16, label: "A-level homework", cat: "Revision" },
    { t: 16, e: 17, label: "Cavendish paper P7–P11, timed, out loud", cat: "Revision", note: "Physics half of the TCM sample paper as a mini-mock." },
    { t: 21, e: 21.6667, label: "Statement drill 2: mass spec · Gauss · accelerators", cat: "Revision", note: "Derive on the whiteboard: r = mv/qB and v = E/B; Gauss for sphere/line/plane; why synchrotrons and superconducting magnets." },
  ]},
  { key: "wp3-2026-12-07", kind: "plan", date: "2026-12-07", replace: true, blocks: [
    { t: 9, e: 10, label: "P1: 2 unseen problems", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence. Check the Queens' page for Zoom links today." },
    { t: 14.75, e: 16, label: "Gym A (upper)", cat: "Gym" },
    { t: 16.25, e: 18, label: "Graphs + data problems (chemistry-flavoured)", cat: "Revision", note: "'What is this graph?': Lennard-Jones, Maxwell–Boltzmann, black-body, decay, a reaction profile. Rehearsal for tonight and the 09:35 panel." },
    { t: 18.5, e: 19.25, label: "🎤 Mock — Blue Ed (Tom Wade), chemistry-flavoured", cat: "Revision", note: "Real setup, whiteboard on. Score /14." },
    { t: 19.5, e: 20.25, label: "Redo the mock's worst question + log it", cat: "Revision" },
  ]},
  { key: "wp3-2026-12-08", kind: "plan", date: "2026-12-08", replace: true, blocks: [
    { t: 10, e: 11, label: "P2: 2 unseen problems", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 14.5, e: 15.75, label: "Library: weakest topic from the mocks", cat: "Revision", note: "Whatever scored lowest on the /14 sheets and the logged silences." },
    { t: 16, e: 16.75, label: "🎤 FULL MOCK (T−3), exact setup", cat: "Revision", note: "At home: room, iPad, whiteboard, ID. Score /14." },
    { t: 17, e: 18, label: "Redo + A-level homework", cat: "Revision" },
    { t: 20, e: 20.6667, label: "Statement grilling: every line (Claude)", cat: "Revision", note: "UCAS + MCA statements line by line, why-chains. One thing learned from the MIT lectures and from the Geneva MOOC." },
  ]},
  { key: "wp3-2026-12-09", kind: "plan", date: "2026-12-09", replace: true, blocks: [
    { t: 11.3333, e: 12.3333, label: "P3: easy problems + re-read your topics", cat: "Revision", note: "Topic boxes locked this morning. Nothing new from today." },
    { t: 15.75, e: 16.75, label: "Gym B — light", cat: "Gym", note: "Last gym before Friday. Easy." },
    { t: 17.25, e: 18, label: "T−2: easy problems + statement re-read", cat: "Revision" },
    { t: 18, e: 18.5, label: "Both depth areas: 5-min versions, out loud", cat: "Revision" },
  ]},
  { key: "wp3-2026-12-10", kind: "plan", date: "2026-12-10", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km (easy)", cat: "Sport" },
    { t: 10.25, e: 11.1667, label: "P2: 2 easy problems, out loud", cat: "Revision" },
    { t: 16, e: 17, label: "T−1: kit check + 2 easy problems", cat: "Revision", note: "Zoom links + passcodes + admissions number on paper; ID, A4, felt tip, water; clothes out; tell family the times + no streaming; note on the door." },
    { t: 22, e: 22.5, label: "Lights out 22:30", cat: "Other", note: "Up 06:30 tomorrow." },
  ]},
  // 1 Dec: swap mock with Zach Smith done; alumni question log to be secured tomorrow (replaces the stale 22 Nov to-do).
  { key: "ev-mock-zach-1dec", kind: "event", date: "2026-12-01", text: "🎤 Swap mock with Zach Smith (~1h20) ✓" },
  { key: "rm-td-school-question-log", kind: "todo-remove", target: "td-school-question-log" },
  { key: "td-alumni-question-log", kind: "todo", due: "2026-12-02", star: true, list: "small",
    text: "Secure the school's alumni/past interview question log (Mr Squire) and start practising from it" },
  // 2 Dec: Queens' Interview Attendance Form submitted (Dan's response PDF): attending, whiteboard read, Transparency observer agreed.
  { key: "dn-td-queens-attendance", kind: "todo-done", target: "td-queens-attendance" },
  // 2 Dec: Dan booked a maths mock with his maths teacher, Fri 4 lunch. Fri 4 re-planned in full.
  { key: "wp4-2026-12-04", kind: "plan", date: "2026-12-04", replace: true, blocks: [
    { t: 10, e: 11, label: "P2: 2 unseen problems", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard, recorded. Score /14 (restate · draw · principle · simple case · narrate · check · hints). Log the longest silence." },
    { t: 12.3333, e: 13.3333, label: "🎤 Mock — maths teacher (maths), lunch", cat: "Revision", note: "Whiteboard on if you can. Brief them: hints only after ~30 s stuck, keep asking why. Score /14 after; send the questions to the chat." },
    { t: 14.75, e: 15.5833, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 16, e: 17.75, label: "Fields patch (gravity + electric) → problems", cat: "Revision", note: "Patch 45 min (field lines, potential, inverse-square, Gauss), then 2 problems out loud." },
    { t: 18, e: 18.75, label: "Chemistry refresh 3: rates + acids/bases", cat: "Revision", note: "Collision theory, Arrhenius idea, Maxwell–Boltzmann; pH, strong vs weak." },
    { t: 21, e: 21.6667, label: "Statement drill 1: uncertainty · superposition · antimatter", cat: "Revision", note: "60-sec spoken answer per claim, recorded; then Claude asks 'why?' until you hit your edge." },
  ]},
  { key: "ev-mock-mathsteacher-4dec", kind: "event", date: "2026-12-04", text: "🎤 Mock interview — maths teacher (maths), lunch 12:20–13:20" },

  // ── Sunday planner, 6 Dec: week of Mon 7 Dec (Week B). 7–10 Dec stand as wp3 (1 Dec, replace) and
  // Fri 11 as wp2 (interviews, no school). Only the post-interview weekend is new. Main activities only.
  { key: "wp-2026-12-12", kind: "plan", date: "2026-12-12", replace: true, blocks: [
    { t: 11, e: 12, label: "Gym skills (moved from Fri)", cat: "Gym", note: "Friday was interview day. Up by 08:30 still counts. The rest of the day is genuinely off." },
  ]},
  { key: "wp-2026-12-13", kind: "plan", date: "2026-12-13", replace: true, blocks: [
    { t: 9.25, e: 11.75, label: "Football match", cat: "Sport", note: "Assumed: meet 09:15, KO 10:00. Unconfirmed." },
    { t: 14, e: 15, label: "Stay warm: 3 problems out loud", cat: "Revision", note: "Winter Pool can mean a second interview in early January. 3 a week until decisions (late Jan); otherwise A-levels and the Y13 mocks (19 Jan) take over." },
  ]},
  // 6 Dec: weekend lost (Dan at his dad's). Mon 7 + Tue 8 re-planned: topics decided + submitted Mon; weekend content folded in. Wed 9 / Thu 10 taper unchanged.
  { key: "wp4-2026-12-07", kind: "plan", date: "2026-12-07", replace: true, blocks: [
    { t: 9, e: 10, label: "P1: 2 Fermi + 2 unseen problems", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard. Open with 2 Fermi questions (define → chain → numbers with reasons → powers of 10 → sanity check). Score /14, log the longest silence. Check the Queens' page for the Zoom links." },
    { t: 14.5, e: 15.5, label: "📝 Decide + SUBMIT both topic boxes", cat: "Revision", note: "Shortlist on the Interview Plan page. 5-min test per topic: can you talk for 5 min and solve a problem on it? Save changes under EACH box; reload to check. Locks Wed 9." },
    { t: 15.75, e: 16.75, label: "Gym A (upper), shorter", cat: "Gym", note: "~60 min." },
    { t: 17, e: 18, label: "Mechanics + graphs/data problems", cat: "Revision", note: "Two mechanics (the weekend marathon list: Clavis 19, 10, 15) + one 'what is this graph?'. Unseen, out loud, on the Zoom whiteboard. Open with 2 Fermi questions (define → chain → numbers with reasons → powers of 10 → sanity check). Score /14, log the longest silence." },
    { t: 18.5, e: 19.25, label: "🎤 Mock — Blue Ed (Tom Wade), chemistry-flavoured", cat: "Revision", note: "Real setup, whiteboard on. Score /14." },
    { t: 19.5, e: 20.25, label: "Redo the mock's worst question + log it", cat: "Revision", note: "Send the questions to the planning chat." },
  ]},
  { key: "wp4-2026-12-08", kind: "plan", date: "2026-12-08", replace: true, blocks: [
    { t: 10, e: 11, label: "P2: 2 Fermi + 2 unseen problems", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard. Open with 2 Fermi questions (define → chain → numbers with reasons → powers of 10 → sanity check). Score /14, log the longest silence." },
    { t: 14.5, e: 15.75, label: "Your topics: 5-min versions + derivations", cat: "Revision", note: "Whichever 6 you submitted: say each for 5 min, then derive the core result on the whiteboard (e.g. r = mv/qB, Gauss for a sphere, invariant mass)." },
    { t: 16, e: 16.75, label: "🎤 FULL MOCK (T−3), exact setup", cat: "Revision", note: "At home: room, iPad, whiteboard, ID. Score /14." },
    { t: 17, e: 18, label: "Redo + A-level homework", cat: "Revision" },
    { t: 20, e: 20.6667, label: "Statement grilling: every line (Claude)", cat: "Revision", note: "UCAS + MCA statements line by line, why-chains." },
  ]},
  { key: "td-queens-topics-mon", kind: "todo", due: "2026-12-07", star: true, list: "small", text: "Decide + submit both Queens' topic boxes (Save under EACH box) — locks Wed 9 09:35 / 12:20" },
  { key: "rm-td-queens-topics", kind: "todo-remove", target: "td-queens-topics" },
  // 7 Dec (Dan): skipping P4 Economics Mon–Wed = half days; school football Wed 9; Thu 10 maybe off; Fri 11 interviews (no school).
  { key: "ev-halfday-7dec", kind: "event", date: "2026-12-07", text: "Half day: leave after P3 (skip P4 Econ) → interview prep" },
  { key: "ev-halfday-8dec", kind: "event", date: "2026-12-08", text: "Half day: leave after P3 (skip P4 Econ) → interview prep" },
  { key: "ev-halfday-9dec", kind: "event", date: "2026-12-09", text: "Half day: skip P4 Econ · ⚽ school football match (time tbc) — play safe, interview Fri" },
  { key: "td-thu-10-off-decide", kind: "todo", due: "2026-12-09", star: true, list: "small",
    text: "Decide Thu 10 off (rest + 2 easy problems + kit check); tell school/econ teacher about P4 Mon–Wed" },
  // 7 Dec evening: topics settled in chat (charged particles · Higgs/Z · special relativity; Gauss kept as PS line). Project understanding is the gap → Higgs rebuild block Tue.
  { key: "wp5-2026-12-08", kind: "plan", date: "2026-12-08", replace: true, blocks: [
    { t: 10, e: 11, label: "P2: 2 Fermi + 2 unseen problems", cat: "Revision", note: "Unseen, out loud, on the Zoom whiteboard. Score /14, log the longest silence." },
    { t: 14.5, e: 15.75, label: "Topics: relativity + charged particles, 5-min versions", cat: "Revision", note: "Say each for 5 min, then one quick problem: γ at 0.6c and 0.8c; muon from both frames; simultaneity on a train; r = mv/qB; v = E/B; mass-spec isotopes." },
    { t: 16, e: 16.75, label: "🎤 FULL MOCK (T−3), exact setup", cat: "Revision", note: "At home: room, iPad, whiteboard, ID. Score /14." },
    { t: 17, e: 18, label: "Redo + A-level homework", cat: "Revision" },
    { t: 18.25, e: 19.75, label: "🔬 Higgs project rebuild, step by step (Claude)", cat: "Revision", note: "Walk higgs_4l.py top to bottom: data → cuts and why each → Z1/Z2 pairing → invariant mass → histogram → MC comparison → s/√b. Finish by drawing the pipeline from memory." },
    { t: 20, e: 20.6667, label: "Statement grilling: every line (Claude)", cat: "Revision", note: "UCAS + MCA statements line by line, why-chains. Higgs = the 2-min version from Statement Defence B9." },
  ]},
  // 8 Dec: friends' interviews ended with "any questions?" + a personality question.
  { key: "td-iv-questions-for-them", kind: "todo", due: "2026-12-10", list: "small", text: "Interview: 2 real questions to ask the panel at the end (15 min)" },
  { key: "td-iv-about-you", kind: "todo", due: "2026-12-10", list: "small", text: "Interview: 1-min 'about you' answer (DM Tuition, ADS, why Queens') (15 min)" },

  // --- appended 2026-12-11 · Y13 mock exams (school letter + FINAL pupil timetable, Mrs Howell, 11 Dec).
  // Study leave 19–29 Jan: in school only for exams. Dan's papers: Ec1, Physics, FM1, Maths, FM2, Ec2.
  // Every weekday gets a noSchool plan (no lessons); exam days carry the exam block.
  { key: "ev-y13-study-leave-2027", kind: "event", date: "2027-01-19", text: "📚 Study leave 19–29 Jan: in school only for your exams" },
  { key: "ev-mock-2027-01-19-economics1", kind: "event", date: "2027-01-19", text: "📝 13:20 Economics 1 mock exam (15:20) · Coleman Hall" },
  { key: "mx-2027-01-19", kind: "plan", date: "2027-01-19", replace: true, noSchool: true, blocks: [
    { t: 13.333333333333334, e: 15.333333333333334, label: "📝 Economics 1 mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 13:10. Black pens + spares, pencils, calculator charged and in exam mode, all in a clear case. Water in a clear bottle, label off. NO watch (the Garmin stays home or in your bag), no phone. School attire." },
  ]},
  { key: "mx-2027-01-20", kind: "plan", date: "2027-01-20", replace: true, noSchool: true, blocks: [
  ]},
  { key: "mx-2027-01-21", kind: "plan", date: "2027-01-21", replace: true, noSchool: true, blocks: [
  ]},
  { key: "ev-mock-2027-01-22-physics", kind: "event", date: "2027-01-22", text: "📝 09:00 Physics mock exam (11:15) · Coleman Hall" },
  { key: "ev-mock-2027-01-22-furthermaths1", kind: "event", date: "2027-01-22", text: "📝 13:20 Further Maths 1 mock exam (14:50) · Coleman Hall" },
  { key: "mx-2027-01-22", kind: "plan", date: "2027-01-22", replace: true, noSchool: true, blocks: [
    { t: 9, e: 11.25, label: "📝 Physics mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 08:45. Black pens + spares, pencils, calculator charged and in exam mode, all in a clear case. Water in a clear bottle, label off. NO watch (the Garmin stays home or in your bag), no phone. School attire." },
    { t: 13.333333333333334, e: 14.833333333333334, label: "📝 Further Maths 1 mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 13:10. Black pens + spares, pencils, calculator charged and in exam mode, all in a clear case. Water in a clear bottle, label off. NO watch (the Garmin stays home or in your bag), no phone. School attire." },
  ]},
  { key: "ev-mock-2027-01-25-maths", kind: "event", date: "2027-01-25", text: "📝 09:00 Maths mock exam (11:00) · Coleman Hall or Old Library" },
  { key: "mx-2027-01-25", kind: "plan", date: "2027-01-25", replace: true, noSchool: true, blocks: [
    { t: 9, e: 11, label: "📝 Maths mock exam", cat: "School", note: "Coleman Hall or Old Library (check the notice board in Reception). Be outside the room by 08:45. Black pens + spares, pencils, calculator charged and in exam mode, all in a clear case. Water in a clear bottle, label off. NO watch (the Garmin stays home or in your bag), no phone. School attire." },
  ]},
  { key: "ev-mock-2027-01-26-furthermaths2", kind: "event", date: "2027-01-26", text: "📝 13:20 Further Maths 2 mock exam (14:50) · Coleman Hall" },
  { key: "mx-2027-01-26", kind: "plan", date: "2027-01-26", replace: true, noSchool: true, blocks: [
    { t: 13.333333333333334, e: 14.833333333333334, label: "📝 Further Maths 2 mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 13:10. Black pens + spares, pencils, calculator charged and in exam mode, all in a clear case. Water in a clear bottle, label off. NO watch (the Garmin stays home or in your bag), no phone. School attire." },
  ]},
  { key: "mx-2027-01-27", kind: "plan", date: "2027-01-27", replace: true, noSchool: true, blocks: [
  ]},
  { key: "ev-mock-2027-01-28-economics2", kind: "event", date: "2027-01-28", text: "📝 09:25 Economics 2 mock exam (11:25) · Coleman Hall or N1" },
  { key: "mx-2027-01-28", kind: "plan", date: "2027-01-28", replace: true, noSchool: true, blocks: [
    { t: 9.416666666666666, e: 11.416666666666666, label: "📝 Economics 2 mock exam", cat: "School", note: "Coleman Hall or N1 (check the notice board). Be outside the room by 09:10. Black pens + spares, pencils, calculator charged and in exam mode, all in a clear case. Water in a clear bottle, label off. NO watch (the Garmin stays home or in your bag), no phone. School attire." },
  ]},
  { key: "mx-2027-01-29", kind: "plan", date: "2027-01-29", replace: true, noSchool: true, blocks: [
  ]},

  // ── Sunday planner, 13 Dec: week of Mon 14 Dec (Week A), the last of term. Dan, 12 Dec: "gym + chill"
  // week, gym 100% back, no hard training. Term ends Thu 17, 12:20. Bahamas from Sat 19 (dates his best guess).
  { key: "wp-2026-12-14", kind: "plan", date: "2026-12-14", replace: true, blocks: [
    { t: 9, e: 10, label: "P1 study: interview debrief", cat: "Revision", note: "Both panels, every question and hint, into Interview Problems Compiled while you still remember them. It's the one thing that decays." },
    { t: 15.75, e: 17 + 5/60, label: "Gym A (upper)", cat: "Gym", note: "Back to normal loads; log it in Hevy." },
  ]},
  { key: "wp-2026-12-15", kind: "plan", date: "2026-12-15", replace: true, blocks: [
    { t: 14.5, e: 16, label: "Library: A-level homework", cat: "Revision", note: "Light. Clear anything due before the holiday." },
    { t: 16.25, e: 17, label: "Pool + sauna", cat: "Sport", note: "Rest day." },
  ]},
  { key: "wp-2026-12-16", kind: "plan", date: "2026-12-16", replace: true, blocks: [
    { t: 15.75, e: 17.25, label: "Gym B (lower + pull)", cat: "Gym" },
  ]},
  { key: "wp-2026-12-17", kind: "plan", date: "2026-12-17", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km", cat: "Sport", note: "Last day of term: school ends 12:20. The afternoon is free." },
  ]},
  { key: "wp-2026-12-18", kind: "plan", date: "2026-12-18", replace: true, blocks: [
    { t: 11, e: 12, label: "Gym skills (no legs)", cat: "Gym", note: "First day of the holidays." },
    { t: 16, e: 17, label: "Pack for the Bahamas", cat: "Other", note: "Assuming you fly Sat 19 (your best guess). Passport, adapters, charger, gym kit." },
  ]},
  // --- 13 Dec 2026 · post-interview framework shift (Dan): brand, training, mocks ---
  // Interviews were Fri 11 Dec, so the interview to-dos are retired.
  { key: "rm2-td-big-interview", kind: "todo-remove", target: "td-big-interview" },
  { key: "rm2-td-swap-mocks-julian-rohan", kind: "todo-remove", target: "td-swap-mocks-julian-rohan" },
  { key: "rm2-td-ps-defend-sheet", kind: "todo-remove", target: "td-ps-defend-sheet" },
  { key: "rm2-td-interview-photo-id", kind: "todo-remove", target: "td-interview-photo-id" },
  { key: "rm2-td-online-interview-setup", kind: "todo-remove", target: "td-online-interview-setup" },
  { key: "rm2-td-queens-techcheck", kind: "todo-remove", target: "td-queens-techcheck" },
  { key: "rm2-td-techcheck-tell-school", kind: "todo-remove", target: "td-techcheck-tell-school" },
  { key: "rm2-td-queens-attendance", kind: "todo-remove", target: "td-queens-attendance" },
  { key: "rm2-td-queens-guidance", kind: "todo-remove", target: "td-queens-guidance" },
  { key: "rm2-td-zoom-whiteboard", kind: "todo-remove", target: "td-zoom-whiteboard" },
  { key: "rm2-td-school-absent-11dec", kind: "todo-remove", target: "td-school-absent-11dec" },
  { key: "rm2-td-zoom-links-check", kind: "todo-remove", target: "td-zoom-links-check" },
  { key: "rm2-td-iv-a4-felttip", kind: "todo-remove", target: "td-iv-a4-felttip" },
  { key: "rm2-td-iv-paper-backup", kind: "todo-remove", target: "td-iv-paper-backup" },
  { key: "rm2-td-iv-family-wifi", kind: "todo-remove", target: "td-iv-family-wifi" },
  { key: "rm2-td-iv-links-on-paper", kind: "todo-remove", target: "td-iv-links-on-paper" },
  { key: "rm2-td-alumni-question-log", kind: "todo-remove", target: "td-alumni-question-log" },
  { key: "rm2-td-queens-topics-mon", kind: "todo-remove", target: "td-queens-topics-mon" },
  { key: "rm2-td-iv-questions-for-them", kind: "todo-remove", target: "td-iv-questions-for-them" },
  { key: "rm2-td-iv-about-you", kind: "todo-remove", target: "td-iv-about-you" },
  { key: "td-brand-instagram", kind: "todo", due: "2026-12-15", star: true, list: "big",
    text: "Personal brand: make the Instagram and post the first thing. Rough is fine, reps over perfect" },
  { key: "td-brand-archive", kind: "todo", due: "2026-12-16", list: "small",
    text: "Personal brand: one folder for every clip/photo you make (the content database)" },
  { key: "td-brand-kit", kind: "todo", due: "2026-12-18", list: "small",
    text: "Personal brand: decide the starter kit with Claude (mic? tripod?), then buy. Boxing Day if it can wait" },
  { key: "td-training-framework", kind: "todo", due: "2026-12-18", star: true, list: "big",
    text: "Training framework with Claude: gym + Ironman swim/bike/run in one weekly plan, starting after Christmas" },
  { key: "td-mocks-revision-plan", kind: "todo", due: "2026-12-18", star: true, list: "big",
    text: "Mocks (from Tue 19 Jan): revision plan per paper, starting the days after Christmas" },
  // --- 14 Dec 2026 · Dan: "It's not Bahamas it's Gran Canaria." Same dates (19–24 Dec, still his best guess).
  { key: "hol-fix-bahamas-dec26", kind: "holiday-remove", target: "hol-bahamas-dec26" },
  { key: "hol-grancanaria-dec26", kind: "holiday", type: "away",
    start: "2026-12-19", end: "2026-12-24", label: "Gran Canaria" },
  { key: "wp2-2026-12-18", kind: "plan", date: "2026-12-18", replace: true, blocks: [
    { t: 11, e: 12, label: "Gym skills (no legs)", cat: "Gym", note: "First day of the holidays." },
    { t: 16, e: 17, label: "Pack for Gran Canaria", cat: "Other", note: "Assuming you fly Sat 19 (your best guess). Passport, GHIC card, UK-to-EU plug adapter (two-pin), charger, gym kit, some euros." },
  ]},
  // --- 14 Dec 2026 · Garmin export #2 (data runs to the night of 25 Nov; the watch logged nothing after 26 Nov).
  { key: "sl-2026-11-09", kind: "sleep", date: "2026-11-09", bed: "00:18", wake: "06:27", hours: 6.13, score: 69 },
  { key: "sl-2026-11-10", kind: "sleep", date: "2026-11-10", bed: "00:30", wake: "07:34", hours: 6.62, score: 69 },
  { key: "sl-2026-11-11", kind: "sleep", date: "2026-11-11", bed: "00:26", wake: "07:30", hours: 7.03, score: 77 },
  { key: "sl-2026-11-12", kind: "sleep", date: "2026-11-12", bed: "00:09", wake: "06:50", hours: 6.62, score: 64 },
  { key: "sl-2026-11-13", kind: "sleep", date: "2026-11-13", bed: "00:21", wake: "07:15", hours: 6.87, score: 71 },
  { key: "sl-2026-11-14", kind: "sleep", date: "2026-11-14", bed: "00:39", wake: "07:45", hours: 6.98, score: 72 },
  { key: "sl-2026-11-15", kind: "sleep", date: "2026-11-15", bed: "00:38", wake: "08:00", hours: 7.28, score: 67 },
  { key: "sl-2026-11-16", kind: "sleep", date: "2026-11-16", bed: "20:54", wake: "06:44", hours: 9.47, score: 84 },
  { key: "hl-bed23-2026-11-15", kind: "habitLog", date: "2026-11-15", habits: { bed: true } },  // asleep 20:54 (Garmin)
  { key: "sl-2026-11-17", kind: "sleep", date: "2026-11-17", bed: "23:58", wake: "07:06", hours: 6.17, score: 53 },
  { key: "sl-2026-11-18", kind: "sleep", date: "2026-11-18", bed: "23:22", wake: "06:56", hours: 7.35, score: 75 },
  { key: "sl-2026-11-19", kind: "sleep", date: "2026-11-19", bed: "21:22", wake: "06:47", hours: 8.57, score: 77 },
  { key: "hl-bed23-2026-11-18", kind: "habitLog", date: "2026-11-18", habits: { bed: true } },  // asleep 21:22 (Garmin)
  { key: "sl-2026-11-20", kind: "sleep", date: "2026-11-20", bed: "00:30", wake: "07:00", hours: 6.25, score: 65 },
  { key: "sl-2026-11-21", kind: "sleep", date: "2026-11-21", bed: "23:42", wake: "05:26", hours: 5.3, score: 57 },
  { key: "hl-bed23-2026-11-20", kind: "habitLog", date: "2026-11-20", habits: { bed: true } },  // asleep 23:42 (Garmin)
  { key: "sl-2026-11-22", kind: "sleep", date: "2026-11-22", bed: "23:05", wake: "08:15", hours: 9.1, score: 89 },
  { key: "hl-bed23-2026-11-21", kind: "habitLog", date: "2026-11-21", habits: { bed: true } },  // asleep 23:05 (Garmin)
  { key: "sl-2026-11-23", kind: "sleep", date: "2026-11-23", bed: "01:07", wake: "07:12", hours: 6.03, score: 69 },
  { key: "sl-2026-11-24", kind: "sleep", date: "2026-11-24", bed: "23:46", wake: "06:48", hours: 6.85, score: 63 },
  { key: "sl-2026-11-25", kind: "sleep", date: "2026-11-25", bed: "00:09", wake: "06:07", hours: 4.18, score: 29 },
  { key: "sl-2026-11-26", kind: "sleep", date: "2026-11-26", bed: "22:30", wake: "06:39", hours: 8.0, score: 67 },
  { key: "hl-bed23-2026-11-25", kind: "habitLog", date: "2026-11-25", habits: { bed: true } },  // asleep 22:30 (Garmin)
  { key: "wo-g-25054954862", kind: "workout", date: "2026-11-11", t: 15.27, e: 16.73, cat: "Gym", label: "Gym", note: "Garmin: 15:16, 88 min, avg HR 107" },
  { key: "wo-g-25054849771", kind: "workout", date: "2026-11-12", t: 8.4, e: 8.72, cat: "Sport", label: "Swim 250 m", note: "Garmin: 08:24, 18 min, avg HR 108" },
  { key: "wo-g-25075403094", kind: "workout", date: "2026-11-14", t: 12.03, e: 12.55, cat: "Sport", label: "Swim 1100 m", note: "Garmin: 12:02, 31 min, avg HR 133" },
  { key: "wo-g-25088947533", kind: "workout", date: "2026-11-15", t: 14.55, e: 15.9, cat: "Gym", label: "Cardio", note: "Garmin: 14:33, 81 min, avg HR 122" },
  { key: "wo-g-25146134938", kind: "workout", date: "2026-11-16", t: 16.05, e: 17.07, cat: "Gym", label: "Gym", note: "Garmin: 16:03, 61 min, avg HR 109" },
  { key: "wo-g-25146135167", kind: "workout", date: "2026-11-16", t: 17.7, e: 17.78, cat: "Sport", label: "Swim 250 m", note: "Garmin: 17:42, 5 min, avg HR 142" },
  { key: "wo-g-25146135605", kind: "workout", date: "2026-11-18", t: 16.28, e: 16.38, cat: "Sport", label: "Swim 275 m", note: "Garmin: 16:17, 6 min, avg HR 146" },
  { key: "wo-g-25146135880", kind: "workout", date: "2026-11-19", t: 7.97, e: 8.4, cat: "Sport", label: "Swim 1000 m", note: "Garmin: 07:58, 26 min, avg HR 115" },
  { key: "wo-g-25146136220", kind: "workout", date: "2026-11-20", t: 15.05, e: 16.02, cat: "Gym", label: "Gym", note: "Garmin: 15:03, 59 min, avg HR 102" },
  { key: "wo-g-25174221950", kind: "workout", date: "2026-11-23", t: 15.15, e: 16.15, cat: "Gym", label: "Gym", note: "Garmin: 15:09, 60 min, avg HR 113" },
  { key: "wo-g-25174686349", kind: "workout", date: "2026-11-23", t: 16.73, e: 16.82, cat: "Sport", label: "Swim 275 m", note: "Garmin: 16:44, 5 min, avg HR 142" },
  // --- appended 2026-12-15 · to-do revision after interviews (Dan: "revise it for current circumstances")
  // Retired: interview prep and debriefs (sat 11 Dec), Utsav pre-event jobs (run 15 Nov, show 27 Nov),
  // one-night reminders, gym rows folded into td-training-framework, Dec Garmin export (done 14 Dec),
  // and Black Friday parallettes (sale over; re-add if still wanted).
  { key: "rm-1215-td-mock-debrief-30oct", kind: "todo-remove", target: "td-mock-debrief-30oct" },
  { key: "rm-1215-td-mock2-debrief", kind: "todo-remove", target: "td-mock2-debrief" },
  { key: "rm-1215-td-utsav-reels-riyan", kind: "todo-remove", target: "td-utsav-reels-riyan" },
  { key: "rm-1215-td-utsav-park-check", kind: "todo-remove", target: "td-utsav-park-check" },
  { key: "rm-1215-td-utsav-headcount-post", kind: "todo-remove", target: "td-utsav-headcount-post" },
  { key: "rm-1215-td-utsav-confirm-total", kind: "todo-remove", target: "td-utsav-confirm-total" },
  { key: "rm-1215-td-gym-specifics-chat", kind: "todo-remove", target: "td-gym-specifics-chat" },
  { key: "rm-1215-td-gym-review-26nov", kind: "todo-remove", target: "td-gym-review-26nov" },
  { key: "rm-1215-td-big-gym-optimise", kind: "todo-remove", target: "td-big-gym-optimise" },
  { key: "rm-1215-td-garmin-export-12dec", kind: "todo-remove", target: "td-garmin-export-12dec" },
  { key: "rm-1215-td-garmin-export-2026-12", kind: "todo-remove", target: "td-garmin-export-2026-12" },
  { key: "rm-1215-td-skills-sat-14nov", kind: "todo-remove", target: "td-skills-sat-14nov" },
  { key: "rm-1215-td-alevel-gaps-fields-shm-thermal", kind: "todo-remove", target: "td-alevel-gaps-fields-shm-thermal" },
  { key: "rm-1215-td-bed-2300-from-29nov", kind: "todo-remove", target: "td-bed-2300-from-29nov" },
  { key: "rm-1215-td-six-easy-pieces-29nov", kind: "todo-remove", target: "td-six-easy-pieces-29nov" },
  { key: "rm-1215-td-rohan-hw-x1x", kind: "todo-remove", target: "td-rohan-hw-x1x" },
  { key: "rm-1215-td-beefxp-check-24nov", kind: "todo-remove", target: "td-beefxp-check-24nov" },
  { key: "rm-1215-td-watch-alarm-24nov", kind: "todo-remove", target: "td-watch-alarm-24nov" },
  { key: "rm-1215-td-thu-10-off-decide", kind: "todo-remove", target: "td-thu-10-off-decide" },
  { key: "rm-1215-td-parallettes-black-friday", kind: "todo-remove", target: "td-parallettes-black-friday" },
  { key: "rm-1215-td-email-deck-cammack", kind: "todo-remove", target: "td-email-deck-cammack" },
  { key: "td-life-audit", kind: "todo", list: "big",
    text: "Life Audit: answer the 130 questions (10–20 a sitting; Gran Canaria / Christmas job) — Life Audit 2026-12.md" },
  // --- appended 2026-12-15 · Christmas gifts (Dan: "I kind of need to order it all before Friday")
  { key: "td-xmas-gifts-2026", kind: "todo", list: "big", due: "2026-12-17", star: true,
    text: "Christmas gifts: order everyone's by Thu 17 Dec (away 19–24). Next-day delivery or click & collect, so nothing lands while you're away" },

  // --- appended 2026-12-15 · Dan: "just fill it in on the daily stuff… the daily page, you don't fill it in."
  // He fills his own days with a few big blocks (Library, Food, Chill, Bed). So every day 16 Dec → 29 Jan
  // is now a full day in that style (replace: true keeps his own blocks). Revision rotates through the six
  // mock papers (19–28 Jan) with a timed paper the day before each. Study-leave days keep noSchool + exams.
  { key: "wp4-2026-12-16", kind: "plan", date: "2026-12-16", replace: true, blocks: [
    { t: 15.75, e: 17.25, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 17.5, e: 19, label: "Library: A-level homework", cat: "Revision" },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2026-12-17", kind: "plan", date: "2026-12-17", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km", cat: "Sport" },
    { t: 13, e: 14, label: "Organisation: order Christmas gifts", cat: "Other", note: "Last day of term, school ends 12:20. Gifts need ordering today." },
    { t: 14, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2026-12-18", kind: "plan", date: "2026-12-18", replace: true, blocks: [
    { t: 9.5, e: 10.5, label: "Up · breakfast", cat: "Other" },
    { t: 11, e: 12, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.5, e: 15.5, label: "Life Audit (holiday job)", cat: "Other", note: "Batch 2 of the Life Audit questions." },
    { t: 16, e: 17, label: "Pack for Gran Canaria", cat: "Other", note: "Passport, GHIC card, two-pin adapter, charger, gym kit, some euros. Flight times still unknown." },
    { t: 18, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2026-12-20", kind: "plan", date: "2026-12-20", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Morning swim / workout", cat: "Sport", note: "Optional. Hotel gym or the sea." },
    { t: 10, e: 22, label: "Gran Canaria", cat: "Other", note: "Holiday. No revision." },
  ]},
  { key: "wp4-2026-12-21", kind: "plan", date: "2026-12-21", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Morning swim / workout", cat: "Sport", note: "Optional. Hotel gym or the sea." },
    { t: 10, e: 22, label: "Gran Canaria", cat: "Other", note: "Holiday. No revision." },
  ]},
  { key: "wp4-2026-12-22", kind: "plan", date: "2026-12-22", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Morning swim / workout", cat: "Sport", note: "Optional. Hotel gym or the sea." },
    { t: 10, e: 22, label: "Gran Canaria", cat: "Other", note: "Holiday. No revision." },
  ]},
  { key: "wp4-2026-12-23", kind: "plan", date: "2026-12-23", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Morning swim / workout", cat: "Sport", note: "Optional. Hotel gym or the sea." },
    { t: 10, e: 22, label: "Gran Canaria", cat: "Other", note: "Holiday. No revision." },
  ]},
  { key: "wp4-2026-12-25", kind: "plan", date: "2026-12-25", replace: true, blocks: [
    { t: 10, e: 22, label: "🎄 Christmas Day", cat: "Other" },
  ]},
  { key: "wp4-2026-12-26", kind: "plan", date: "2026-12-26", replace: true, blocks: [
    { t: 11, e: 12, label: "Walk or light run", cat: "Sport" },
    { t: 12.5, e: 22, label: "Boxing Day: family + chill", cat: "Other" },
  ]},
  { key: "wp4-2026-12-27", kind: "plan", date: "2026-12-27", replace: true, blocks: [
    { t: 11, e: 12, label: "Plan the mock revision", cat: "Revision", note: "Six papers 19–28 Jan. List the topics per paper, mark weakest first. The daily blocks rotate through them from tomorrow." },
    { t: 12, e: 23, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2026-12-28", kind: "plan", date: "2026-12-28", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Up · breakfast", cat: "Other" },
    { t: 9.5, e: 12.5, label: "Revision: Physics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 15.5, label: "Revision: Maths: pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 16, e: 17.33, label: "Gym A (upper)", cat: "Gym" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2026-12-29", kind: "plan", date: "2026-12-29", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Up · breakfast", cat: "Other" },
    { t: 9.5, e: 12.5, label: "Revision: Economics: markets + market failure (Paper 1)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 15.5, label: "Revision: Further Maths: Core Pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 16, e: 16.75, label: "Pool + sauna", cat: "Sport" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2026-12-30", kind: "plan", date: "2026-12-30", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Up · breakfast", cat: "Other" },
    { t: 9.5, e: 12.5, label: "Revision: Physics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 15.5, label: "Revision: Maths: stats + mechanics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 16, e: 17.5, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2026-12-31", kind: "plan", date: "2026-12-31", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Up · breakfast", cat: "Other" },
    { t: 9.5, e: 12.5, label: "Revision: Economics: national + international (Paper 2)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 15, e: 15.75, label: "Pool + sauna", cat: "Sport" },
    { t: 19, e: 24, label: "🎉 New Year's Eve", cat: "Other" },
  ]},
  { key: "wp4-2027-01-01", kind: "plan", date: "2027-01-01", replace: true, blocks: [
    { t: 12, e: 22, label: "New Year's Day: off", cat: "Other" },
  ]},
  { key: "wp4-2027-01-02", kind: "plan", date: "2027-01-02", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Up · breakfast", cat: "Other" },
    { t: 9.5, e: 12.5, label: "Revision: Further Maths: Further Stats + Decision", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 15.5, label: "Revision: Physics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 16, e: 16.75, label: "Pool + sauna", cat: "Sport" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2027-01-03", kind: "plan", date: "2027-01-03", replace: true, blocks: [
    { t: 9, e: 10, label: "Up · breakfast", cat: "Other" },
    { t: 10, e: 12.5, label: "Revision: Maths: pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.5, e: 14.25, label: "Plan the week", cat: "Other", note: "Back to school tomorrow (Week B, the app's count)." },
    { t: 14.5, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-04", kind: "plan", date: "2027-01-04", replace: true, blocks: [
    { t: 15.75, e: 17.1, label: "Gym A (upper)", cat: "Gym" },
    { t: 17.5, e: 19, label: "Library: Economics: markets + market failure (Paper 1)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-05", kind: "plan", date: "2027-01-05", replace: true, blocks: [
    { t: 15.5, e: 18, label: "Library: Further Maths: Core Pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-06", kind: "plan", date: "2027-01-06", replace: true, blocks: [
    { t: 15.75, e: 17.25, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 17.5, e: 19, label: "Library: Physics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-07", kind: "plan", date: "2027-01-07", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km", cat: "Sport" },
    { t: 15.5, e: 18, label: "Library: Maths: stats + mechanics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-08", kind: "plan", date: "2027-01-08", replace: true, blocks: [
    { t: 15.5, e: 18, label: "Library: Economics: national + international (Paper 2)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2027-01-09", kind: "plan", date: "2027-01-09", replace: true, blocks: [
    { t: 9, e: 10, label: "Up · breakfast", cat: "Other" },
    { t: 10, e: 13, label: "Revision: Further Maths: Further Stats + Decision", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14.5, e: 15.25, label: "Pool + sauna", cat: "Sport" },
    { t: 16, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2027-01-10", kind: "plan", date: "2027-01-10", replace: true, blocks: [
    { t: 13, e: 16, label: "Revision: Physics", cat: "Revision", note: "If there's a Sunday match, this moves to after it." },
    { t: 16.25, e: 17, label: "Plan the week", cat: "Other" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-11", kind: "plan", date: "2027-01-11", replace: true, blocks: [
    { t: 15.75, e: 17.1, label: "Gym A (upper)", cat: "Gym" },
    { t: 17.5, e: 19, label: "Library: Maths: pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-12", kind: "plan", date: "2027-01-12", replace: true, blocks: [
    { t: 15.5, e: 18, label: "Library: Economics: markets + market failure (Paper 1)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-13", kind: "plan", date: "2027-01-13", replace: true, blocks: [
    { t: 15.75, e: 17.25, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 17.5, e: 19, label: "Library: Further Maths: Core Pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-14", kind: "plan", date: "2027-01-14", replace: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km", cat: "Sport" },
    { t: 15.5, e: 18, label: "Library: Physics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-15", kind: "plan", date: "2027-01-15", replace: true, blocks: [
    { t: 15.5, e: 18, label: "Library: Maths: stats + mechanics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2027-01-16", kind: "plan", date: "2027-01-16", replace: true, blocks: [
    { t: 9, e: 10, label: "Up · breakfast", cat: "Other" },
    { t: 10, e: 13, label: "Revision: Economics: national + international (Paper 2)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14.5, e: 15.25, label: "Pool + sauna", cat: "Sport" },
    { t: 16, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2027-01-17", kind: "plan", date: "2027-01-17", replace: true, blocks: [
    { t: 13, e: 16, label: "Revision: Further Maths: Further Stats + Decision", cat: "Revision", note: "If there's a Sunday match, this moves to after it." },
    { t: 16.25, e: 17, label: "Plan the week", cat: "Other" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-18", kind: "plan", date: "2027-01-18", replace: true, blocks: [
    { t: 15.75, e: 17.1, label: "Gym A (upper)", cat: "Gym" },
    { t: 17.5, e: 19, label: "Library: Physics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 19.25, e: 20.0, label: "Home · dinner", cat: "Other" },
    { t: 20, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-19", kind: "plan", date: "2027-01-19", replace: true, noSchool: true, blocks: [
    { t: 9.5, e: 11.5, label: "Revision: Economics Paper 1 last look", cat: "Revision", note: "Diagrams, definitions, one 25-marker plan." },
    { t: 13.3333, e: 15.3333, label: "📝 Economics 1 mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 13:10. Black pens + spares, calculator in exam mode, clear case, clear water bottle. NO watch, no phone. School attire." },
    { t: 15.75, e: 16.5, label: "Food", cat: "Other" },
    { t: 16.5, e: 18, label: "Revision: Physics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-20", kind: "plan", date: "2027-01-20", replace: true, noSchool: true, blocks: [
    { t: 9.5, e: 12.5, label: "Revision: Physics", cat: "Revision", note: "Physics + FM1 both on Fri." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 15.5, label: "Revision: Further Maths: Core Pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 15.75, e: 17.25, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-21", kind: "plan", date: "2027-01-21", replace: true, noSchool: true, blocks: [
    { t: 7.5, e: 8.5, label: "Swim 1 km", cat: "Sport" },
    { t: 9.5, e: 11.75, label: "Physics: timed past paper", cat: "Revision", note: "Timed past paper, then mark it against the scheme. Tomorrow's exam." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 14.75, label: "Further Maths: Core Pure timed paper", cat: "Revision", note: "Timed past paper, then mark it against the scheme. Tomorrow's exam." },
    { t: 15, e: 16.5, label: "Revision: Further Maths: Core Pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.5, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 22.5, e: 23.5, label: "Bed (early)", cat: "Sleep", note: "Two exams tomorrow." },
  ]},
  { key: "wp4-2027-01-22", kind: "plan", date: "2027-01-22", replace: true, noSchool: true, blocks: [
    { t: 9, e: 11.25, label: "📝 Physics mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 08:45. Black pens + spares, calculator in exam mode, clear case, clear water bottle. NO watch, no phone. School attire." },
    { t: 11.5, e: 12.25, label: "Food", cat: "Other" },
    { t: 13.3333, e: 14.8333, label: "📝 Further Maths 1 mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 13:10. Black pens + spares, calculator in exam mode, clear case, clear water bottle. NO watch, no phone. School attire." },
    { t: 15.5, e: 16.5, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 17, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2027-01-23", kind: "plan", date: "2027-01-23", replace: true, noSchool: true, blocks: [
    { t: 9, e: 10, label: "Up · breakfast", cat: "Other" },
    { t: 10, e: 13, label: "Revision: Maths: pure", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 15.5, label: "Revision: Maths: stats + mechanics", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 16, e: 16.75, label: "Pool + sauna", cat: "Sport" },
    { t: 17, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},
  { key: "wp4-2027-01-24", kind: "plan", date: "2027-01-24", replace: true, noSchool: true, blocks: [
    { t: 10, e: 12, label: "Maths: timed past paper", cat: "Revision", note: "Timed past paper, then mark it against the scheme. Tomorrow's exam." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.5, e: 15.5, label: "Revision: Further Maths: Further Stats + Decision", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-25", kind: "plan", date: "2027-01-25", replace: true, noSchool: true, blocks: [
    { t: 9, e: 11, label: "📝 Maths mock exam", cat: "School", note: "Coleman Hall or Old Library. Be outside the room by 08:45. Black pens + spares, calculator in exam mode, clear case, clear water bottle. NO watch, no phone. School attire." },
    { t: 11.5, e: 12.25, label: "Food", cat: "Other" },
    { t: 13, e: 14.5, label: "Further Maths: Stats + Decision timed paper", cat: "Revision", note: "Tomorrow's exam." },
    { t: 16, e: 17.33, label: "Gym A (upper)", cat: "Gym" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-26", kind: "plan", date: "2027-01-26", replace: true, noSchool: true, blocks: [
    { t: 9.5, e: 11.5, label: "Revision: Further Maths: Further Stats + Decision", cat: "Revision", note: "Last look before the 13:20 paper." },
    { t: 13.3333, e: 14.8333, label: "📝 Further Maths 2 mock exam", cat: "School", note: "Coleman Hall. Be outside the room by 13:10. Black pens + spares, calculator in exam mode, clear case, clear water bottle. NO watch, no phone. School attire." },
    { t: 15.5, e: 16.25, label: "Pool + sauna", cat: "Sport" },
    { t: 16.5, e: 18, label: "Revision: Economics: national + international (Paper 2)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-27", kind: "plan", date: "2027-01-27", replace: true, noSchool: true, blocks: [
    { t: 9.5, e: 12.5, label: "Revision: Economics: national + international (Paper 2)", cat: "Revision", note: "Weakest topics first → exam questions → mark against the scheme. Log what you got wrong." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 15.25, label: "Economics Paper 2: timed paper", cat: "Revision", note: "Timed past paper, then mark it against the scheme. Tomorrow's exam." },
    { t: 15.75, e: 17.25, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-28", kind: "plan", date: "2027-01-28", replace: true, noSchool: true, blocks: [
    { t: 9.4167, e: 11.4167, label: "📝 Economics 2 mock exam", cat: "School", note: "Coleman Hall or N1. Be outside the room by 09:10. Black pens + spares, calculator in exam mode, clear case, clear water bottle. NO watch, no phone. School attire." },
    { t: 12, e: 12.75, label: "Food", cat: "Other" },
    { t: 13, e: 23, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Lights out 23:00, up 07:00." },
  ]},
  { key: "wp4-2027-01-29", kind: "plan", date: "2027-01-29", replace: true, noSchool: true, blocks: [
    { t: 11, e: 12, label: "Gym skills (no legs)", cat: "Gym", note: "Mocks done." },
    { t: 12.5, e: 24, label: "Chill", cat: "Other", note: "Free time. Phone out of the room from 22:30." },
  ]},

  // --- appended 2026-12-18 · Dan's booking confirmation (Jet2): Gran Canaria dates now CONFIRMED.
  // LS995 Sat 19 Dec MAN 10:30 → LPA 15:10 · LS996 Thu 24 Dec LPA 16:10 → MAN 20:50 (Canaries = UK time in winter).
  { key: "ev-flight-ls995-19dec", kind: "event", date: "2026-12-19", text: "✈️ LS995 Manchester 10:30 → Las Palmas 15:10" },
  { key: "ev-flight-ls996-24dec", kind: "event", date: "2026-12-24", text: "✈️ LS996 Las Palmas 16:10 → Manchester 20:50" },
  { key: "kd-flight-gran-canaria", kind: "keyDate", name: "✈️ Gran Canaria", date: "2026-12-19" },
  { key: "wp5-2026-12-19", kind: "plan", date: "2026-12-19", replace: true, blocks: [
    { t: 7.75, e: 8.5, label: "To Manchester Airport", cat: "Other", note: "Be at the airport by 08:30 (2h before). Passport, GHIC, charger." },
    { t: 10.5, e: 15 + 10/60, label: "✈️ LS995 MAN → Las Palmas", cat: "Other", note: "Departs 10:30, lands 15:10 (same clock as the UK)." },
    { t: 15.5, e: 22, label: "Gran Canaria", cat: "Other" },
  ]},
  { key: "wp5-2026-12-24", kind: "plan", date: "2026-12-24", replace: true, blocks: [
    { t: 8.5, e: 9.5, label: "Morning swim / workout", cat: "Sport", note: "Optional." },
    { t: 10, e: 13.5, label: "Gran Canaria: last morning", cat: "Other", note: "At the airport by 14:10." },
    { t: 16 + 10/60, e: 20 + 50/60, label: "✈️ LS996 Las Palmas → MAN", cat: "Other", note: "Departs 16:10, lands 20:50." },
    { t: 21.25, e: 23.5, label: "Home · Christmas Eve", cat: "Other" },
  ]},

  // --- appended 2026-12-18 · Holiday plan with Dan: "I want it all". Home days: gym 08:00 (before the library
  // opens), library 10:00–13:00 (3h revision, his choice), project block 14:00–16:00, Life Audit 16:15. Gran Canaria fully off.
  // Revision subjects follow the mock order. Projects: training framework, Ironman admin, personal brand, DM Tuition.
  { key: "wp5-2026-12-26", kind: "plan", date: "2026-12-26", replace: true, blocks: [
    { t: 10, e: 11, label: "Walk or light run", cat: "Sport" },
    { t: 11.25, e: 12.25, label: "Ironman bike: Boxing Day sales", cat: "Work", note: "Check the shortlist (compact chainset, 11-32/34 cassette, your size). Buy only if it fits the spec and budget; otherwise it waits for the 29th." },
    { t: 13, e: 22, label: "Boxing Day: family + chill", cat: "Other" },
  ]},
  { key: "wp5-2026-12-27", kind: "plan", date: "2026-12-27", replace: true, blocks: [
    { t: 8, e: 9.5, label: "Gym A (upper)", cat: "Gym" },
    { t: 10, e: 11.5, label: "Holiday kick-off: set the goals", cat: "Work", note: "One line per project: what done looks like by Sun 3 Jan (revision topics per paper, training plan, bike, brand, Life Audit, DM Tuition)." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 15.5, label: "Mock revision: topic list per paper", cat: "Revision", note: "Six papers 19–28 Jan. Rank the weakest topics; they drive the daily library blocks." },
    { t: 15.5, e: 23, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Up 07:30 for the 08:00 gym slot." },
  ]},
  { key: "wp5-2026-12-28", kind: "plan", date: "2026-12-28", replace: true, blocks: [
    { t: 8, e: 9.5, label: "Swim 1 km + sauna", cat: "Gym", note: "Ironman base." },
    { t: 10, e: 13, label: "At home: Physics", cat: "Revision", note: "Bank holiday: the library is probably shut, so revise at home. 3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 16, label: "Training framework with Claude", cat: "Work", note: "Gym (A/B/skills) + Ironman swim/bike/run in one weekly plan, starting January. The gym slots after this follow it." },
    { t: 16.25, e: 17, label: "Life Audit: 15 questions", cat: "Other", note: "130 questions in Life Audit 2026-12.md, about 15 a sitting." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Up 07:30 for the 08:00 gym slot." },
  ]},
  { key: "wp5-2026-12-29", kind: "plan", date: "2026-12-29", replace: true, blocks: [
    { t: 8, e: 9.5, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 10, e: 13, label: "Library: Maths: pure", cat: "Revision", note: "3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 16, label: "Ironman admin: bike + BTF + charity", cat: "Work", note: "Bike bought or ordered (due 31 Jan), British Triathlon membership (£35), charity + Tiltify agreed with Ayaan and Varish." },
    { t: 16.25, e: 17, label: "Life Audit: 15 questions", cat: "Other", note: "130 questions in Life Audit 2026-12.md, about 15 a sitting." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Up 07:30 for the 08:00 gym slot." },
  ]},
  { key: "wp5-2026-12-30", kind: "plan", date: "2026-12-30", replace: true, blocks: [
    { t: 8, e: 9.5, label: "Easy run 30–40 min", cat: "Gym", note: "Ironman base. Conversational pace." },
    { t: 10, e: 13, label: "Library: Economics: Paper 1 (markets + market failure)", cat: "Revision", note: "3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 16, label: "Personal brand: set-up", cat: "Work", note: "Make the Instagram, one folder for every clip/photo, decide the starter kit (mic? tripod?)." },
    { t: 16.25, e: 17, label: "Life Audit: 15 questions", cat: "Other", note: "130 questions in Life Audit 2026-12.md, about 15 a sitting." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Up 07:30 for the 08:00 gym slot." },
  ]},
  { key: "wp5-2026-12-31", kind: "plan", date: "2026-12-31", replace: true, blocks: [
    { t: 8, e: 9.5, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 10, e: 13, label: "Library: Further Maths: Core Pure", cat: "Revision", note: "3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 17, label: "Chill", cat: "Other" },
    { t: 19, e: 24, label: "🎉 New Year's Eve", cat: "Other" },
  ]},
  { key: "wp5-2027-01-02", kind: "plan", date: "2027-01-02", replace: true, blocks: [
    { t: 8, e: 9.5, label: "Gym A (upper)", cat: "Gym" },
    { t: 10, e: 13, label: "Library: Physics: timed past paper", cat: "Revision", note: "Saturday hours may be shorter: check. Mark it against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 16, label: "Personal brand: film + post the first thing", cat: "Work", note: "Rough is fine. Reps over perfect." },
    { t: 16.25, e: 17, label: "Life Audit: 15 questions", cat: "Other", note: "130 questions in Life Audit 2026-12.md, about 15 a sitting." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 24, label: "Chill", cat: "Other" },
  ]},
  { key: "wp5-2027-01-03", kind: "plan", date: "2027-01-03", replace: true, blocks: [
    { t: 8, e: 9.5, label: "Swim 1 km + sauna", cat: "Gym" },
    { t: 10, e: 13, label: "At home: Maths: stats + mechanics", cat: "Revision", note: "Sunday: library likely shut. 3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 16, label: "DM Tuition: January plan", cat: "Work", note: "Follow up the school tutoring email, list any replies, set January's one target." },
    { t: 16.25, e: 17, label: "Plan the week", cat: "Other", note: "School tomorrow." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 23, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed", cat: "Sleep", note: "Up 07:30 for the 08:00 gym slot." },
  ]},

  // --- appended 2026-12-18 · Holiday plan v2 with Dan: draft goals approved; tutoring free trials go in the library
  // window (16:00–18:00 weekdays, Sat after revision); keystone habit = up 07:30 + bed 23:00; evenings free to meet
  // people. Life Audit moves to three long sittings on the no-library days (27, 28 Dec, 3 Jan).
  { key: "wp6-2026-12-27", kind: "plan", date: "2026-12-27", replace: true, blocks: [
    { t: 7.5, e: 8, label: "Up 07:30", cat: "Other", note: "The keystone habit (Dan, 18 Dec): up on time and bed on time. Everything else hangs off it." },
    { t: 8, e: 9.25, label: "Gym A (upper)", cat: "Gym" },
    { t: 10, e: 11.5, label: "Holiday kick-off: set the goals", cat: "Work", note: "The six goals for 3 Jan are in the Week Plan; write one line on what done looks like for each." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 15.25, label: "Mock revision: topic list per paper", cat: "Revision", note: "Rank the weakest topics; they drive the library blocks." },
    { t: 15.5, e: 17, label: "Life Audit: sitting", cat: "Other", note: "About 45 questions. 130 in total across three sittings (27 Dec, 28 Dec, 3 Jan)." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: free for plans", cat: "Social", note: "Meet up with people: sort who by the day before." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00, up 07:30. The one habit that's failed you most." },
  ]},
  { key: "wp6-2026-12-28", kind: "plan", date: "2026-12-28", replace: true, blocks: [
    { t: 7.5, e: 8, label: "Up 07:30", cat: "Other", note: "The keystone habit (Dan, 18 Dec): up on time and bed on time. Everything else hangs off it." },
    { t: 8, e: 9, label: "Swim 1 km + sauna", cat: "Sport" },
    { t: 10, e: 13, label: "At home: Physics", cat: "Revision", note: "Bank holiday: library shut. 3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 16, label: "Training framework with Claude", cat: "Work", note: "Gym (A/B/skills) + Ironman swim/bike/run in one weekly plan, from January." },
    { t: 16.25, e: 17.75, label: "Life Audit: sitting", cat: "Other", note: "About 45 questions. 130 in total across three sittings (27 Dec, 28 Dec, 3 Jan)." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: free for plans", cat: "Social", note: "Meet up with people: sort who by the day before." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00, up 07:30. The one habit that's failed you most." },
  ]},
  { key: "wp6-2026-12-29", kind: "plan", date: "2026-12-29", replace: true, blocks: [
    { t: 7.5, e: 8, label: "Up 07:30", cat: "Other", note: "The keystone habit (Dan, 18 Dec): up on time and bed on time. Everything else hangs off it." },
    { t: 8, e: 9.5, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 10, e: 13, label: "Library: Maths: pure", cat: "Revision", note: "3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 15.5, label: "Ironman admin: bike + BTF + charity", cat: "Work", note: "Bike bought or ordered (due 31 Jan), British Triathlon (£35), charity + Tiltify with Ayaan and Varish." },
    { t: 16, e: 18, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer this slot to the trial students (Ravi, TJ, Dylan, Shaurya, Taarush…). If nobody books it, it's a second revision session." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: free for plans", cat: "Social", note: "Meet up with people: sort who by the day before." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00, up 07:30. The one habit that's failed you most." },
  ]},
  { key: "wp6-2026-12-30", kind: "plan", date: "2026-12-30", replace: true, blocks: [
    { t: 7.5, e: 8, label: "Up 07:30", cat: "Other", note: "The keystone habit (Dan, 18 Dec): up on time and bed on time. Everything else hangs off it." },
    { t: 8, e: 8.75, label: "Easy run 30–40 min", cat: "Sport", note: "Ironman base. Conversational pace." },
    { t: 10, e: 13, label: "Library: Economics: Paper 1 (markets + market failure)", cat: "Revision", note: "3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 15.5, label: "Personal brand: set-up", cat: "Work", note: "Make the Instagram, one folder for every clip/photo, decide the starter kit." },
    { t: 16, e: 18, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer this slot to the trial students (Ravi, TJ, Dylan, Shaurya, Taarush…). If nobody books it, it's a second revision session." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: free for plans", cat: "Social", note: "Meet up with people: sort who by the day before." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00, up 07:30. The one habit that's failed you most." },
  ]},
  { key: "wp6-2026-12-31", kind: "plan", date: "2026-12-31", replace: true, blocks: [
    { t: 7.5, e: 8, label: "Up 07:30", cat: "Other", note: "The keystone habit (Dan, 18 Dec): up on time and bed on time. Everything else hangs off it." },
    { t: 8, e: 9, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 10, e: 13, label: "Library: Further Maths: Core Pure", cat: "Revision", note: "3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 16, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer this slot to the trial students (Ravi, TJ, Dylan, Shaurya, Taarush…). If nobody books it, it's a second revision session." },
    { t: 19, e: 24, label: "🎉 New Year's Eve", cat: "Social" },
  ]},
  { key: "wp6-2027-01-02", kind: "plan", date: "2027-01-02", replace: true, blocks: [
    { t: 7.5, e: 8, label: "Up 07:30", cat: "Other", note: "The keystone habit (Dan, 18 Dec): up on time and bed on time. Everything else hangs off it." },
    { t: 8, e: 9.25, label: "Gym A (upper)", cat: "Gym" },
    { t: 10, e: 13, label: "Library: Physics: timed past paper", cat: "Revision", note: "Library open 10–4 on Saturdays. Mark it against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 13.75, e: 15.75, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer this slot to the trial students (Ravi, TJ, Dylan, Shaurya, Taarush…). If nobody books it, it's a second revision session." },
    { t: 16.25, e: 17.25, label: "Personal brand: film + post the first thing", cat: "Work", note: "Rough is fine. Reps over perfect." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: free for plans", cat: "Social", note: "Meet up with people: sort who by the day before." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00, up 07:30. The one habit that's failed you most." },
  ]},
  { key: "wp6-2027-01-03", kind: "plan", date: "2027-01-03", replace: true, blocks: [
    { t: 7.5, e: 8, label: "Up 07:30", cat: "Other", note: "The keystone habit (Dan, 18 Dec): up on time and bed on time. Everything else hangs off it." },
    { t: 8, e: 9, label: "Swim 1 km + sauna", cat: "Sport" },
    { t: 10, e: 13, label: "At home: Maths: stats + mechanics", cat: "Revision", note: "Sunday: library shut. 3 hours, one subject. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 15, label: "DM Tuition: January plan", cat: "Work", note: "Who booked, who's cold, trial slots from 4 Jan (before your mocks on 19 Jan), one January target." },
    { t: 15.25, e: 16.5, label: "Life Audit: sitting", cat: "Other", note: "About 40 questions. 130 in total across three sittings (27 Dec, 28 Dec, 3 Jan)." },
    { t: 16.75, e: 17.25, label: "Plan the week", cat: "Other", note: "School tomorrow." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00, up 07:30. The one habit that's failed you most." },
  ]},

  // --- appended 2026-12-18 · Holiday plan v3 (Dan): sleep more → up 08:30 (bed stays 23:00); Econ is the subject to
  // BUILD → a timed 25-marker every home day + Further Maths weighted up; social: padel, Shiv, a night out. Times flex for tutoring.
  { key: "wp7-2026-12-27", kind: "plan", date: "2026-12-27", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Holiday sleep reset (Dan, 18 Dec): 9.5h in bed. Same time every day, curtains open, no phone for the first 20 min." },
    { t: 9, e: 10.25, label: "Gym A (upper)", cat: "Gym" },
    { t: 10.5, e: 12, label: "Holiday kick-off: goals + mock topic list", cat: "Work", note: "One line per goal for 3 Jan; rank the weakest topics per paper (Econ + Further Maths first)." },
    { t: 12, e: 12.75, label: "Food", cat: "Other" },
    { t: 13, e: 13.75, label: "Econ essay: Paper 1 25-marker", cat: "Revision", note: "45 min, timed, one 25-marker. Plan 5 min, write 40. Then get it marked against the AQA levels. Econ is the subject to BUILD, not revise (Dan, 18 Dec)." },
    { t: 14.5, e: 16, label: "Life Audit: sitting", cat: "Other", note: "About 45 questions; 130 across 27 Dec, 28 Dec and 3 Jan." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: free", cat: "Social", note: "Arrange it the day before." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00. Up 08:30." },
  ]},
  { key: "wp7-2026-12-28", kind: "plan", date: "2026-12-28", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Holiday sleep reset (Dan, 18 Dec): 9.5h in bed. Same time every day, curtains open, no phone for the first 20 min." },
    { t: 9, e: 10, label: "Swim 1 km + sauna", cat: "Sport" },
    { t: 10.5, e: 11.25, label: "Econ essay: Paper 2 25-marker", cat: "Revision", note: "At home (bank holiday). 45 min, timed, one 25-marker. Plan 5 min, write 40. Then get it marked against the AQA levels. Econ is the subject to BUILD, not revise (Dan, 18 Dec)." },
    { t: 11.25, e: 13.5, label: "At home: Further Maths: Core Pure", cat: "Revision", note: "2h15. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13.5, e: 14.25, label: "Food", cat: "Other" },
    { t: 14.25, e: 15.75, label: "Training framework with Claude", cat: "Work", note: "Gym (A/B/skills) + Ironman swim/bike/run in one weekly plan, from January." },
    { t: 16, e: 17.5, label: "Life Audit: sitting", cat: "Other", note: "About 45 questions; 130 across 27 Dec, 28 Dec and 3 Jan." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: padel with the lads?", cat: "Social", note: "Book a court in the group chat by the morning." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00. Up 08:30." },
  ]},
  { key: "wp7-2026-12-29", kind: "plan", date: "2026-12-29", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Holiday sleep reset (Dan, 18 Dec): 9.5h in bed. Same time every day, curtains open, no phone for the first 20 min." },
    { t: 9, e: 10.25, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 10.5, e: 11.25, label: "Econ essay: Paper 1 25-marker", cat: "Revision", note: "45 min, timed, one 25-marker. Plan 5 min, write 40. Then get it marked against the AQA levels. Econ is the subject to BUILD, not revise (Dan, 18 Dec)." },
    { t: 11.25, e: 13.5, label: "Library: Physics", cat: "Revision", note: "2h15. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13.5, e: 14.25, label: "Food", cat: "Other" },
    { t: 14.25, e: 15.75, label: "Ironman admin: bike + BTF + charity", cat: "Work", note: "Bike bought or ordered (due 31 Jan), British Triathlon (£35), charity + Tiltify with Ayaan and Varish." },
    { t: 16, e: 18, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer it to the trial students; move it earlier/later to suit them. Unbooked = more Econ or Further Maths." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: free for plans", cat: "Social", note: "Arrange it the day before." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00. Up 08:30." },
  ]},
  { key: "wp7-2026-12-30", kind: "plan", date: "2026-12-30", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Holiday sleep reset (Dan, 18 Dec): 9.5h in bed. Same time every day, curtains open, no phone for the first 20 min." },
    { t: 9, e: 9.75, label: "Easy run 30–40 min", cat: "Sport", note: "Ironman base." },
    { t: 10.5, e: 11.25, label: "Econ essay: Paper 2 25-marker", cat: "Revision", note: "45 min, timed, one 25-marker. Plan 5 min, write 40. Then get it marked against the AQA levels. Econ is the subject to BUILD, not revise (Dan, 18 Dec)." },
    { t: 11.25, e: 13.5, label: "Library: Further Maths: Further Stats + Decision", cat: "Revision", note: "2h15. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13.5, e: 14.25, label: "Food", cat: "Other" },
    { t: 14.25, e: 15.75, label: "Personal brand: set-up", cat: "Work", note: "Make the Instagram, one folder for every clip/photo, decide the starter kit." },
    { t: 16, e: 18, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer it to the trial students; move it earlier/later to suit them. Unbooked = more Econ or Further Maths." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Evening: out with Shiv?", cat: "Social", note: "Message him today to fix it." },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00. Up 08:30." },
  ]},
  { key: "wp7-2026-12-31", kind: "plan", date: "2026-12-31", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Holiday sleep reset (Dan, 18 Dec): 9.5h in bed. Same time every day, curtains open, no phone for the first 20 min." },
    { t: 9, e: 10, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 10.5, e: 11.25, label: "Econ essay: Paper 1 25-marker", cat: "Revision", note: "45 min, timed, one 25-marker. Plan 5 min, write 40. Then get it marked against the AQA levels. Econ is the subject to BUILD, not revise (Dan, 18 Dec)." },
    { t: 11.25, e: 13.5, label: "Library: Maths", cat: "Revision", note: "2h15. Weakest topics first, then exam questions marked against the scheme." },
    { t: 13.5, e: 14.25, label: "Food", cat: "Other" },
    { t: 14.25, e: 16.25, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer it to the trial students; move it earlier/later to suit them. Unbooked = more Econ or Further Maths." },
    { t: 19, e: 24, label: "🎉 New Year's Eve", cat: "Social" },
  ]},
  { key: "wp7-2027-01-02", kind: "plan", date: "2027-01-02", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Holiday sleep reset (Dan, 18 Dec): 9.5h in bed. Same time every day, curtains open, no phone for the first 20 min." },
    { t: 9, e: 10.25, label: "Gym A (upper)", cat: "Gym" },
    { t: 10.5, e: 11.25, label: "Econ essay: Paper 2 25-marker", cat: "Revision", note: "45 min, timed, one 25-marker. Plan 5 min, write 40. Then get it marked against the AQA levels. Econ is the subject to BUILD, not revise (Dan, 18 Dec)." },
    { t: 11.25, e: 13.5, label: "Library: Further Maths: Core Pure", cat: "Revision", note: "Library open 10–4 on Saturdays." },
    { t: 13.5, e: 14.25, label: "Food", cat: "Other" },
    { t: 14.25, e: 16, label: "Tutoring: free trial slot", cat: "Work", note: "Library. Offer it to the trial students; move it earlier/later to suit them. Unbooked = more Econ or Further Maths." },
    { t: 16.5, e: 17.5, label: "Personal brand: film + post the first thing", cat: "Work", note: "Rough is fine. Reps over perfect." },
    { t: 19.5, e: 24, label: "Night out?", cat: "Social", note: "One of the 'go out a couple of times'. Home by midnight; still up 08:30 Sunday." },
  ]},
  { key: "wp7-2027-01-03", kind: "plan", date: "2027-01-03", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Holiday sleep reset (Dan, 18 Dec): 9.5h in bed. Same time every day, curtains open, no phone for the first 20 min." },
    { t: 9, e: 10, label: "Swim 1 km + sauna", cat: "Sport" },
    { t: 10.5, e: 11.25, label: "Econ essay: Paper 1 25-marker", cat: "Revision", note: "At home (Sunday). 45 min, timed, one 25-marker. Plan 5 min, write 40. Then get it marked against the AQA levels. Econ is the subject to BUILD, not revise (Dan, 18 Dec)." },
    { t: 11.25, e: 13.5, label: "At home: Physics: timed past paper", cat: "Revision", note: "Mark it against the scheme." },
    { t: 13.5, e: 14.25, label: "Food", cat: "Other" },
    { t: 14.25, e: 15.25, label: "DM Tuition: January plan", cat: "Work", note: "Who booked, who's cold, trial slots from 4 Jan (before your mocks on 19 Jan), one January target." },
    { t: 15.5, e: 16.75, label: "Life Audit: sitting", cat: "Other", note: "About 40 questions; 130 across 27 Dec, 28 Dec and 3 Jan." },
    { t: 17, e: 17.5, label: "Plan the week", cat: "Other", note: "School tomorrow: back to up 07:00." },
    { t: 18.5, e: 19.25, label: "Dinner", cat: "Other" },
    { t: 19.25, e: 22.75, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep", note: "Lights out 23:00. Up 08:30." },
  ]},
  // --- 18 Dec 2026 · Garmin export #3 (26 Nov – 18 Dec; no sleep logged for the nights of 27 Nov and 5–7 Dec).
  { key: "sl-2026-11-27", kind: "sleep", date: "2026-11-27", bed: "23:32", wake: "10:34", hours: 10.48, score: 78 },
  { key: "sl-2026-11-29", kind: "sleep", date: "2026-11-29", bed: "01:35", wake: "08:04", hours: 5.28, score: 57 },
  { key: "sl-2026-11-30", kind: "sleep", date: "2026-11-30", bed: "00:53", wake: "07:25", hours: 5.65, score: 59 },
  { key: "sl-2026-12-01", kind: "sleep", date: "2026-12-01", bed: "00:55", wake: "07:15", hours: 6.15, score: 69 },
  { key: "sl-2026-12-02", kind: "sleep", date: "2026-12-02", bed: "23:29", wake: "07:00", hours: 7.3, score: 77 },
  { key: "sl-2026-12-03", kind: "sleep", date: "2026-12-03", bed: "23:32", wake: "07:15", hours: 7.33, score: 73 },
  { key: "sl-2026-12-04", kind: "sleep", date: "2026-12-04", bed: "20:30", wake: "05:54", hours: 8.23, score: 63 },
  { key: "hl-bed23-2026-12-03", kind: "habitLog", date: "2026-12-03", habits: { bed: true } },  // asleep 20:30 (Garmin)
  { key: "sl-2026-12-05", kind: "sleep", date: "2026-12-05", bed: "00:51", wake: "09:12", hours: 8.05, score: 74 },
  { key: "sl-2026-12-09", kind: "sleep", date: "2026-12-09", bed: "23:10", wake: "07:00", hours: 7.28, score: 69 },
  { key: "hl-bed23-2026-12-08", kind: "habitLog", date: "2026-12-08", habits: { bed: true } },  // asleep 23:10 (Garmin)
  { key: "sl-2026-12-10", kind: "sleep", date: "2026-12-10", bed: "23:41", wake: "07:53", hours: 7.5, score: 72 },
  { key: "sl-2026-12-11", kind: "sleep", date: "2026-12-11", bed: "23:42", wake: "07:45", hours: 6.8, score: 51 },
  { key: "sl-2026-12-12", kind: "sleep", date: "2026-12-12", bed: "03:43", wake: "08:15", hours: 4.5, score: 44 },
  { key: "sl-2026-12-13", kind: "sleep", date: "2026-12-13", bed: "23:53", wake: "08:00", hours: 7.52, score: 66 },
  { key: "hl-bed23-2026-12-12", kind: "habitLog", date: "2026-12-12", habits: { bed: true } },  // asleep 23:53 (Garmin)
  { key: "sl-2026-12-14", kind: "sleep", date: "2026-12-14", bed: "00:51", wake: "07:16", hours: 6.38, score: 72 },
  { key: "sl-2026-12-15", kind: "sleep", date: "2026-12-15", bed: "00:43", wake: "07:14", hours: 6.33, score: 58 },
  { key: "sl-2026-12-16", kind: "sleep", date: "2026-12-16", bed: "00:14", wake: "07:38", hours: 7.37, score: 78 },
  { key: "sl-2026-12-17", kind: "sleep", date: "2026-12-17", bed: "00:54", wake: "07:30", hours: 6.57, score: 62 },
  { key: "sl-2026-12-18", kind: "sleep", date: "2026-12-18", bed: "22:33", wake: "07:44", hours: 8.93, score: 79 },
  { key: "hl-bed23-2026-12-17", kind: "habitLog", date: "2026-12-17", habits: { bed: true } },  // asleep 22:33 (Garmin)
  { key: "wo-g-25395808598", kind: "workout", date: "2026-11-30", t: 16.35, e: 17.3, cat: "Gym", label: "Gym", note: "Garmin: 16:21, 57 min, avg HR 101" },
  { key: "wo-g-25395809415", kind: "workout", date: "2026-12-02", t: 13.55, e: 14.7, cat: "Gym", label: "Gym", note: "Garmin: 13:33, 69 min, avg HR 112" },
  { key: "wo-g-25395810251", kind: "workout", date: "2026-12-04", t: 15.22, e: 16.47, cat: "Gym", label: "Gym", note: "Garmin: 15:13, 75 min, avg HR 113" },
  { key: "wo-g-25395811272", kind: "workout", date: "2026-12-04", t: 16.48, e: 16.57, cat: "Sport", label: "Swim 250 m", note: "Garmin: 16:29, 6 min, avg HR 101" },
  { key: "wo-g-25395811705", kind: "workout", date: "2026-12-09", t: 16.87, e: 16.97, cat: "Sport", label: "Swim 250 m", note: "Garmin: 16:52, 5 min, avg HR 137" },
  { key: "wo-g-25395812576", kind: "workout", date: "2026-12-10", t: 11.67, e: 12.15, cat: "Sport", label: "Swim 1125 m", note: "Garmin: 11:40, 29 min, avg HR 111" },
  { key: "wo-g-25395813188", kind: "workout", date: "2026-12-11", t: 15.0, e: 16.15, cat: "Gym", label: "Gym", note: "Garmin: 15:00, 69 min, avg HR 117" },
  { key: "wo-g-25395813895", kind: "workout", date: "2026-12-11", t: 16.63, e: 16.72, cat: "Sport", label: "Swim 275 m", note: "Garmin: 16:38, 5 min, avg HR 144" },
  { key: "wo-g-25395814329", kind: "workout", date: "2026-12-12", t: 10.2, e: 10.27, cat: "Sport", label: "Swim 175 m", note: "Garmin: 10:12, 4 min, avg HR 121" },
  { key: "wo-g-25395814965", kind: "workout", date: "2026-12-14", t: 15.93, e: 18.45, cat: "Gym", label: "Gym", note: "Garmin: 15:56, 151 min, avg HR 112" },
  { key: "wo-g-25416322876", kind: "workout", date: "2026-12-16", t: 16.25, e: 17.5, cat: "Gym", label: "Gym", note: "Garmin: 16:15, 74 min, avg HR 119" },
  { key: "wo-g-25421889953", kind: "workout", date: "2026-12-17", t: 8.77, e: 8.87, cat: "Sport", label: "Swim 275 m", note: "Garmin: 08:46, 6 min, avg HR 150" },
  { key: "wo-g-25433479310", kind: "workout", date: "2026-12-18", t: 11.73, e: 12.53, cat: "Gym", label: "Gym", note: "Garmin: 11:44, 48 min, avg HR 118" },
  // 2026-12-28 check-in: back from Gran Canaria; 26-27 Dec "dad BS"; gym on 28 Dec
  { key: "hl-2026-12-26-bs", kind: "habitLog", date: "2026-12-26", bad: { bs: true }, habits: {} },
  { key: "hl-2026-12-27-bs", kind: "habitLog", date: "2026-12-27", bad: { bs: true }, habits: {} },
  { key: "hl-2026-12-28", kind: "habitLog", date: "2026-12-28", habits: { exercise: true } },
  { key: "wo-2026-12-28-gym", kind: "workout", date: "2026-12-28", t: 14, e: 15, cat: "Gym", label: "Gym", note: "Dan's check-in, 28 Dec. Time not given, placed at 14:00" },
  { key: "td-room-reset", kind: "todo", star: true, list: "big", text: "Get the house working: clean the room, sort all my stuff, get printing sorted (the tip is why home is unproductive)" },

  // --- appended 2026-12-28 · Dan (Mon 18:23): "I need to really sort out the tuition stuff… a lot of clients, a lot of
  // hours to get through." Tue 29 – Sun 3 become trial days: 2-hour library slots (names are proposals until booked),
  // one Econ essay a day kept, gym kept. Tonight: book every trial. Projects (brand, Ironman admin) move to January.
  { key: "wp8-2026-12-28", kind: "plan", date: "2026-12-28", replace: true, blocks: [
    { t: 14.25, e: 16, label: "Training framework with Claude", cat: "Work" },
    { t: 18.5, e: 19.5, label: "Tuition: book every trial", cat: "Work", note: "Message all eight (Ravi, TJ, Dylan, Taarush, Arjun, Harris, Shaurya, Sai) with the slot list. First to reply gets first pick. Paste-ready message in the planning chat." },
    { t: 19.5, e: 22.75, label: "Evening: free / padel?", cat: "Social" },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep" },
  ]},
  { key: "wp8-2026-12-29", kind: "plan", date: "2026-12-29", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Keystone habit." },
    { t: 9, e: 10.25, label: "Gym B (lower + pull)", cat: "Gym" },
    { t: 10.5, e: 12.5, label: "Trial: Ravi?", cat: "Work", note: "Ravi? (AS Maths: trig + vectors). Free all holiday, Timperley. Library or online. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 14.0, label: "Econ essay (45 min)", cat: "Revision", note: "The one daily thing for your own exams. A timed 25-marker." },
    { t: 14, e: 16, label: "Trial: TJ?", cat: "Work", note: "TJ? (GCSE Physics: specific heat, latent heat, pressure in liquids). Alty library or online. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 16.5, e: 18.5, label: "Trial: extra slot", cat: "Work", note: "Overflow slot for whoever can't do the others. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 18.75, e: 19.5, label: "Dinner", cat: "Other" },
    { t: 19.5, e: 22.75, label: "Evening: free for plans", cat: "Social" },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep" },
  ]},
  { key: "wp8-2026-12-30", kind: "plan", date: "2026-12-30", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Keystone habit." },
    { t: 9, e: 9.75, label: "Easy run 30–40 min", cat: "Sport" },
    { t: 10.5, e: 12.5, label: "Trial: Dylan?", cat: "Work", note: "Dylan? (GCSE Physics: circuits + electricity). Said the week between Christmas and New Year. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.25, e: 14.0, label: "Econ essay (45 min)", cat: "Revision", note: "The one daily thing for your own exams. A timed 25-marker." },
    { t: 14, e: 16, label: "Trial: Taarush?", cat: "Work", note: "Taarush? (GCSE Physics + Maths guidance). Online or in person. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 16.5, e: 18.5, label: "Trial: Harris?", cat: "Work", note: "Harris? (Y11 GCSE Physics + Further Maths). Waiting for his free days. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 18.75, e: 19.5, label: "Dinner", cat: "Other" },
    { t: 19.5, e: 22.75, label: "Evening: Shiv?", cat: "Social" },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep" },
  ]},
  { key: "wp8-2026-12-31", kind: "plan", date: "2026-12-31", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Keystone habit." },
    { t: 9, e: 10, label: "Gym skills (no legs)", cat: "Gym" },
    { t: 10.5, e: 12.5, label: "Trial: Arjun?", cat: "Work", note: "Arjun? (Y11 GCSE Maths: vectors, circle equations, exp graphs, histograms). Waiting for his free days. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 12.5, e: 13.25, label: "Food", cat: "Other" },
    { t: 13.5, e: 15.5, label: "Trial: extra slot", cat: "Work", note: "Overflow slot. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 16, e: 16.75, label: "Econ essay (45 min)", cat: "Revision", note: "The one daily thing for your own exams. A timed 25-marker." },
    { t: 19, e: 24, label: "🎉 New Year's Eve", cat: "Social" },
  ]},
  { key: "wp8-2027-01-02", kind: "plan", date: "2027-01-02", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Keystone habit." },
    { t: 9, e: 10, label: "Gym A (upper)", cat: "Gym", note: "Library is open 10–4 on Saturdays." },
    { t: 10.25, e: 12.25, label: "Trial: extra slot", cat: "Work", note: "Overflow, or a second session for whoever wants one. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 12.25, e: 13.0, label: "Food", cat: "Other" },
    { t: 13, e: 15, label: "Trial: extra slot", cat: "Work", note: "Overflow. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 15.25, e: 16, label: "Econ essay (45 min)", cat: "Revision" },
    { t: 19.5, e: 24, label: "Night out?", cat: "Social", note: "Home by midnight." },
  ]},
  { key: "wp8-2027-01-03", kind: "plan", date: "2027-01-03", replace: true, blocks: [
    { t: 8.5, e: 9, label: "Up 08:30", cat: "Other", note: "Keystone habit." },
    { t: 9, e: 10, label: "Swim 1 km + sauna", cat: "Sport" },
    { t: 11, e: 13, label: "Trial: extra slot (online)", cat: "Work", note: "Library shut on Sundays, so this one is online. Free 2-hour trial. If it isn't booked by the night before, use it for your own revision (Econ essay or Further Maths)." },
    { t: 13, e: 13.75, label: "Food", cat: "Other" },
    { t: 14, e: 15, label: "DM Tuition: who converts? + January slots", cat: "Work", note: "After the trials: who wants paid sessions at £20/h, which after-school slots from 4 Jan, and Shaurya before his Wed 6 test." },
    { t: 15.25, e: 16, label: "Econ essay (45 min)", cat: "Revision" },
    { t: 16.25, e: 16.75, label: "Plan the week", cat: "Other", note: "School tomorrow." },
    { t: 18.75, e: 19.5, label: "Dinner", cat: "Other" },
    { t: 19.5, e: 22.75, label: "Chill", cat: "Other" },
    { t: 23, e: 24, label: "Bed 23:00", cat: "Sleep" },
  ]},
  // 2026-12-29: chess premium free trial, cancel before it bills on 5 Jan
  { key: "td-cancel-chess-trial", kind: "todo", list: "big", due: "2027-01-03", star: true, text: "🚨 CANCEL chess premium free trial: bills ~£60 on Tue 5 Jan" },
  { key: "kd-chess-trial-bills", kind: "keyDate", name: "🚨 Chess trial bills (cancel first)", date: "2027-01-05" },
];
