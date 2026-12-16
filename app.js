const sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY);
const $ = (c) => (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ymd = (d) => d.toLocaleDateString("en-CA");
function tomorrowET() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: CFG.TZ }));
  d.setDate(d.getDate() + 1);
  return ymd(d);
}
function todayET() {
  return ymd(new Date(new Date().toLocaleString("en-US", { timeZone: CFG.TZ })));
}

// Month calendar. state = {y, m}; cell(dateStr) returns inner HTML; onDay(dateStr) handles clicks.
function cal(el, state, cell, onDay) {
  const first = new Date(state.y, state.m, 1), days = new Date(state.y, state.m + 1, 0).getDate();
  let h = `<div class="cal-head"><button type="button" data-n="-1" aria-label="Previous month">‹</button>
    <b>${first.toLocaleString("en-US", { month: "long", year: "numeric" })}</b>
    <button type="button" data-n="1" aria-label="Next month">›</button></div><div class="cal-grid">`;
  h += ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<i>${d}</i>`).join("") + "<span></span>".repeat(first.getDay());
  for (let d = 1; d <= days; d++) {
    const ds = `${state.y}-${String(state.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    h += `<div class="day${ds === todayET() ? " today" : ""}" data-d="${ds}"><em>${d}</em>${cell(ds)}</div>`;
  }
  el.innerHTML = h + "</div>";
  el.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => {
    state.m += +b.dataset.n;
    if (state.m < 0) { state.m = 11; state.y--; }
    if (state.m > 11) { state.m = 0; state.y++; }
    cal(el, state, cell, onDay);
  }));
  if (onDay) el.querySelectorAll(".day").forEach((c) => (c.onclick = () => onDay(c.dataset.d)));
}
