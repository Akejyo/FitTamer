const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const path = require('node:path');
const ts = require('typescript');

// Execute the actual reducer without a native renderer or a second test runner.
const filename = path.resolve(__dirname, '../src/state/model.ts');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject, require: createRequire(filename) }, { filename });
const { demoReducer: reduce, partyMinutes } = exportsObject;
const fresh = () => reduce(undefined, { type: 'reset' });

test('recharge restores energy, grants XP, and records movement', () => {
  const state = reduce(fresh(), { type: 'recharge', energy: 90, xp: 5, minutes: 1 });
  assert.equal(state.energy, 100);
  assert.equal(state.xp, 125);
  assert.equal(state.minutes, 1);
  assert.equal(state.mood, 'Refreshed');
});
test('a quest grants rewards exactly once, including repeated catch taps', () => {
  const action = { type: 'quest', id: 'hunt', xp: 60 };
  const earned = reduce(fresh(), action);
  assert.equal(earned.eggs, 1);
  assert.equal(earned.xp, 180);
  assert.equal(reduce(earned, action), earned);
});
test('claiming requires an egg and cannot unlock a pet twice', () => {
  const initial = fresh();
  assert.equal(reduce(initial, { type: 'claim' }), initial);
  const earned = reduce(initial, { type: 'quest', id: 'library', xp: 50 });
  const claimed = reduce(earned, { type: 'claim' });
  assert.equal(claimed.eggs, 0);
  assert.equal(claimed.unlocked.join(','), 'panda,fox');
  assert.equal(reduce(claimed, { type: 'claim' }), claimed);
  assert.equal(reduce(initial, { type: 'select', id: 'fox' }), initial);
});
test('party evolution requires a hatched pet and a completed shared goal', () => {
  let state = fresh();
  assert.equal(reduce(state, { type: 'evolve' }), state);
  state = reduce(state, { type: 'party', name: 'Night Owls', logo: '🌙', members: ['Ben', 'Sam'] });
  assert.equal(partyMinutes(state), 31);
  state = reduce(state, { type: 'hatchParty' });
  assert.equal(reduce(state, { type: 'evolve' }), state);
  state = reduce(state, { type: 'move', minutes: 59 });
  assert.equal(partyMinutes(state), 90);
  const evolved = reduce(state, { type: 'evolve' });
  assert.equal(evolved.evolved, true);
  assert.equal(evolved.xp, 220);
  assert.equal(reduce(evolved, { type: 'evolve' }), evolved);
  assert.equal(reduce(evolved, { type: 'leave' }).party, null);
});
test('activity and quest rerolls remain independent and reset clears progress', () => {
  let state = reduce(fresh(), { type: 'reroll', kind: 'quest', date: '2026-11-12' });
  assert.equal(state.questReroll, '2026-11-12');
  assert.equal(state.rechargeReroll, null);
  state = reduce(state, { type: 'reroll', kind: 'recharge', date: '2026-11-12' });
  assert.equal(state.rechargeReroll, '2026-11-12');
  assert.equal(reduce(state, { type: 'reset' }).questReroll, null);
});
test('XP goes to the active pet and hatching records a hatch date', () => {
  let state = reduce(fresh(), { type: 'quest', id: 'library', xp: 50 });
  assert.equal(state.petXp.panda, 170);
  state = reduce(state, { type: 'claim' });
  assert.match(state.hatchedAt.fox, /^\d{4}-\d{2}-\d{2}$/);
  state = reduce(state, { type: 'select', id: 'fox' });
  state = reduce(state, { type: 'recharge', energy: 10, xp: 10, minutes: 1 });
  assert.equal(state.petXp.fox, 10);
  assert.equal(state.petXp.panda, 170);
  assert.equal(exportsObject.petLevel(170).level, 2);
  assert.equal(exportsObject.petEnjoys('fox', 'Jumping jacks'), true);
});

test('saved progress round-trips without losing earned rewards or an active hunt', () => {
  let state = reduce(fresh(), { type: 'quest', id: 'library', xp: 50 });
  state = reduce(state, { type: 'huntStart' });
  state = reduce(state, { type: 'huntStep' });
  state = reduce(state, { type: 'huntInvite', members: ['Ben'], mode: 'Watch & cheer' });
  const restored = exportsObject.restoreState(exportsObject.serializeState(state));
  assert.equal(restored.xp, 170);
  assert.equal(restored.eggs, 1);
  assert.equal(restored.hunt.step, 1);
  assert.equal(restored.hunt.invited.join(','), 'Ben');
  assert.equal(restored.hunt.mode, 'Watch & cheer');
  assert.equal(restored.hunt.started, true);
});
test('corrupt or incompatible storage is rejected instead of silently resetting', () => {
  assert.throws(() => exportsObject.restoreState('broken json'));
  assert.throws(() => exportsObject.restoreState('{"version":2,"state":{}}'));
  const state = fresh();
  state.hunt.step = 99;
  assert.throws(() => exportsObject.restoreState(exportsObject.serializeState(state)));
  assert.equal(exportsObject.restoreState(null).xp, 120);
});
test('weekly rollover clears only weekly contributions and preserves earned progression', () => {
  let state = reduce(fresh(), { type: 'party', name: 'Owls', logo: '🌙', members: ['Ben'] });
  state = reduce(state, { type: 'hatchParty' });
  state = reduce(state, { type: 'move', minutes: 90 });
  state = reduce(state, { type: 'evolve' });
  const [y,m,d] = state.weekStart.split('-').map(Number);
  const nextWeek = exportsObject.rollWeek(state, new Date(y,m-1,d+7));
  assert.equal(nextWeek.minutes, 90);
  assert.equal(nextWeek.xp, state.xp);
  assert.equal(nextWeek.partyLevel, 2);
  assert.equal(nextWeek.evolved, false);
  assert.equal(partyMinutes(nextWeek), 0);
  assert.equal(nextWeek.party.name, 'Owls');
  assert.equal(exportsObject.rollWeek(nextWeek, new Date(y,m-1,d+8)), nextWeek);
});
test('changing goal activity does not rewrite preferences or movement history', () => {
  let state = reduce(fresh(), { type: 'party', name: 'Owls', logo: '🌙', members: ['Ben', 'Priya'] });
  state = reduce(state, { type: 'recharge', activity: 'Stretching', minutes: 1, xp: 5, energy: 30 });
  state = reduce(state, { type: 'move', activity: 'Walking', minutes: 10 });
  assert.equal(partyMinutes(state), 32);
  state = reduce(state, { type: 'goal', activity: 'Stretching', minutes: 60 });
  assert.equal(partyMinutes(state), 19);
  assert.equal(state.activity, 'Walking');
  assert.equal(state.weeklyMinutes.Walking, 10);
  assert.equal(state.weeklyMinutes.Stretching, 1);
  assert.equal(state.friends[0].activity, 'Walking');
});
test('ending a hunt is explicit and prevents stale progress steps', () => {
  let state = reduce(fresh(), { type: 'huntStart' });
  state = reduce(state, { type: 'huntStep' });
  state = reduce(state, { type: 'huntInvite', members: ['Ben'], mode: 'Join hunt' });
  state = reduce(state, { type: 'huntEnd' });
  assert.equal(state.hunt.started, false);
  assert.equal(state.hunt.step, 0);
  assert.equal(state.hunt.invited.length, 0);
  assert.equal(state.mood, 'Happy');
  assert.equal(reduce(state, { type: 'huntStep' }), state);
});
test('slow storage writes cannot overwrite newer saved progress', async () => {
  const writes = [];
  let release;
  const save = exportsObject.createSaveQueue(async value => {
    if (value === 'old') await new Promise(resolve => { release = resolve; });
    writes.push(value);
  });
  const old = save('old');
  const latest = save('latest');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(writes.length, 0);
  release();
  await Promise.all([old, latest]);
  assert.equal(writes.join(','), 'old,latest');
});
test('a failed storage write does not block a later retry', async () => {
  let calls = 0;
  const save = exportsObject.createSaveQueue(async () => {
    if (++calls === 1) throw new Error('Disk unavailable');
  });
  await assert.rejects(save('first'));
  await save('retry');
  assert.equal(calls, 2);
});

test('custom weekly targets accept 45 minutes and reject invalid amounts', () => {
  const state = fresh();
  const custom = reduce(state, { type: 'goal', minutes: 45, activity: 'Walking' });
  assert.equal(custom.goal, 45);
  assert.equal(exportsObject.restoreState(exportsObject.serializeState(custom)).goal, 45);
  for (const minutes of [0, 29, 301, 45.5, NaN, Infinity]) {
    assert.equal(reduce(custom, { type: 'goal', minutes, activity: 'Walking' }), custom);
  }
  assert.equal(reduce(custom, { type: 'goal', minutes: 45, activity: 'Running' }), custom);
});
