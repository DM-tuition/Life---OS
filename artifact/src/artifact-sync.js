// ============ ARTIFACT SYNC — the claude.ai artifact database replaces Supabase ============
// Every `lifeos:` localStorage key is mirrored to one document in the artifact's `db`
// collection `state` ({ v: raw string, t: ISO time written }). Per-key, newest wins — so two
// devices editing different days never clobber each other (the old Supabase blob could).
// Claude reads and writes the same documents from any chat with db_get / db_write.
// A second collection, `plan`, carries vault-plan entries Claude pushes without a deploy.

const STAMPS = "lifeosSync:stamps";       // key -> ISO of the last local write we know about
const SKIP = new Set(["lifeos:syncCfg", "lifeos:lastSync", "lifeos:lastTab"]);
// the real setItem/removeItem, before the wrapper below (works for a real Storage or the shim)
const TARGET = (typeof Storage !== "undefined" && localStorage instanceof Storage) ? Storage.prototype : localStorage;
const _set = TARGET.setItem, _remove = TARGET.removeItem;
const rawSet = { call: (st, k, v) => _set.call(st, k, v) };
const rawRemove = { call: (st, k) => _remove.call(st, k) };

let db = null, ready = false, applying = false, lastErr = "", lastSync = "";
const dirty = new Set();
let flushTimer = null, flushing = false;
const listeners = new Set();

export const syncStatus = () => ({ connected: !!db, ready, err: lastErr, lastSync, pending: dirty.size });
export const onRemoteChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

function stamps() { try { return JSON.parse(localStorage.getItem(STAMPS) || "{}"); } catch { return {}; } }
function saveStamps(s) { try { rawSet.call(localStorage, STAMPS, JSON.stringify(s)); } catch {} }

// doc ids allow letters, digits and _ - . ~ : @ + ; anything else becomes +XXXX
const encId = (k) => k.replace(/[^A-Za-z0-9_\-.~:@]/g, (c) => "+" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const decId = (id) => id.replace(/\+([0-9a-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const synced = (k) => k && k.startsWith("lifeos:") && !SKIP.has(k);

// any write to a lifeos: key — from anywhere in the app — marks it for upload
TARGET.setItem = function (k, v) {
  const prev = this.getItem(k);
  _set.call(this, k, v);
  if (this === localStorage && !applying && synced(k) && prev !== String(v)) mark(k);
};
TARGET.removeItem = function (k) {
  const had = this.getItem(k) !== null;
  _remove.call(this, k);
  if (this === localStorage && !applying && synced(k) && had) mark(k);
};
function mark(k) {
  const s = stamps(); s[k] = new Date().toISOString(); saveStamps(s);
  dirty.add(k); schedulePush();
}

export function schedulePush() { if (!db || !ready) return; clearTimeout(flushTimer); flushTimer = setTimeout(flush, 1200); }

async function flush() {
  if (!db || flushing) return; flushing = true;
  try {
    const s = stamps();
    for (const k of [...dirty]) {
      dirty.delete(k);
      const ref = db.collection("state").doc(encId(k));
      const v = localStorage.getItem(k);
      try {
        if (v === null) await ref.delete();
        else await ref.set({ v, t: s[k] || new Date().toISOString() });
        lastErr = ""; lastSync = new Date().toISOString();
      } catch (e) {
        lastErr = (e && (e.message || e.code)) || String(e);
        if (e && e.code === "quota_exceeded") break;
        dirty.add(k); setTimeout(schedulePush, 8000); break;
      }
    }
  } finally { flushing = false; if (dirty.size) schedulePush(); }
}

function apply(docs) {
  const s = stamps(); let changed = 0;
  applying = true;
  try {
    for (const d of docs) {
      if (!d.exists) continue;
      const k = decId(d.id); const b = d.data() || {};
      if (!synced(k) || typeof b.v !== "string") continue;
      if ((b.t || "") > (s[k] || "")) {
        if (localStorage.getItem(k) !== b.v) { rawSet.call(localStorage, k, b.v); changed++; }
        s[k] = b.t; dirty.delete(k);
      }
    }
  } finally { applying = false; }
  saveStamps(s);
  return changed;
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r("__timeout"), ms))]);

async function getDb() {
  for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise((r) => setTimeout(r, 100));
  if (!(window.claude && window.claude.use)) return null;
  const r = await withTimeout(window.claude.use("db"), 6000);
  return r && r !== "__timeout" ? r : null;
}

// Called before the app reads localStorage. Resolves within ~10 s even with no db.
let boot = null;
export function syncBootstrap(VAULT_PLAN) { return boot || (boot = _boot(VAULT_PLAN)); }
async function _boot(VAULT_PLAN) {
  db = await getDb();
  if (!db) return;
  try {
    const snap = await withTimeout(db.collection("state").get(), 8000);
    if (snap === "__timeout") { lastErr = "Database slow to answer — working from this device for now"; startLive(); return; }
    const remote = new Map(snap.docs.map((d) => [decId(d.id), d]));
    apply(snap.docs);
    if (!snap.metadata.fromCache) {
      // keys this device has that the cloud lacks or holds older
      const s = stamps();
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i); if (!synced(k)) continue;
        const r = remote.get(k); const rb = r && r.data();
        if (!rb || (s[k] || "") > (rb.t || "")) { if (!s[k]) s[k] = new Date().toISOString(); dirty.add(k); }
      }
      saveStamps(s);
    }
    lastSync = new Date().toISOString(); lastErr = "";
  } catch (e) { lastErr = (e && (e.message || e.code)) || String(e); }
  // vault-plan entries pushed by Claude straight into the db
  try {
    const ps = await withTimeout(db.collection("plan").get(), 6000);
    if (ps !== "__timeout" && Array.isArray(VAULT_PLAN)) {
      const have = new Set(VAULT_PLAN.map((e) => e && e.key));
      const extra = ps.docs.filter((d) => d.exists).map((d) => d.data())
        .filter((e) => e && e.key && !have.has(e.key))
        .sort((a, b) => (a.n || 0) - (b.n || 0) || String(a.key).localeCompare(String(b.key)));
      for (const e of extra) { const c = { ...e }; delete c.n; VAULT_PLAN.push(c); }
    }
  } catch {}
  ready = true; schedulePush(); startLive();
}

let live = null;
function startLive() {
  if (live || !db) return;
  ready = true;
  live = db.collection("state").onSnapshot((snap) => {
    const changes = snap.docChanges().filter((c) => c.type !== "removed" && !c.doc.metadata.hasPendingWrites).map((c) => c.doc);
    const n = apply(changes);
    if (!snap.metadata.fromCache) { lastSync = new Date().toISOString(); lastErr = ""; }
    if (n) listeners.forEach((fn) => { try { fn(n); } catch {} });
  }, (e) => { lastErr = (e && (e.message || e.code)) || String(e); live = null; });
}

export async function syncNow() { if (!db) return "no"; await flush(); return "ok"; }
