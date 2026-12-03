const test = require("node:test");
const assert = require("node:assert");
const S = require("../core.js");

const tickAll = (state, id) => {
  const scene = state.days.flatMap(d => d.scenes).find(s => s.id === id);
  S.checksFor(scene).forEach(c => S.tick(state, id, c, true));
  scene.gear.forEach(g => state.out[g] || S.checkOut(state, g, "Sam", "d1"));
};

test("a scene needs both its checks and its gear", () => {
  const state = S.sample();
  S.checksFor(state.days[0].scenes[1]).forEach(c => S.tick(state, "s15", c, true));
  assert.strictEqual(S.status(state, "s15").ready, false);
  assert.deepStrictEqual(S.status(state, "s15").missing, ["Haze machine"]);
  assert.throws(() => S.setDone(state, "s15", true), /Finish the checks/);
  S.checkOut(state, "g2", "Sam", "d1");
  S.setDone(state, "s15", true);
  assert.strictEqual(S.status(state, "s15").label, "Done");
});

test("every effect adds its own checks", () => {
  const scene = S.sample().days[0].scenes[0];
  assert.strictEqual(S.checksFor(scene).length, 9);
});

test("gear cannot be checked out twice or without a name", () => {
  const state = S.sample();
  assert.throws(() => S.checkOut(state, "g1", "  ", "d1"), /who/);
  S.checkOut(state, "g1", "Sam", "d1");
  assert.throws(() => S.checkOut(state, "g1", "Alex", "d1"), /Already out with Sam/);
  S.checkIn(state, "g1");
  S.checkOut(state, "g1", "Alex", "d1");
});

test("a done scene is locked, and reopening clears its checks", () => {
  const state = S.sample();
  tickAll(state, "s14");
  S.setDone(state, "s14", true);
  assert.throws(() => S.tick(state, "s14", S.CHECKS.fire[0], false), /Reopen/);
  S.setDone(state, "s14", false);
  assert.strictEqual(S.status(state, "s14").ticked, 0);
});

test("returning gear makes a scene not ready again", () => {
  const state = S.sample();
  tickAll(state, "s14");
  S.checkIn(state, "g4");
  assert.strictEqual(S.status(state, "s14").ready, false);
});

test("damaged saved data falls back to the sample", () => {
  for (const text of [null, "not json", "[]", '{"ticks": 5}']) {
    assert.deepStrictEqual(S.restore(text).ticks, {});
  }
});
