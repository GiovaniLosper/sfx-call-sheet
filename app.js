const $ = id => document.getElementById(id);
const KEY = "sfx-call-sheet-v1";
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let state = Sheet.restore(read()), day = state.days[0].id, view = "scenes", open = new Set();

const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};
const button = (text, props, action) => {
  const b = el("button", { type: "button", textContent: text, ...props });
  b.addEventListener("click", action);
  return b;
};
const nice = iso => new Date(iso + "T12:00").toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" });

function act(change) {
  $("message").textContent = "";
  try { change(); } catch (error) { $("message").textContent = error.message; }
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { $("message").textContent = "This browser is not saving changes."; }
  render();
}

function sceneCard(scene) {
  const s = Sheet.status(state, scene.id), done = !!state.done[scene.id];
  const card = el("details", { className: "scene " + s.label.toLowerCase().replace(" ", "-"), open: open.has(scene.id) });
  card.addEventListener("toggle", () => card.open ? open.add(scene.id) : open.delete(scene.id));
  card.append(el("summary", {},
    el("span", { className: "number", textContent: scene.number }),
    el("span", {}, el("b", { textContent: scene.title }), el("small", { textContent: `${scene.effects.join(", ")} · ${s.ticked} of ${s.total} checks` })),
    el("em", { textContent: s.label })));
  const body = el("div", { className: "body" });
  if (s.missing.length && !done) body.append(el("p", { className: "missing", textContent: "Gear not checked out: " + s.missing.join(", ") }));
  Sheet.checksFor(scene).forEach(check => {
    const id = `${scene.id}|${check}`;
    const box = el("input", { type: "checkbox", checked: !!state.ticks[id], disabled: done });
    box.dataset.key = id;
    box.addEventListener("change", () => act(() => Sheet.tick(state, scene.id, check, box.checked)));
    body.append(el("label", { className: "check" }, box, el("span", { textContent: check })));
  });
  body.append(done
    ? button("Reopen and clear checks", { className: "ghost" }, () => act(() => Sheet.setDone(state, scene.id, false)))
    : button("Mark scene done", { disabled: !s.ready }, () => act(() => Sheet.setDone(state, scene.id, true))));
  card.append(body);
  return card;
}

function render() {
  const focused = document.activeElement?.dataset?.key;
  const current = state.days.find(d => d.id === day);
  $("days").replaceChildren(...state.days.map((d, i) => {
    const b = button(`Day ${i + 1} · ${nice(d.date)}`, {}, () => { day = d.id; $("message").textContent = ""; render(); });
    b.setAttribute("aria-pressed", d.id === day);
    return b;
  }));
  $("title").textContent = state.production;
  const ready = current.scenes.filter(s => Sheet.status(state, s.id).label !== "Not ready").length;
  $("facts").replaceChildren(...[["Crew call", current.call], ["Location", current.location], ["Scenes ready", `${ready} of ${current.scenes.length}`], ["Emergency", current.hospital]]
    .map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))));
  $("sceneList").replaceChildren(...current.scenes.map(sceneCard));
  const needed = new Set(current.scenes.flatMap(s => s.gear));
  $("gearList").replaceChildren(...state.gear.map(g => {
    const out = state.out[g.id];
    return el("li", {},
      el("span", {}, el("b", { textContent: g.name }), el("small", { textContent: `${g.store}${needed.has(g.id) ? " · needed this day" : ""}${out ? ` · out with ${out.who}` : " · in store"}` })),
      out ? button("Check in", { className: "ghost" }, () => act(() => Sheet.checkIn(state, g.id)))
          : button("Check out", {}, () => act(() => Sheet.checkOut(state, g.id, $("who").value, day))));
  }));
  $("crewList").replaceChildren(...current.crew.map(([name, role, call]) =>
    el("li", {}, el("span", {}, el("b", { textContent: name }), el("small", { textContent: role })), el("strong", { textContent: call }))));
  document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === view));
  document.querySelectorAll("[data-panel]").forEach(p => p.classList.toggle("active", p.id === view));
  if (focused) document.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus();
}

document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => { view = b.dataset.view; $("message").textContent = ""; render(); }));
$("print").addEventListener("click", () => {
  document.querySelectorAll("details").forEach(d => { d.open = true; });
  print();
});
// Two taps to reset, so a stray touch cannot wipe the day.
let armed;
$("reset").addEventListener("click", () => {
  if (!armed) {
    $("reset").textContent = "Tap again to reset";
    armed = setTimeout(() => { armed = null; $("reset").textContent = "Reset demo"; }, 3000);
    return;
  }
  clearTimeout(armed); armed = null; $("reset").textContent = "Reset demo";
  open.clear();
  act(() => { state = Sheet.sample(); });
});
render();
