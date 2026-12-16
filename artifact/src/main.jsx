import "./shim.js";
import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import LifeOS from "./LifeOS.jsx";
import { onRemoteChange } from "./artifact-sync.js";

// When another device (or Claude) changes the data, remount the app so it re-reads storage —
// only when idle for 20 s or on returning to the page, never mid-gesture.
function Root() {
  const [gen, setGen] = useState(0);
  useEffect(() => {
    let pendingChange = false, last = Date.now();
    const touch = () => { last = Date.now(); };
    const tryApply = (force) => { if (pendingChange && (force || Date.now() - last > 20000)) { pendingChange = false; setGen((g) => g + 1); } };
    const off = onRemoteChange(() => { pendingChange = true; tryApply(false); });
    const onVis = () => { if (document.visibilityState === "visible") tryApply(true); };
    const id = setInterval(() => tryApply(false), 5000);
    window.addEventListener("pointerdown", touch, true); window.addEventListener("keydown", touch, true);
    document.addEventListener("visibilitychange", onVis);
    return () => { off(); clearInterval(id); document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerdown", touch, true); window.removeEventListener("keydown", touch, true); };
  }, []);
  return <LifeOS key={gen} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
