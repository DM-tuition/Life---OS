import React, { useState, useEffect, useMemo, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { VAULT_PLAN, DEFAULT_DAYTYPES } from "./vault-plan";

// ============ DESIGN TOKENS ============
const C = {
  // Surfaces: four steps of one cool neutral, so depth reads without borders shouting.
  bg: "#0B0C10", panel: "#14161C", panel2: "#1C1F27", line: "#252833",
  ink: "#ECEDF0", dim: "#9AA0AC", faint: "#5E6470",
  // One brand accent (teal) — everything interactive and "now" uses it.
  teal: "#33C3D0",
  // Category / semantic colours, tuned to sit at the same brightness on the dark ground.
  sleep: "#B4704E", purple: "#9171E0", pink: "#E8609F",
  blue: "#5B8CF0", green: "#3FBF6A", gold: "#F2C230", red: "#EF5A52", cyan: "#5CCFEA",
};
// Rhythm + shape tokens (8px grid, 4px half-steps). New code uses these; inline numbers that
// predate them are being folded in as each screen is touched.
const SP = { xs:4, sm:8, md:12, lg:16, xl:24, xxl:32 };
const R  = { sm:8, md:12, lg:16, pill:999 };
const SH = { card:"0 1px 0 rgba(255,255,255,.03) inset, 0 8px 24px rgba(0,0,0,.28)", pop:"0 12px 40px rgba(0,0,0,.55)" };
const FONT = "'Inter',-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',system-ui,sans-serif";
// Display type replaces the old handwritten face: heavy, tight, calm.
const DISPLAY = { fontFamily:FONT, fontWeight:750, letterSpacing:"-0.025em" };
const EYEBROW = { fontSize:11, fontWeight:650, letterSpacing:"0.08em", textTransform:"uppercase", color:C.faint };
// Month-tab day colours (Dan, 19 Oct 2026): "make the colour holiday, don't make the text
// holiday" — then, on seeing it: "make it subtle but noticeable, not gold and crystal
// everywhere... the holiday itself, meaning off school, should be a colour, but if I'm going
// somewhere that should be a different colour."
// So: a barely-there tint carries the mood, and a solid 3px bar along the top of the cell
// carries the signal. The bar is what you actually see from across the grid; the tint alone
// would be too quiet and a full wash was too loud.
const DAY_KINDS = {
  off:  { bar:"#E6B800", tint:"rgba(230,184,0,.055)", label:"off school" },  // amber
  away: { bar:"#7B4FB5", tint:"rgba(123,79,181,.07)", label:"away" },        // purple
  // Dan, 17 Nov: "highlight the window so I can see it on the month view... a clearer image of
  // what the next few months look like." Exam and interview windows get their own colours.
  exam: { bar:"#E0524F", tint:"rgba(224,82,79,.09)", label:"exams" },        // red
  interview: { bar:"#2B8FD8", tint:"rgba(43,143,216,.08)", label:"interviews" }, // blue
};
// Day-type colours live in stored data (DEFAULT_DAYTYPES and anything Dan has saved), picked
// against the old palette. Remap them at render time only, so storage never changes: the old
// hex → the token that plays the same role in the current palette. Unknown colours pass through.
const DT_REMAP = {
  "#E0529B":C.pink, "#4FC3E0":C.cyan, "#E6B800":C.gold, "#2F9E44":C.green,
  "#2BA8B8":C.teal, "#7B4FB5":C.purple, "#8C92A0":C.dim,
};
const dtColor = (hex)=> (hex && DT_REMAP[String(hex).toUpperCase()]) || hex || C.faint;
const holidaysAt = (iso,hols)=> (hols||[]).filter(h=> h && h.start && h.end && iso>=h.start && iso<=h.end);
const kindsAt = (iso,hols)=>{ const seen=[]; for(const h of holidaysAt(iso,hols)){ const k=DAY_KINDS[h.type]?h.type:"off"; if(!seen.includes(k)) seen.push(k); } return seen; };

const CATS = {
  School:C.pink, Gym:C.blue, Revision:C.gold, Sport:C.green,
  Activity:C.purple, Sleep:C.sleep, Work:C.teal, Social:C.cyan, Other:C.dim,
};
const CAT_KEYS = Object.keys(CATS);

// ============ DAY TYPE TEMPLATES ============
// Dan's real Year 13 timetable (form 13GH, two-week A/B rota) lives in src/vault-plan.js so
// that one file carries everything the vault knows. This is what a fresh device starts with.
const SEED_DAYTYPES = DEFAULT_DAYTYPES;

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
// Dan, 22 Oct: "Sleep 8hrs+" became "In bed by 22:30" (he hit bedtime and still failed 8h) and
// Ice Bath was dropped. Old sleep8/icebath ticks stay in saved days, just no longer shown.
// Dan, 12 Nov: target moved to 23:00 with 15 min to fall asleep — ticked when Garmin has him
// asleep by 23:15 (22:30 had been hit once in 87 nights). Same key, so history carries over.
const HABITS = [
  { key:"bed",label:"Bed by 23:00 (Fri/Sat 00:00)",color:C.purple }, { key:"eatwell",label:"Eat Well",color:C.purple },
  { key:"exercise",label:"Exercise",color:C.purple }, { key:"screen",label:"Screen < 3hrs",color:C.purple },
  { key:"library",label:"Library",color:C.purple },   // Dan, 12 Nov: a day at the library counts
  // Dan, 24 Nov: "8:30, I'll try" — weekend wake anchor (Sleep page lever 1). Sat/Sun only: shown and
  // judged on weekends, never a weekday miss. Garmin's wake time decides it when the night is in.
  { key:"wake",label:"Up by 08:30 (Sat/Sun)",color:C.purple,weekend:true },
];
const isWeekend = (iso)=>{ const wd=pd(iso).getDay(); return wd===0||wd===6; };
const habitsFor = (iso)=> HABITS.filter(h=>!h.weekend || isWeekend(iso));
const BREAKDOWN = ["Sleep","Lessons","Revision","Gym","Activity"];
const DEFAULT_WEEK = {
  Monday:"school-a-mon", Tuesday:"school-a-tue", Wednesday:"school-a-wed",
  Thursday:"school-a-thu", Friday:"school-a-fri", Saturday:"weekend", Sunday:"weekend",
};
const DEFAULT_WEEK_B = {
  Monday:"school-b-mon", Tuesday:"school-b-tue", Wednesday:"school-b-wed",
  Thursday:"school-b-thu", Friday:"school-b-fri", Saturday:"weekend", Sunday:"weekend",
};

// ============ DATE HELPERS (all parse noon to dodge timezone/DST drift) ============
const pd = (iso)=> new Date(iso+"T12:00:00");
const isoOf = (d)=>{ const x=new Date(d); x.setHours(12,0,0,0); const y=x.getFullYear(),m=String(x.getMonth()+1).padStart(2,"0"),da=String(x.getDate()).padStart(2,"0"); return `${y}-${m}-${da}`; };
const todayISO = ()=> isoOf(new Date());
const addDays = (iso,n)=>{ const d=pd(iso); d.setDate(d.getDate()+n); return isoOf(d); };
const dayNameOf = (iso)=> DAYS[(pd(iso).getDay()+6)%7];
const weekKeyOf = (iso)=>{ const d=pd(iso); const off=(d.getDay()+6)%7; d.setDate(d.getDate()-off); return isoOf(d); };
const fmt = (iso)=> pd(iso).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
const dayOfYear = (iso)=>{ const d=pd(iso); const start=new Date(d.getFullYear(),0,0,12); return Math.floor((d-start)/86400000); };
const hhmm = (dec)=>{ const h=Math.floor(dec); const m=Math.round((dec-h)*60); return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`; };
const weeksBetween = (isoA,isoB)=> Math.round((pd(isoB)-pd(isoA))/(7*86400000));
const daysBetween = (isoA,isoB)=> Math.round((pd(isoB)-pd(isoA))/86400000);
// true if the week containing `iso` is a "Week B" given `anchorA` (a Monday designated Week A)
const weekIsB = (iso,anchorA)=> ((((weeksBetween(weekKeyOf(anchorA), weekKeyOf(iso)))%2)+2)%2)===1;

// localStorage-backed (works on any host; persists on the device)
async function sGet(key,fb){ try{ const r=localStorage.getItem("lifeos:"+key); return r!==null?JSON.parse(r):fb; }catch{ return fb; } }
async function sSet(key,v){ try{ localStorage.setItem("lifeos:"+key, JSON.stringify(v)); }catch(e){ console.error(e); } schedulePush(); }

// ============ CLOUD SYNC (optional Supabase backup + cross-device sync) ============
// The whole local state is stored as one JSON blob per user. Last-write-wins by updated_at.
let SB=null, SBuser=null, pushTimer=null, lastSyncErr="";
const syncErr = ()=> lastSyncErr;
const SYNC_KEYS_SKIP = new Set(["lifeos:syncCfg","lifeos:lastSync"]);
function syncCfg(){ try{ return JSON.parse(localStorage.getItem("lifeos:syncCfg")||"null"); }catch{ return null; } }
function setSyncCfg(c){ localStorage.setItem("lifeos:syncCfg", JSON.stringify(c)); }
function initSupabase(){ const c=syncCfg(); if(c&&c.url&&c.key){ try{ SB=createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true}}); }catch{ SB=null; } } else SB=null; return SB; }
function collectState(){ const data={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith("lifeos:")&&!SYNC_KEYS_SKIP.has(k)) data[k]=localStorage.getItem(k); } return data; }
function applyState(data){ for(const k in data){ if(k.startsWith("lifeos:")&&!SYNC_KEYS_SKIP.has(k)) localStorage.setItem(k, data[k]); } }
async function pushState(){ if(!SB||!SBuser) return; try{ const updated_at=new Date().toISOString();
  const { error }=await SB.from("lifeos_state").upsert({ user_id:SBuser.id, data:collectState(), updated_at });
  if(error){ lastSyncErr=error.message||String(error); console.error(error); return; }
  lastSyncErr=""; localStorage.setItem("lifeos:lastSync", updated_at); }catch(e){ lastSyncErr=String(e&&e.message||e); console.error(e); } }
function schedulePush(){ if(!SB||!SBuser) return; clearTimeout(pushTimer); pushTimer=setTimeout(()=>{ pushState(); }, 1500); }
async function pullState(){ if(!SB||!SBuser) return "no";
  try{ const { data, error }=await SB.from("lifeos_state").select("data,updated_at").eq("user_id",SBuser.id).maybeSingle();
    if(error){ lastSyncErr=error.message||String(error); return "err"; }
    lastSyncErr="";
    if(!data){ await pushState(); return "seeded"; }
    const local=localStorage.getItem("lifeos:lastSync")||"";
    if((data.updated_at||"")>local){ applyState(data.data||{}); localStorage.setItem("lifeos:lastSync", data.updated_at); return "pulled"; }
    await pushState(); return "pushed";
  }catch{ return "err"; } }
async function syncBootstrap(){ // called before the app reads localStorage
  if(!initSupabase()) return;
  try{ const { data:{ session } }=await SB.auth.getSession(); if(session){ SBuser=session.user; await pullState(); } }catch{} }

// subtle haptic tick on key actions (no-op where unsupported)
const buzz = (ms=8)=>{ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch{} };
const confirmDel = (what)=>{ try{ return window.confirm(`Delete ${what}? This can't be undone.`); }catch{ return true; } };

// one-time seed of calendar events onto the Month tab (existing entries always win)
const SEED_EVENTS = {
  "2026-06": {
    "2026-06-03":"Lancaster", "2026-06-06":"Canal", "2026-06-07":"D of E",
    "2026-06-13":"Dragon boat", "2026-06-17":"Picture day", "2026-06-20":"Gym vs One (league)",
    "2026-06-22":"Edinburgh", "2026-06-23":"FHS Football", "2026-06-24":"Uni open days",
    "2026-06-25":"Uni open days", "2026-06-26":"Uni open days",
  },
};
// confirmed family-calendar events (only the ones Daniel said he's doing)
const SEED_EVENTS_FAMILY = {
  "2026-06": { "2026-06-01":"Half term" },
  "2026-07": { "2026-07-04":"Canal working party",
    "2026-07-20":"Dan work experience","2026-07-21":"Dan work experience","2026-07-22":"Dan work experience","2026-07-23":"Dan work experience","2026-07-24":"Dan work experience" },
  "2026-08": { "2026-08-01":"Annecy","2026-08-02":"Annecy","2026-08-03":"Annecy","2026-08-07":"Canal working party" },
  "2026-09": { "2026-09-11":"Canal working party" },
  "2026-10": { "2026-10-04":"Half marathon" },
};
function mergeMonths(seed){ for(const mk in seed){ const key="lifeos:monthEvents:"+mk; let ex={}; try{ ex=JSON.parse(localStorage.getItem(key)||"{}"); }catch{} localStorage.setItem(key, JSON.stringify({ ...seed[mk], ...ex })); } }
function seedEvents(){ try{
  if(!localStorage.getItem("lifeos:seededEvents:v1")){ mergeMonths(SEED_EVENTS); localStorage.setItem("lifeos:seededEvents:v1","1"); }
  if(!localStorage.getItem("lifeos:seededEvents:v2")){ mergeMonths(SEED_EVENTS_FAMILY); localStorage.setItem("lifeos:seededEvents:v2","1"); }
}catch{} }

// ============ VAULT PLAN — applied per entry, once per device ============
// The data lives in src/vault-plan.js. Each entry carries a key; a key is applied once and
// recorded, so appending a new entry ships exactly that one change and nothing re-runs.
// Everything is additive unless an entry says `replace` — Dan's own edits always survive.
const APPLIED = "lifeos:appliedSeeds:v1";
function appliedKeys(){ try{ return new Set(JSON.parse(localStorage.getItem(APPLIED)||"[]")); }catch{ return new Set(); } }
function readLS(key,fb){ try{ const r=localStorage.getItem("lifeos:"+key); return r!==null?JSON.parse(r):fb; }catch{ return fb; } }
const writeLS = (key,v)=> localStorage.setItem("lifeos:"+key, JSON.stringify(v));
const evArrOf = (v)=> Array.isArray(v)?v:(v?[v]:[]);
const sameText = (a,b)=> String(a).trim().toLowerCase()===String(b).trim().toLowerCase();
const sigOf = (b)=> `${(+b.t).toFixed(2)}|${(+b.e).toFixed(2)}|${String(b.label||"").trim().toLowerCase()}`;
const isPlanned = (b)=> !!(b && b.seed && String(b.seed).startsWith("wp-"));

function applyEntry(e){
  switch(e.kind){
    case "event": {                       // add an event to a day, keeping whatever is there
      const mk=e.date.slice(0,7), map=readLS("monthEvents:"+mk,{});
      const cur=evArrOf(map[e.date]);
      if(!cur.some(t=>sameText(t,e.text))) map[e.date]=[...cur,e.text];
      writeLS("monthEvents:"+mk,map); return;
    }
    case "event-remove": {                // undo something this file got wrong earlier
      const mk=e.date.slice(0,7), map=readLS("monthEvents:"+mk,{});
      const cur=evArrOf(map[e.date]).filter(t=>!sameText(t,e.text));
      if(cur.length) map[e.date]=cur; else delete map[e.date];
      writeLS("monthEvents:"+mk,map); return;
    }
    case "keyDate": {                     // deadline radar
      const cur=readLS("keyDates:v1",[]);
      if(!cur.some(d=>d.date===e.date&&sameText(d.name,e.name))) writeLS("keyDates:v1",[...cur,{ name:e.name, date:e.date }]);
      return;
    }
    case "todo": {
      const cur=readLS("masterTodos:v1",[]);
      if(cur.some(t=>t&&(t.seed===e.key||sameText(t.text||"",e.text)))) return;
      writeLS("masterTodos:v1",[{ id:Date.now()+Math.floor(Math.random()*1000), text:e.text, done:false,
        star:!!e.star, due:e.due||null, created:todayISO(), seed:e.key, ...(e.list?{ list:e.list }:{}) }, ...cur]);
      return;
    }
    case "todo-list": {                   // file a row this file shipped into the Big or Daily list
      const cur=readLS("masterTodos:v1",[]);
      writeLS("masterTodos:v1",cur.map(t=> t && t.seed===e.target ? { ...t, list:e.list } : t)); return;
    }
    case "todo-done": {                   // tick off a row this file shipped, keeping it visible
      const cur=readLS("masterTodos:v1",[]);   // `target` is the key of the entry that created it
      let hit=false;
      const next=cur.map(t=>{ if(t && t.seed===e.target && !t.done){ hit=true; return { ...t, done:true }; } return t; });
      if(hit) writeLS("masterTodos:v1",next);
      return;
    }
    case "todo-remove": {                 // retract a to-do this file shipped that reality moved past
      const cur=readLS("masterTodos:v1",[]);
      const next=cur.filter(t=>!(t&&t.seed===e.target));
      if(next.length!==cur.length) writeLS("masterTodos:v1",next);
      return;
    }
    case "holiday": {                     // a date range that tints the Month tab, with no text
      const cur=readLS("holidays:v1",[]);
      if(cur.some(h=>h&&(h.seed===e.key||(h.start===e.start&&h.end===e.end)))) return;
      writeLS("holidays:v1",[...cur,{ start:e.start, end:e.end, label:e.label||"Holiday",
        type:DAY_KINDS[e.type]?e.type:"off", seed:e.key }]);
      return;
    }
    case "holiday-remove": {              // retract a range this file got wrong; `target` is its key,
      const cur=readLS("holidays:v1",[]);   // so it can never catch a range Dan added himself
      const next=cur.filter(h=>!(h&&h.seed===e.target));
      if(next.length!==cur.length) writeLS("holidays:v1",next);
      return;
    }
    case "keyDate-remove": {              // drop a radar date this file shipped at the wrong date
      const cur=readLS("keyDates:v1",[]);
      const next=cur.filter(d=>!(d && sameText(d.name,e.name) && d.date===e.date));
      if(next.length!==cur.length) writeLS("keyDates:v1",next);
      return;
    }
    case "dayTypes": {                    // `replace` overwrites the ids it names (a new timetable)
      const cur=readLS("dayTypes:v2",SEED_DAYTYPES), next={ ...cur };
      for(const id in e.types){ if(e.replace || !next[id]) next[id]={ ...e.types[id] }; }
      writeLS("dayTypes:v2",next); return;
    }
    case "weekAnchor": writeLS("weekAnchorA:v1", e.monday); return;
    case "dayType-set": {                 // re-format a day (2 Nov: A/B was a week out). 1 Dec: works on
      let d=readLS("day:"+e.date,null);    // unopened days too — the stub remembers the format to load
      if(!d || d.stub){ d=d||{ ...blankDay(e.date), stub:true }; writeLS("day:"+e.date,{ ...d, forceType:e.type });
        const idx=readLS("index:days",[]); if(!idx.includes(e.date)) writeLS("index:days",[...idx,e.date]); return; }
      writeLS("day:"+e.date, swapDayType(d, readLS("dayTypes:v2",SEED_DAYTYPES), e.type)); return;
    }
    case "habitLog": {                    // the daily check-in: Dan's account of a day's habits
      // Ticks only ever turn ON — a habit he already ticked in the app is never unticked by
      // this file. A day he hasn't opened yet is created as a `stub`, so the timetable still
      // lands on it the first time he does.
      let d=readLS("day:"+e.date,null);
      if(!d){ d={ ...blankDay(e.date), stub:true };
        const idx=readLS("index:days",[]); if(!idx.includes(e.date)) writeLS("index:days",[...idx,e.date]); }
      const h={ ...(d.habits||{}) };
      for(const k in (e.habits||{})) if(e.habits[k]) h[k]=true;
      // which habits were actually assessed (true OR false) — so an unticked one reads "didn't",
      // not "unknown", in the discipline trend (12 Nov)
      const kn={ ...(d.habitKnown||{}) };
      for(const k of [...(e.known||[]), ...(e.off||[]), ...Object.keys(e.habits||{}).filter(k=>e.habits[k])]) kn[k]=true;
      d={ ...d, habitKnown:kn };
      if(e.library){ d={ ...d, library:{ ...(d.library||{}), ...e.library } }; h.library=true; }   // { hours, productive }
      const bd={ ...(d.bad||{}) };
      for(const k in (e.bad||{})) if(e.bad[k]){ if(k==="bs") d={ ...d, bs:true }; else bd[k]=true; }
      // Explicit corrections, 27 Oct: "you ultimately change them based on information I give
      // you." Only used when Dan has SAID a thing didn't happen — so `off` beats both his tick
      // and an earlier entry. (A habit auto-satisfied by a linked timeline block still shows.)
      for(const k of (e.off||[])){ if(k==="bs") d={ ...d, bs:false }; if(k in h) h[k]=false; if(k in bd) bd[k]=false; }
      d={ ...d, habits:h, bad:bd };
      if(e.reps) d.reps={ ...(d.reps||{ target:dayOfYear(e.date) }), done:true };
      if(e.rating && (!d.rating || d.ratingEst)){ d.rating=e.rating; d.ratingEst=false; d.ratingZero=false; }   // his own app score wins; an estimate never does
      if(e.bs) d.bs=true;                             // his own "BS day" call, from the check-in
      writeLS("day:"+e.date,d); return;
    }
    case "workout": {                     // a session from the check-in (swims especially) onto that day's timeline
      let d=readLS("day:"+e.date,null);
      if(!d){ d={ ...blankDay(e.date), stub:true };
        const idx=readLS("index:days",[]); if(!idx.includes(e.date)) writeLS("index:days",[...idx,e.date]); }
      const blocks=d.blocks||[];
      if(!blocks.some(b=>sameText(b.label||"",e.label)))
        d={ ...d, blocks:[...blocks,{ id:Date.now()+Math.floor(Math.random()*1000), done:true, t:e.t, e:e.e,
          label:e.label, cat:CATS[e.cat]?e.cat:"Gym", note:e.note||"" }] };
      d={ ...d, habits:{ ...(d.habits||{}), exercise:true } };
      writeLS("day:"+e.date,d); return;
    }
    case "rating": {                      // a day score, 0–10 (12 Nov). `est: true` = Claude's estimate for a past
      // day he never scored (Dan: "assume slightly worse than the general local trend, but only for the
      // past"). An estimate only fills an empty day; a real score replaces an estimate, never his own.
      let d=readLS("day:"+e.date,null);
      if(!d){ d={ ...blankDay(e.date), stub:true };
        const idx=readLS("index:days",[]); if(!idx.includes(e.date)) writeLS("index:days",[...idx,e.date]); }
      const has = d.rating>0 || d.ratingZero;
      // A newer estimate replaces an older one (12 Nov: re-estimated from his daily logs); `why` says what it's based on.
      if(e.est){ if(has && !d.ratingEst) return; d={ ...d, rating:e.value, ratingEst:true, ratingZero:false, ratingWhy:e.why||"" }; }
      else { if(has && !d.ratingEst) return; d={ ...d, rating:e.value, ratingZero:e.value===0, ratingEst:false, ratingWhy:"" }; }
      writeLS("day:"+e.date,d); return;
    }
    case "sleep": {                       // a night from the monthly Garmin export (12 Nov). `date` = the WAKE
      // date; bed/wake are "HH:MM", hours is time actually asleep. Feeds that day's Sleep hours in the
      // breakdown and the Sleep Hours chart in place of the 8h assumption. Never ticks `bed` — that is
      // a habitLog on the evening's date, and only when he was asleep by 22:30.
      let d=readLS("day:"+e.date,null);
      if(!d){ d={ ...blankDay(e.date), stub:true };
        const idx=readLS("index:days",[]); if(!idx.includes(e.date)) writeLS("index:days",[...idx,e.date]); }
      const sl={ bed:e.bed, wake:e.wake, hours:+e.hours||0, score:e.score??null, src:"garmin" };
      d={ ...d, sleep:sl };
      d.breakdown=withAdj(computeBreakdown(d.blocks||[], sl.hours), d.breakdownAdj);
      writeLS("day:"+e.date,d); return;
    }
    case "workout-edit": {                // correct a block a `workout` entry shipped (matched by label)
      const d=readLS("day:"+e.date,null); if(!d) return;
      const patch={}; for(const k of ["t","e","note"]) if(e[k]!==undefined) patch[k]=e[k];
      writeLS("day:"+e.date,{ ...d, blocks:(d.blocks||[]).map(b=>sameText(b.label||"",e.label)?{ ...b, ...patch }:b) });
      return;
    }
    case "plan": {                        // the Sunday planner: blocks onto a day, school timetable untouched
      // Dan, 29 Oct: "every Sunday... create my day by day timetable for the next week." A day not
      // opened yet becomes a stub, so its A/B lessons still load underneath the first time he does.
      // Each block remembers what it shipped as (`sig`), so a later `plan-remove` can tell a block
      // he has moved or renamed — which is his now and stays — from one he never touched.
      let d=readLS("day:"+e.date,null);
      if(!d){ d={ ...blankDay(e.date), stub:true };
        const idx=readLS("index:days",[]); if(!idx.includes(e.date)) writeLS("index:days",[...idx,e.date]); }
      // Dan, 1 Dec: "when adding stuff also make sure you're taking stuff away." `replace: true` clears
      // every earlier vault-planned block on this day that he hasn't touched (any chat's, any key)
      // before adding, so a re-plan can never stack on top of the old one. `noSchool: true` also
      // drops the day's lessons (interview day, trip, illness). His own and edited blocks always stay.
      if(e.replace) d={ ...d, blocks:(d.blocks||[]).filter(b=>!(b.seed && b.sig===sigOf(b))) };
      if(e.noSchool){ if(d.stub) d={ ...d, forceType:"blank" }; else d=swapDayType(d, readLS("dayTypes:v2",SEED_DAYTYPES), "blank"); }
      const blocks=d.blocks||[];
      const add=(e.blocks||[]).filter(b=>b&&b.label&&!blocks.some(x=>sameText(x.label||"",b.label)&&Math.abs((x.t||0)-b.t)<0.01))
        .map((b,i)=>({ id:Date.now()+i+Math.floor(Math.random()*1000), done:false, t:b.t, e:b.e, label:b.label,
          cat:CATS[b.cat]?b.cat:"Other", note:b.note||"", seed:e.key, sig:sigOf(b) }));
      writeLS("day:"+e.date,{ ...d, blocks:[...blocks,...add] }); return;
    }
    case "plan-remove": {                 // retract a plan's blocks for one day; edited ones survive
      const d=readLS("day:"+e.date,null); if(!d) return;   // `labels` (optional) narrows it to those blocks
      const hit=(b)=> b && b.seed===e.target && b.sig===sigOf(b) && (!e.labels || e.labels.some(l=>sameText(l,b.label||"")));
      const next=(d.blocks||[]).filter(b=>!hit(b));
      if(next.length!==(d.blocks||[]).length) writeLS("day:"+e.date,{ ...d, blocks:next });
      return;
    }
    case "badHabit": {                    // add a bad habit to the list (remove:true drops it; BS day stays)
      const cur=readLS("badHabits:v1",DEFAULT_BAD);
      if(e.remove){ if(e.habit!=="bs") writeLS("badHabits:v1",cur.filter(b=>b.key!==e.habit)); return; }
      if(!cur.some(b=>b.key===e.habit)) writeLS("badHabits:v1",[...cur,{ key:e.habit, label:e.label||e.habit }]);
      return;
    }
    case "letter": {                      // a 30-day letter Dan dictated. A live one is archived, never deleted.
      const cur=readLS("letter:v1",null), w=e.date||todayISO();
      if(cur && cur.text) writeLS("letters:v1",[{ ...cur, closed:w }, ...readLS("letters:v1",[])]);
      writeLS("letter:v1",{ text:e.text, written:w, target:addDays(w,30), via:"vault" });
      return;
    }
    case "habitCfg": {                    // retune a habit: { per: 1-7 per week, type: "build"|"quit" }
      const cur=readLS("habitCfg:v1",{});
      writeLS("habitCfg:v1",{ ...cur, [e.habit]:{ ...(cur[e.habit]||{}), ...e.cfg } }); return;
    }
    default: console.warn("vault-plan: unknown entry kind", e.kind);
  }
}

function applyVaultPlan(){ try{
  const done=appliedKeys(); let changed=false;
  for(const e of VAULT_PLAN){
    if(!e||!e.key||done.has(e.key)) continue;
    try{ applyEntry(e); done.add(e.key); changed=true; }
    catch(err){ console.error("vault-plan entry failed:", e.key, err); }
  }
  if(changed){ localStorage.setItem(APPLIED, JSON.stringify([...done])); schedulePush(); }
}catch(e){ console.error(e); } }

// ============ THE PLAN CHANNEL (written by the vault Routine, only ever read here) ============
// `lifeos:plan:v1` arrives through cloud sync. Shape and contract: see README.
function readPlan(){ try{ return JSON.parse(localStorage.getItem("lifeos:plan:v1")||"null"); }catch{ return null; } }
function planObjectiveFor(iso){
  const p=readPlan(); const o=p&&p.objective;
  if(!o||o.date!==iso||!o.label) return null;
  const t=typeof o.t==="number"?o.t:16.5, e=typeof o.e==="number"?o.e:t+1;
  return { t, e, label:String(o.label), cat:CATS[o.cat]?o.cat:"Revision", note:o.note?String(o.note):"" };
}
function mergePlanKeyDates(){
  const p=readPlan(); if(!p||!Array.isArray(p.keyDates)) return;
  const cur=readLS("keyDates:v1",[]);
  const id=(d)=>`${d.date}|${String(d.name).trim().toLowerCase()}`;
  const have=new Set(cur.map(id));
  const add=p.keyDates.filter(d=>d&&d.date&&d.name&&!have.has(id(d))).map(d=>({ name:String(d.name), date:String(d.date) }));
  if(add.length) writeLS("keyDates:v1",[...cur,...add]);
}

const blankDay = (iso)=>({
  date:iso, dayTypeId:null, blocks:[], bs:false, frozen:false, bin:[],
  reps:{ target:dayOfYear(iso), done:false },
  breakdown:{ Sleep:0,Lessons:0,Revision:0,Gym:0,Activity:0 },
  breakdownAdj:{ Sleep:0,Lessons:0,Revision:0,Gym:0,Activity:0 },
  habits:{ bed:false,eatwell:false,exercise:false,screen:false,library:false,wake:false }, bad:{}, habitKnown:{},
  todos:{ shortImp:[],longImp:[],shortUnimp:[],longUnimp:[] },
  rating:0, feedback:"", prodHours:0, unprodHours:0,
});
const cloneBlocks = (blocks)=> blocks.map((b,i)=>({ id:Date.now()+i, done:false, ...b }));
// Switch a day's format without wiping it (2 Nov): only the old format's own blocks (matched by
// label + start, never anything the vault seeded) are swapped for the new format's. The Sunday
// plan, check-in workouts and anything Dan added himself stay where they are.
function swapDayType(d, types, newId){
  const old=types[d.dayTypeId], nu=types[newId] || (newId==="blank"?{ blocks:[] }:null); if(!nu) return d;
  const fromOld=(b)=> !b.seed && !!old && (old.blocks||[]).some(o=>sameText(o.label||"",b.label||"") && Math.abs(o.t-b.t)<0.01);
  return { ...d, dayTypeId:newId, blocks:[...cloneBlocks(nu.blocks||[]), ...(d.blocks||[]).filter(b=>!fromOld(b))] };
}

// What a day looks like when opened: the saved record, or — for a day never opened — its A/B
// timetable plus anything the vault already put on it. Pure, so the Week view can preview days
// without creating them.
function materialiseDay(date, stored, { dayTypes, hols, weekMap, weekMapB, weekAnchorA }){
  let d = stored;
  if(!d || d.stub){
    // a stub is a day the vault check-in or planner created before Dan opened it: keep its ticks
    d = d ? { ...d, stub:false } : blankDay(date);
    // Dan, 19 Oct: "just leave off-school days blank." A day inside an `off` range starts
    // with no timetable at all — school isn't happening, so the lessons would be a lie.
    // Only applies when the day is first created; a day he has already edited is never
    // touched. `away` days keep their timetable (he can be away on a school day).
    const offSchool = kindsAt(date,hols).includes("off");
    const map = weekIsB(date, weekAnchorA) ? weekMapB : weekMap;
    const typeId = d.forceType || (offSchool ? "blank" : (map[dayNameOf(date)] || "blank"));
    d.dayTypeId = typeId;
    d.blocks = [...((offSchool&&!d.forceType) ? [] : cloneBlocks((dayTypes[typeId]?.blocks)||[])), ...(d.blocks||[])]; // keep vault blocks on a stub
    delete d.forceType;
  } else d = { ...d };
  // migrate older saved days lacking new fields
  if(!d.reps) d.reps = { target:dayOfYear(date), done:false };
  if(d.bs===undefined) d.bs = false;
  if(d.frozen===undefined) d.frozen = false;
  if(!d.bin) d.bin = [];
  if(!d.breakdownAdj) d.breakdownAdj = { Sleep:0,Lessons:0,Revision:0,Gym:0,Activity:0 };
  // the morning brief's one objective, if the vault Routine sent one for this day
  const obj = planObjectiveFor(date);
  if(obj && !(d.blocks||[]).some(b=>String(b.label||"").toLowerCase()===obj.label.toLowerCase()))
    d.blocks = [...(d.blocks||[]), { id:Date.now(), done:false, ...obj }];
  // breakdown = auto from timeline + the day's manual adjustments
  d.breakdown = withAdj(computeBreakdown(d.blocks, slH(d)), d.breakdownAdj);
  return d;
}

// ============ RESPONSIVE HOOK ============
function useIsMobile(bp=760){
  const [m,setM] = useState(typeof window!=="undefined" && window.innerWidth<=bp);
  useEffect(()=>{ const on=()=>setM(window.innerWidth<=bp); window.addEventListener("resize",on); return ()=>window.removeEventListener("resize",on); },[bp]);
  return m;
}

// Touch-first devices (the iPad) get the phone's bottom tab bar even when wide enough for the
// desktop layout — Dan, 29 Oct. Layout still follows width; only navigation follows the finger.
function useIsTouch(){
  const q = ()=> typeof window!=="undefined" && !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  const [t,setT] = useState(q);
  useEffect(()=>{ if(!window.matchMedia) return; const m=window.matchMedia("(pointer: coarse)"); const on=()=>setT(m.matches);
    m.addEventListener?m.addEventListener("change",on):m.addListener(on); return ()=>{ m.removeEventListener?m.removeEventListener("change",on):m.removeListener(on); }; },[]);
  return t;
}

// ============ AUTO BREAKDOWN (derive Hourly Breakdown from timeline blocks) ============
// day score incl. a real 0 (BS days) — null when unscored
const scoreOf = (d)=> !d ? null : d.ratingZero ? 0 : (d.rating>0 ? d.rating : null);
const slH = (d)=> d && d.sleep ? d.sleep.hours : undefined;   // Garmin hours on a day, if any
const BD_MAP = { Sleep:"Sleep", School:"Lessons", Revision:"Revision", Gym:"Gym", Sport:"Activity", Activity:"Activity" };
function computeBreakdown(blocks, sleepH){
  const out = { Sleep:0,Lessons:0,Revision:0,Gym:0,Activity:0 };
  for(const b of (blocks||[])){ const k=BD_MAP[b.cat]; if(k) out[k]+=Math.max(0,(b.e-b.t)); }
  for(const k in out) out[k]=Math.round(out[k]*2)/2;
  // Sleep: a Sleep block wins; else the night's Garmin hours (`sleep` entry, 12 Nov); else assume 8h
  if(out.Sleep===0) out.Sleep = (typeof sleepH==="number" && sleepH>0) ? Math.round(sleepH*2)/2 : 8;
  return out;
}
// final breakdown = auto-from-timeline + manual ± adjustments, clamped at 0
function withAdj(auto,adj){ const o={}; for(const k in auto) o[k]=Math.max(0,(auto[k]||0)+((adj&&adj[k])||0)); return o; }
// a habit counts as done if ticked manually OR auto-satisfied by a kept timeline block of its linked category
const habitDone = (day,key,links)=> !!(day && ((day.habits&&day.habits[key]) || (links && links[key] && (day.blocks||[]).some(b=>b.cat===links[key] && b.status!=="missed"))));

// ============ DISCIPLINE (Dan, 27 Oct: "one habit, two habit, that's the scale, and a negative
// habit brings it down") ============
// Bad habits are ticked when they HAPPEN — the opposite of a quit habit, where a tick is a clean
// day. "BS day" is wired to the existing day.bs flag rather than duplicated. Dan adds his own.
const DEFAULT_BAD = [{ key:"bs", label:"BS day" }];
const badDone = (day,key)=> !!(day && (key==="bs" ? day.bs : (day.bad && day.bad[key])));
// a day's score: good habits done minus bad habits that happened. No record = no score (a gap),
// never a fake zero — an unlogged day isn't a disciplined one.
// Library scoring (Dan, 12 Nov): going = +1. 3h+ AND locked in = +2. "Pissed about" = 0, or −1 if
// it ate 3h+ ("you're wasting time"). 3h+ with no verdict stays +1 — the bonus needs his word.
const libPoints = (day)=>{ const L=(day&&day.library)||{};
  if(L.productive===false) return (L.hours>=3) ? -1 : 0;
  return (L.hours>=3 && L.productive===true) ? 2 : 1; };
const habitPoints = (day,key,links)=> !habitDone(day,key,links) ? 0 : key==="library" ? libPoints(day) : 1;
// Bed target (12 Nov): 23:00 Sun–Thu nights, midnight Fri + Sat; 15 min to fall asleep either way.
const bedLimit = (iso)=>{ const wd=pd(iso).getDay(); return (wd===5||wd===6) ? 24*60+15 : 23*60+15; };
const disciplineOf = (day,links,bad)=> !day ? null :
  HABITS.reduce((a,h)=>a+habitPoints(day,h.key,links),0) - (bad||DEFAULT_BAD).filter(b=>badDone(day,b.key)).length;

// ============ THE TRUE TREND (Dan, 12 Nov) ============
// "I've told you the truth, but I haven't told you everything." The chart used to count every
// habit he didn't mention as failed. Now each habit on each day is DONE, NOT DONE, or UNKNOWN:
//  · bed      — Garmin wins when it has the night: asleep by 23:15 (sleep record on the next day)
//  · exercise — done if logged or a workout block; on a day the watch covers, no session = not done
//  · others   — done if ticked; not done only if assessed (habitKnown); else unknown
// Unknown = that habit's success rate over assessed days within ±14 days (overall rate if under 3).
// Library and bad habits are events: unknown counts as didn't happen. Estimated days = hollow dots.
const asleepMins=(t)=>{ const [h,m]=String(t).split(":").map(Number); const x=h*60+m; return x<720?x+1440:x; };
function habitTruth(allDays,iso,key,links){
  const d=allDays[iso]; if(!d) return null;
  if(key==="bed"){ const nx=allDays[addDays(iso,1)]; if(nx&&nx.sleep&&nx.sleep.bed) return asleepMins(nx.sleep.bed)<=bedLimit(iso); }
  if(key==="wake"){ if(!isWeekend(iso)) return null; if(d.sleep&&d.sleep.wake){ const [h,m]=String(d.sleep.wake).split(":").map(Number); return h*60+m<=8*60+30; } }
  if(habitDone(d,key,links)) return true;
  if(d.habitKnown&&d.habitKnown[key]) return false;
  if(key==="exercise" && (d.sleep || (allDays[addDays(iso,1)]||{}).sleep)) return false;
  if(key==="library") return false;
  return null;
}
function disciplineTrue(allDays,isos,links,bad){
  const truth={}; const keys=HABITS.map(h=>h.key);
  const first=Object.keys(allDays).sort()[0]||isos[0];
  const all=[]; for(let x=first; x<=isos[isos.length-1]; x=addDays(x,1)) all.push(x);
  for(const iso of all){ truth[iso]={}; for(const k of keys) truth[iso][k]=habitTruth(allDays,iso,k,links); }
  const overall={}; for(const k of keys){ const v=all.map(i=>truth[i][k]).filter(x=>x!==null); overall[k]=v.length? v.filter(Boolean).length/v.length : 0.5; }
  return isos.map(iso=>{
    const d=allDays[iso]; if(!d||!truth[iso]) return { v:null, est:false };
    if(iso>=todayISO()) return { v:disciplineOf(d,links,bad), est:false };   // today is still happening — no guessing
    const t=truth[iso]; if(keys.every(k=>t[k]===null) && !d.bs) return { v:null, est:false };
    let sum=0, est=false;
    for(const k of keys){
      if(t[k]!==null){ sum+= t[k] ? (k==="library"?libPoints(d):1) : 0; continue; }
      est=true;
      const w=[]; for(let j=-14;j<=14;j++){ const tt=truth[addDays(iso,j)]; if(j&&tt&&tt[k]!==null) w.push(tt[k]); }
      sum+= w.length>=3 ? w.filter(Boolean).length/w.length : overall[k];
    }
    return { v: sum-(bad||DEFAULT_BAD).filter(b=>badDone(d,b.key)).length, est };
  });
}

// ============ HABIT ENGINE (quotas · freezes · strength) ============
const DEFAULT_HCFG = { per:7, type:"build" }; // per: 7 = daily, 1-6 = times per week
function habitStatsFor(sorted,key,links,cfg){
  const c={ ...DEFAULT_HCFG, ...(cfg||{}) };
  const active=sorted.filter(d=>!d.frozen); // frozen days neither count nor break anything
  if(c.per>=7){
    let cur=0; for(let i=sorted.length-1;i>=0;i--){ const d=sorted[i]; if(d.frozen) continue; if(habitDone(d,key,links)) cur++; else break; }
    let lng=0,run=0; for(const d of sorted){ if(d.frozen) continue; if(habitDone(d,key,links)){ run++; lng=Math.max(lng,run); } else run=0; }
    const done=active.filter(d=>habitDone(d,key,links)).length;
    return { mode:"daily", cur, lng, rate:active.length?Math.round(done/active.length*100):0 };
  }
  const byWk={}; for(const d of sorted){ const wk=weekKeyOf(d.date); (byWk[wk]=byWk[wk]||[]).push(d); }
  const wks=Object.keys(byWk).sort(); const thisWk=weekKeyOf(todayISO());
  const countWk=(wk)=> byWk[wk].filter(d=>habitDone(d,key,links)).length;
  let cur=0; for(let i=wks.length-1;i>=0;i--){ const wk=wks[i];
    if(wk===thisWk){ if(countWk(wk)>=c.per) cur++; continue; } // current week counts if hit, never breaks
    if(countWk(wk)>=c.per) cur++; else break; }
  let lng=0,run=0; for(const wk of wks){ if(wk===thisWk) continue; if(countWk(wk)>=c.per){ run++; lng=Math.max(lng,run); } else run=0; }
  const past=wks.filter(wk=>wk!==thisWk);
  return { mode:"weekly", cur, lng, rate:past.length?Math.round(past.filter(wk=>countWk(wk)>=c.per).length/past.length*100):0, now:countWk(thisWk), per:c.per };
}
// Loop-style habit strength: exponential moving average — decays gently on a miss, rebuilds with consistency
function habitStrength(sorted,key,links){
  let s=0; const a=0.05;
  for(const d of sorted){ if(d.frozen) continue; s=s*(1-a)+(habitDone(d,key,links)?1:0)*a; }
  return Math.round(s*100);
}

// ============ DATA BACKUP (export / import everything in localStorage) ============
function exportBackup(){
  const data={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith("lifeos:")) data[k]=localStorage.getItem(k); }
  const payload={ app:"life-os", version:1, exported:new Date().toISOString(), data };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob); const a=document.createElement("a");
  a.href=url; a.download=`life-os-backup-${todayISO()}.json`; a.click(); URL.revokeObjectURL(url);
}
function importBackup(file,onDone){
  const reader=new FileReader();
  reader.onload=()=>{ try{
    const parsed=JSON.parse(reader.result); const data=parsed&&parsed.data?parsed.data:parsed;
    let n=0; for(const k in data){ if(k.startsWith("lifeos:")){ localStorage.setItem(k, data[k]); n++; } }
    onDone(n);
  }catch{ onDone(-1); } };
  reader.readAsText(file);
}

// ============ UI PRIMITIVES ============
const Panel = ({ accent,title,sub,right,children,style })=>(
  <section style={{ background:C.panel, border:`1px solid ${C.line}`, borderRadius:R.lg, padding:SP.lg, boxShadow:SH.card, ...style }}>
    {title && <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:sub?SP.xs:SP.md, gap:SP.sm, minHeight:24 }}>
      <div style={{ display:"flex", alignItems:"center", gap:SP.sm, minWidth:0 }}>
        <span style={{ width:8,height:8,background:accent,borderRadius:R.pill, flexShrink:0, boxShadow:`0 0 0 3px ${accent}22` }}/>
        <h2 style={{ margin:0, fontSize:15, fontWeight:650, letterSpacing:"-0.01em", color:C.ink, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", minWidth:0 }}>{title}</h2>
      </div>{right}
    </div>}
    {title && sub && <div style={{ fontSize:12, color:C.dim, lineHeight:1.45, margin:`0 0 ${SP.md}px ${SP.lg}px` }}>{sub}</div>}
    {children}
  </section>
);
const Check = ({ on,color,onClick,size=22 })=>(
  <button onClick={(e)=>{ buzz(); onClick&&onClick(e); }} style={{ width:size,height:size,borderRadius:Math.round(size*0.32),cursor:"pointer",flexShrink:0,
    border:`2px solid ${on?color:C.faint}`, background:on?color:"transparent", display:"flex",
    alignItems:"center", justifyContent:"center", color:"#fff", fontSize:size*0.6, fontWeight:700, padding:0 }}>{on?"✓":""}</button>
);
const Ring = ({ pct,color,value,label,size=68 })=>{
  const r=(size-8)/2, circ=2*Math.PI*r;
  return <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={r} stroke={C.line} strokeWidth={6} fill="none"/>
      <circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ*(1-Math.min(1,Math.max(0,pct)))} transform={`rotate(-90 ${size/2} ${size/2})`}/>
    </svg>
    <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
      <span style={{ fontSize:size>=72?24:20, fontWeight:750, color, letterSpacing:"-0.02em", fontVariantNumeric:"tabular-nums" }}>{value}</span>
      <span style={{ fontSize:9, color:C.faint, textTransform:"uppercase", letterSpacing:0.5 }}>{label}</span>
    </div>
  </div>;
};
const inp = { background:C.bg, border:`1px solid ${C.line}`, borderRadius:R.sm+2, padding:"10px 12px", color:C.ink, fontSize:14, outline:"none", transition:"border-color .15s ease" };
const addBtn = { width:"100%", minHeight:40, padding:"9px 12px", borderRadius:R.sm+2, border:`1px solid ${C.line}`, background:C.panel2, color:C.dim, cursor:"pointer", fontSize:13, fontWeight:550 };
const delBtn = { width:28,height:28,borderRadius:6,border:`1px solid ${C.line}`,background:"transparent",color:C.faint,cursor:"pointer",fontSize:16,flexShrink:0 };
const stepBtn = { width:24,height:24,borderRadius:6,border:`1px solid ${C.line}`,background:C.panel2,color:C.dim,cursor:"pointer",fontSize:15,lineHeight:1,padding:0 };
const Nav = ({ children,onClick })=>(
  <button onClick={onClick} style={{ width:44,height:44,borderRadius:R.pill,border:`1px solid ${C.line}`,background:C.panel,color:C.ink,fontSize:22,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",lineHeight:1,paddingBottom:3 }}>{children}</button>
);
// Page header shared by every tab — same shape as Today's: small eyebrow, big left-aligned title,
// optional one-line sub, and any controls (‹ › arrows) on the right edge.
const PageHeader = ({ eyebrow,title,sub,right,eyebrowColor })=>(
  <header style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:SP.md, marginBottom:SP.lg, padding:"4px 4px 0" }}>
    <div style={{ minWidth:0 }}>
      {eyebrow && <div style={{ ...EYEBROW, color:eyebrowColor||C.dim, padding:"6px 0" }}>{eyebrow}</div>}
      <h1 style={{ ...DISPLAY, margin:0, fontSize:34, lineHeight:1.02, color:C.ink }}>{title}</h1>
      {sub && <div style={{ fontSize:13, color:C.dim, marginTop:SP.sm, lineHeight:1.45 }}>{sub}</div>}
    </div>
    {right && <div style={{ display:"flex", gap:SP.sm, flexShrink:0, paddingBottom:2 }}>{right}</div>}
  </header>
);
const Empty = ({ children,big })=> <div style={{ textAlign:"center", color:C.faint, fontSize:big?15:12, padding:big?"60px 20px":"14px", lineHeight:1.6 }}>{children}</div>;
const Mini = ({ children })=> <div style={{ fontSize:11, color:C.faint, marginTop:8, textAlign:"center" }}>{children}</div>;
const Label = ({ children })=> <div style={{ fontSize:11, color:C.faint, marginBottom:8 }}>{children}</div>;
const Stat = ({ label,value,sub,color })=>(
  <div style={{ background:C.panel2, borderRadius:R.md, padding:`${SP.md}px ${SP.md}px`, textAlign:"left", minWidth:0 }}>
    <div style={{ fontSize:26, fontWeight:750, letterSpacing:"-0.02em", lineHeight:1.05, color, fontVariantNumeric:"tabular-nums", whiteSpace:"nowrap" }}>{value}<span style={{ fontSize:13, fontWeight:600, color:C.faint, marginLeft:1 }}>{sub}</span></div>
    <div style={{ ...EYEBROW, fontSize:10, letterSpacing:"0.06em", color:C.dim, marginTop:6, lineHeight:1.3 }}>{label}</div>
  </div>
);
function Stepper({ v,set,big }){
  return <div style={{ display:"flex", alignItems:"center", gap:6 }}>
    <button onClick={()=>set((+v||0)-1)} style={stepBtn}>–</button>
    <span style={{ width:big?40:28, textAlign:"center", fontSize:big?22:14, fontWeight:600, color:C.ink }}>{v||0}</span>
    <button onClick={()=>set((+v||0)+1)} style={stepBtn}>+</button>
  </div>;
}

// Bottom sheet: slides up from the bottom on a phone (thumb-reachable, swipe the handle down to
// close), centred card on a desktop. Every editor goes through this so they all behave alike.
function Sheet({ close,title,children,right,maxWidth=420 }){
  const isMobile = useIsMobile();
  const [dy,setDy] = useState(0); const start = useRef(null);
  // the tap that opened a sheet is followed by the phone's delayed click — on the backdrop, which
  // used to shut the sheet again straight away. Ignore backdrop taps for the first moment.
  const born = useRef(Date.now());
  const onTS=(e)=>{ start.current=e.touches[0].clientY; };
  const onTM=(e)=>{ if(start.current===null) return; setDy(Math.max(0,e.touches[0].clientY-start.current)); };
  const onTE=()=>{ if(dy>90) close(); setDy(0); start.current=null; };
  return (
    <div onClick={()=>{ if(Date.now()-born.current>450) close(); }} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:200, display:"flex", alignItems:isMobile?"flex-end":"center", justifyContent:"center", padding:isMobile?0:20, animation:"lo-fade .15s ease" }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:C.panel, border:`1px solid ${C.line}`, borderRadius:isMobile?"18px 18px 0 0":14, padding:isMobile?"6px 16px calc(18px + env(safe-area-inset-bottom))":20, width:"100%", maxWidth:isMobile?"100%":maxWidth, maxHeight:isMobile?"86vh":"84vh", overflowY:"auto", boxShadow:"0 -10px 40px rgba(0,0,0,.5)", transform:`translateY(${dy}px)`, transition:dy?"none":"transform .2s ease", animation:isMobile?"lo-up .22s cubic-bezier(.2,.9,.3,1)":"none" }}>
        {isMobile && <div onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE} style={{ padding:"8px 0 12px", display:"flex", justifyContent:"center", touchAction:"none" }}><div style={{ width:40, height:5, borderRadius:3, background:C.faint }}/></div>}
        {(title||right) && <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12, gap:10 }}>
          <div style={{ fontFamily:DISPLAY.fontFamily, fontWeight:DISPLAY.fontWeight, letterSpacing:DISPLAY.letterSpacing, fontSize:20, color:C.ink, lineHeight:1 }}>{title}</div>{right}
        </div>}
        {children}
      </div>
    </div>
  );
}
// Brand mark: a ring closing on itself — "compound" — in the one accent colour.
const Logo = ({ size=22 })=> <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke={C.line} strokeWidth="3"/><path d="M12 3a9 9 0 1 1-8.5 6" fill="none" stroke={C.teal} strokeWidth="3" strokeLinecap="round"/><circle cx="12" cy="12" r="2.6" fill={C.teal}/></svg>;
const BOTTOM_TABS = [["today","Today"],["plan","Week"],["month","Month"],["todo","To Do"],["habits","Habits"],["more","More"]];
const ICON_PATHS = {
  today:  "M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  plan:   "M4 5h16v15H4zM4 10h16M9 5V3M15 5V3M8 14h3M8 17h6",
  month:  "M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01",
  todo:   "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  habits: "M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z",
  more:   "M5 12h.01M12 12h.01M19 12h.01",
  trends: "M3 3v18h18M7 14l4-4 3 3 5-6",
  types:  "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
};
const TabIcon = ({ k,on })=> <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={on?2.2:1.8} strokeLinecap="round" strokeLinejoin="round"><path d={ICON_PATHS[k]||ICON_PATHS.more}/></svg>;

// ============ APP ============
// Dan, 1 Dec: "still hasn't changed!!!" — the fix was deployed, but a home-screen web app on
// iPhone/iPad resumes the copy it already had in memory, so new vault-plan entries (which only
// apply on start-up) never arrived. Whenever the app comes back to the foreground (and every
// 10 min while open) it asks the server which build is live; if it's newer, it reloads itself.
// Never mid-gesture: only on return to the app, or while it has been idle for a minute.
function useAutoUpdate(){
  useEffect(()=>{
    const mine=[...document.scripts].map(s=>s.src).find(u=>/\/assets\/index-[\w-]+\.js/.test(u||""));
    if(!mine) return;                                  // dev server: nothing to compare
    const cur=mine.match(/index-[\w-]+\.js/)[0];
    let lastInput=Date.now(); const touch=()=>{ lastInput=Date.now(); };
    const check=async(force)=>{ try{
        const r=await fetch("/?v="+Date.now(),{ cache:"no-store" }); const html=await r.text();
        const live=(html.match(/index-[\w-]+\.js/)||[])[0];
        if(live && live!==cur && (force || Date.now()-lastInput>60000)) location.reload();
      }catch{} };
    const onVis=()=>{ if(document.visibilityState==="visible") check(true); };
    document.addEventListener("visibilitychange",onVis); window.addEventListener("pageshow",onVis);
    window.addEventListener("pointerdown",touch,true); window.addEventListener("keydown",touch,true);
    const id=setInterval(()=>check(false),10*60*1000);
    return ()=>{ clearInterval(id); document.removeEventListener("visibilitychange",onVis); window.removeEventListener("pageshow",onVis);
      window.removeEventListener("pointerdown",touch,true); window.removeEventListener("keydown",touch,true); };
  },[]);
}

export default function LifeOS(){
  useAutoUpdate();
  const [tab,setTabRaw] = useState(()=>{ try{ const t=localStorage.getItem("lifeos:lastTab"); return ["week","journal","finance"].includes(t)||!t ? "today" : t; }catch{ return "today"; } });
  const setTab = (t)=>{ setTabRaw(t); try{ localStorage.setItem("lifeos:lastTab", t); }catch{} };
  const [date,setDate] = useState(todayISO());
  const [day,setDay] = useState(null);
  const [loading,setLoading] = useState(true);
  const [dayTypes,setDayTypes] = useState({});
  const [hols,setHols] = useState([]);                      // day-colour ranges (off / away)
  const [weekMap,setWeekMap] = useState(DEFAULT_WEEK);      // Week A
  const [weekMapB,setWeekMapB] = useState(DEFAULT_WEEK_B);  // Week B
  const [weekAnchorA,setWeekAnchorA] = useState(todayISO());// Monday of a week designated "Week A"
  const [habitLinks,setHabitLinks] = useState({});         // habit key -> block category (auto-complete)
  const [habitCfg,setHabitCfg] = useState({});             // habit key -> { per, type }
  const [badHabits,setBadHabits] = useState(DEFAULT_BAD);   // [{ key,label }] ticked when they happen
  const [letter,setLetter] = useState(null);                 // the live 30-day letter
  const [letters,setLetters] = useState([]);                 // past letters — never deleted
  const [masterTodos,setMasterTodos] = useState([]);       // long-term to-do list
  const [keyDates,setKeyDates] = useState([]);             // deadline radar
  const [allDays,setAllDays] = useState({});
  const [toast,setToast] = useState("");
  const [showBackup,setShowBackup] = useState(false);
  const [showSync,setShowSync] = useState(false);
  const [showMore,setShowMore] = useState(false);
  const [canUndo,setCanUndo] = useState(false);
  const undoStack = useRef([]);
  const moreRef = useRef(null);
  // Dan, 29 Oct: Weekly Review, Journal and Finance removed — "I never use them". Their saved
  // data (review:*, finance:v2) is left in storage untouched, so nothing is lost.
  const MORE = [["trends","Reports"],["types","Day Types"]];
  const MAIN_TABS = [["today","Today"],["plan","Week"],["month","Month"],["todo","To Do"],["habits","Habits"]];
  const MORE_MOBILE = MORE;
  const isMobile = useIsMobile();
  const isTouch = useIsTouch();
  const bottomNav = isMobile || isTouch;

  useEffect(()=>{ (async()=>{
    await syncBootstrap();   // pull newest cloud state before reading local (no-op if sync isn't set up)
    seedEvents();            // add June calendar events to the Month tab once
    applyVaultPlan();        // vault entries not yet applied on this device
    mergePlanKeyDates();     // anything the vault Routine pushed into lifeos:plan:v1
    setDayTypes(await sGet("dayTypes:v2", SEED_DAYTYPES));
    setHols(await sGet("holidays:v1", []));
    setWeekMap(await sGet("weekMap:v2", DEFAULT_WEEK));
    setWeekMapB(await sGet("weekMapB:v1", DEFAULT_WEEK_B));
    setWeekAnchorA(await sGet("weekAnchorA:v1", todayISO()));
    setHabitLinks(await sGet("habitLinks:v1", {}));
    setHabitCfg(await sGet("habitCfg:v1", {}));
    setBadHabits(await sGet("badHabits:v1", DEFAULT_BAD));
    setLetter(await sGet("letter:v1", null));
    setLetters(await sGet("letters:v1", []));
    setMasterTodos(await sGet("masterTodos:v1", []));
    setKeyDates(await sGet("keyDates:v1", []));
    const idx = await sGet("index:days", []);
    const map={}; for(const iso of idx) map[iso]=await sGet(`day:${iso}`, null);
    setAllDays(map);
    setLoading(false);
  })(); },[]);

  const dayCtx = { dayTypes, hols, weekMap, weekMapB, weekAnchorA };
  useEffect(()=>{ if(loading) return; (async()=>{
    setDay(materialiseDay(date, await sGet(`day:${date}`, null), dayCtx));
  })(); },[date, loading, weekAnchorA, hols]); // eslint-disable-line

  const flash = (m)=>{ buzz(); setToast(m); setTimeout(()=>setToast(""),1600); };
  const persistDay = async (d)=>{
    if(day && day.date===d.date){ undoStack.current.push(day); if(undoStack.current.length>50) undoStack.current.shift(); setCanUndo(true); }
    setDay(d); await sSet(`day:${d.date}`, d);
    const idx=await sGet("index:days",[]); if(!idx.includes(d.date)){ idx.push(d.date); await sSet("index:days",idx); }
    setAllDays(prev=>({ ...prev, [d.date]:d })); };
  const upd = (patch)=> persistDay({ ...day, ...patch });
  // Week tab drag-and-drop: lift a block off one day and drop it on another, same times.
  // `fromDay` is the day exactly as the Week tab rendered it, so a never-opened day's template
  // ids still match. Both days are saved, which also turns a previewed day into a real one.
  const moveBlockToDay = async (fromDay, blk, toIso)=>{
    if(!fromDay || fromDay.date===toIso) return;
    const to = materialiseDay(toIso, allDays[toIso]||readLS("day:"+toIso,null), dayCtx);
    const fromBlocks = fromDay.blocks.filter(b=>b.id!==blk.id);
    const nf = { ...fromDay, blocks:fromBlocks, breakdown:withAdj(computeBreakdown(fromBlocks, slH(fromDay)), fromDay.breakdownAdj) };
    const toBlocks = [...to.blocks, { ...blk, id:Date.now() }];
    const nt = { ...to, blocks:toBlocks, breakdown:withAdj(computeBreakdown(toBlocks, slH(to)), to.breakdownAdj) };
    await sSet(`day:${nf.date}`, nf); await sSet(`day:${nt.date}`, nt);
    const idx=await sGet("index:days",[]); const add=[nf.date,nt.date].filter(x=>!idx.includes(x)); if(add.length) await sSet("index:days",[...idx,...add]);
    setAllDays(prev=>({ ...prev, [nf.date]:nf, [nt.date]:nt }));
    if(date===nf.date) setDay(nf); if(date===nt.date) setDay(nt);
    flash(`Moved to ${dayNameOf(toIso).slice(0,3)} ${pd(toIso).getDate()}`); };
  const undo = async ()=>{ const prev=undoStack.current.pop(); setCanUndo(undoStack.current.length>0); if(!prev) return;
    await sSet(`day:${prev.date}`, prev); setAllDays(p=>({ ...p, [prev.date]:prev }));
    if(prev.date!==date) setDate(prev.date); setDay(prev); buzz(); setToast("Undid last change"); setTimeout(()=>setToast(""),1400); };
  const persistDayTypes = async (dt)=>{ setDayTypes(dt); await sSet("dayTypes:v2", dt); };
  const persistWeekMap = async (wm)=>{ setWeekMap(wm); await sSet("weekMap:v2", wm); };
  const persistWeekMapB = async (wm)=>{ setWeekMapB(wm); await sSet("weekMapB:v1", wm); };
  const persistWeekAnchor = async (iso)=>{ setWeekAnchorA(iso); await sSet("weekAnchorA:v1", iso); };
  const persistHabitLinks = async (l)=>{ setHabitLinks(l); await sSet("habitLinks:v1", l); };
  const persistHabitCfg = async (c)=>{ setHabitCfg(c); await sSet("habitCfg:v1", c); };
  const persistBadHabits = async (b)=>{ setBadHabits(b); await sSet("badHabits:v1", b); };
  const persistLetter = async (l)=>{ setLetter(l); await sSet("letter:v1", l); };
  const persistLetters = async (l)=>{ setLetters(l); await sSet("letters:v1", l); };
  const persistMasterTodos = async (t)=>{ setMasterTodos(t); await sSet("masterTodos:v1", t); };
  const persistKeyDates = async (k)=>{ setKeyDates(k); await sSet("keyDates:v1", k); };
  const toggleMasterTodo = (id)=> persistMasterTodos(masterTodos.map(t=>t.id===id?{...t,done:!t.done}:t));
  const applyDayType = (typeId)=>{ const dt=dayTypes[typeId]; if(!dt) return;
    const next=swapDayType(day, dayTypes, typeId);
    persistDay({ ...next, breakdown:withAdj(computeBreakdown(next.blocks, slH(day)), day.breakdownAdj) }); flash(`Applied: ${dt.name}`); };

  if(loading || !day) return (
    <div style={{ background:C.bg, minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", color:C.dim, fontFamily:"system-ui" }}>Loading your system…</div>
  );

  return (
    <div style={{ background:C.bg, minHeight:"100vh", fontFamily:FONT, color:C.ink, overflowX:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box; -webkit-tap-highlight-color:transparent;} input,textarea,select,button{font-family:inherit;}
        body{ -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale; text-rendering:optimizeLegibility; font-feature-settings:"cv11","ss01"; }
        button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible{ outline:2px solid ${C.teal}; outline-offset:2px; }
        input:focus, textarea:focus, select:focus{ border-color:${C.teal}88 !important; }
        ::placeholder{ color:${C.faint}; }
        .lo-view{ animation: lo-in .22s ease both; }
        @keyframes lo-in{ from{ opacity:0; transform:translateY(4px);} to{ opacity:1; transform:none;} }
        @media (prefers-reduced-motion: reduce){ *,*::before,*::after{ animation-duration:.001ms !important; transition-duration:.001ms !important; } }
        ::-webkit-scrollbar{width:8px;height:8px;} ::-webkit-scrollbar-thumb{background:${C.line};border-radius:4px;}
        button{ transition: background .15s ease, border-color .15s ease, color .15s ease, transform .06s ease; }
        button:active{ transform: scale(0.96); }
        .lo-scroll{ -webkit-overflow-scrolling:touch; }
        .lo-tabs{ scrollbar-width:none; -webkit-overflow-scrolling:touch; } .lo-tabs::-webkit-scrollbar{ display:none; }
        @keyframes lo-up{ from{ transform:translateY(100%);} to{ transform:translateY(0);} }
        @keyframes lo-fade{ from{ opacity:0;} to{ opacity:1;} }
        html,body{ overscroll-behavior-y:none; }
        @keyframes lo-pop{ from{ opacity:0; transform:translateX(-50%) translateY(8px) scale(.96);} to{ opacity:1; transform:translateX(-50%) translateY(0) scale(1);} }
      `}</style>

      <div style={{ borderBottom:`1px solid ${C.line}`, padding:isMobile?"14px 16px":"18px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, background:"rgba(11,12,16,.86)", backdropFilter:"blur(14px)", WebkitBackdropFilter:"blur(14px)", paddingTop:isMobile?"calc(12px + env(safe-area-inset-top))":18, zIndex:50, gap:10 }}>
        <div style={{ display:"flex", alignItems:"baseline", gap:12, minWidth:0 }}>
          <span style={{ display:"inline-flex", alignItems:"center", gap:SP.sm, ...DISPLAY, fontSize:isMobile?18:22, color:C.ink, lineHeight:1 }}><Logo/>Life OS</span>
          {!isMobile && <span style={{ fontSize:11, color:C.faint, letterSpacing:2, textTransform:"uppercase" }}>Plan · Track · Compound</span>}
        </div>
        <div style={{ display:"flex", gap:8, flexShrink:0 }}>
          {!isMobile && <button onClick={()=>setShowSync(true)} style={{ ...addBtn, width:"auto", padding:"7px 12px", fontSize:12 }}>☁ Sync</button>}
          {!isMobile && <button onClick={()=>setShowBackup(true)} style={{ ...addBtn, width:"auto", padding:"7px 12px", fontSize:12 }}>Backup</button>}
          <button onClick={()=>{ setDate(todayISO()); setTab("today"); }} style={{ ...addBtn, width:"auto", padding:"7px 14px", fontSize:12 }}>{isMobile?"Today":"Jump to Today"}</button>
        </div>
      </div>

      {showBackup && <BackupModal close={()=>setShowBackup(false)} flash={flash} />}
      {showSync && <CloudSyncModal close={()=>setShowSync(false)} flash={flash} />}

      {/* Dan, 29 Oct: "more like a real app". Phones get a fixed bottom tab bar with icons, the
          way every native app does it; the desktop keeps the row of tabs along the top. */}
      {!bottomNav && <div className="lo-tabs" style={{ display:"flex", gap:4, padding:"12px 24px 0", borderBottom:`1px solid ${C.line}`, overflowX:"auto" }}>
        {MAIN_TABS.map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{ padding:"10px 18px", cursor:"pointer", border:"none", background:"transparent",
            color:tab===k?C.ink:C.faint, fontWeight:600, fontSize:14, borderBottom:`2px solid ${tab===k?C.teal:"transparent"}`, marginBottom:-1, whiteSpace:"nowrap" }}>{l}</button>
        ))}
        {(()=>{ const onMore=MORE.some(m=>m[0]===tab); const cur=MORE.find(m=>m[0]===tab);
          return <button ref={moreRef} onClick={()=>setShowMore(s=>!s)} style={{ padding:"10px 18px", cursor:"pointer", border:"none", background:"transparent", color:onMore?C.ink:C.faint, fontWeight:600, fontSize:14, borderBottom:`2px solid ${onMore?C.teal:"transparent"}`, marginBottom:-1, whiteSpace:"nowrap" }}>{onMore?cur[1]:"More"} ▾</button>; })()}
      </div>}
      {showMore && !bottomNav && (
        <>
          <div onClick={()=>setShowMore(false)} style={{ position:"fixed", inset:0, zIndex:120 }}/>
          <div style={{ position:"fixed", top:(moreRef.current?moreRef.current.getBoundingClientRect().bottom+4:120), right:14, background:C.panel2, border:`1px solid ${C.line}`, borderRadius:10, padding:6, zIndex:121, minWidth:180, boxShadow:"0 8px 30px rgba(0,0,0,.6)" }}>
            {MORE.map(([k,l])=> <button key={k} onClick={()=>{ setTab(k); setShowMore(false); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"11px 12px", borderRadius:8, border:"none", background:tab===k?C.panel:"transparent", color:tab===k?C.ink:C.dim, cursor:"pointer", fontSize:14 }}>{l}</button>)}
          </div>
        </>
      )}
      {showMore && bottomNav && (
        <Sheet close={()=>setShowMore(false)} title="More">
          {MORE_MOBILE.map(([k,l])=> <button key={k} onClick={()=>{ setTab(k); setShowMore(false); }} style={{ display:"flex", alignItems:"center", gap:12, width:"100%", textAlign:"left", padding:"14px 12px", borderRadius:10, border:"none", background:tab===k?C.panel2:"transparent", color:tab===k?C.ink:C.dim, cursor:"pointer", fontSize:16 }}><TabIcon k={k} on={tab===k}/>{l}</button>)}
          <div style={{ height:1, background:C.line, margin:"8px 0" }}/>
          {[["sync","☁  Cloud sync",()=>setShowSync(true)],["backup","⬇  Backup & restore",()=>setShowBackup(true)]].map(([k,l,on])=>
            <button key={k} onClick={()=>{ setShowMore(false); on(); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"14px 12px", borderRadius:10, border:"none", background:"transparent", color:C.dim, cursor:"pointer", fontSize:16 }}>{l}</button>)}
        </Sheet>
      )}

      <div style={{ maxWidth:1180, margin:"0 auto", padding:isMobile?"16px 14px calc(96px + env(safe-area-inset-bottom))":bottomNav?"24px 24px calc(100px + env(safe-area-inset-bottom))":"24px" }}>
        <div key={tab} className="lo-view">
        {tab==="today" && <TodayView day={day} date={date} setDate={setDate} upd={upd} dayTypes={dayTypes} applyDayType={applyDayType} links={habitLinks} allDays={allDays} flash={flash} masterTodos={masterTodos} toggleMasterTodo={toggleMasterTodo} goTodos={()=>setTab("todo")} keyDates={keyDates} saveKeyDates={persistKeyDates} bad={badHabits} />}
        {tab==="plan" && <WeekPlanView date={date} setDate={setDate} setTab={setTab} allDays={allDays} ctx={dayCtx} moveBlock={moveBlockToDay} />}
        {tab==="todo" && <TodoListView todos={masterTodos} save={persistMasterTodos} flash={flash} />}
        {tab==="month" && <MonthView date={date} setDate={setDate} setTab={setTab} allDays={allDays} dayTypes={dayTypes} flash={flash} weekAnchorA={weekAnchorA} />}
        {tab==="habits" && <HabitsView allDays={allDays} links={habitLinks} saveLinks={persistHabitLinks} cfg={habitCfg} saveCfg={persistHabitCfg} bad={badHabits} saveBad={persistBadHabits} letter={letter} saveLetter={persistLetter} letters={letters} saveLetters={persistLetters} />}
        {tab==="trends" && <TrendsView allDays={allDays} links={habitLinks} cfg={habitCfg} />}
        {tab==="types" && <DayTypesView dayTypes={dayTypes} save={persistDayTypes} weekMap={weekMap} saveWeekMap={persistWeekMap} weekMapB={weekMapB} saveWeekMapB={persistWeekMapB} weekAnchorA={weekAnchorA} saveWeekAnchor={persistWeekAnchor} flash={flash} />}
        </div>
      </div>

      {bottomNav && (
        <nav aria-label="Main" style={{ position:"fixed", left:0, right:0, bottom:0, zIndex:90, display:"flex", padding:"6px 6px calc(6px + env(safe-area-inset-bottom))", background:"rgba(14,15,20,.88)", backdropFilter:"saturate(160%) blur(18px)", WebkitBackdropFilter:"saturate(160%) blur(18px)", borderTop:`1px solid ${C.line}` }}>
          {BOTTOM_TABS.map(([k,l])=>{ const on = k==="more" ? MORE_MOBILE.some(m=>m[0]===tab) : tab===k;
            return <button key={k} aria-current={on?"page":undefined} onClick={()=>{ buzz(5); if(k==="more") setShowMore(true); else setTab(k); }}
              style={{ flex:1, minWidth:0, minHeight:50, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:3, padding:"4px 0", border:"none", background:"transparent", color:on?C.ink:C.faint, fontSize:10.5, fontWeight:on?650:550, cursor:"pointer", letterSpacing:"0.01em" }}>
              <span style={{ display:"flex", alignItems:"center", justifyContent:"center", width:52, height:28, borderRadius:R.pill, background:on?`${C.teal}24`:"transparent", color:on?C.teal:C.faint, transition:"background .2s ease, color .2s ease" }}><TabIcon k={k} on={on}/></span>{l}</button>; })}
        </nav>
      )}
      {toast && <div style={{ position:"fixed", bottom:bottomNav?"calc(84px + env(safe-area-inset-bottom))":24, left:"50%", transform:"translateX(-50%)", background:C.ink, color:C.bg, padding:"11px 20px", borderRadius:R.pill, fontWeight:600, fontSize:14, zIndex:100, boxShadow:"0 8px 30px rgba(0,0,0,.5)", animation:"lo-pop .18s ease", whiteSpace:"nowrap" }}>{toast}</div>}
      {canUndo && <button onClick={undo} style={{ position:"fixed", bottom:bottomNav?"calc(84px + env(safe-area-inset-bottom))":24, left:isMobile?12:20, background:C.panel2, color:C.ink, border:`1px solid ${C.line}`, padding:"9px 16px", borderRadius:30, fontWeight:600, fontSize:13, zIndex:100, boxShadow:"0 8px 30px rgba(0,0,0,.5)", cursor:"pointer" }}>↶ Undo</button>}
    </div>
  );
}

// ============ BACKUP MODAL ============
function BackupModal({ close,flash }){
  const fileRef = useRef(null);
  const onFile = (e)=>{ const f=e.target.files&&e.target.files[0]; if(!f) return;
    importBackup(f,(n)=>{ if(n<0){ flash("Couldn't read that file"); return; }
      flash(`Restored ${n} items — reloading…`); setTimeout(()=>location.reload(),900); }); };
  return (
    <div onClick={close} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.6)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:C.panel, border:`1px solid ${C.line}`, borderRadius:14, padding:22, width:"100%", maxWidth:380 }}>
        <div style={{ fontFamily:DISPLAY.fontFamily, fontWeight:DISPLAY.fontWeight, letterSpacing:DISPLAY.letterSpacing, fontSize:22, color:C.ink, marginBottom:6 }}>Backup & Restore</div>
        <div style={{ fontSize:12, color:C.dim, lineHeight:1.6, marginBottom:18 }}>
          Your data lives only on this device. Export a backup file regularly and keep it somewhere safe (email it to yourself, save to cloud). You can restore it here or on a new phone.
        </div>
        <button onClick={()=>{ exportBackup(); flash("Backup downloaded"); }} style={{ ...addBtn, borderColor:C.green, color:C.green, marginBottom:10 }}>⬇  Export backup file</button>
        <button onClick={()=>fileRef.current&&fileRef.current.click()} style={{ ...addBtn, borderColor:C.blue, color:C.blue }}>⬆  Restore from a backup file</button>
        <input ref={fileRef} type="file" accept="application/json,.json" onChange={onFile} style={{ display:"none" }}/>
        <div style={{ fontSize:11, color:C.faint, marginTop:14, lineHeight:1.5 }}>Restoring merges the backup into this device and reloads the app.</div>
        <button onClick={close} style={{ ...addBtn, marginTop:16 }}>Close</button>
      </div>
    </div>
  );
}

// ============ CLOUD SYNC MODAL ============
// Supabase's own error strings are useless on a phone at 2am — say what to actually do.
function friendlyAuthError(msg,mode){
  const m=String(msg||"").toLowerCase();
  if(m.includes("invalid login credentials"))
    return mode==="in"
      ? "No account matches that email and password. If you haven't made one yet, tap Create account. If you have, check the password field wasn't autofilled with a saved password — clear it and type it out."
      : "Supabase rejected that. Check the email and try a password of at least 6 characters.";
  if(m.includes("already registered")||m.includes("already exists")) return "That email already has an account — tap Sign in instead.";
  if(m.includes("email not confirmed")) return "The account exists but isn't confirmed. In Supabase: Authentication → Sign In/Providers → Email → turn Confirm email off, then sign in.";
  if(m.includes("password should be")||m.includes("password is too short")) return "Password needs to be at least 6 characters.";
  if(m.includes("failed to fetch")||m.includes("networkerror")) return "Couldn't reach the project. Check the Project URL and that you're online.";
  if(m.includes("relation")&&m.includes("does not exist")) return "Signed in, but the lifeos_state table doesn't exist yet — run the SQL from step 2 of the setup guide.";
  if(m.includes("rate limit")||m.includes("too many")) return "Too many attempts — wait a minute and try again.";
  return msg;
}
function CloudSyncModal({ close,flash }){
  const cfg=syncCfg();
  const [url,setUrl]=useState(cfg?cfg.url:"");
  const [key,setKey]=useState(cfg?cfg.key:"");
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [session,setSession]=useState(null);
  const [busy,setBusy]=useState(false);
  const [msg,setMsg]=useState("");
  const connected=!!(cfg&&cfg.url&&cfg.key);

  useEffect(()=>{ (async()=>{ if(initSupabase()){ try{ const { data:{ session } }=await SB.auth.getSession(); setSession(session); }catch{} } })(); },[]);

  const connect=()=>{ if(!url.trim()||!key.trim()){ setMsg("Paste both the URL and the anon key."); return; }
    const clean=url.trim().replace(/\/+$/,"");   // a pasted trailing slash shouldn't matter
    setUrl(clean); setSyncCfg({ url:clean, key:key.trim().replace(/\s+/g,"") });
    initSupabase(); setMsg("Connected ✓ — now sign in or create an account below."); flash("Project connected"); };
  const auth=async(mode)=>{ if(!initSupabase()){ setMsg("Connect your project first."); return; }
    setBusy(true); setMsg("");
    try{ const fn = mode==="up" ? SB.auth.signUp({ email:email.trim(), password:pass }) : SB.auth.signInWithPassword({ email:email.trim(), password:pass });
      const { data, error }=await fn;
      if(error){ setMsg(friendlyAuthError(error.message,mode)); setBusy(false); return; }
      if(!data.session){ setMsg("Check your email to confirm, then sign in. (Or disable email confirmation in Supabase → Authentication → Sign In/Providers.)"); setBusy(false); return; }
      SBuser=data.session.user; setSession(data.session);
      const r=await pullState(); flash(r==="pulled"?"Synced from cloud":"Backed up to cloud");
      setTimeout(()=>location.reload(),700);
    }catch(e){ setMsg(friendlyAuthError(String(e&&e.message||e),mode)); setBusy(false); } };
  const reset=async()=>{ if(!initSupabase()){ setMsg("Connect your project first."); return; }
    if(!email.trim()){ setMsg("Put your email in first, then tap reset."); return; }
    setBusy(true);
    try{ const { error }=await SB.auth.resetPasswordForEmail(email.trim());
      setMsg(error ? friendlyAuthError(error.message,"in") : "Reset link sent — check that inbox. (Needs an email provider configured in Supabase; if nothing arrives, delete the user under Authentication → Users and create the account again.)");
    }catch(e){ setMsg(String(e&&e.message||e)); }
    setBusy(false); };
  const signOut=async()=>{ try{ await SB.auth.signOut(); }catch{} SBuser=null; setSession(null); flash("Signed out"); };
  const syncNow=async()=>{ setBusy(true); SBuser=session.user; const r=await pullState(); await pushState(); setBusy(false); flash(r==="pulled"?"Pulled latest + synced":"Synced ✓"); setTimeout(()=>location.reload(),500); };

  return (
    <div onClick={close} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.6)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:C.panel, border:`1px solid ${C.line}`, borderRadius:14, padding:22, width:"100%", maxWidth:420, maxHeight:"88vh", overflowY:"auto" }}>
        <div style={{ fontFamily:DISPLAY.fontFamily, fontWeight:DISPLAY.fontWeight, letterSpacing:DISPLAY.letterSpacing, fontSize:22, color:C.ink, marginBottom:6 }}>Cloud Sync</div>
        <div style={{ fontSize:12, color:C.dim, lineHeight:1.6, marginBottom:16 }}>
          Free auto-backup + sync across your phone and laptop, powered by Supabase. Set it up once (~10 min) — I gave you a step-by-step guide. Until you do, the app keeps working offline on this device.
        </div>

        {session ? (
          <>
            <div style={{ padding:14, background:C.panel2, borderRadius:10, marginBottom:14 }}>
              <div style={{ fontSize:12, color:syncErr()?C.red:C.green, fontWeight:600 }}>{syncErr()?"● Signed in — but the last save failed":"● Synced & backing up automatically"}</div>
              <div style={{ fontSize:12, color:C.dim, marginTop:4 }}>Signed in as {session.user.email}</div>
              <div style={{ fontSize:11, color:C.faint, marginTop:2 }}>Last sync: {localStorage.getItem("lifeos:lastSync")?fmt(localStorage.getItem("lifeos:lastSync").slice(0,10)):"—"}</div>
            </div>
            {syncErr() && <div style={{ padding:12, background:"rgba(224,82,74,.12)", border:`1px solid ${C.red}`, borderRadius:10, marginBottom:14, fontSize:12, color:C.ink, lineHeight:1.5 }}>
              <b style={{ color:C.red }}>Last save failed.</b> {friendlyAuthError(syncErr(),"in")}
            </div>}
            <button onClick={syncNow} disabled={busy} style={{ ...addBtn, borderColor:C.teal, color:C.teal, marginBottom:10 }}>{busy?"Syncing…":"↻ Sync now"}</button>
            <button onClick={signOut} style={{ ...addBtn, marginBottom:10 }}>Sign out</button>
          </>
        ) : (
          <>
            <Label>1 · Supabase Project URL</Label>
            <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://xxxx.supabase.co" style={{ ...inp, width:"100%", marginBottom:10 }}/>
            <Label>2 · Anon public key</Label>
            <input value={key} onChange={e=>setKey(e.target.value)} placeholder="eyJhbGci…" style={{ ...inp, width:"100%", marginBottom:10 }}/>
            <button onClick={connect} style={{ ...addBtn, borderColor:C.blue, color:C.blue, marginBottom:16 }}>{connected?"Update connection":"Connect project"}</button>

            <Label>3 · Your account</Label>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email" autoComplete="email" style={{ ...inp, width:"100%", marginBottom:8 }}/>
            <input value={pass} onChange={e=>setPass(e.target.value)} placeholder="password" type="password" autoComplete="current-password" style={{ ...inp, width:"100%", marginBottom:10 }}/>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>auth("up")} disabled={busy} style={{ ...addBtn, flex:1, borderColor:C.green, color:C.green }}>Create account</button>
              <button onClick={()=>auth("in")} disabled={busy} style={{ ...addBtn, flex:1, borderColor:C.teal, color:C.teal }}>Sign in</button>
            </div>
            <button onClick={reset} disabled={busy} style={{ ...addBtn, marginTop:8, fontSize:12 }}>Forgotten the password? Send a reset link</button>
            <div style={{ fontSize:11, color:C.faint, marginTop:10, lineHeight:1.5 }}>First device: <b>Create account</b>. Every device after that: <b>Sign in</b> — creating a second account gives you a second, empty copy.</div>
          </>
        )}
        {msg && <div style={{ fontSize:11, color:C.gold, marginTop:12, lineHeight:1.5 }}>{msg}</div>}
        <button onClick={close} style={{ ...addBtn, marginTop:16 }}>Close</button>
      </div>
    </div>
  );
}

// ============ VERTICAL TIMELINE (draw-to-plan canvas) ============
const DAY_START=6, DAY_END=24, PX_PER_HOUR=64;
// Dan, 2 Nov: "the dashed lines and other stuff makes it seem messy and crowded." Blocks are now a
// soft tint with a colour bar — no outlines, no grip marks — and short ones collapse to one line.
// Height is the real duration (min 16px) so a 15-minute block no longer spills onto the next one.
const MIN_BLOCK_H = 16;
const blockH = (b)=> Math.max(MIN_BLOCK_H, (b.e-b.t)*PX_PER_HOUR);
const TrashIcon = ({ size=14 })=> <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>;
const timeToY = (t)=> (t-DAY_START)*PX_PER_HOUR;
const yToTime = (y)=> Math.max(DAY_START, Math.min(DAY_END, DAY_START + y/PX_PER_HOUR));
const snap = (t)=> Math.round(t*4)/4;
const nowDec = ()=>{ const d=new Date(); return d.getHours()+d.getMinutes()/60; };
const PENS = [C.cyan, C.gold, C.pink, C.ink];
// quick-pick labels — realistically a block is only ever a few things, drawn from your schedule
// quick-pick labels for the editor: the things a non-school block usually is (the timetable
// templates are lessons only since 29 Oct, so they no longer make a useful list)
const QUICK_LABELS = ["Interview problems — out loud","A-level homework","Gym A (upper)","Gym B (legs heavier)","Gym skills (no legs)",
  "Football training","Football match","6-a-side · Tom","Dinner","Travel","Library","Free time","Wind-down · phone out of the room"];

// ----- label memory: auto-category, usual length, and his real most-used titles -----
// Dan, 28 Nov: "when I put something in to label it, it should automatically categorise what it is
// for me, just categorise my most common titles." Learned from every saved day on the device: each
// title remembers the category he gave it (a bare "Other" only counts when nothing better exists)
// and its usual length. Unknown titles fall back to keyword rules. A category he taps himself on a
// block (catSet) is never overridden.
const normLabel = (s)=> String(s||"").toLowerCase().replace(/[·:+—–\-()]/g," ").replace(/\d+\s*m\b/g," ").replace(/\s+/g," ").trim();
const CAT_RULES = [
  [/\b(sleep|bed|nap|wind ?down)\b/, "Sleep"],
  [/\b(gym|lift|weights|pool|sauna|handstand|front lever|stretch|mobility|hevy|push|pull|legs|upper|lower)\b/, "Gym"],
  [/\b(football|swim|run|running|basketball|volleyball|tennis|cricket|rugby|cycle|bike|match|training|5 a side|6 a side|park ?run|hike|climb)\b/, "Sport"],
  [/\b(tutor|tutoring|tuition|dm|lesson prep|client|invoice|work|job|shift|ads|charity)\b/, "Work"],
  [/\b(revis|revision|homework|hw|library|study|past paper|paper|esat|tmua|interview|mock|maths|physics|economics|further|f maths|notes|flashcards|anki|objective|reading|essay|problems)/, "Revision"],
  [/\b(form|registration|assembly|period|class|school)\b/, "School"],
  [/\b(friends|party|pub|cinema|dinner with|date|social|game night|england game|birthday|hang|call with|pizza)\b/, "Social"],
  [/\b(dofe|driving|open day|work experience|volunteer|trip|appointment|dentist|doctor|haircut|shopping)\b/, "Activity"],
];
let _labelMemo = { at:0, stats:null };
function labelStats(){
  if(_labelMemo.stats && Date.now()-_labelMemo.at<20000) return _labelMemo.stats;
  const by = {};   // norm -> { label, n, cats:{}, durs:[], last }
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||!k.startsWith("lifeos:day:")) continue;
    let d; try{ d=JSON.parse(localStorage.getItem(k)); }catch{ continue; } const date=k.slice(11);
    for(const b of (d&&d.blocks)||[]){ const l=String(b.label||"").trim(); const nl=normLabel(l); if(!nl || ["new","same","untitled"].includes(nl)) continue;
      const s=by[nl]||(by[nl]={ label:l, n:0, cats:{}, durs:[], last:"" }); s.n++; if(date>=s.last){ s.last=date; s.label=l; }
      if(b.cat) s.cats[b.cat]=(s.cats[b.cat]||0)+1; if(b.e>b.t) s.durs.push(b.e-b.t); } } }catch{}
  for(const nl in by){ const s=by[nl]; const ranked=Object.entries(s.cats).sort((a,b)=>b[1]-a[1]);
    s.cat=(ranked.find(([c])=>c!=="Other")||ranked[0]||[null])[0];
    const ds=[...s.durs].sort((a,b)=>a-b); s.dur=ds.length?snap(ds[Math.floor(ds.length/2)]):null; }
  _labelMemo={ at:Date.now(), stats:by }; return by;
}
function guessCat(label){
  const nl=normLabel(label); if(!nl) return null; const st=labelStats();
  if(st[nl]&&st[nl].cat&&st[nl].cat!=="Other") return st[nl].cat;
  for(const [re,c] of CAT_RULES) if(re.test(nl)) return c;
  // same first word as something he's labelled before ("Swim 300 m" → his other swims)
  const w=nl.split(" ")[0]; if(w.length>=3){ const tally={}; for(const k in st){ if(k.split(" ")[0]===w&&st[k].cat&&st[k].cat!=="Other") tally[st[k].cat]=(tally[st[k].cat]||0)+st[k].n; }
    const top=Object.entries(tally).sort((a,b)=>b[1]-a[1])[0]; if(top) return top[0]; }
  return null;
}
// suggestions for the label field: his own titles (minus timetabled lessons), ranked by how often
// and how recently he uses them, filtered by what he has typed so far
function labelSuggestions(typed){
  const st=labelStats(); const q=normLabel(typed); const today=todayISO();
  const ago=(d)=>{ const ms=Date.parse(today)-Date.parse(d); return isNaN(ms)?999:ms/864e5; };
  let rows=Object.entries(st).filter(([,s])=>s.cat!=="School").map(([nl,s])=>({ nl, label:s.label, cat:s.cat, dur:s.dur, score:s.n*(ago(s.last)<30?2:1)/(1+ago(s.last)/60) }));
  for(const l of QUICK_LABELS){ const nl=normLabel(l); if(!st[nl]) rows.push({ nl, label:l, cat:guessCat(l), dur:null, score:0.01 }); }
  if(q) rows=rows.filter(r=>r.nl!==q && r.nl.includes(q)).sort((a,b)=>(b.nl.startsWith(q)-a.nl.startsWith(q))||(b.score-a.score));
  else rows.sort((a,b)=>b.score-a.score);
  return rows.slice(0,12);
}

// snap a freehand stroke to a clean straight line or rectangle (shape-builder)
function _bounds(P){ let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity; for(const p of P){ a=Math.min(a,p.x); b=Math.min(b,p.y); c=Math.max(c,p.x); d=Math.max(d,p.y); } return {x:a,y:b,w:c-a,h:d-b}; }
function _perim(P){ let s=0; for(let i=1;i<P.length;i++) s+=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y); return s; }
function _lineDist(p,a,b){ const dx=b.x-a.x, dy=b.y-a.y; const L=Math.hypot(dx,dy)||1; return Math.abs((p.x-a.x)*dy-(p.y-a.y)*dx)/L; }
function snapStroke(pts,w,held){
  if(pts.length<3 || !w) return pts;
  const P=pts.map(p=>({x:p.x*w,y:p.y})); const a=P[0], b=P[P.length-1];
  const len=Math.hypot(b.x-a.x,b.y-a.y); let maxDev=0; for(const p of P){ const dv=_lineDist(p,a,b); if(dv>maxDev)maxDev=dv; }
  const bb=_bounds(P); const closed = Math.hypot(b.x-a.x,b.y-a.y) < 0.30*_perim(P);
  if(len>28 && (held || maxDev<14)) return [a,b].map(q=>({x:q.x/w,y:q.y}));               // straight line
  if(closed && bb.w>26 && bb.h>26){ const r=[[bb.x,bb.y],[bb.x+bb.w,bb.y],[bb.x+bb.w,bb.y+bb.h],[bb.x,bb.y+bb.h],[bb.x,bb.y]]; return r.map(([x,y])=>({x:x/w,y})); } // rectangle
  return pts;
}

// Overlapping blocks sit side by side, the way a real calendar lays them out, instead of
// stacking on top of each other. Greedy columns within each cluster of overlaps.
function layoutColumns(blocks){
  const out={}; const sorted=[...blocks].sort((a,b)=>a.t-b.t||b.e-a.e);
  let cluster=[], clusterEnd=-1;
  const flush=()=>{ const cols=[]; for(const b of cluster){ let c=cols.findIndex(end=>end<=b.t+1e-6); if(c<0){ c=cols.length; cols.push(0); } cols[c]=b.e; out[b.id]={ col:c }; }
    for(const b of cluster) out[b.id].n=cols.length; cluster=[]; };
  for(const b of sorted){ if(cluster.length && b.t>=clusterEnd-1e-6){ flush(); clusterEnd=-1; } cluster.push(b); clusterEnd=Math.max(clusterEnd,b.e); }
  if(cluster.length) flush();
  return out;
}
const durLabel = (d)=>{ const m=Math.round(d*60); const H=Math.floor(m/60), M=m%60; return H?(M?`${H}h ${M}m`:`${H}h`):`${M}m`; };
const DURATIONS = [[0.5,"30m"],[1,"1h"],[1.5,"1½h"],[2,"2h"],[3,"3h"]];

// Dan, 28 Nov: "make it easier to increase or decrease the size of my blocks, it's super jarring
// and often takes many attempts. Make it cleaner." The invisible 9–14px edge strips are gone on
// touch. Now it works like the iPhone calendar: HOLD a block (or tap it) to select it, and two
// round handles appear on its right edge (top and bottom) with big hit areas, which resize straight away
// without fighting the scroll. While selected, the body drags at once too. The block follows your
// finger smoothly and only snaps to 15 minutes when you let go, so it is saved once, not every step,
// and overlapping blocks no longer reshuffle mid-drag. Tap empty space to deselect.
// Dan, 29 Oct: "make the boxes and stuff easier to move about... more like a real app."
// Touch now works like a native calendar: a finger on a block scrolls the day as normal;
// HOLD it (~¼ s, you feel a tick) to pick it up, then drag. Drag near the top or bottom edge
// and the day scrolls with you. The grips on a block's top and bottom edges resize it straight
// away. A quick sideways swipe still marks it skipped. Mouse drags move immediately.
function Timeline({ blocks,onChange,isToday=false,isPast=false,sketch,onSketch,onDeleteId }){
  const railRef = useRef(null);
  const scrollRef = useRef(null);
  const dragRef = useRef(null);      // moving / resizing / wiping an existing block
  const strokeRef = useRef(null);    // current freehand stroke
  const suppressRef = useRef(false); // swallow the click that follows a drag
  const autoRef = useRef(0);         // edge auto-scroll animation frame
  // Phones fire a fake mousedown/click after a touch ends. Without this the "mouse" restarted the
  // gesture and undid the touch's (hold → select, tap → create twice, a resize that didn't stick).
  const touchAt = useRef(0);
  const ghost = (e)=>{ if(e.touches){ touchAt.current=Date.now(); return false; } return Date.now()-touchAt.current<900; };
  const isMobile = useIsMobile();
  const [, force] = useState(0); const rerender = ()=> force(n=>n+1);
  const [editing,setEditing] = useState(null);
  const [selected,setSelected] = useState(null);   // the block showing resize handles
  const [fresh,setFresh] = useState(null);         // a block just made by tapping the grid (one-tap suggestions fill it)
  const [pen,setPen] = useState(false);
  const [penColor,setPenColor] = useState(PENS[0]);
  const [now,setNow] = useState(nowDec());
  const [railW,setRailW] = useState(1);
  const hours=[]; for(let h=DAY_START;h<=DAY_END;h++) hours.push(h);
  const height=(DAY_END-DAY_START)*PX_PER_HOUR;
  const canSketch = !!onSketch;
  const strokes = sketch||[];
  const cols = useMemo(()=>layoutColumns(blocks),[blocks]);

  useEffect(()=>{ if(!isToday) return; const id=setInterval(()=>setNow(nowDec()),60000); return ()=>clearInterval(id); },[isToday]);
  useEffect(()=>{ const m=()=>setRailW(railRef.current?railRef.current.clientWidth:1); m(); window.addEventListener("resize",m); return ()=>window.removeEventListener("resize",m); },[]);
  useEffect(()=>{ if(scrollRef.current){ scrollRef.current.scrollTop = timeToY(isToday ? Math.max(DAY_START, nowDec()-1.5) : 7.5); } },[]); // open near the relevant time
  useEffect(()=>()=>cancelAnimationFrame(autoRef.current),[]);
  // Dan, 28 Nov (2nd pass): "it only goes 15 mins per attempt." On iPhone the old drag switched the
  // scroll box to overflow:hidden mid-gesture, and Safari answers that by cancelling the touch — so a
  // resize stopped dead after its first step. The box now never changes; instead this listener, there
  // from page load (iOS only honours preventDefault from a non-passive listener that existed when the
  // finger landed), stops the scroll while a block is held. Handles use pointer capture on top.
  useEffect(()=>{ const stop=(e)=>{ const d=dragRef.current; if(d&&d.lifted&&e.cancelable) e.preventDefault(); };
    window.addEventListener("touchmove",stop,{ passive:false }); return ()=>window.removeEventListener("touchmove",stop); },[]);

  const updBlock=(id,patch)=> onChange(prev=>prev.map(b=>b.id===id?{...b,...patch}:b));
  const delBlock=(id)=>{ if(onDeleteId) onDeleteId(id); else onChange(prev=>prev.filter(b=>b.id!==id)); setEditing(null); };
  const dupBlock=(b)=>{ const id=Date.now(); const dur=b.e-b.t; const t=Math.min(DAY_END-dur,b.e);
    const { seed, sig, ...rest }=b; onChange(prev=>[...prev,{ ...rest, id, t, e:t+dur, status:undefined }]); setEditing(id); buzz(); };
  const elapsed=(b)=> isPast || (isToday && b.e<=now);
  const effState=(b)=> b.status==="missed" ? "missed" : (elapsed(b) ? "done" : "plan");
  const pathD=(pts)=> pts.map((p,i)=> (i?"L":"M")+(p.x*railW).toFixed(1)+" "+p.y.toFixed(1)).join(" ");

  // where the finger is, as a snapped time — read against the rail's live position, so it stays
  // right while the day auto-scrolls underneath
  // The block follows the finger smoothly (d.pt/d.pe, unsnapped); only the time label snaps, with a
  // light tick each 15 min. Nothing is saved until the finger lifts — see commitDrag.
  const placeFromPointer=(d)=>{ const rail=railRef.current; if(!rail) return;
    const y=d.y-rail.getBoundingClientRect().top; const dur=d.oE-d.oT; let key;
    if(d.mode==="move"){ const nt=Math.max(DAY_START,Math.min(DAY_END-dur,yToTime(y-d.grab))); d.pt=nt; d.pe=nt+dur; key=snap(nt); }
    else if(d.mode==="resize-b"){ d.pe=Math.max(d.oT+0.25,Math.min(DAY_END,yToTime(y-d.grab))); key=snap(d.pe); }   // grab = finger's offset from the edge, so it never jumps
    else { d.pt=Math.max(DAY_START,Math.min(d.oE-0.25,yToTime(y-d.grab))); key=snap(d.pt); }
    if(key!==d.last){ if(d.touch && d.last!=null) buzz(3); d.last=key; }
    d.started=true; rerender(); };
  const snapped=(d)=>{ const dur=d.oE-d.oT;
    if(d.mode==="move"){ const t=Math.max(DAY_START,Math.min(DAY_END-dur,snap(d.pt))); return { t, e:t+dur }; }
    if(d.mode==="resize-b") return { t:d.oT, e:Math.max(d.oT+0.25,Math.min(DAY_END,snap(d.pe))) };
    return { t:Math.max(DAY_START,Math.min(d.oE-0.25,snap(d.pt))), e:d.oE }; };
  const commitDrag=(d)=>{ if(!d.started) return; const v=snapped(d); if(v.t!==d.oT||v.e!==d.oE) updBlock(d.id,v); };
  const autoScroll=()=>{ const d=dragRef.current; if(!d||!d.lifted||d.axis!=="v"){ autoRef.current=0; return; }
    const sc=scrollRef.current, inBox=isMobile&&sc; const r=inBox?sc.getBoundingClientRect():{ top:0, bottom:window.innerHeight };
    const edge=56, sp=(dist)=>Math.ceil((edge-dist)/5);
    let step=0; if(d.y<r.top+edge) step=-sp(d.y-r.top); else if(d.y>r.bottom-edge) step=sp(r.bottom-d.y);
    if(step){ if(inBox) sc.scrollTop+=step; else window.scrollBy(0,step); placeFromPointer(d); }
    autoRef.current=requestAnimationFrame(autoScroll); };

  const startBlock=(e,blk,forced)=>{ e.stopPropagation(); if(pen||ghost(e)) return;
    suppressRef.current=false;   // a touch drag fires no click, so a stale flag would eat the next tap
    const touch=!!e.touches; const p=touch?e.touches[0]:e; if(!touch && e.button) return;
    const rail=railRef.current.getBoundingClientRect();
    // Handles resize. A finger on the block body never resizes (that's what made it fiddly).
    // A mouse still gets a thin edge zone on blocks tall enough to have one.
    const bt=rail.top+timeToY(blk.t), bh=blockH(blk), off=p.clientY-bt; let mode="move";
    if(forced==="resize-t"||forced==="resize-b") mode=forced;
    else if(!touch && bh>=34){ if(off>=bh-7) mode="resize-b"; else if(bh>=48 && off<=5) mode="resize-t"; }
    const sel=selected===blk.id;
    const instant=mode!=="move" || !touch || sel;          // selected blocks drag without a hold
    const d={ id:blk.id, mode, touch, sx:p.clientX, sy:p.clientY, y:p.clientY, oT:blk.t, oE:blk.e, oStatus:blk.status, pt:blk.t, pe:blk.e,
      grab:p.clientY-rail.top-timeToY(mode==="resize-b"?blk.e:blk.t), axis:(mode!=="move"||(touch&&sel))?"v":null, lifted:instant, sel, dx:0, moved:false, last:null, started:false };
    dragRef.current=d;
    if(d.lifted && mode!=="move" && touch) buzz(8);
    // Once the browser takes a touch over as a scroll it may stop sending us touchmove/touchend
    // at all — so a pending hold is cancelled the moment anything scrolls, or it would grab the
    // block mid-scroll.
    const scrollPos=()=>{ const sc=scrollRef.current; return (sc?sc.scrollTop:0)+window.scrollY; };
    const s0=scrollPos();
    const onScroll=()=>{ if(!d.lifted) end(); };
    if(touch && mode==="move" && !sel){
      scrollRef.current && scrollRef.current.addEventListener("scroll",onScroll,{ passive:true }); window.addEventListener("scroll",onScroll,{ passive:true });
      d.timer=setTimeout(()=>{ if(dragRef.current!==d || d.axis) return; if(Math.abs(scrollPos()-s0)>2){ end(); return; }
        d.lifted=true; d.axis="v"; setSelected(blk.id); buzz(14); rerender(); autoRef.current=requestAnimationFrame(autoScroll); }, 260);
    }
    else if(d.axis==="v") autoRef.current=requestAnimationFrame(autoScroll);
    const move=(ev)=>{ const q=ev.touches?ev.touches[0]:ev; const dx=q.clientX-d.sx, dy=q.clientY-d.sy; d.y=q.clientY;
      if(!d.lifted){                                     // a finger that hasn't been held yet
        if(Math.hypot(dx,dy)<9) return;
        clearTimeout(d.timer);
        if(Math.abs(dx)>Math.abs(dy)*1.3){ d.lifted=true; d.axis="h"; }   // sideways = swipe to skip
        else { end(); return; }                                          // up/down = it's a scroll
      }
      if(!d.moved && d.axis && Math.hypot(dx,dy)<6) return;   // a wobbly tap isn't a drag
      if(!d.axis){ if(Math.hypot(dx,dy)<7) return; d.axis=Math.abs(dx)>Math.abs(dy)?"h":"v"; if(d.axis==="v") autoRef.current=requestAnimationFrame(autoScroll); }
      d.moved=true; if(ev.cancelable) ev.preventDefault();
      if(d.axis==="h" && d.mode==="move"){ d.dx=dx; rerender(); return; }
      placeFromPointer(d); };
    const end=()=>{ clearTimeout(d.timer); cancelAnimationFrame(autoRef.current); autoRef.current=0;
      scrollRef.current && scrollRef.current.removeEventListener("scroll",onScroll); window.removeEventListener("scroll",onScroll);
      window.removeEventListener("mousemove",move); window.removeEventListener("touchmove",move); window.removeEventListener("mouseup",up); window.removeEventListener("touchend",up); window.removeEventListener("touchcancel",up);
      if(dragRef.current===d) dragRef.current=null; rerender(); };
    const up=(ev)=>{ if(d.touch) touchAt.current=Date.now();
      if(d.touch && d.lifted && ev && ev.cancelable) ev.preventDefault();   // no fake click landing on the sheet we're about to open
      if(d.axis==="h" && Math.abs(d.dx)>70){ updBlock(d.id,{status: d.oStatus==="missed"?undefined:"missed"}); buzz(10); }
      if(d.axis==="v" && d.moved){ commitDrag(d); if(!d.touch) setSelected(d.id); }
      if(d.moved) suppressRef.current=true;
      else if(d.touch && d.lifted){ suppressRef.current=true; if(d.sel||d.mode!=="move") setEditing(d.id); }   // held and let go = selected (handles show); tap a selected block = open it
      end(); };
    window.addEventListener("mousemove",move); window.addEventListener("touchmove",move,{passive:false}); window.addEventListener("mouseup",up); window.addEventListener("touchend",up); window.addEventListener("touchcancel",up);
  };

  // ----- resize from a handle: pointer events + capture, so the finger can wander anywhere and the
  // browser can't steal the gesture. Stays live until the finger lifts, however far it goes.
  const startResize=(e,blk,mode)=>{ e.stopPropagation(); if(pen || (e.pointerType==="mouse" && e.button)) return;
    if(e.cancelable) e.preventDefault();        // no compat mousedown, no text selection
    const el=e.currentTarget; try{ el.setPointerCapture(e.pointerId); }catch{}
    const touch=e.pointerType!=="mouse"; const rail=railRef.current.getBoundingClientRect();
    const d={ id:blk.id, mode, touch, sx:e.clientX, sy:e.clientY, y:e.clientY, oT:blk.t, oE:blk.e, oStatus:blk.status, pt:blk.t, pe:blk.e,
      grab:e.clientY-rail.top-timeToY(mode==="resize-b"?blk.e:blk.t), axis:"v", lifted:true, sel:true, dx:0, moved:false, last:null, started:false };
    dragRef.current=d; if(touch) buzz(8); autoRef.current=requestAnimationFrame(autoScroll); rerender();
    let done=false;
    const move=(ev)=>{ if(ev.pointerId!==e.pointerId) return; d.y=ev.clientY; if(!d.moved && Math.abs(ev.clientY-d.sy)<3) return; d.moved=true; placeFromPointer(d); };
    const fin=(ev)=>{ if(done || (ev && ev.pointerId!==e.pointerId)) return; done=true;
      window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",fin); window.removeEventListener("pointercancel",fin);
      cancelAnimationFrame(autoRef.current); autoRef.current=0;
      if(d.moved){ commitDrag(d); buzz(6); } touchAt.current=Date.now(); suppressRef.current=d.moved;
      if(dragRef.current===d) dragRef.current=null; rerender(); };
    window.addEventListener("pointermove",move); window.addEventListener("pointerup",fin); window.addEventListener("pointercancel",fin);
  };
  const nudge=(b,dt)=>{ const e2=Math.max(b.t+0.25,Math.min(DAY_END,snap(b.e+dt))); if(e2!==b.e){ updBlock(b.id,{ e:e2 }); buzz(5); } };

  // ----- tap empty space to add a block (no drag, so the page never scrolls out from under you) -----
  const startCreate=(e)=>{ if(pen||ghost(e)) return; if(e.target!==railRef.current) return;
    const rect=railRef.current.getBoundingClientRect(); const p=e.touches?e.touches[0]:e;
    const sx=p.clientX, sy=p.clientY; let moved=false;
    const move=(ev)=>{ const q=ev.touches?ev.touches[0]:ev; if(Math.hypot(q.clientX-sx,q.clientY-sy)>8) moved=true; };
    const up=(ev)=>{ window.removeEventListener("mousemove",move); window.removeEventListener("touchmove",move); window.removeEventListener("mouseup",up); window.removeEventListener("touchend",up);
      if(moved) return;
      if(ev && ev.type==="touchend" && ev.cancelable) ev.preventDefault();   // no ghost click onto the sheet that's about to open                              // it was a scroll, not a tap — leave it alone
      if(selected!=null){ setSelected(null); return; }   // first tap off a selected block just deselects
      let t=snap(Math.floor(yToTime(sy-rect.top)*2)/2); const dur=1; t=Math.min(DAY_END-dur,t); const id=Date.now();
      onChange(prev=>[...prev,{ id,t,e:t+dur,label:"",cat:"Other" }]); setFresh(id); setEditing(id); buzz(); rerender(); };
    window.addEventListener("mousemove",move); window.addEventListener("touchmove",move); window.addEventListener("mouseup",up); window.addEventListener("touchend",up,{ passive:false });
  };

  // ----- freehand pencil layer -----
  const startStroke=(e)=>{ if(!pen) return; e.stopPropagation();
    const rect=railRef.current.getBoundingClientRect(); const W=rect.width;
    const pt=(ev)=>{ const q=ev.touches?ev.touches[0]:ev; return { x:(q.clientX-rect.left)/W, y:Math.max(0,Math.min(height,q.clientY-rect.top)) }; };
    const p0=pt(e); strokeRef.current={ color:penColor, w:2.5, pts:[p0], lastT:performance.now(), lastP:p0 }; rerender();
    const move=(ev)=>{ if(ev.cancelable&&ev.touches) ev.preventDefault(); const s=strokeRef.current; const np=pt(ev); s.pts.push(np);
      if(Math.hypot((np.x-s.lastP.x)*W, np.y-s.lastP.y)>3){ s.lastT=performance.now(); s.lastP=np; } rerender(); };
    const up=()=>{ const s=strokeRef.current; strokeRef.current=null;
      if(s&&s.pts.length>1){ const held=(performance.now()-s.lastT)>300 && s.pts.length>4; s.pts=snapStroke(s.pts,W,held); onSketch([...(sketch||[]),s]); } rerender();
      window.removeEventListener("mousemove",move); window.removeEventListener("touchmove",move); window.removeEventListener("mouseup",up); window.removeEventListener("touchend",up); };
    window.addEventListener("mousemove",move); window.addEventListener("touchmove",move,{passive:false}); window.addEventListener("mouseup",up); window.addEventListener("touchend",up);
  };

  const dd=dragRef.current;
  const inner=Math.max(1,railW-12);
  return (
    <div>
      {canSketch && (
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12, flexWrap:"wrap" }}>
          <button onClick={()=>setPen(p=>!p)} style={{ ...addBtn, width:"auto", padding:"6px 12px", borderColor:pen?C.cyan:C.line, color:pen?C.cyan:C.dim }}>{pen?"✏️ Sketching — tap to stop":"✏️ Sketch"}</button>
          {pen && PENS.map(c=> <button key={c} onClick={()=>setPenColor(c)} style={{ width:24,height:24,borderRadius:"50%",background:c,border:penColor===c?"2px solid #fff":`2px solid ${C.line}`,cursor:"pointer",padding:0 }}/>)}
          {pen && <button onClick={()=>onSketch(strokes.slice(0,-1))} style={{ ...addBtn, width:"auto", padding:"6px 10px" }}>Undo</button>}
          {pen && <button onClick={()=>onSketch([])} style={{ ...addBtn, width:"auto", padding:"6px 10px", borderColor:C.red, color:C.red }}>Clear</button>}
        </div>
      )}
      <div ref={scrollRef} className="lo-scroll" style={{ position:"relative", ...(isMobile?{ maxHeight:"64vh", overflowY:"auto", overflowX:"hidden", overscrollBehavior:"contain" }:{}) }}>
      <div style={{ display:"flex", position:"relative" }}>
        <div style={{ width:46, position:"relative", height, flexShrink:0 }}>
          {hours.map(h=> <div key={h} style={{ position:"absolute", top:timeToY(h)-7, right:8, fontSize:10, color:C.faint, fontVariantNumeric:"tabular-nums" }}>{hhmm(h)}</div>)}
        </div>
        <div ref={railRef} onMouseDown={startCreate} onTouchStart={startCreate}
          style={{ flex:1, position:"relative", height, borderLeft:`1px solid ${C.line}`, cursor:pen?"crosshair":"copy", touchAction:pen?"none":"pan-y" }}>
          {hours.map(h=> <div key={h} style={{ position:"absolute", top:timeToY(h), left:0, right:0, height:1, background:C.line, opacity:0.5, pointerEvents:"none" }}/>)}

          {blocks.map(b=>{ const mine=dd&&dd.id===b.id; const live=mine&&dd.axis==="v"&&dd.started;
            const pv=live?{ t:dd.pt, e:dd.pe }:b; const lbl=live?snapped(dd):b;
            const top=timeToY(pv.t); const h=blockH(pv); const col=CATS[b.cat]||C.dim;
            const st=effState(b); const dx=(mine&&dd.axis==="h")?dd.dx:0; const sel=selected===b.id;
            const lifted=mine&&dd.lifted&&dd.axis!=="h"; const missed=st==="missed", plan=st==="plan";
            const lay=cols[b.id]||{ col:0, n:1 }; const w=inner/lay.n;
            const compact=h<34 && !lifted;                       // one line: label + start time
            const stop=(e)=>e.stopPropagation();
            return (
              <div key={b.id} onMouseDown={(e)=>startBlock(e,b,"move")} onTouchStart={(e)=>startBlock(e,b,"move")}
                onContextMenu={(e)=>e.preventDefault()}
                onClick={(e)=>{ e.stopPropagation(); if(suppressRef.current){ suppressRef.current=false; return; } setSelected(b.id); setEditing(editing===b.id?null:b.id); }}
                style={{ position:"absolute", top:top+1, left:6+lay.col*w, width:w-(lay.n>1?4:0), height:h-2,
                  transform:`translateX(${dx}px) scale(${lifted?1.02:1})`, transformOrigin:"center",
                  background: `linear-gradient(${lifted?col+"44":plan?col+"17":col+"2A"},${lifted?col+"44":plan?col+"17":col+"2A"}) ${C.panel}`, borderLeft:`3px solid ${col}`,   // solid, so hour lines don't show through
                  borderRadius:8, padding:compact?"0 30px 0 9px":"6px 34px 6px 10px", display:compact?"flex":"block", alignItems:"center",
                  cursor:lifted?"grabbing":"grab", overflow:"hidden", touchAction:(lifted||sel)?"none":"pan-y",
                  outline: sel&&!missed?`1.5px solid ${col}`:"none", outlineOffset:-1,
                  userSelect:"none", WebkitUserSelect:"none", WebkitTouchCallout:"none",
                  boxShadow: lifted?"0 12px 30px rgba(0,0,0,.6)":"none",
                  opacity: missed? 0.35 : (1 - Math.min(0.65, Math.abs(dx)/170)), transition: live?"box-shadow .12s":(dx||lifted)?"box-shadow .12s, transform .12s":"top .14s ease-out, height .14s ease-out, opacity .15s, transform .15s, box-shadow .15s", zIndex:lifted?30:sel?20:5 }}>
                <div style={{ display:"flex", alignItems:"baseline", gap:7, minWidth:0, width:"100%" }}>
                  <span style={{ fontSize:compact?12.5:lay.n>2?12.5:14.5, fontWeight:650, color:missed?C.faint:C.ink, textDecoration:missed?"line-through":"none", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", minWidth:0 }}>{b.label||<span style={{ color:C.faint, fontWeight:500 }}>Untitled</span>}</span>
                  {isPlanned(b) && <span title="From the Sunday plan" style={{ fontSize:9, color:C.teal, opacity:0.8, flexShrink:0 }}>✦</span>}
                  {compact && <span style={{ marginLeft:"auto", fontSize:10.5, color:C.dim, fontVariantNumeric:"tabular-nums", flexShrink:0 }}>{hhmm(b.t)}</span>}
                </div>
                {!compact && <div style={{ fontSize:11, color:lifted?C.ink:C.dim, marginTop:2, fontWeight:lifted?700:400, fontVariantNumeric:"tabular-nums" }}>{hhmm(lbl.t)}–{hhmm(lbl.e)}{live?` · ${durLabel(lbl.e-lbl.t)}`:""}{missed?" · skipped":""}</div>}
                {b.note && h>=76 && !lifted && <div style={{ fontSize:11.5, color:missed?C.faint:C.dim, marginTop:5, lineHeight:1.35, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:Math.max(1,Math.floor((h-58)/16)), WebkitBoxOrient:"vertical", whiteSpace:"normal" }}>{b.note}</div>}
                {/* one tap → bin (Dan, 2 Nov: "reintroduce the one click trash button"). Undo + the bin restore it. */}
                {!lifted && !sel && <button aria-label="Delete block" onMouseDown={stop} onTouchStart={stop} onClick={(e)=>{ e.stopPropagation(); buzz(); delBlock(b.id); }}
                  style={{ position:"absolute", top:compact?"50%":4, right:4, transform:compact?"translateY(-50%)":"none", width:compact?22:26, height:compact?22:26, borderRadius:7, border:"none", background:"transparent", color:C.faint, cursor:"pointer", padding:0, display:"flex", alignItems:"center", justifyContent:"center", opacity:0.75 }}>
                  <TrashIcon size={compact?12:14}/>
                </button>}
              </div>
            );
          })}

          {/* resize handles for the selected block. Each is a strip the full width of the block
              straddling its edge (up to 22px inside, 22px outside), so a thumb anywhere near the edge
              catches it; the pill in the middle is just the visual. Below it, −15 / +15 for exact
              changes without dragging at all. */}
          {(()=>{ const b=blocks.find(x=>x.id===selected); if(!b||pen||b.status==="missed") return null;
            const live=dd&&dd.id===b.id&&dd.axis==="v"&&dd.started; const pv=live?{ t:dd.pt, e:dd.pe }:b; const lbl=live?snapped(dd):b;
            const lay=cols[b.id]||{ col:0, n:1 }; const w=inner/lay.n; const left=6+lay.col*w, bw=w-(lay.n>1?4:0);
            const col=CATS[b.cat]||C.dim; const top=timeToY(pv.t), bh=blockH(pv), bot=top+bh;
            const inside=Math.max(6,Math.min(22,bh/3)), out=22;
            const H=(mode)=>{ const isTop=mode==="resize-t"; const y=isTop?top-out:bot-inside;
              return <div key={mode} aria-label={isTop?"Drag to change the start":"Drag to change the end"}
                onPointerDown={(e)=>startResize(e,b,mode)} onClick={(e)=>e.stopPropagation()} onContextMenu={(e)=>e.preventDefault()}
                style={{ position:"absolute", top:y, left:Math.max(0,left-8), width:bw+16, height:inside+out, zIndex:40, display:"flex", alignItems:"center", justifyContent:"center",
                  touchAction:"none", cursor:"ns-resize", userSelect:"none", WebkitUserSelect:"none", WebkitTouchCallout:"none" }}>
                <div style={{ position:"absolute", top:isTop?out-3:inside-3, width:34, height:6, borderRadius:3, background:col, boxShadow:"0 1px 5px rgba(0,0,0,.55)" }}/>
              </div>; };
            const busy=dd&&dd.id===b.id;
            const nb={ height:30, minWidth:44, padding:"0 10px", borderRadius:15, border:`1px solid ${C.line}`, background:C.panel2, color:C.ink, fontSize:13, fontWeight:650, cursor:"pointer" };
            const stop=(e)=>e.stopPropagation();
            return <>{H("resize-t")}{H("resize-b")}
              {!busy && <div onMouseDown={stop} onTouchStart={stop} onPointerDown={stop}
                style={{ position:"absolute", top:bot+out+2, left:left+bw/2, transform:"translateX(-50%)", zIndex:41, display:"flex", alignItems:"center", gap:6,
                  background:C.panel, border:`1px solid ${C.line}`, borderRadius:20, padding:3, boxShadow:"0 6px 20px rgba(0,0,0,.5)" }}>
                <button aria-label="15 minutes shorter" onClick={(e)=>{ e.stopPropagation(); nudge(b,-0.25); }} style={nb}>−15</button>
                <span style={{ fontSize:12, color:C.dim, fontVariantNumeric:"tabular-nums", minWidth:44, textAlign:"center" }}>{durLabel(lbl.e-lbl.t)}</span>
                <button aria-label="15 minutes longer" onClick={(e)=>{ e.stopPropagation(); nudge(b,0.25); }} style={nb}>+15</button>
              </div>}
              {live && <div style={{ position:"absolute", top:(dd.mode==="resize-t"?top-out-26:bot+out+2), left:left+bw/2, transform:"translateX(-50%)", zIndex:41, pointerEvents:"none",
                  background:col, color:"#0b0b0b", borderRadius:12, padding:"3px 10px", fontSize:12.5, fontWeight:750, fontVariantNumeric:"tabular-nums", whiteSpace:"nowrap" }}>
                {hhmm(lbl.t)}–{hhmm(lbl.e)} · {durLabel(lbl.e-lbl.t)}</div>}
            </>; })()}

          {isToday && now>=DAY_START && now<=DAY_END && (
            <div style={{ position:"absolute", top:timeToY(now), left:0, right:0, borderTop:`2px solid ${C.red}`, zIndex:7, pointerEvents:"none" }}>
              <div style={{ position:"absolute", left:-5, top:-6, width:10, height:10, borderRadius:"50%", background:C.red }}/>
            </div>
          )}

          <svg onMouseDown={startStroke} onTouchStart={startStroke}
            style={{ position:"absolute", inset:0, width:"100%", height, zIndex: pen?12:3, pointerEvents:pen?"auto":"none", touchAction:"none" }}>
            {strokes.map((s,i)=> <path key={i} d={pathD(s.pts)} stroke={s.color} strokeWidth={s.w||2.5} fill="none" strokeLinecap="round" strokeLinejoin="round"/>)}
            {strokeRef.current && <path d={pathD(strokeRef.current.pts)} stroke={strokeRef.current.color} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round"/>}
          </svg>

          {blocks.length===0 && !pen && <div style={{ position:"absolute", top:40, left:0, right:0, textAlign:"center", color:C.faint, fontSize:12, pointerEvents:"none", padding:"0 12px" }}>Tap the grid to add a block · hold a block to move it · tap it, then drag its top or bottom edge to resize</div>}
        </div>
      </div>
      </div>
      {editing && (()=>{ const b=blocks.find(x=>x.id===editing); if(!b) return null; const col=CATS[b.cat]||C.dim;
        const isFresh=fresh===b.id; const close=()=>{ setEditing(null); setFresh(null); };
        // typing picks the category for him unless he has chosen one on this block himself
        const setLabel=(label)=>{ const patch={ label }; if(!b.catSet){ const g=guessCat(label); if(g) patch.cat=g; } updBlock(b.id,patch); };
        // a suggestion on a block he just made is the whole job: title, category, his usual length, done
        const pick=(sg)=>{ const patch={ label:sg.label }; if(!b.catSet){ const g=sg.cat&&sg.cat!=="Other"?sg.cat:guessCat(sg.label); if(g) patch.cat=g; }
          if(isFresh && sg.dur) patch.e=Math.min(DAY_END,b.t+sg.dur); updBlock(b.id,patch); buzz(); if(isFresh) close(); };
        const sugg=labelSuggestions(b.label);
        return (
        <Sheet close={close} title={null}>
          <input value={b.label} onChange={e=>setLabel(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter"){ e.preventDefault(); close(); } }} placeholder="What is it?" autoFocus={!b.label} enterKeyHint="done"
            style={{ ...inp, width:"100%", marginBottom:6, fontSize:19, fontWeight:700, padding:"12px 12px", borderLeft:`4px solid ${col}` }}/>
          {b.label && !b.catSet && guessCat(b.label) && <div style={{ fontSize:11, color:C.faint, margin:"0 0 8px 2px" }}>Filed under <span style={{ color:col, fontWeight:700 }}>{b.cat}</span> automatically — tap a category below to change it</div>}
          <div className="lo-tabs" style={{ display:"flex", gap:5, marginBottom:14, marginTop:b.label&&!b.catSet&&guessCat(b.label)?0:4, overflowX:"auto", paddingBottom:2 }}>
            {sugg.map(sg=>{ const on=b.label===sg.label; const sc=CATS[sg.cat]||C.dim; return <button key={sg.nl} onClick={()=>pick(sg)} style={{ flexShrink:0, fontSize:12.5, padding:"7px 11px", borderRadius:15, cursor:"pointer", border:`1px solid ${on?C.teal:C.line}`, borderLeft:`3px solid ${sc}`, background:on?C.teal:"transparent", color:on?"#001014":C.ink, fontWeight:on?700:500, whiteSpace:"nowrap" }}>{sg.label}{isFresh&&sg.dur?<span style={{ color:on?"#001014":C.faint, fontWeight:400 }}> · {durLabel(sg.dur)}</span>:null}</button>; })}
          </div>
          <div style={{ display:"flex", gap:8, marginBottom:10 }}>
            <div style={{ flex:1 }}><Label>Start</Label><input type="time" step="900" value={hhmm(b.t)} onChange={e=>{ if(!e.target.value) return; const [H,M]=e.target.value.split(":").map(Number); const t=H+M/60; const dur=b.e-b.t; updBlock(b.id,{ t, e:Math.min(DAY_END,t+dur) }); }} style={{ ...inp, width:"100%", fontSize:16 }}/></div>
            <div style={{ flex:1 }}><Label>End</Label><input type="time" step="900" value={hhmm(b.e)} onChange={e=>{ if(!e.target.value) return; const [H,M]=e.target.value.split(":").map(Number); const v=H+M/60; if(v>b.t) updBlock(b.id,{e:v}); }} style={{ ...inp, width:"100%", fontSize:16 }}/></div>
          </div>
          <div style={{ display:"flex", gap:5, marginBottom:14, flexWrap:"wrap" }}>
            <button onClick={()=>nudge(b,-0.25)} aria-label="15 minutes shorter" style={{ minWidth:44, fontSize:12, padding:"7px 8px", borderRadius:8, cursor:"pointer", border:`1px solid ${C.line}`, background:C.panel2, color:C.ink, fontWeight:700 }}>−15</button>
            {DURATIONS.map(([d,l])=>{ const on=Math.abs((b.e-b.t)-d)<0.01; return <button key={l} onClick={()=>updBlock(b.id,{ e:Math.min(DAY_END,b.t+d) })} style={{ flex:1, minWidth:44, fontSize:12, padding:"7px 0", borderRadius:8, cursor:"pointer", border:`1px solid ${on?col:C.line}`, background:on?`${col}33`:"transparent", color:on?C.ink:C.dim, fontWeight:600 }}>{l}</button>; })}
            <button onClick={()=>nudge(b,0.25)} aria-label="15 minutes longer" style={{ minWidth:44, fontSize:12, padding:"7px 8px", borderRadius:8, cursor:"pointer", border:`1px solid ${C.line}`, background:C.panel2, color:C.ink, fontWeight:700 }}>+15</button>
          </div>
          <Label>Category</Label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom:14 }}>
            {CAT_KEYS.map(c=> <button key={c} onClick={()=>updBlock(b.id,{cat:c,catSet:true})} style={{ fontSize:12, padding:"7px 11px", borderRadius:14, cursor:"pointer", border:`1px solid ${b.cat===c?CATS[c]:C.line}`, background:b.cat===c?CATS[c]:"transparent", color:b.cat===c?"#0b0b0b":C.dim, fontWeight:b.cat===c?700:400 }}>{c}</button>)}
          </div>
          <Label>Notes</Label>
          <textarea value={b.note||""} onChange={e=>updBlock(b.id,{note:e.target.value})} placeholder="What to bring, who with, details…" style={{ ...inp, width:"100%", minHeight:60, resize:"vertical", marginBottom:12 }}/>
          {isPlanned(b) && <div style={{ fontSize:11, color:C.faint, marginBottom:12 }}>✦ Placed by the Sunday plan. Move or rename it and it's yours — next week's plan won't touch it.</div>}
          {elapsed(b) && <button onClick={()=>updBlock(b.id,{status:b.status==="missed"?undefined:"missed"})} style={{ ...addBtn, marginBottom:12, borderColor:b.status==="missed"?C.red:C.green, color:b.status==="missed"?C.red:C.green }}>{b.status==="missed"?"✗ Didn't happen (tap to undo)":"✓ Did it — tap if you didn't"}</button>}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={()=>{ buzz(); delBlock(b.id); }} style={{ ...addBtn, flex:1, borderStyle:"solid", borderColor:`${C.red}66`, color:C.red }}>Delete</button>
            <button onClick={()=>dupBlock(b)} style={{ ...addBtn, flex:1, borderStyle:"solid" }}>Duplicate</button>
            <button onClick={close} style={{ ...addBtn, flex:1.4, borderStyle:"solid", borderColor:C.teal, background:C.teal, color:"#001014", fontWeight:700 }}>Done</button>
          </div>
        </Sheet>
      ); })()}
    </div>
  );
}

// ============ DEADLINE RADAR (the app was date-blind; now it counts down) ============
function DeadlineRadar({ dates,save,setDate }){
  const [edit,setEdit] = useState(false);
  const [nm,setNm] = useState(""); const [dt,setDt] = useState("");
  const today = todayISO();
  const list = (dates||[]).filter(d=>d&&d.date);
  const up = [...list].filter(d=>d.date>=today).sort((a,b)=>a.date.localeCompare(b.date));
  const col = (n)=> n<=7?C.red : n<=21?C.gold : C.dim;
  const lab = (n)=> n===0?"today" : n===1?"tomorrow" : `${n} days`;
  const add = ()=>{ if(!nm.trim()||!dt) return; save([...list,{ name:nm.trim(), date:dt }]); setNm(""); setDt(""); };
  const upd = (i,patch)=> save(list.map((d,j)=>j===i?{...d,...patch}:d));
  const del = (i)=> save(list.filter((_,j)=>j!==i));

  return (
    <div style={{ marginBottom:SP.lg }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0 4px", marginBottom:SP.sm }}><span style={EYEBROW}>Countdown</span></div>
      <div style={{ display:"flex", alignItems:"stretch", gap:SP.sm, overflowX:"auto", padding:"2px 2px 4px", margin:"0 -2px" }} className="lo-tabs">
        {up.length===0 && <button onClick={()=>setEdit(true)} style={{ ...addBtn, width:"auto", padding:"7px 14px", fontSize:12 }}>+ add a date worth counting down to</button>}
        {up.slice(0,6).map((d,i)=>{ const n=daysBetween(today,d.date); const c=col(n); const hot=n<=7; return (
          <button key={d.date+d.name+i} onClick={()=>setDate(d.date)} style={{ flexShrink:0, width:118, textAlign:"left", background:hot?`linear-gradient(160deg, ${c}24, ${C.panel} 70%)`:C.panel, border:`1px solid ${hot?c+"66":C.line}`, borderRadius:R.md, padding:"10px 12px", cursor:"pointer", boxShadow:SH.card }}>
            <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
              <span style={{ fontSize:n<=1?17:22, fontWeight:750, color:hot?c:C.ink, fontVariantNumeric:"tabular-nums", letterSpacing:"-0.02em" }}>{n<=1?lab(n):n}</span>
              {n>1 && <span style={{ fontSize:11, color:C.faint, fontWeight:600 }}>days</span>}
            </div>
            <div style={{ fontSize:12, color:C.dim, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", marginTop:2 }}>{d.name}</div>
          </button>
        ); })}
        {up.length>0 && <button onClick={()=>setEdit(true)} aria-label="Edit deadline radar" style={{ flexShrink:0, width:44, alignSelf:"stretch", borderRadius:R.md, border:`1px dashed ${C.line}`, background:"transparent", color:C.faint, cursor:"pointer", fontSize:16, padding:0 }}>⋯</button>}
      </div>

      {edit && (
        <Sheet close={()=>setEdit(false)} title="Deadline radar" maxWidth={400}>
            <div style={{ fontSize:12, color:C.dim, marginBottom:16, lineHeight:1.5 }}>The dates that decide things. They count down on Today and drop off on their own once they've passed.</div>
            {list.sort((a,b)=>a.date.localeCompare(b.date)).map((d,i)=>(
              <div key={i} style={{ display:"flex", gap:6, alignItems:"center", marginBottom:8 }}>
                <input value={d.name} onChange={e=>upd(i,{name:e.target.value})} style={{ ...inp, flex:1, fontSize:13, minWidth:0 }}/>
                <input type="date" value={d.date} onChange={e=>e.target.value&&upd(i,{date:e.target.value})} style={{ ...inp, fontSize:12, padding:"7px 8px" }}/>
                <button onClick={()=>del(i)} style={delBtn}>×</button>
              </div>
            ))}
            {list.length===0 && <Empty>Nothing on the radar.</Empty>}
            <div style={{ display:"flex", gap:6, marginTop:14, marginBottom:14 }}>
              <input value={nm} onChange={e=>setNm(e.target.value)} placeholder="What is it?" style={{ ...inp, flex:1, minWidth:0 }}/>
              <input type="date" value={dt} onChange={e=>setDt(e.target.value)} style={{ ...inp, fontSize:12, padding:"7px 8px" }}/>
              <button onClick={add} style={{ ...addBtn, width:"auto", padding:"0 14px", borderColor:C.green, color:C.green }}>Add</button>
            </div>
            <button onClick={()=>setEdit(false)} style={addBtn}>Done</button>
        </Sheet>
      )}
    </div>
  );
}

// ============ TODAY ============
function TodayView({ day,date,setDate,upd,dayTypes,applyDayType,links,allDays,flash,masterTodos,toggleMasterTodo,goTodos,keyDates,saveKeyDates,bad }){
  const [newTask,setNewTask] = useState("");
  const [showApply,setShowApply] = useState(false);
  const isMobile = useIsMobile();
  const dateRef = useRef(null);
  const [showLog,setShowLog] = useState(false);
  const [showActions,setShowActions] = useState(false);
  const dn = dayNameOf(date);
  const isToday = date===todayISO();
  const isPast = date<todayISO();
  const [showBin,setShowBin] = useState(false);
  const setBlocks = (updater)=>{ const next=typeof updater==="function"?updater(day.blocks):updater; upd({ blocks:next, breakdown:withAdj(computeBreakdown(next, slH(day)), day.breakdownAdj) }); };
  const setSketch = (s)=> upd({ sketch:s });
  const bin = day.bin||[];
  const deleteToBin=(id)=>{ const b=day.blocks.find(x=>x.id===id); const blocks=day.blocks.filter(x=>x.id!==id);
    const nb=[...bin, ...(b?[{ t:b.t,e:b.e,label:b.label,cat:b.cat }]:[])].slice(-40);
    upd({ blocks, bin:nb, breakdown:withAdj(computeBreakdown(blocks, slH(day)), day.breakdownAdj) }); flash&&flash("Moved to bin"); };
  const restoreBin=(i)=>{ const b=bin[i]; if(!b) return; const blocks=[...day.blocks,{ ...b, id:Date.now() }]; const nb=bin.filter((_,j)=>j!==i);
    upd({ blocks, bin:nb, breakdown:withAdj(computeBreakdown(blocks, slH(day)), day.breakdownAdj) }); flash&&flash("Restored"); };
  const clearBin=()=> upd({ bin:[] });
  const adjustBd = (k,delta)=>{ const adj={ ...(day.breakdownAdj||{}), [k]:((day.breakdownAdj&&day.breakdownAdj[k])||0)+delta }; upd({ breakdownAdj:adj, breakdown:withAdj(computeBreakdown(day.blocks, slH(day)), adj) }); };
  const addTask=(b)=>{ if(!newTask.trim())return; upd({ todos:{ ...day.todos,[b]:[...day.todos[b],{text:newTask.trim(),done:false}] } }); setNewTask(""); };
  const toggleTask=(b,i)=>{ const a=[...day.todos[b]]; a[i]={...a[i],done:!a[i].done}; upd({ todos:{ ...day.todos,[b]:a } }); };
  const delTask=(b,i)=> upd({ todos:{ ...day.todos,[b]:day.todos[b].filter((_,j)=>j!==i) } });
  const toggleHabit=(k)=> upd({ habits:{ ...day.habits,[k]:!day.habits[k] }, habitKnown:{ ...(day.habitKnown||{}), [k]:true } });
  const toggleBad=(k)=> k==="bs" ? upd({ bs:!day.bs }) : upd({ bad:{ ...(day.bad||{}),[k]:!(day.bad&&day.bad[k]) } });
  const dayScore = disciplineOf(day,links,bad);
  const currentType = day.dayTypeId && dayTypes[day.dayTypeId];

  const copyYesterday=()=>{ const y=(allDays||{})[addDays(date,-1)];
    if(!y||!(y.blocks&&y.blocks.length)){ flash&&flash("Nothing to copy from yesterday"); return; }
    if(day.blocks.length && !window.confirm("Replace today's timeline with yesterday's?")) return;
    setBlocks(cloneBlocks(y.blocks.map(({t,e,label,cat})=>({t,e,label,cat})))); flash&&flash("Copied yesterday"); };
  const pullTodos=()=>{ const y=(allDays||{})[addDays(date,-1)]; if(!y||!y.todos){ flash&&flash("Nothing to carry over"); return; }
    const nt={ ...day.todos }; let n=0;
    for(const b of ["shortImp","longImp","shortUnimp","longUnimp"]){ const have=new Set((nt[b]||[]).map(t=>t.text));
      for(const t of (y.todos[b]||[])){ if(!t.done && !have.has(t.text)){ nt[b]=[...(nt[b]||[]),{ text:t.text, done:false }]; n++; } } }
    if(n){ upd({ todos:nt }); flash&&flash(`Carried over ${n} task${n>1?"s":""}`); } else flash&&flash("Nothing unfinished to carry"); };

  const mt = masterTodos||[];
  const dueToday = mt.filter(t=>t.due===date && !t.done);
  const overdue = isToday ? mt.filter(t=>t.due && t.due<date && !t.done) : [];

  const adh = (()=>{ if(!day.blocks.length) return null;
    const el=day.blocks.filter(b=> isPast || (isToday && b.e<=nowDec())); if(!el.length) return null;
    const done=el.filter(b=>b.status!=="missed").length; return { done, total:el.length, pct:Math.round(done/el.length*100) }; })();

  const sw=useRef(null);
  const onTS=(e)=>{ const t=e.touches[0]; sw.current={ x:t.clientX, y:t.clientY, tl:!!(e.target.closest && e.target.closest("[data-timeline]")) }; };
  const onTE=(e)=>{ const s=sw.current; if(!s||s.tl) return; const t=e.changedTouches[0]; const dx=t.clientX-s.x, dy=t.clientY-s.y;
    if(Math.abs(dx)>70 && Math.abs(dx)>Math.abs(dy)*1.6) setDate(addDays(date, dx<0?1:-1)); sw.current=null; };

  return (
    <div onTouchStart={onTS} onTouchEnd={onTE}>
      {/* Header strip — Dan, Nov 2026 overhaul: date first, left-aligned, arrows to the side,
          the day's format and actions on one line under it. */}
      <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:SP.md, marginBottom:SP.md, padding:"4px 4px 0" }}>
        <div style={{ minWidth:0, position:"relative" }}>
          <button onClick={()=>{ const el=dateRef.current; if(!el) return; try{ el.showPicker(); }catch{ el.focus(); el.click(); } }} style={{ ...EYEBROW, background:"none", border:"none", cursor:"pointer", padding:"6px 0", display:"flex", alignItems:"center", gap:6, color:isToday?C.teal:C.dim }}>
            {isToday && <span style={{ width:6, height:6, borderRadius:R.pill, background:C.teal, boxShadow:`0 0 0 3px ${C.teal}33` }}/>}
            {isToday?"Today":isPast?"Past day":"Upcoming"} · {pd(date).getDate()} {MONTHS[pd(date).getMonth()]} <span style={{ color:C.faint }}>▾</span>
          </button>
          <div style={{ ...DISPLAY, fontSize:34, lineHeight:1.02, color:C.ink }}>{dn}</div>
          <input ref={dateRef} type="date" value={date} onChange={e=>e.target.value&&setDate(e.target.value)} style={{ position:"absolute", left:0, bottom:0, width:1, height:1, opacity:0, pointerEvents:"none" }}/>
        </div>
        <div style={{ display:"flex", gap:SP.sm, flexShrink:0, paddingBottom:2 }}>
          <Nav onClick={()=>setDate(addDays(date,-1))}>‹</Nav>
          <Nav onClick={()=>setDate(addDays(date,1))}>›</Nav>
        </div>
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:SP.sm, marginBottom:SP.lg, position:"relative", flexWrap:"wrap", padding:"0 4px" }}>
        <button onClick={()=>setShowApply(s=>!s)} style={{ display:"inline-flex", alignItems:"center", gap:6, minHeight:34, padding:"0 12px", borderRadius:R.pill, cursor:"pointer", fontSize:13, fontWeight:600, border:`1px solid ${C.line}`, background:C.panel, color:C.ink }}>
          <span style={{ width:8, height:8, borderRadius:R.pill, background:currentType?dtColor(currentType.color):C.faint }}/>{currentType?currentType.name:"Blank"} <span style={{ color:C.faint, fontSize:11 }}>▾</span></button>
        {(day.bs||day.frozen) && <span style={{ fontSize:11, fontWeight:700, padding:"5px 10px", borderRadius:R.pill, background:day.bs?`${C.red}26`:`${C.blue}26`, color:day.bs?C.red:C.blue }}>{day.bs?"BS day":"❄ Frozen"}</span>}
        <div style={{ position:"relative", marginLeft:"auto" }}>
          <button onClick={()=>setShowActions(s=>!s)} aria-label="Day actions" style={{ width:34, height:34, borderRadius:R.pill, cursor:"pointer", fontSize:15, fontWeight:700, border:`1px solid ${C.line}`, background:C.panel, color:C.dim, padding:0 }}>⋯</button>
          {showActions && (
            <div style={{ position:"absolute", top:"100%", marginTop:6, right:0, background:C.panel2, border:`1px solid ${C.line}`, borderRadius:R.md, padding:6, zIndex:30, width:210, boxShadow:SH.pop }}>
              <button onClick={()=>{ copyYesterday(); setShowActions(false); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"11px 12px", borderRadius:8, border:"none", background:"transparent", color:C.ink, cursor:"pointer", fontSize:14 }}>⧉ Copy yesterday</button>
              <button onClick={()=>{ upd({ bs:!day.bs }); setShowActions(false); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"11px 12px", borderRadius:8, border:"none", background:"transparent", color:day.bs?C.red:C.ink, cursor:"pointer", fontSize:14 }}>{day.bs?"✓ Unmark BS day":"Mark BS day"}</button>
              <button onClick={()=>{ upd({ frozen:!day.frozen }); setShowActions(false); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"11px 12px", borderRadius:8, border:"none", background:"transparent", color:day.frozen?C.blue:C.ink, cursor:"pointer", fontSize:14 }}>{day.frozen?"❄ Unfreeze day":"❄ Freeze day (ill/away)"}</button>
            </div>
          )}
        </div>
        {showApply && (
          <div style={{ position:"absolute", top:"100%", marginTop:8, background:C.panel2, border:`1px solid ${C.line}`, borderRadius:R.md, padding:8, zIndex:30, width:250, maxHeight:300, overflowY:"auto", boxShadow:SH.pop, left:0 }}>
            <div style={{ fontSize:11, color:C.faint, padding:"4px 8px 8px" }}>Switch this day's format — your own and planned blocks stay</div>
            {Object.entries(dayTypes).map(([id,t])=> <button key={id} onClick={()=>{ applyDayType(id); setShowApply(false); }} style={{ display:"flex", alignItems:"center", gap:8, width:"100%", padding:"10px 10px", borderRadius:8, border:"none", background:day.dayTypeId===id?C.panel:"transparent", color:C.ink, cursor:"pointer", fontSize:14, textAlign:"left" }}><span style={{ width:8,height:8,borderRadius:"50%",background:dtColor(t.color) }}/>{t.name}</button>)}
          </div>
        )}
      </div>

      <DeadlineRadar dates={keyDates} save={saveKeyDates} setDate={setDate} />

      {(()=>{ // Dan, 12 Nov: "from now on I will give a score and you will push me to do so"
        if(date!==todayISO()) return null;
        const y=addDays(date,-1), yd=allDays[y];
        if(scoreOf(yd)!==null && !(yd&&yd.ratingEst)) return null;
        return <button onClick={()=>{ setDate(y); setShowLog(true); }} style={{ display:"flex", alignItems:"center", gap:SP.md, width:"100%", marginBottom:SP.md, padding:"12px 14px", borderRadius:R.md, cursor:"pointer", textAlign:"left",
          border:`1px solid ${C.red}55`, background:`linear-gradient(135deg, ${C.red}22, ${C.red}0d)`, color:C.ink, fontSize:14 }}>
          <span style={{ width:32, height:32, borderRadius:R.pill, background:`${C.red}33`, color:C.red, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, flexShrink:0 }}>!</span>
          <span style={{ flex:1, lineHeight:1.35 }}><b style={{ color:C.ink }}>Score yesterday</b><br/><span style={{ color:C.dim, fontSize:13 }}>0–10, while you still remember it</span></span>
          <span style={{ color:C.red, fontSize:18 }}>→</span></button>;
      })()}

      {/* Scoreboard — the day score leads (it's the number Dan asked to be pushed on), with
          discipline and plan adherence beside it. Tap any tile to open the day log. */}
      {(()=>{ const sc=scoreOf(day);
        const tile={ background:C.panel, border:`1px solid ${C.line}`, borderRadius:R.lg, cursor:"pointer", textAlign:"left", padding:"12px 14px", boxShadow:SH.card, color:C.ink, minWidth:0 };
        const dcol = dayScore>0?C.green:dayScore<0?C.red:C.dim;
        const acol = adh?(adh.pct>=70?C.green:adh.pct>=40?C.gold:C.red):C.faint;
        return <div style={{ display:"grid", gridTemplateColumns:"1.25fr 1fr", gridTemplateRows:"auto auto", gap:SP.sm+2, marginBottom:SP.lg }}>
          <button onClick={()=>setShowLog(true)} style={{ ...tile, gridRow:"1 / span 2", display:"flex", alignItems:"center", gap:SP.md }}>
            <Ring pct={sc===null?0:sc/10} color={C.teal} value={sc===null?"—":sc} label={day.ratingEst?"est":"/ 10"} size={76}/>
            <div style={{ minWidth:0 }}><div style={{ ...EYEBROW, marginBottom:4 }}>Day score</div><div style={{ fontSize:13, color:C.dim, lineHeight:1.35 }}>{sc===null?(isPast||isToday?"Not scored yet":"Score it tonight"):day.ratingEst?"Estimate — tap to score":"Logged"}</div></div>
          </button>
          <button onClick={()=>setShowLog(true)} style={tile}>
            <div style={{ ...EYEBROW, fontSize:10 }}>Discipline</div>
            <div style={{ fontSize:22, fontWeight:750, color:dcol, fontVariantNumeric:"tabular-nums", marginTop:2 }}>{dayScore===null?"—":`${dayScore>0?"+":""}${dayScore}`}</div>
          </button>
          <button onClick={()=>setShowLog(true)} style={tile}>
            <div style={{ ...EYEBROW, fontSize:10 }}>Plan kept</div>
            <div style={{ display:"flex", alignItems:"baseline", gap:6, marginTop:2 }}><span style={{ fontSize:22, fontWeight:750, color:acol, fontVariantNumeric:"tabular-nums" }}>{adh?`${adh.pct}%`:"—"}</span>{adh && <span style={{ fontSize:11, color:C.faint }}>{adh.done}/{adh.total}</span>}</div>
          </button>
        </div>; })()}

      {/* Habits, one tap each, always visible — they used to live behind "Open day log". */}
      <div style={{ marginBottom:SP.lg }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0 4px", marginBottom:SP.sm }}>
          <span style={EYEBROW}>Habits</span>
          <span style={{ fontSize:12, color:C.faint, fontVariantNumeric:"tabular-nums" }}>{habitsFor(day.date).filter(h=>habitDone(day,h.key,links)).length}/{habitsFor(day.date).length}</span>
        </div>
        <div style={{ display:"flex", gap:SP.sm, flexWrap:"wrap" }}>
          {habitsFor(day.date).map(h=>{ const on=habitDone(day,h.key,links); const auto=on&&!(day.habits&&day.habits[h.key]);
            const short={ bed:"Bed on time", eatwell:"Eat well", exercise:"Exercise", screen:"Screen < 3h", library:"Library", wake:"Up by 08:30" }[h.key]||h.label;
            return <button key={h.key} onClick={()=>{ buzz(); toggleHabit(h.key); }} aria-pressed={on} title={h.label}
              style={{ display:"inline-flex", alignItems:"center", gap:7, minHeight:40, padding:"0 14px 0 10px", borderRadius:R.pill, cursor:"pointer", fontSize:13, fontWeight:600,
                border:`1px solid ${on?C.teal+"66":C.line}`, background:on?`${C.teal}1f`:C.panel, color:on?C.ink:C.dim }}>
              <span style={{ width:18, height:18, borderRadius:R.pill, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800,
                background:on?C.teal:"transparent", border:on?"none":`1.5px solid ${C.faint}`, color:C.bg }}>{on?"✓":""}</span>
              {short}{auto && <span style={{ fontSize:9, color:C.teal, fontWeight:700, letterSpacing:"0.06em" }}>AUTO</span>}</button>; })}
        </div>
      </div>

      <Panel accent={C.pink} title="Day" right={
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {bin.length>0 && <button onClick={()=>setShowBin(true)} style={{ background:"none", border:`1px solid ${C.line}`, borderRadius:8, padding:"3px 9px", color:C.dim, cursor:"pointer", fontSize:11 }}>🗑 {bin.length}</button>}
          <span style={{ fontSize:11, color:C.faint }}>tap to add · hold to select, drag the dots to resize · swipe to skip</span>
        </div>}>
        <div data-timeline>
          <Timeline blocks={day.blocks} onChange={setBlocks} isToday={isToday} isPast={isPast} sketch={day.sketch} onSketch={setSketch} onDeleteId={deleteToBin} />
        </div>
      </Panel>

      {showBin && (
        <Sheet close={()=>setShowBin(false)} title={`Bin · ${fmt(date)}`} maxWidth={380}
          right={bin.length>0 && <button onClick={()=>{ if(confirmDel("everything in the bin")){ clearBin(); setShowBin(false); } }} style={{ background:"none", border:"none", color:C.red, cursor:"pointer", fontSize:12 }}>Empty bin</button>}>
            {bin.length===0 ? <Empty>Deleted blocks land here so you can put them back.</Empty> :
              bin.map((b,i)=>{ const col=CATS[b.cat]||C.dim; return (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 0", borderBottom:`1px solid ${C.line}` }}>
                  <span style={{ width:8,height:8,borderRadius:"50%",background:col,flexShrink:0 }}/>
                  <div style={{ flex:1, minWidth:0 }}><div style={{ fontSize:13, color:C.ink }}>{b.label||"(untitled)"}</div><div style={{ fontSize:10, color:C.faint }}>{hhmm(b.t)}–{hhmm(b.e)} · {b.cat}</div></div>
                  <button onClick={()=>restoreBin(i)} style={{ ...addBtn, width:"auto", padding:"5px 12px", borderColor:C.green, color:C.green, fontSize:12 }}>Restore</button>
                </div>
              ); })}
            <button onClick={()=>setShowBin(false)} style={{ ...addBtn, marginTop:14 }}>Close</button>
        </Sheet>
      )}

      {/* Day log removed 14 Nov (Dan: "never use it") — only the 0–10 score stays. */}
      <Panel accent={C.red} title="Day score" style={{ marginTop:SP.lg }}>
        <div style={{ display:"flex", gap:6, marginBottom:14, flexWrap:"wrap" }}>
          {[0,1,2,3,4,5,6,7,8,9,10].map(n=> <button key={n} onClick={()=>upd({rating:n, ratingZero:n===0, ratingEst:false, ratingWhy:""})} style={{ flex:"1 0 40px", height:44,borderRadius:R.sm+2,cursor:"pointer",fontWeight:700,fontSize:15, fontVariantNumeric:"tabular-nums", border:`1px solid ${(!day.ratingEst&&((n===0&&day.ratingZero)||(n>0&&day.rating>=n)))?C.teal:C.line}`, background:(!day.ratingEst&&((n===0&&day.ratingZero)||(n>0&&day.rating>=n)))?`rgba(51,195,208,${0.18+0.05*n})`:C.panel2, color:day.rating>=n?"#fff":C.faint }}>{n}</button>)}
          <div style={{ display:"flex", alignItems:"center", fontFamily:DISPLAY.fontFamily, fontWeight:DISPLAY.fontWeight, letterSpacing:DISPLAY.letterSpacing, fontSize:20, color:C.faint, marginLeft:4 }}>/10</div>
        </div>
        {day.ratingEst && <Mini>Estimated {day.rating}/10{day.ratingWhy?` (${day.ratingWhy})`:""}. You didn't score this day. Tap a number to score it for real.</Mini>}
      </Panel>
    </div>
  );
}

function TodoBucket({ label,color,items,bucket,toggle,del }){
  return (
    <div style={{ background:C.panel2, borderRadius:10, padding:12, minHeight:90 }}>
      <div style={{ fontSize:11, color, fontWeight:600, marginBottom:8, textTransform:"uppercase", letterSpacing:0.5 }}>{label}</div>
      {items.length===0 && <div style={{ fontSize:11, color:C.faint }}>—</div>}
      {items.map((t,i)=> <div key={i} style={{ display:"flex", alignItems:"center", gap:7, marginBottom:6 }}><Check on={t.done} color={color} onClick={()=>toggle(bucket,i)} size={15}/><span style={{ flex:1, fontSize:12, color:t.done?C.faint:C.ink, textDecoration:t.done?"line-through":"none" }}>{t.text}</span><button onClick={()=>del(bucket,i)} style={{ background:"none", border:"none", color:C.faint, cursor:"pointer", fontSize:14, padding:0 }}>×</button></div>)}
    </div>
  );
}

// ============ WEEK PLAN — the timetable the Sunday planner builds, seven days at a glance ============
// Dan, 29 Oct: "a full and accurate timetable with little effort." Days he hasn't opened yet are
// previewed (A/B lessons + whatever the vault planned) without being created. School collapses to
// one line so the evening — the part that actually varies — is what you read.
const SCHOOL_LABELS = /^(form|private study|free period)/i;
function WeekPlanView({ date,setDate,setTab,allDays,ctx,moveBlock }){
  const isMobile = useIsMobile();
  const wk = weekKeyOf(date);
  const [open,setOpen] = useState({});
  const today = todayISO();
  const days = useMemo(()=>Array.from({length:7},(_,i)=>{ const iso=addDays(wk,i);
    const d=materialiseDay(iso, allDays[iso]||readLS("day:"+iso,null), ctx);
    const evs=evArrOf(readLS("monthEvents:"+iso.slice(0,7),{})[iso]);
    return { iso, d, evs, kinds:kindsAt(iso,ctx.hols) }; }),[wk,allDays,ctx.dayTypes,ctx.hols,ctx.weekAnchorA]); // eslint-disable-line
  const planned = days.reduce((s,x)=>s+(x.d.blocks||[]).filter(isPlanned).length,0);
  const isB = weekIsB(wk, ctx.weekAnchorA);
  const go = (iso)=>{ setDate(iso); setTab("today"); };

  // drag a row to another day: hold ~¼ s on touch (a plain swipe still scrolls), immediate on mouse
  const [drag,setDrag] = useState(null);   // { blk, from, x, y, over }
  const dragRef = useRef(null);
  const dayAt = (x,y)=>{ const el=document.elementFromPoint(x,y); const c=el&&el.closest&&el.closest("[data-iso]"); return c?c.getAttribute("data-iso"):null; };
  const startRow=(e,blk,fromDay)=>{ const touch=!!e.touches; const p=touch?e.touches[0]:e; if(!touch&&e.button) return;
    const st={ blk, from:fromDay, sx:p.clientX, sy:p.clientY, x:p.clientX, y:p.clientY, lifted:!touch, moved:false, sy0:window.scrollY, raf:0 };
    dragRef.current=st;
    const show=()=> setDrag({ blk, from:fromDay.date, x:st.x, y:st.y, over:dayAt(st.x,st.y) });
    const edge=()=>{ if(dragRef.current!==st||!st.moved) return; const H=window.innerHeight, m=70;
      const step = st.y<m ? -Math.ceil((m-st.y)/4) : st.y>H-m-60 ? Math.ceil((st.y-(H-m-60))/4) : 0;
      if(step){ window.scrollBy(0,step); show(); } st.raf=requestAnimationFrame(edge); };
    const onScroll=()=>{ if(!st.lifted) end(); };
    if(touch){ window.addEventListener("scroll",onScroll,{ passive:true });
      st.timer=setTimeout(()=>{ if(dragRef.current!==st) return; if(Math.abs(window.scrollY-st.sy0)>2){ end(); return; } st.lifted=true; buzz(14); show(); }, 260); }
    const move=(ev)=>{ const q=ev.touches?ev.touches[0]:ev; st.x=q.clientX; st.y=q.clientY;
      if(!st.lifted){ if(Math.hypot(st.x-st.sx,st.y-st.sy)>9) end(); return; }
      if(!st.moved){ if(Math.hypot(st.x-st.sx,st.y-st.sy)<6) return; st.moved=true; st.raf=requestAnimationFrame(edge); }
      if(ev.cancelable) ev.preventDefault(); show(); };
    const end=()=>{ clearTimeout(st.timer); cancelAnimationFrame(st.raf); window.removeEventListener("scroll",onScroll);
      window.removeEventListener("mousemove",move); window.removeEventListener("touchmove",move); window.removeEventListener("mouseup",up); window.removeEventListener("touchend",up); window.removeEventListener("touchcancel",up);
      if(dragRef.current===st) dragRef.current=null; setDrag(null); };
    const up=()=>{ const to=st.moved?dayAt(st.x,st.y):null; end(); if(to && to!==st.from.date){ buzz(10); moveBlock(st.from, st.blk, to); } };
    window.addEventListener("mousemove",move); window.addEventListener("touchmove",move,{ passive:false }); window.addEventListener("mouseup",up); window.addEventListener("touchend",up); window.addEventListener("touchcancel",up);
  };

  return (
    <div>
      <PageHeader eyebrow={`Week ${isB?"B":"A"} · ${planned ? `${planned} planned blocks` : "no Sunday plan yet"}`} eyebrowColor={wk===weekKeyOf(today)?C.teal:C.dim}
        title={(()=>{ const a=pd(wk), b=pd(addDays(wk,6)); const m=(x)=>MONTHS[x.getMonth()].slice(0,3); return a.getMonth()===b.getMonth() ? `${a.getDate()}–${b.getDate()} ${m(b)}` : `${a.getDate()} ${m(a)} – ${b.getDate()} ${m(b)}`; })()}
        right={<><Nav onClick={()=>setDate(addDays(wk,-7))}>‹</Nav><Nav onClick={()=>setDate(addDays(wk,7))}>›</Nav></>}/>
      <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"repeat(auto-fill,minmax(250px,1fr))", gap:12 }}>
        {days.map(({ iso,d,evs,kinds })=>{
          const blocks=[...(d.blocks||[])].sort((a,b)=>a.t-b.t);
          const school=blocks.filter(b=>b.cat==="School"||(!isPlanned(b)&&SCHOOL_LABELS.test(b.label||"")));
          const rest=blocks.filter(b=>!school.includes(b));
          const isT=iso===today, past=iso<today, exp=!!open[iso];
          const row=(b)=>{ const col=CATS[b.cat]||C.dim; const lifting=drag&&drag.blk.id===b.id; return (
            <div key={b.id} onMouseDown={(e)=>startRow(e,b,d)} onTouchStart={(e)=>startRow(e,b,d)} onContextMenu={(e)=>e.preventDefault()}
              style={{ display:"flex", alignItems:"center", gap:9, padding:"6px 0", opacity:lifting?0.25:b.status==="missed"?0.4:1, cursor:"grab", userSelect:"none", WebkitUserSelect:"none", WebkitTouchCallout:"none", touchAction:"pan-y" }}>
              <span style={{ width:76, fontSize:11.5, color:C.dim, fontVariantNumeric:"tabular-nums", flexShrink:0 }}>{hhmm(b.t)}–{hhmm(b.e)}</span>
              <span style={{ width:3, alignSelf:"stretch", minHeight:16, borderRadius:2, background:col, flexShrink:0 }}/>
              <span style={{ flex:1, minWidth:0, fontSize:13.5, color:C.ink, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", textDecoration:b.status==="missed"?"line-through":"none" }}>{b.label||"Untitled"}</span>
              {isPlanned(b) && <span style={{ fontSize:10, color:C.teal }}>✦</span>}
            </div>); };
          return (
            <div key={iso} data-iso={iso} style={{ background:drag&&drag.over===iso&&drag.from!==iso?`${C.teal}22`:isT?C.panel2:C.panel, border:`1px solid ${drag&&drag.over===iso&&drag.from!==iso?C.teal:isT?C.teal:C.line}`, transition:"background .12s, border-color .12s", borderRadius:R.lg, padding:`${SP.md}px ${SP.lg}px`, position:"relative", overflow:"hidden", boxShadow:SH.card, opacity:past?0.72:1 }}>
              {kinds.length>0 && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, display:"flex" }}>{kinds.map(k=> <div key={k} style={{ flex:1, background:DAY_KINDS[k].bar }}/>)}</div>}
              <button onClick={()=>go(iso)} style={{ display:"flex", alignItems:"baseline", gap:8, width:"100%", background:"none", border:"none", padding:0, cursor:"pointer", textAlign:"left", marginBottom:6 }}>
                <span style={{ fontFamily:DISPLAY.fontFamily, fontWeight:DISPLAY.fontWeight, letterSpacing:DISPLAY.letterSpacing, fontSize:20, color:isT?C.teal:C.ink, lineHeight:1 }}>{dayNameOf(iso)}</span>
                <span style={{ fontSize:12, color:C.dim }}>{pd(iso).getDate()} {MONTHS[pd(iso).getMonth()].slice(0,3)}</span>
                {isT && <span style={{ ...EYEBROW, fontSize:10, color:C.teal }}>Today</span>}
                <span style={{ marginLeft:"auto", fontSize:12, color:C.dim }}>Open ›</span>
              </button>
              {evs.map((e,j)=> <div key={j} style={{ fontSize:12, color:C.pink, fontWeight:650, background:`${C.pink}1F`, borderRadius:6, padding:"3px 8px", marginBottom:4, display:"inline-block", marginRight:4 }}>{e}</div>)}
              {(exp ? blocks : [...rest, ...(school.length?[{ id:"school", t:school[0].t, summary:true }]:[])].sort((x,y)=>x.t-y.t)).map(b=> b.summary ?
                <React.Fragment key="school"><button key="school" onClick={()=>setOpen(o=>({ ...o,[iso]:true }))} style={{ display:"flex", alignItems:"center", gap:9, width:"100%", padding:"6px 0", background:"none", border:"none", cursor:"pointer", textAlign:"left" }}>
                  <span style={{ width:76, fontSize:11.5, color:C.dim, fontVariantNumeric:"tabular-nums" }}>{hhmm(school[0].t)}–{hhmm(Math.max(...school.map(b=>b.e)))}</span>
                  <span style={{ width:3, alignSelf:"stretch", minHeight:16, borderRadius:2, background:C.pink }}/>
                  <span style={{ flex:1, fontSize:13.5, color:C.dim }}>School · {school.filter(b=>b.cat==="School").length} lessons{school.some(b=>/free|study/i.test(b.label||""))?` · ${school.filter(b=>/free|study/i.test(b.label||"")).length} free`:""}</span>
                  <span style={{ fontSize:11, color:C.faint }}>▾</span>
                </button></React.Fragment> : row(b))}
              {blocks.length===0 && evs.length===0 && <div style={{ fontSize:12, color:C.faint, padding:"6px 0" }}>Nothing planned.</div>}
            </div>
          );
        })}
      </div>
      <Mini>✦ = placed by the Sunday plan · hold a block and drag it onto another day to move it · tap a day to open it</Mini>
      {drag && <div style={{ position:"fixed", left:drag.x-90, top:drag.y-24, width:180, pointerEvents:"none", zIndex:300, background:C.panel2, border:`1px solid ${CATS[drag.blk.cat]||C.dim}`, borderLeft:`4px solid ${CATS[drag.blk.cat]||C.dim}`, borderRadius:10, padding:"7px 10px", boxShadow:"0 12px 30px rgba(0,0,0,.6)", transform:"scale(1.04)" }}>
        <div style={{ fontSize:13, fontWeight:700, color:C.ink, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{drag.blk.label||"Untitled"}</div>
        <div style={{ fontSize:11, color:C.dim }}>{hhmm(drag.blk.t)}–{hhmm(drag.blk.e)}{drag.over&&drag.over!==drag.from?` → ${dayNameOf(drag.over).slice(0,3)}`:""}</div>
      </div>}
    </div>
  );
}

// ============ MONTH VIEW ============
function MonthView({ date,setDate,setTab,allDays,dayTypes,flash,weekAnchorA }){
  const isMobile = useIsMobile();
  const d = pd(date);
  const [viewY,setViewY] = useState(d.getFullYear());
  const [viewM,setViewM] = useState(d.getMonth());
  const [events,setEvents] = useState({});
  const monthKey = `${viewY}-${String(viewM+1).padStart(2,"0")}`;

  const [hols,setHols] = useState([]);
  useEffect(()=>{ (async()=>{ setEvents(await sGet(`monthEvents:${monthKey}`, {})); })(); },[monthKey]);
  useEffect(()=>{ (async()=>{ setHols(await sGet("holidays:v1", [])); })(); },[]);
  const saveEvents = async (e)=>{ setEvents(e); await sSet(`monthEvents:${monthKey}`, e); };

  const firstDow = (new Date(viewY,viewM,1).getDay()+6)%7; // Mon=0
  const daysInMonth = new Date(viewY,viewM+1,0).getDate();
  const cells=[]; for(let i=0;i<firstDow;i++) cells.push(null);
  for(let dd=1; dd<=daysInMonth; dd++) cells.push(dd);

  const prevM=()=>{ if(viewM===0){ setViewM(11); setViewY(viewY-1); } else setViewM(viewM-1); };
  const nextM=()=>{ if(viewM===11){ setViewM(0); setViewY(viewY+1); } else setViewM(viewM+1); };

  const cellISO = (dd)=> `${viewY}-${String(viewM+1).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;
  const [editCell,setEditCell] = useState(null);
  const [newEv,setNewEv] = useState("");
  const evList=(v)=> Array.isArray(v)?v:(v?[v]:[]);
  const addEvent=(iso,text)=>{ const t=text.trim(); if(!t) return; saveEvents({ ...events, [iso]:[...evList(events[iso]), t] }); };
  const editEvent=(iso,idx,text)=>{ const cur=[...evList(events[iso])]; cur[idx]=text; saveEvents({ ...events, [iso]:cur }); };
  const removeEvent=(iso,idx)=>{ const cur=evList(events[iso]).filter((_,j)=>j!==idx); const c={ ...events }; if(cur.length) c[iso]=cur; else delete c[iso]; saveEvents(c); };
  const maxShow = isMobile?1:2;

  return (
    <div>
      <PageHeader eyebrow={String(viewY)} eyebrowColor={monthKey===todayISO().slice(0,7)?C.teal:C.dim} title={MONTHS[viewM]}
        right={<><Nav onClick={prevM}>‹</Nav><Nav onClick={nextM}>›</Nav></>}/>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,minmax(0,1fr))", gap:isMobile?4:6 }}>
        {DAYS.map(d=> <div key={d} style={{ ...EYEBROW, fontSize:10, textAlign:"center", color:(d==="Saturday"||d==="Sunday")?C.faint:C.dim, padding:"2px 0 6px" }}>{isMobile?d.slice(0,1):d.slice(0,3)}</div>)}
        {cells.map((dd,i)=>{
          if(dd===null) return <div key={"e"+i}/>;
          const iso=cellISO(dd); const today=todayISO(); const isToday=iso===today; const past=iso<today;
          const logged=allDays[iso]; const evArr=evList(events[iso]);
          const rating=logged?.rating; const bs=logged?.bs;
          const dayKinds=kindsAt(iso,hols);
          const tint = dayKinds.length ? DAY_KINDS[dayKinds[0]].tint : null;
          const isMon = dayNameOf(iso)==="Monday" && weekAnchorA; const isB = isMon && weekIsB(iso,weekAnchorA);
          const nBlocks = logged?.blocks?.length||0;
          return (
            <div key={dd} onClick={()=>{ setDate(iso); setTab("today"); }}
              title={dayKinds.length? holidaysAt(iso,hols).map(h=>h.label||DAY_KINDS[h.type]?.label||"Holiday").join(" · ") : undefined}
              style={{ minHeight:isMobile?64:92, background:isToday?C.panel2:C.panel, backgroundImage:tint?`linear-gradient(${tint},${tint})`:undefined,
                border:`1px solid ${isToday?C.teal:"transparent"}`, boxShadow:isToday?`0 0 0 3px ${C.teal}22`:"none",
                borderRadius:isMobile?R.sm+2:R.md, padding:isMobile?"5px 4px 4px":"8px 8px 6px", cursor:"pointer", position:"relative", display:"flex", flexDirection:"column", gap:3, overflow:"hidden", minWidth:0 }}>
              {dayKinds.length>0 && (
                <div style={{ position:"absolute", top:0, left:0, right:0, height:3, display:"flex" }}>
                  {dayKinds.map(k=> <div key={k} style={{ flex:1, background:DAY_KINDS[k].bar }}/>)}
                </div>
              )}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:2, minHeight:20 }}>
                <span style={{ width:20, height:20, display:"inline-flex", alignItems:"center", justifyContent:"center", borderRadius:R.pill, fontSize:12.5, fontWeight:700, fontVariantNumeric:"tabular-nums",
                  background:isToday?C.teal:"transparent", color:isToday?C.bg:past?C.dim:C.ink }}>{dd}</span>
                {bs ? <span style={{ fontSize:8, fontWeight:750, color:"#fff", background:C.red, borderRadius:4, padding:"1px 3px", lineHeight:1.2 }}>BS</span>
                  : rating>0 && <span style={{ fontSize:isMobile?9.5:10.5, fontWeight:650, color:rating>=7?C.green:rating>=5?C.dim:C.gold, fontVariantNumeric:"tabular-nums" }}>{rating}{isMobile?"":"/10"}</span>}
              </div>
              {evArr.slice(0,maxShow).map((e,j)=> <div key={j} style={{ fontSize:isMobile?9.5:11, color:C.pink, fontWeight:650, lineHeight:1.25, background:`${C.pink}1F`, borderRadius:4, padding:isMobile?"1px 3px":"2px 5px", overflow:"hidden", ...(isMobile?{ display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", wordBreak:"break-word" }:{ whiteSpace:"nowrap", textOverflow:"ellipsis" }) }}>{e}</div>)}
              {evArr.length>maxShow && <div style={{ fontSize:9, color:C.dim, fontWeight:600 }}>+{evArr.length-maxShow}</div>}
              {!isMobile && nBlocks>0 && evArr.length===0 && <div style={{ fontSize:10, color:C.faint }}>{nBlocks} blocks</div>}
              <div style={{ marginTop:"auto", display:"flex", alignItems:"center", justifyContent:"space-between", gap:2, minHeight:16 }}>
                {isMon ? <span style={{ fontSize:8.5, fontWeight:750, letterSpacing:0.3, color:isB?C.cyan:C.pink, background:`${isB?C.cyan:C.pink}1F`, borderRadius:4, padding:"1px 4px" }}>{isB?"B":"A"}</span>
                  : (isMobile && nBlocks>0 && evArr.length===0 ? <span style={{ width:4, height:4, borderRadius:R.pill, background:C.faint, marginLeft:3 }} title={`${nBlocks} blocks`}/> : <span/>)}
                <button aria-label={`Add event on ${fmt(iso)}`} onClick={(e)=>{ e.stopPropagation(); setNewEv(""); setEditCell(iso); }} style={{ width:18, height:18, borderRadius:5, border:"none", background:"transparent", color:C.faint, fontSize:14, cursor:"pointer", lineHeight:1, padding:0 }}>+</button>
              </div>
            </div>
          );
        })}
      </div>

      {editCell && (()=>{ const iso=editCell; const evArr=evList(events[iso]); return (
        <Sheet close={()=>{ setEditCell(null); setNewEv(""); }} title={fmt(iso)} maxWidth={360}
          right={<button onClick={()=>{ setDate(iso); setTab("today"); }} style={{ ...addBtn, width:"auto", padding:"5px 12px", fontSize:12 }}>Open day →</button>}>
            {evArr.length===0 && <div style={{ fontSize:12, color:C.faint, marginBottom:10 }}>No events yet — add as many as you like.</div>}
            {evArr.map((e,j)=> <div key={j} style={{ display:"flex", gap:6, marginBottom:7, alignItems:"center" }}>
              <span style={{ width:7,height:7,borderRadius:"50%",background:C.pink,flexShrink:0 }}/>
              <input value={e} onChange={ev=>editEvent(iso,j,ev.target.value)} style={{ ...inp, flex:1, fontSize:13 }}/>
              <button onClick={()=>removeEvent(iso,j)} style={delBtn}>×</button>
            </div>)}
            <div style={{ display:"flex", gap:6, marginTop:8, marginBottom:14 }}>
              <input autoFocus value={newEv} onChange={e=>setNewEv(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter"){ addEvent(iso,newEv); setNewEv(""); } }} placeholder="Add an event + Enter…" style={{ ...inp, flex:1 }}/>
              <button onClick={()=>{ addEvent(iso,newEv); setNewEv(""); }} style={{ ...addBtn, width:"auto", padding:"0 16px", borderColor:C.green, color:C.green }}>Add</button>
            </div>
            <button onClick={()=>{ setEditCell(null); setNewEv(""); }} style={addBtn}>Done</button>
        </Sheet>
      ); })()}
      <div style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:"6px 14px", marginTop:SP.lg, fontSize:11, color:C.dim }}>
        <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><span style={{ width:14, height:3, borderRadius:2, background:DAY_KINDS.off.bar }}/>off school</span>
        <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><span style={{ width:14, height:3, borderRadius:2, background:DAY_KINDS.away.bar }}/>away</span>
        <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><span style={{ width:14, height:3, borderRadius:2, background:DAY_KINDS.exam.bar }}/>exams</span>
        <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><span style={{ width:14, height:3, borderRadius:2, background:DAY_KINDS.interview.bar }}/>interviews</span>
        <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><span style={{ width:10, height:10, borderRadius:3, background:`${C.pink}33` }}/>event</span>
        <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><span style={{ color:C.green, fontWeight:650 }}>7</span>day score</span>
        <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><span style={{ width:4, height:4, borderRadius:R.pill, background:C.faint }}/>planned</span>
      </div>
      <Mini>Tap a day to open & plan it · tap + to add events</Mini>
    </div>
  );
}

// ============ TRENDS ============
function TrendsView({ allDays,links,cfg }){
  const isMobile = useIsMobile();
  const sorted = useMemo(()=>Object.values(allDays).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date)),[allDays]);
  if(sorted.length<2) return <Empty big>Log at least 2 days to see trends. Your behaviour patterns accumulate here over weeks and months — including your BS-day count, the metric to actually beat.</Empty>;
  const last30 = sorted.slice(-30);
  // Bar strip with a baseline and a dashed target; an all-zero series gets an honest empty state.
  const Bars = ({ data,color,max,target })=> data.every(v=>!v)
    ? <div style={{ height:90, marginTop:8, display:"flex", alignItems:"center", justifyContent:"center", border:`1px dashed ${C.line}`, borderRadius:R.sm, fontSize:12, color:C.dim }}>Nothing logged in the last 30 days</div>
    : <div style={{ position:"relative", display:"flex", alignItems:"flex-end", gap:2, height:90, marginTop:8, borderBottom:`1px solid ${C.line}` }}>
        {target!=null && <div style={{ position:"absolute", left:0, right:0, bottom:`${target/max*100}%`, borderTop:`1px dashed ${C.faint}`, pointerEvents:"none" }}/>}
        {data.map((v,i)=> <div key={i} title={String(v)} style={{ flex:1, minWidth:3, height:v?`${Math.max(3,v/max*100)}%`:0, background:color, borderRadius:"3px 3px 0 0", opacity:i===data.length-1?1:0.8 }}/>)}
      </div>;
  const ratings=last30.map(d=>d.rating||0), prod=last30.map(d=>+d.prodHours||0), sleepH=last30.map(d=>d.breakdown.Sleep||0);
  const maxProd=Math.max(8,...prod), maxSleep=Math.max(10,...sleepH);
  const streaks = HABITS.map(h=>{ const s=habitStatsFor(sorted,h.key,links,(cfg||{})[h.key]); return {...h,streak:s.cur,unit:s.mode==="weekly"?"wk":""}; });
  const habitRate = HABITS.map(h=>({ ...h, rate:habitStatsFor(sorted,h.key,links,(cfg||{})[h.key]).rate }));
  const bsTotal = sorted.filter(d=>d.bs).length;
  const bsRate = Math.round(bsTotal/sorted.length*100);
  const repsRate = Math.round(sorted.filter(d=>d.reps?.done).length/sorted.length*100);
  const allAdh = sorted.map(d=>({ total:(d.blocks||[]).length, done:(d.blocks||[]).filter(b=>b.status!=="missed").length })).filter(x=>x.total>0);
  const adhT = allAdh.reduce((s,x)=>s+x.total,0), adhD = allAdh.reduce((s,x)=>s+x.done,0);
  const adhPct = adhT ? Math.round(adhD/adhT*100) : 0;
  const adhDaysCount = allAdh.length;
  // BS-free streak (consecutive recent days without BS)
  let bsFreeStreak=0; for(let i=sorted.length-1;i>=0;i--){ if(!sorted[i].bs) bsFreeStreak++; else break; }

  return (
    <div>
      <PageHeader eyebrow={`${sorted.length} days logged`} title="Trends" sub="The long game — what the logs say over weeks, not days."/>

      <Panel accent={C.teal} title="Plan adherence" style={{ marginBottom:SP.lg }} sub="of what you drew, how much you did — drive this up">
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:SP.sm }}>
          <Stat label="Adherence" value={adhPct} sub="%" color={adhPct>=70?C.green:adhPct>=40?C.gold:C.red}/>
          <Stat label="Blocks kept" value={adhD} sub={`/${adhT}`} color={C.teal}/>
          <Stat label="Days planned" value={adhDaysCount} color={C.dim}/>
        </div>
      </Panel>

      <Panel accent={C.red} title="The BS metric" style={{ marginBottom:SP.lg }} sub="wasted mornings — drive this down">
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:SP.sm }}>
          <Stat label="BS days total" value={bsTotal} color={C.red}/>
          <Stat label="BS rate" value={bsRate} sub="%" color={C.red}/>
          <Stat label="Current BS-free streak" value={bsFreeStreak} color={C.green}/>
        </div>
      </Panel>

      <Panel accent={C.gold} title="Current streaks" style={{ marginBottom:SP.lg }}>
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"repeat(3,minmax(0,1fr))":"repeat(5,minmax(0,1fr))", gap:SP.sm }}>
          {streaks.map(s=> <div key={s.key} style={{ background:C.panel2, borderRadius:R.md, padding:`${SP.md}px ${SP.sm}px`, display:"flex", flexDirection:"column", alignItems:"center", gap:6, minWidth:0 }}>
            <Ring pct={s.streak/(s.unit?8:30)} color={s.streak>0?s.color:C.faint} value={<>{s.streak}<span style={{ fontSize:10, color:C.faint }}>{s.unit||"d"}</span></>} label="streak" size={60}/>
            <div style={{ fontSize:11, color:C.dim, textAlign:"center", lineHeight:1.3 }}>{s.label}</div>
          </div>)}
        </div>
      </Panel>

      <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"1fr 1fr", gap:SP.lg }}>
        <Panel accent={C.teal} title="Day score" sub="Last 30 logged days · dashed line = 7"><Bars data={ratings} color={C.teal} max={10} target={7}/><Mini>Avg {(ratings.reduce((a,b)=>a+b,0)/ratings.length).toFixed(1)}/10</Mini></Panel>
        <Panel accent={C.green} title="Productive hours" sub="Last 30 logged days"><Bars data={prod} color={C.green} max={maxProd}/><Mini>Total {prod.reduce((a,b)=>a+b,0)}h · avg {(prod.reduce((a,b)=>a+b,0)/prod.length).toFixed(1)}h/day</Mini></Panel>
        <Panel accent={C.sleep} title="Sleep hours" sub="Last 30 logged days · dashed line = 8h"><Bars data={sleepH} color={C.sleep} max={maxSleep} target={8}/><Mini>Avg {(sleepH.reduce((a,b)=>a+b,0)/sleepH.length).toFixed(1)}h — target 8h+</Mini></Panel>
        <Panel accent={C.purple} title="Consistency" sub="Share of logged days each habit was done">
          {habitRate.map(h=> <div key={h.key} style={{ marginBottom:9 }}><div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}><span style={{ color:C.dim }}>{h.label}</span><span style={{ color:h.color }}>{h.rate}%</span></div><div style={{ height:7, background:C.panel2, borderRadius:4, overflow:"hidden" }}><div style={{ width:`${h.rate}%`, height:"100%", background:h.color }}/></div></div>)}
          <div style={{ marginBottom:2 }}><div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}><span style={{ color:C.dim }}>Daily reps</span><span style={{ color:C.green }}>{repsRate}%</span></div><div style={{ height:7, background:C.panel2, borderRadius:4, overflow:"hidden" }}><div style={{ width:`${repsRate}%`, height:"100%", background:C.green }}/></div></div>
        </Panel>
      </div>
    </div>
  );
}

// ============ DAY TYPES EDITOR ============
function DayTypesView({ dayTypes,save,weekMap,saveWeekMap,weekMapB,saveWeekMapB,weekAnchorA,saveWeekAnchor,flash }){
  const isMobile = useIsMobile();
  const [selId,setSelId] = useState(Object.keys(dayTypes)[0]);
  const [wkTab,setWkTab] = useState("A");
  const currentIsB = weekIsB(todayISO(), weekAnchorA);
  const sel = dayTypes[selId];
  const updType=(patch)=> save({ ...dayTypes, [selId]:{ ...sel, ...patch } });
  const newType=()=>{ const id="type-"+Date.now(); save({ ...dayTypes, [id]:{ name:"New Day Type", color:C.teal, blocks:[] } }); setSelId(id); flash("Day type created"); };
  const loadReal=()=>{ if(!window.confirm("Replace your day-type formats and default A/B weeks with your real timetable? (Your logged days stay untouched.)")) return; save(SEED_DAYTYPES); saveWeekMap(DEFAULT_WEEK); saveWeekMapB(DEFAULT_WEEK_B); setSelId(Object.keys(SEED_DAYTYPES)[0]); flash("Loaded your timetable"); };
  const delType=()=>{ if(Object.keys(dayTypes).length<=1) return; if(!confirmDel(`the "${sel?.name||"day type"}" format`)) return; const copy={...dayTypes}; delete copy[selId]; save(copy); setSelId(Object.keys(copy)[0]); };
  const blocksWithIds = useMemo(()=> (sel?.blocks||[]).map((b,i)=>({ id:b.id||1000+i, done:false, ...b })),[sel]);
  const saveTimelineBlocks=(updater)=>{ const cur=blocksWithIds; const next=typeof updater==="function"?updater(cur):updater; updType({ blocks: next.map(({id,done,...rest})=>rest) }); };

  return (
    <div>
      <PageHeader eyebrow="Formats" title="Day Types" sub="Build a format once · apply it to any day from the Today tab"/>
      <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"260px 1fr", gap:18 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
          <Panel accent={C.teal} title="Your Formats">
            {Object.entries(dayTypes).map(([id,t])=> <button key={id} onClick={()=>setSelId(id)} style={{ display:"flex", alignItems:"center", gap:8, width:"100%", padding:"9px 10px", borderRadius:8, marginBottom:4, cursor:"pointer", textAlign:"left", border:`1px solid ${selId===id?dtColor(t.color):"transparent"}`, background:selId===id?C.panel2:"transparent", color:C.ink, fontSize:13 }}><span style={{ width:9,height:9,borderRadius:"50%",background:dtColor(t.color),flexShrink:0 }}/><span style={{ flex:1 }}>{t.name}</span><span style={{ fontSize:10, color:C.faint }}>{(t.blocks||[]).length}</span></button>)}
            <button onClick={newType} style={{ ...addBtn, marginTop:8 }}>+ New day type</button>
            <button onClick={loadReal} style={{ ...addBtn, marginTop:6, borderColor:C.pink, color:C.pink }}>↺ Load my real timetable</button>
          </Panel>
          <Panel accent={C.gold} title="Default Week (A / B)">
            <Label>This week is currently</Label>
            <div style={{ display:"flex", gap:6, marginBottom:14 }}>
              {["A","B"].map(w=>{ const active=(w==="B")===currentIsB; return (
                <button key={w} onClick={()=>{ const thisMon=weekKeyOf(todayISO()); saveWeekAnchor(w==="A"?thisMon:addDays(thisMon,-7)); flash(`This week set to Week ${w}`); }}
                  style={{ flex:1, padding:"9px", borderRadius:8, cursor:"pointer", fontWeight:700, border:`1px solid ${active?C.gold:C.line}`, background:active?C.gold:"transparent", color:active?"#0b0b0b":C.dim }}>Week {w}{active?" ✓":""}</button>
              ); })}
            </div>
            <div style={{ display:"flex", gap:6, marginBottom:10 }}>
              {["A","B"].map(w=> <button key={w} onClick={()=>setWkTab(w)} style={{ flex:1, padding:"7px", cursor:"pointer", fontSize:12, fontWeight:600, border:"none", background:"transparent", color:wkTab===w?C.ink:C.faint, borderBottom:`2px solid ${wkTab===w?C.gold:C.line}` }}>Editing Week {w}</button>)}
            </div>
            <Label>Format that auto-loads each weekday on a fresh Week {wkTab} day</Label>
            {DAYS.map(d=>{ const map=wkTab==="A"?weekMap:weekMapB; const saver=wkTab==="A"?saveWeekMap:saveWeekMapB;
              return <div key={d} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:7 }}><span style={{ width:42, fontSize:12, color:C.dim }}>{d.slice(0,3)}</span><select value={map[d]||"blank"} onChange={e=>saver({ ...map, [d]:e.target.value })} style={{ ...inp, flex:1, fontSize:12, cursor:"pointer" }}>{Object.entries(dayTypes).map(([id,t])=><option key={id} value={id} style={{ background:C.panel }}>{t.name}</option>)}</select></div>;
            })}
            <Mini>Weeks alternate A → B → A automatically. Just tell it which letter this week is.</Mini>
          </Panel>
        </div>
        <div>
          {sel && (
            <Panel accent={dtColor(sel.color)} title={null}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16, flexWrap:"wrap" }}>
                <input value={sel.name} onChange={e=>updType({name:e.target.value})} style={{ ...inp, flex:1, minWidth:160, fontSize:16, fontWeight:600 }}/>
                <div style={{ display:"flex", gap:5 }}>{[C.pink,C.cyan,C.blue,C.green,C.gold,C.purple,C.teal,C.sleep,C.red].map(col=> <button key={col} onClick={()=>updType({color:col})} style={{ width:22,height:22,borderRadius:"50%",background:col,cursor:"pointer",border:dtColor(sel.color)===col?"2px solid #fff":"2px solid transparent" }}/>)}</div>
                <button onClick={delType} style={delBtn}>×</button>
              </div>
              <div style={{ fontSize:11, color:C.faint, marginBottom:10 }}>Edit this format's blocks — same controls as the day timeline. This becomes the starting layout whenever you apply this type.</div>
              <Timeline blocks={blocksWithIds} onChange={saveTimelineBlocks} />
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

// ============ HABITS (contribution grid + streak rings + block linking) ============
const GRID_WEEKS = 18;
// ============ DISCIPLINE CHART — good habits up, bad habits down, over time ============
// Catmull-Rom through each run of logged days; control points clamped so the curve never
// overshoots the axis. Unlogged days break the line rather than being drawn as zero.
function smoothPath(p,lo,hi){
  if(p.length===1) return `M${p[0][0]},${p[0][1]}`;
  const cl=(y)=>Math.max(lo,Math.min(hi,y));
  let d=`M${p[0][0]},${p[0][1]}`;
  for(let i=0;i<p.length-1;i++){
    const p0=p[i-1]||p[i], p1=p[i], p2=p[i+1], p3=p[i+2]||p2;
    d+=` C${p1[0]+(p2[0]-p0[0])/6},${cl(p1[1]+(p2[1]-p0[1])/6)} ${p2[0]-(p3[0]-p1[0])/6},${cl(p2[1]-(p3[1]-p1[1])/6)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
function DisciplineChart({ allDays, links, bad }){
  const [span,setSpan] = useState(30);
  const today=todayISO();
  const isos=[]; for(let i=span-1;i>=0;i--) isos.push(addDays(today,-i));
  const dt=useMemo(()=>disciplineTrue(allDays,isos,links,bad),[allDays,links,bad,span,today]);
  const scores=dt.map(x=>x.v), estd=dt.map(x=>x.est);
  const nGood=HABITS.length+1, nBad=Math.max(1,(bad||DEFAULT_BAD).length)+1;   // +1 each way: library can score +2 or −1
  const yMax=nGood, yMin=-nBad;
  // 7-day trend: mean of whatever was logged in the trailing week
  const trend=scores.map((_,i)=>{ const w=scores.slice(Math.max(0,i-6),i+1).filter(v=>v!==null); return w.length? w.reduce((a,b)=>a+b,0)/w.length : null; });
  const W=720,H=230,L=34,R=12,T=14,B=26, iw=W-L-R, ih=H-T-B;
  const X=(i)=> L + (span===1?iw/2: i*iw/(span-1));
  const Y=(v)=> T + (yMax-v)*ih/(yMax-yMin);
  const runs=(arr)=>{ const out=[]; let cur=[]; arr.forEach((v,i)=>{ if(v===null){ if(cur.length) out.push(cur); cur=[]; } else cur.push([X(i),Y(v)]); }); if(cur.length) out.push(cur); return out; };
  const lineRuns=runs(scores), trendRuns=runs(trend);
  const zy=Y(0);
  const logged=scores.filter(v=>v!==null);
  const avg=(a)=> a.length? (a.reduce((x,y)=>x+y,0)/a.length) : null;
  const last7=scores.slice(-7).filter(v=>v!==null);
  const fmt1=(v)=> v===null?"—":(v>0?"+":"")+(Math.round(v*10)/10);
  const nEst=estd.filter((e,i)=>e&&scores[i]!==null).length;
  const todayScore=scores[scores.length-1];
  const col=(v)=> v>=3?C.green : v>=1?C.teal : v===0?C.dim : C.red;
  const lbl=(iso)=>{ const d=pd(iso); return `${d.getDate()}/${d.getMonth()+1}`; };
  const step=span<=30?5:15;
  return (
    <Panel accent={C.teal} title="Discipline over time" style={{ marginBottom:18 }} right={
      <div style={{ display:"flex", gap:6 }}>{[30,90].map(n=> <button key={n} onClick={()=>setSpan(n)} style={{ fontSize:11, padding:"3px 9px", borderRadius:10, cursor:"pointer", border:`1px solid ${span===n?C.teal:C.line}`, background:span===n?C.teal:"transparent", color:span===n?"#0b0b0b":C.dim }}>{n}d</button>)}</div>}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", height:"auto", display:"block" }} role="img" aria-label="Daily discipline score">
        <defs>
          <clipPath id="dc-above"><rect x={L} y={T} width={iw} height={Math.max(0,zy-T)}/></clipPath>
          <clipPath id="dc-below"><rect x={L} y={zy} width={iw} height={Math.max(0,T+ih-zy)}/></clipPath>
        </defs>
        {Array.from({length:yMax-yMin+1},(_,k)=>yMax-k).map(v=> <g key={v}>
          <line x1={L} x2={W-R} y1={Y(v)} y2={Y(v)} stroke={v===0?C.dim:C.line} strokeWidth={v===0?1.2:1} strokeDasharray={v===0?"":"2 4"}/>
          <text x={L-8} y={Y(v)+4} fontSize="11" fill={v===0?C.dim:C.faint} textAnchor="end">{v>0?"+":""}{v}</text>
        </g>)}
        {lineRuns.map((r,i)=>{ const path=smoothPath(r,T,T+ih); const area=`${path} L${r[r.length-1][0]},${zy} L${r[0][0]},${zy} Z`; return <g key={"a"+i}>
          <path d={area} fill={C.teal} opacity="0.16" clipPath="url(#dc-above)"/>
          <path d={area} fill={C.red} opacity="0.20" clipPath="url(#dc-below)"/>
        </g>; })}
        {trendRuns.map((r,i)=> <path key={"t"+i} d={smoothPath(r,T,T+ih)} fill="none" stroke={C.gold} strokeWidth="1.6" strokeDasharray="5 4" opacity="0.85"/>)}
        {lineRuns.map((r,i)=> <path key={"l"+i} d={smoothPath(r,T,T+ih)} fill="none" stroke={C.teal} strokeWidth="2.2"/>)}
        {scores.map((v,i)=> v===null?null: <circle key={"d"+i} cx={X(i)} cy={Y(v)} r={i===span-1?4.5:3} fill={estd[i]?C.panel:col(v)} stroke={i===span-1?C.ink:(estd[i]?col(v):"none")} strokeWidth="1.5"><title>{`${isos[i]} · ${fmt1(v)}${estd[i]?" (part-estimated)":""}`}</title></circle>)}
        {isos.map((iso,i)=> (i%step===0||i===span-1) ? <text key={"x"+i} x={X(i)} y={H-8} fontSize="10" fill={i===span-1?C.ink:C.faint} textAnchor="middle">{i===span-1?"today":lbl(iso)}</text> : null)}
      </svg>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(64px,1fr))", gap:8, marginTop:10 }}>
        <Stat label="Today" value={fmt1(todayScore)} color={todayScore===null?C.faint:col(todayScore)}/>
        <Stat label="7-day avg" value={fmt1(avg(last7))} color={C.gold}/>
        <Stat label={`${span}-day avg`} value={fmt1(avg(logged))} color={C.teal}/>
        <Stat label="Best day" value={logged.length?fmt1(Math.max(...logged)):"—"} color={C.green}/>
        <Stat label="Known" value={logged.length-nEst} sub={`/${span}`} color={C.dim}/>
      </div>
      <Mini>Each day = good habits done − bad habits that happened (max +{nGood}). Bed comes from Garmin where it has the night (asleep by 23:15, Fri/Sat 00:15). Library: +1, +2 for 3h+ locked in, −1 for 3h+ pissing about. Habits you didn't mention count at your recent rate for them, not as fails — {nEst} hollow dot{nEst===1?" is":"s are"} part-estimated. <span style={{ color:C.gold }}>Dashed</span> = 7-day trend. Gaps = nothing known.</Mini>
    </Panel>
  );
}

// ============ METRIC CHART — one number per day over time (Dan, 12 Nov) ============
// Same drawing as the discipline chart: a smooth line through logged days, gaps where nothing was
// logged (never drawn as zero), a dashed 7-day trend, and an optional target band.
function MetricChart({ allDays, title, accent, get, isEst, yMin, yMax, ticks, target, targetLabel, note, unitFmt }){
  const [span,setSpan] = useState(30);
  const today=todayISO();
  const first=Object.keys(allDays).filter(k=>get(allDays[k])!==null).sort()[0];
  const allN=first? Math.max(30, Math.round((pd(today)-pd(first))/86400000)+1) : 30;
  const n= span==="all"? allN : span;
  const isos=[]; for(let i=n-1;i>=0;i--) isos.push(addDays(today,-i));
  const vals=isos.map(iso=>{ const d=allDays[iso]; return d? get(d) : null; });
  const est=isos.map(iso=>{ const d=allDays[iso]; return !!(d && isEst && isEst(d)); });
  const nEst=est.filter((e,i)=>e && vals[i]!==null).length;
  const trend=vals.map((_,i)=>{ const w=vals.slice(Math.max(0,i-6),i+1).filter(v=>v!==null); return w.length? w.reduce((a,b)=>a+b,0)/w.length : null; });
  const W=720,H=210,L=34,R=12,T=14,B=26, iw=W-L-R, ih=H-T-B;
  const X=(i)=> L + (n===1?iw/2: i*iw/(n-1));
  const Y=(v)=> T + (yMax-Math.max(yMin,Math.min(yMax,v)))*ih/(yMax-yMin);
  const runs=(arr)=>{ const out=[]; let cur=[]; arr.forEach((v,i)=>{ if(v===null){ if(cur.length) out.push(cur); cur=[]; } else cur.push([X(i),Y(v)]); }); if(cur.length) out.push(cur); return out; };
  const logged=vals.filter(v=>v!==null);
  const avg=(a)=> a.length? a.reduce((x,y)=>x+y,0)/a.length : null;
  const f=(v)=> v===null?"—":(unitFmt?unitFmt(v):String(Math.round(v*10)/10));
  const last7=vals.slice(-7).filter(v=>v!==null);
  const latest=[...vals].reverse().find(v=>v!==null);
  const lbl=(iso)=>{ const d=pd(iso); return `${d.getDate()}/${d.getMonth()+1}`; };
  const step=Math.max(1,Math.round(n/6));
  const id=title.replace(/\W/g,"");
  return (
    <Panel accent={accent} title={title} style={{ marginBottom:18 }} right={
      <div style={{ display:"flex", gap:6 }}>{[30,90,"all"].map(k=> <button key={k} onClick={()=>setSpan(k)} style={{ fontSize:11, padding:"3px 9px", borderRadius:10, cursor:"pointer", border:`1px solid ${span===k?accent:C.line}`, background:span===k?accent:"transparent", color:span===k?"#0b0b0b":C.dim }}>{k==="all"?"All":k+"d"}</button>)}</div>}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", height:"auto", display:"block" }} role="img" aria-label={title}>
        <defs><linearGradient id={"mg"+id} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={accent} stopOpacity="0.28"/><stop offset="100%" stopColor={accent} stopOpacity="0"/></linearGradient></defs>
        {target!=null && <rect x={L} y={T} width={iw} height={Math.max(0,Y(target)-T)} fill={C.green} opacity="0.06"/>}
        {ticks.map(v=> <g key={v}>
          <line x1={L} x2={W-R} y1={Y(v)} y2={Y(v)} stroke={v===target?C.green:C.line} strokeWidth="1" strokeDasharray={v===target?"":"2 4"} opacity={v===target?0.6:1}/>
          <text x={L-8} y={Y(v)+4} fontSize="11" fill={v===target?C.green:C.faint} textAnchor="end">{v}</text>
        </g>)}
        {runs(vals).map((r,i)=>{ const path=smoothPath(r,T,T+ih); return <path key={"a"+i} d={`${path} L${r[r.length-1][0]},${T+ih} L${r[0][0]},${T+ih} Z`} fill={`url(#mg${id})`}/>; })}
        {runs(trend).map((r,i)=> <path key={"t"+i} d={smoothPath(r,T,T+ih)} fill="none" stroke={C.gold} strokeWidth="1.6" strokeDasharray="5 4" opacity="0.85"/>)}
        {runs(vals).map((r,i)=> <path key={"l"+i} d={smoothPath(r,T,T+ih)} fill="none" stroke={accent} strokeWidth="2.2"/>)}
        {n<=90 && vals.map((v,i)=> v===null?null: <circle key={"d"+i} cx={X(i)} cy={Y(v)} r={i===n-1?4.5:2.6} fill={est[i]?C.panel:(target!=null&&v>=target?C.green:accent)} stroke={est[i]?accent:"none"} strokeWidth="1.2"><title>{`${isos[i]} · ${f(v)}${est[i]?" (estimate)":""}`}</title></circle>)}
        {isos.map((iso,i)=> (i%step===0||i===n-1) ? <text key={"x"+i} x={X(i)} y={H-8} fontSize="10" fill={i===n-1?C.ink:C.faint} textAnchor="middle">{i===n-1?"today":lbl(iso)}</text> : null)}
      </svg>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginTop:10 }}>
        <Stat label="Latest" value={f(latest??null)} color={accent}/>
        <Stat label="7-day avg" value={f(avg(last7))} color={C.gold}/>
        <Stat label={span==="all"?"All-time avg":`${n}-day avg`} value={f(avg(logged))} color={C.teal}/>
        <Stat label="Days logged" value={logged.length-nEst} sub={`/${n}`} color={C.dim}/>
      </div>
      <Mini>{note}{nEst>0?` ${nEst} hollow dot${nEst===1?" is an estimate":"s are estimates"} (included in averages).`:""} <span style={{ color:C.gold }}>Dashed</span> = 7-day trend. Gaps = nothing logged.{target!=null?<> <span style={{ color:C.green }}>Green</span> = {targetLabel}.</>:null}</Mini>
    </Panel>
  );
}

// ============ LETTER TO FUTURE YOU — 30 days out (Dan, 27 Oct) ============
function FutureLetter({ letter, saveLetter, letters, saveLetters }){
  const today=todayISO();
  const live=!!(letter && letter.text);
  const [draft,setDraft]=useState(live?letter.text:"");
  const [showOld,setShowOld]=useState(false);
  useEffect(()=>{ setDraft(letter&&letter.text?letter.text:""); },[letter&&letter.written, letter&&letter.text]);
  const left = live ? Math.round((pd(letter.target)-pd(today))/86400000) : null;
  const due = live && left<=0;
  const dirty = draft.trim()!==(live?letter.text:"");
  const save=()=>{ const t=draft.trim(); if(!t) return;
    // editing keeps the original date — rewriting a letter mustn't restart its 30 days
    saveLetter(live ? { ...letter, text:t } : { text:t, written:today, target:addDays(today,30) }); };
  const startNew=()=>{ saveLetters([{ ...letter, closed:today }, ...(letters||[])]); saveLetter(null); setDraft(""); };
  return (
    <Panel accent={C.gold} title="Letter to future you" style={{ marginBottom:18 }} right={live ? <span style={{ fontSize:11, color:due?C.gold:C.faint, fontWeight:due?700:400 }}>{due ? "30 days are up" : `opens in ${left} day${left===1?"":"s"}`}</span> : null}>
      {due && <div style={{ background:`${C.gold}18`, border:`1px solid ${C.gold}55`, borderRadius:10, padding:"10px 12px", marginBottom:12, fontSize:13, color:C.ink }}>
        You wrote this on <b>{fmt(letter.written)}</b>. Read it back honestly — did you do it? Then start the next one.
      </div>}
      <textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={5} placeholder="Hello future me — in 30 days I want to have…"
        style={{ ...inp, width:"100%", resize:"vertical", fontSize:14, lineHeight:1.5, boxSizing:"border-box", fontFamily:"inherit" }}/>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:10, flexWrap:"wrap" }}>
        <button onClick={save} disabled={!dirty||!draft.trim()} style={{ ...addBtn, width:"auto", padding:"6px 14px", opacity:(!dirty||!draft.trim())?0.4:1, borderColor:C.gold, color:C.gold }}>{live?"Save changes":"Seal it — 30 days"}</button>
        {live && <span style={{ fontSize:11, color:C.faint }}>Written {fmt(letter.written)} · opens {fmt(letter.target)}{letter.via==="vault"?" · from your check-in":""}</span>}
        {live && due && <button onClick={startNew} style={{ ...addBtn, width:"auto", padding:"6px 14px", marginLeft:"auto" }}>Archive & write the next one</button>}
      </div>
      {(letters||[]).length>0 && <div style={{ marginTop:14 }}>
        <button onClick={()=>setShowOld(!showOld)} style={{ background:"none", border:"none", color:C.dim, cursor:"pointer", fontSize:12, padding:0 }}>{showOld?"▾":"▸"} Past letters ({letters.length}) — kept, never deleted</button>
        {showOld && letters.map((l,i)=> <div key={i} style={{ marginTop:10, padding:"10px 12px", background:C.panel2, borderRadius:10, fontSize:13, color:C.dim, whiteSpace:"pre-wrap" }}>
          <div style={{ fontSize:11, color:C.faint, marginBottom:6 }}>{fmt(l.written)} → {fmt(l.target)}</div>{l.text}
        </div>)}
      </div>}
    </Panel>
  );
}

// ============ BAD HABITS PANEL ============
const HeatStrip = ({ weeks,cell })=>(
  <div style={{ display:"grid", gridTemplateColumns:`repeat(${weeks.length},minmax(0,1fr))`, gridAutoFlow:"column", gridTemplateRows:"repeat(7,auto)", gap:3 }}>
    {weeks.flat().map(iso=> <div key={iso} title={iso} style={{ aspectRatio:"1", maxWidth:18, width:"100%", borderRadius:3, ...cell(iso) }}/>)}
  </div>
);
function BadHabitsPanel({ allDays, bad, saveBad, weeks }){
  const today=todayISO();
  const [name,setName]=useState("");
  const list=bad||DEFAULT_BAD;
  const add=()=>{ const t=name.trim(); if(!t) return;
    const key="bad-"+t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,24)+"-"+Date.now().toString(36).slice(-4);
    saveBad([...list,{ key, label:t }]); setName(""); };
  const remove=(k)=>{ if(k==="bs") return; if(confirmDel("this bad habit (it stops counting everywhere, past days included)")) saveBad(list.filter(b=>b.key!==k)); };
  const count=(k,n)=>{ let c=0; for(let i=0;i<n;i++) if(badDone(allDays[addDays(today,-i)],k)) c++; return c; };
  const since=(k)=>{ for(let i=0;i<400;i++){ if(badDone(allDays[addDays(today,-i)],k)) return i; } return null; };
  return (
    <Panel accent={C.red} title="Bad habits" style={{ marginTop:18 }} sub="tick when it happens · each one drags the day down">
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        {list.map(b=>{ const s=since(b.key); return (
          <div key={b.key}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8, flexWrap:"wrap" }}>
              <span style={{ fontSize:14, fontWeight:600, color:C.ink, flex:1 }}>{b.label}</span>
              <span style={{ fontSize:11, color:C.faint }}>7d <b style={{ color:count(b.key,7)?C.red:C.green }}>{count(b.key,7)}</b></span>
              <span style={{ fontSize:11, color:C.faint }}>30d <b style={{ color:count(b.key,30)?C.red:C.green }}>{count(b.key,30)}</b></span>
              <span style={{ fontSize:11, color:C.faint }}>clean for <b style={{ color:C.green }}>{s===null?"—":s}</b>{s===null?"":"d"}</span>
              {b.key!=="bs" && <button onClick={()=>remove(b.key)} style={delBtn} title="Remove">×</button>}
            </div>
            <HeatStrip weeks={weeks} cell={(iso)=>{ const d=allDays[iso]; const hit=badDone(d,b.key);
              return { background: iso>today?"transparent" : hit? C.red : d? `${C.green}33` : C.panel2 }; }}/>
          </div>); })}
      </div>
      <div style={{ display:"flex", gap:8, marginTop:14 }}>
        <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter") add(); }} placeholder="Add a bad habit + Enter…" style={{ ...inp, flex:1 }}/>
        <button onClick={add} style={{ ...addBtn, width:"auto", padding:"0 16px", borderColor:C.red, color:C.red }}>Add</button>
      </div>
      <Mini>Green squares are logged days it didn't happen — the streak you're actually protecting. BS day is built in and can't be removed.</Mini>
    </Panel>
  );
}

function HabitsView({ allDays, links, saveLinks, cfg, saveCfg, bad, saveBad, letter, saveLetter, letters, saveLetters }){
  const today = todayISO();
  const start = addDays(weekKeyOf(today), -(GRID_WEEKS-1)*7);
  const weeks = useMemo(()=>{ const arr=[]; for(let w=0;w<GRID_WEEKS;w++){ const col=[]; for(let d=0;d<7;d++) col.push(addDays(start, w*7+d)); arr.push(col); } return arr; },[start]);
  const sorted = useMemo(()=> Object.values(allDays).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date)),[allDays]);
  const updCfg = (key,patch)=> saveCfg({ ...cfg, [key]:{ ...DEFAULT_HCFG, ...(cfg[key]||{}), ...patch } });

  return (
    <div>
      <PageHeader eyebrow={`Last ${GRID_WEEKS} weeks`} title="Habits" sub="Don't break the chain · ❄ freeze a day from the Today tab"/>
      <DisciplineChart allDays={allDays} links={links} bad={bad}/>
      <MetricChart allDays={allDays} title="Sleep score" accent={C.sleep} yMin={0} yMax={100} ticks={[0,25,50,75,100]}
        target={80} targetLabel="80+, Garmin's 'good'" get={(d)=> d.sleep && d.sleep.score!=null ? d.sleep.score : null}
        note="Garmin's 0–100 score, on the morning you woke. Arrives with the monthly export."/>
      <MetricChart allDays={allDays} title="How the day felt" accent={C.pink} yMin={0} yMax={10} ticks={[0,2,4,6,8,10]}
        target={8} targetLabel="8+" get={scoreOf} isEst={(d)=>!!d.ratingEst}
        note="Your own 0–10 score for the day, from the check-in or the Today tab."/>
      <FutureLetter letter={letter} saveLetter={saveLetter} letters={letters} saveLetters={saveLetters}/>
      <div style={{ display:"flex", flexDirection:"column", gap:SP.lg, marginTop:SP.lg }}>
        {HABITS.map(h=>{
          const c={ ...DEFAULT_HCFG, ...(cfg[h.key]||{}) };
          const s=habitStatsFor(sorted,h.key,links,c);
          const str=habitStrength(sorted,h.key,links);
          const quit=c.type==="quit";
          const unit=s.mode==="weekly"?"wk":"d";
          const streakWord=quit?"clean":"streak";
          return (
            <Panel key={h.key} accent={h.color} title={quit?`${h.label} · QUIT`:h.label} right={
              <select value={links[h.key]||""} onChange={e=>saveLinks({ ...links, [h.key]: e.target.value })} style={{ ...inp, fontSize:11, padding:"5px 7px", cursor:"pointer", flexShrink:0, maxWidth:132 }}>
                <option value="">Manual tick</option>
                {CAT_KEYS.map(cat=> <option key={cat} value={cat} style={{ background:C.panel }}>Auto: {cat} block</option>)}
              </select>}>
              <div style={{ display:"flex", gap:SP.md, alignItems:"center", marginBottom:SP.md }}>
                {s.mode==="weekly"
                  ? <Ring pct={s.now/s.per} color={h.color} value={`${s.now}/${s.per}`} label="this wk"/>
                  : <Ring pct={s.cur/30} color={h.color} value={s.cur} label={streakWord}/>}
                <div style={{ flex:1, minWidth:0, display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:SP.sm }}>
                  <Stat label={quit?"Days clean":"Current"} value={s.cur} sub={unit} color={h.color}/>
                  <Stat label={quit?"Longest clean":"Longest"} value={s.lng} sub={unit} color={C.gold}/>
                  <Stat label="All-time" value={s.rate} sub="%" color={C.dim}/>
                </div>
              </div>
              {/* habit strength — decays gently on a miss instead of resetting to zero */}
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                <span style={{ fontSize:11, color:C.faint, width:56 }}>Strength</span>
                <div style={{ flex:1, height:7, background:C.panel2, borderRadius:4, overflow:"hidden" }}><div style={{ width:`${str}%`, height:"100%", background:h.color, opacity:0.8 }}/></div>
                <span style={{ fontSize:12, color:str>=70?C.green:str>=35?C.gold:C.dim, fontWeight:600, width:34, textAlign:"right" }}>{str}%</span>
              </div>
              <div style={{ marginBottom:SP.md }}>
                <HeatStrip weeks={weeks} cell={(iso)=>{ const d=allDays[iso]; const done=habitDone(d,h.key,links);
                  return { boxSizing:"border-box", border:d&&d.frozen?`1px solid ${C.blue}`:"none", background: iso>today?"transparent" : d&&d.frozen?"transparent" : done? h.color : d? `${h.color}2E` : C.panel2 }; }}/>
              </div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
                <span style={{ fontSize:11, color:C.faint }}>Goal:</span>
                {[[7,"Daily"],[5,"5×/wk"],[4,"4×/wk"],[3,"3×/wk"],[2,"2×/wk"],[1,"1×/wk"]].map(([n,l])=>
                  <button key={n} onClick={()=>updCfg(h.key,{per:n})} style={{ fontSize:11.5, fontWeight:600, minHeight:30, padding:"4px 10px", borderRadius:R.pill, cursor:"pointer", border:`1px solid ${c.per===n?h.color:C.line}`, background:c.per===n?h.color:"transparent", color:c.per===n?"#0b0b0b":C.dim }}>{l}</button>)}
                <button onClick={()=>updCfg(h.key,{type:quit?"build":"quit"})} style={{ fontSize:11, padding:"4px 9px", borderRadius:12, cursor:"pointer", marginLeft:"auto", border:`1px solid ${quit?C.red:C.line}`, background:quit?C.red:"transparent", color:quit?"#fff":C.dim }}>{quit?"Quit habit ✓":"Make it a quit habit"}</button>
              </div>
            </Panel>
          );
        })}
      </div>
      <BadHabitsPanel allDays={allDays} bad={bad} saveBad={saveBad} weeks={weeks}/>
      <Mini>Quota habits (e.g. 3×/wk) streak by weeks hit, and this week can't break until it's over. Frozen days show as ❄ outlines — they never break a chain. Strength is the honest score: one miss dents it, consistency rebuilds it.</Mini>
    </div>
  );
}

// ============ MASTER TO-DO LIST (long-term, Microsoft To Do style) ============
// Dan, 2 Nov: "an important to-do list and a daily, small things list... it's clouded with small
// random things. Same place, just separated." Each row carries `list`: "big" (macro — DofE, the
// interview campaign, the ISA) or "small" (daily odds and ends). Rows from before the split count
// as small; one tap on ⇅ moves a row across.
const isBig = (t)=> t && t.list==="big";
function TodoListView({ todos,save,flash }){
  const [text,setText] = useState("");
  const [due,setDue] = useState("");
  const [star,setStar] = useState(false);
  const [toBig,setToBig] = useState(false);
  const [showDone,setShowDone] = useState(false);
  const [editId,setEditId] = useState(null);
  const today = todayISO();

  const add=()=>{ const t=text.trim(); if(!t) return;
    save([{ id:Date.now(), text:t, done:false, star, due:due||null, created:today, list:toBig?"big":"small" }, ...todos]);
    setText(""); setDue(""); setStar(false); flash(toBig?"Added to Big picture":"Added to Daily"); };
  const upd=(id,p)=> save(todos.map(t=>t.id===id?{...t,...p}:t));
  const del=(id)=> save(todos.filter(t=>t.id!==id));
  const move=(t)=>{ upd(t.id,{ list:isBig(t)?"small":"big" }); flash(isBig(t)?"Moved to Daily":"Moved to Big picture"); };
  const clearDone=()=>{ if(confirmDel("all completed tasks")) save(todos.filter(t=>!t.done)); };

  const open = todos.filter(t=>!t.done);
  const done = todos.filter(t=>t.done);
  const srt = (a,b)=> (b.star?1:0)-(a.star?1:0) || String(a.due||"9999").localeCompare(String(b.due||"9999")) || b.id-a.id;
  const big = open.filter(isBig).sort(srt);
  const small = open.filter(t=>!isBig(t));
  const smallGroups = [
    { key:"overdue", title:"Overdue",  color:C.red,  items: small.filter(t=>t.due && t.due<today).sort(srt) },
    { key:"today",   title:"Today",    color:C.teal, items: small.filter(t=>t.due===today).sort(srt) },
    { key:"upcoming",title:"Upcoming", color:C.gold, items: small.filter(t=>t.due && t.due>today).sort(srt) },
    { key:"someday", title:"Any time", color:C.dim,  items: small.filter(t=>!t.due).sort(srt) },
  ];

  const Row = ({ t, bigRow })=>(
    <div style={{ display:"flex", alignItems:"flex-start", gap:10, padding:bigRow?"12px 0":"9px 0", borderBottom:`1px solid ${C.line}` }}>
      <Check on={t.done} color={bigRow?C.purple:t.star?C.gold:C.teal} onClick={()=>{ upd(t.id,{done:!t.done}); }} size={bigRow?24:20}/>
      <div style={{ flex:1, minWidth:0 }}>
        {/* titles wrap so the whole task is readable on a phone; tap the text to edit it */}
        {editId===t.id
          ? <textarea autoFocus value={t.text} onChange={e=>upd(t.id,{text:e.target.value})} onBlur={()=>setEditId(null)} onKeyDown={e=>{ if(e.key==="Enter"){ e.preventDefault(); setEditId(null); } }} rows={Math.max(1,Math.ceil(t.text.length/34))}
              style={{ ...inp, width:"100%", fontSize:bigRow?15:14.5, fontWeight:bigRow||t.star?600:450, padding:"4px 6px", resize:"none", lineHeight:1.35 }}/>
          : <div onClick={()=>setEditId(t.id)} style={{ fontSize:bigRow?15:14.5, fontWeight:bigRow||t.star?550:450, lineHeight:1.4, letterSpacing:"-0.005em", color:t.done?C.faint:C.ink, textDecoration:t.done?"line-through":"none", cursor:"text", overflowWrap:"anywhere" }}>{t.text}</div>}
        {t.due && <div style={{ fontSize:11, color: !t.done && t.due<today ? C.red : C.faint, marginTop:3, fontWeight:550 }}>{fmt(t.due)}{!t.done && t.due<today ? " · overdue":""}</div>}
      </div>
      {/* date picker: a calendar glyph with the native input laid invisibly over it (still one tap) */}
      <label title="Set date" style={{ position:"relative", width:28, height:28, display:"inline-flex", alignItems:"center", justifyContent:"center", color:t.due?C.dim:C.faint, cursor:"pointer", flexShrink:0 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON_PATHS.month}/></svg>
        <input type="date" value={t.due||""} onChange={e=>upd(t.id,{due:e.target.value||null})} aria-label="Set date" style={{ position:"absolute", inset:0, width:"100%", height:"100%", opacity:0, cursor:"pointer", border:"none", padding:0 }}/>
      </label>
      <button onClick={()=>upd(t.id,{star:!t.star})} title="Star" style={{ background:"none", border:"none", cursor:"pointer", fontSize:17, color:t.star?C.gold:C.faint, padding:0, minWidth:28, minHeight:28 }}>{t.star?"★":"☆"}</button>
      <button onClick={()=>move(t)} title={bigRow?"Move to Daily":"Move to Big picture"} style={{ background:"none", border:"none", cursor:"pointer", fontSize:15, color:C.faint, padding:"0 2px" }}>⇅</button>
      <button onClick={()=>del(t.id)} title="Delete" style={{ background:"none", border:"none", color:C.faint, cursor:"pointer", padding:0, display:"flex" }}><TrashIcon size={15}/></button>
    </div>
  );

  return (
    <div style={{ maxWidth:680, margin:"0 auto" }}>
      <PageHeader eyebrow={`${big.length} big · ${small.length} daily`} title="To Do" sub="Dated tasks also show on that day."/>

      <Panel accent={C.green} title={null} style={{ marginBottom:18 }}>
        <div style={{ display:"flex", gap:6, marginBottom:10 }}>
          {[[false,"Daily / small"],[true,"Big picture"]].map(([v,l])=> <button key={l} onClick={()=>setToBig(v)} style={{ flex:1, padding:"8px", borderRadius:9, cursor:"pointer", fontSize:13, fontWeight:650, border:`1px solid ${toBig===v?(v?C.purple:C.teal):C.line}`, background:toBig===v?(v?`${C.purple}22`:`${C.teal}22`):"transparent", color:toBig===v?C.ink:C.dim }}>{l}</button>)}
        </div>
        <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} placeholder={toBig?"A big one — a project, a goal, something with weeks in it…":"Something small for the day…"} style={{ ...inp, width:"100%", fontSize:16, padding:"13px 12px", marginBottom:10 }}/>
        <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
          <input type="date" value={due} onChange={e=>setDue(e.target.value)} style={{ ...inp, fontSize:12, padding:"7px 8px" }}/>
          {due && <button onClick={()=>setDue("")} style={{ background:"none", border:"none", color:C.faint, cursor:"pointer", fontSize:14 }}>×</button>}
          <button onClick={()=>setStar(s=>!s)} style={{ background:"none", border:`1px solid ${star?C.gold:C.line}`, borderRadius:8, padding:"6px 10px", cursor:"pointer", fontSize:13, color:star?C.gold:C.dim }}>{star?"★ Starred":"☆ Star"}</button>
          <button onClick={add} style={{ ...addBtn, width:"auto", padding:"7px 18px", borderColor:C.green, color:C.green, marginLeft:"auto" }}>Add</button>
        </div>
      </Panel>

      <Panel accent={C.purple} title={`Big picture · ${big.length}`} style={{ marginBottom:16 }} sub="the things that matter this term">
        {big.length===0 ? <Empty>Nothing big on the list. Projects and goals go here — DofE, the interview, the ISA.</Empty> : big.map(t=> <Row key={t.id} t={t} bigRow/>)}
      </Panel>

      <Panel accent={C.teal} title={`Daily / small · ${small.length}`} style={{ marginBottom:14 }} sub="⇅ moves a task across">
        {small.length===0 && <Empty>Nothing small waiting.</Empty>}
        {smallGroups.map(g=> g.items.length>0 && (
          <div key={g.key} style={{ marginBottom:8 }}>
            <div style={{ fontSize:10.5, fontWeight:700, letterSpacing:0.6, textTransform:"uppercase", color:g.color, marginTop:6 }}>{g.title} · {g.items.length}</div>
            {g.items.map(t=> <Row key={t.id} t={t}/>)}
          </div>
        ))}
      </Panel>

      {done.length>0 && (
        <div style={{ marginTop:6 }}>
          <button onClick={()=>setShowDone(s=>!s)} style={{ ...addBtn }}>{showDone?"Hide":"Show"} completed ({done.length}) {showDone?"▴":"▾"}</button>
          {showDone && <Panel accent={C.faint} title={null} style={{ marginTop:10 }}>
            {done.map(t=> <Row key={t.id} t={t} bigRow={isBig(t)}/>)}
            <button onClick={clearDone} style={{ ...addBtn, marginTop:10, borderColor:C.red, color:C.red }}>Clear all completed</button>
          </Panel>}
        </div>
      )}
    </div>
  );
}
