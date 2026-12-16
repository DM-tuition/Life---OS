// Runs before anything else. The artifact frame may refuse localStorage and ignores
// window.confirm — give the app working stand-ins so every feature still behaves.
(function () {
  let ok = false;
  try { localStorage.setItem("lifeos:__t", "1"); localStorage.removeItem("lifeos:__t"); ok = true; } catch {}
  if (!ok) {
    const m = new Map();
    const shim = {
      getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
      setItem(k, v) { m.set(String(k), String(v)); },
      removeItem(k) { m.delete(String(k)); },
      clear: () => m.clear(),
      key: (i) => [...m.keys()][i] ?? null,
      get length() { return m.size; },
    };
    try { Object.defineProperty(window, "localStorage", { value: shim, configurable: true }); } catch {}
  }
  // Two-tap confirm: the first tap shows a banner and returns false; tapping the same
  // action again within 5 s returns true. Synchronous, so every call site works unchanged.
  let pending = null, timer = null, el = null;
  const show = (msg) => {
    if (!el) {
      el = document.createElement("div");
      el.setAttribute("role", "alert");
      el.style.cssText = "position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;background:#E0524A;color:#fff;font:600 14px/1.35 Inter,system-ui,sans-serif;padding:11px 18px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.5);max-width:min(92vw,460px);text-align:center";
      document.body.appendChild(el);
    }
    el.textContent = msg.replace(/\s*This can't be undone\.?/, "") + " — tap again to confirm";
    el.style.display = "block";
  };
  const hide = () => { if (el) el.style.display = "none"; };
  window.confirm = function (msg) {
    msg = String(msg || "Are you sure?");
    if (pending === msg) { pending = null; clearTimeout(timer); hide(); return true; }
    pending = msg; show(msg); clearTimeout(timer);
    timer = setTimeout(() => { pending = null; hide(); }, 5000);
    return false;
  };
})();
