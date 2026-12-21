/** Lightweight toast — ported from the prototype (appends a .toast element). */
export function toast(msg: string) {
  if (typeof document === "undefined") return;
  let t = document.getElementById("toast") as (HTMLDivElement & { _t?: number }) | null;
  if (!t) {
    t = document.createElement("div") as HTMLDivElement & { _t?: number };
    t.id = "toast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  window.clearTimeout(t._t);
  t._t = window.setTimeout(() => t && t.classList.remove("show"), 2200);
}
