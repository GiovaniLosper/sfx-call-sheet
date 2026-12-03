// Rules for the call sheet. No page code here, so it can be tested with Node.
(function (root) {
  const CHECKS = {
    all: ["Safety briefing given to cast and crew", "First aider knows the timing", "Stop signal agreed"],
    fire: ["Extinguishers and fire blanket at the position", "Fuel stored away from the effect", "Fire watch named"],
    smoke: ["Ventilation checked", "Anyone sensitive to smoke has been told", "Smoke detectors cleared with the location"],
    rain: ["Cables and power kept clear of water", "Slip areas marked", "Drainage checked"],
    wind: ["Fan guards fitted", "Loose items secured", "Eye protection issued"],
  };

  const sample = () => ({
    production: "Harbour Lights (fictional)",
    days: [
      { id: "d1", date: "2026-12-07", location: "Warehouse set, Stage 2", call: "06:00", hospital: "Nearest hospital: confirm on the day",
        crew: [["Naledi", "SFX supervisor", "05:45"], ["Marcus", "SFX technician", "06:00"], ["Aisha", "SFX technician", "06:00"], ["Johan", "Standby", "07:30"]],
        scenes: [
          { id: "s14", number: "14", title: "Barrel fire, night interior", effects: ["fire", "smoke"], gear: ["g1", "g2", "g4"] },
          { id: "s15", number: "15", title: "Loading bay haze", effects: ["smoke"], gear: ["g2"] },
        ] },
      { id: "d2", date: "2026-12-08", location: "Quayside exterior", call: "05:30", hospital: "Nearest hospital: confirm on the day",
        crew: [["Naledi", "SFX supervisor", "05:15"], ["Marcus", "SFX technician", "05:30"], ["Zanele", "SFX assistant", "05:30"]],
        scenes: [
          { id: "s22", number: "22", title: "Storm on the quay", effects: ["rain", "wind"], gear: ["g3", "g5"] },
          { id: "s23", number: "23", title: "Aftermath, wet down", effects: ["rain"], gear: ["g5"] },
        ] },
    ],
    gear: [["g1", "Flame bar kit", "Truck A"], ["g2", "Haze machine", "Truck A"], ["g3", "Wind fan, large", "Truck B"],
      ["g4", "Fire extinguisher set", "Truck A"], ["g5", "Rain bars and pump", "Truck B"]]
      .map(([id, name, store]) => ({ id, name, store })),
    ticks: {},   // "sceneId|check text": true
    out: {},     // gearId: { who, day }
    done: {},    // sceneId: true
  });

  const checksFor = scene => ["all", ...scene.effects].flatMap(group => CHECKS[group] || []);
  const findScene = (state, id) => state.days.flatMap(d => d.scenes.map(s => ({ ...s, day: d.id }))).find(s => s.id === id);

  function status(state, sceneId) {
    const scene = findScene(state, sceneId);
    if (!scene) throw new Error("Unknown scene");
    const checks = checksFor(scene);
    const unticked = checks.filter(c => !state.ticks[`${sceneId}|${c}`]);
    const missing = scene.gear.filter(id => !state.out[id]).map(id => state.gear.find(g => g.id === id).name);
    const ready = !unticked.length && !missing.length;
    return { total: checks.length, ticked: checks.length - unticked.length, missing, ready,
      label: state.done[sceneId] ? "Done" : ready ? "Ready" : "Not ready" };
  }

  function tick(state, sceneId, check, on) {
    const scene = findScene(state, sceneId);
    if (!scene || !checksFor(scene).includes(check)) throw new Error("Unknown check");
    if (state.done[sceneId]) throw new Error("Reopen the scene before changing its checks");
    if (on) state.ticks[`${sceneId}|${check}`] = true;
    else delete state.ticks[`${sceneId}|${check}`];
  }

  function checkOut(state, gearId, who, day) {
    if (!state.gear.some(g => g.id === gearId)) throw new Error("Unknown gear");
    if (state.out[gearId]) throw new Error(`Already out with ${state.out[gearId].who}`);
    who = String(who || "").trim().slice(0, 40);
    if (!who) throw new Error("Say who is taking it");
    state.out[gearId] = { who, day };
  }

  function checkIn(state, gearId) { delete state.out[gearId]; }

  function setDone(state, sceneId, on) {
    if (!on) {
      // A reopened scene starts again: yesterday's ticks prove nothing about the next take.
      delete state.done[sceneId];
      Object.keys(state.ticks).filter(k => k.startsWith(sceneId + "|")).forEach(k => delete state.ticks[k]);
      return;
    }
    if (!status(state, sceneId).ready) throw new Error("Finish the checks and check out the gear first");
    state.done[sceneId] = true;
  }

  // Saved data from the browser is only used if it has the expected shape.
  function restore(text) {
    const fresh = sample();
    try {
      const saved = JSON.parse(text);
      for (const key of ["ticks", "out", "done"]) {
        if (saved && saved[key] && typeof saved[key] === "object" && !Array.isArray(saved[key])) fresh[key] = saved[key];
      }
    } catch { /* start fresh */ }
    return fresh;
  }

  const api = { CHECKS, sample, checksFor, status, tick, checkOut, checkIn, setDone, restore };
  if (typeof module !== "undefined") module.exports = api;
  else root.Sheet = api;
})(this);
