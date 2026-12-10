const test = require('node:test'), assert = require('node:assert/strict');
const E = require('../src/motor.js');
const room = id => E.createWorld(E.ODALAR.find(o => o.id === id));
const idx = (w, x, y, z) => w.level.tiles.findIndex((t, i) => { const p = E.pos(w, i); return p.x === x && p.y === y && p.z === z; });
const goal = w => w.level.tiles.findIndex(t => t.goal);
function run(w, sec) { for (let i = 0; i < sec * 60; i++) { E.update(w, 1 / 60); } }

test('ulaşılamayan dokunma kliplemez: durum değişmez', () => {
  const w = room('kopru'); const before = JSON.stringify(w.player);
  assert.equal(E.tap(w, goal(w)), 'unreachable');
  assert.equal(JSON.stringify(w.player), before);
  run(w, 2); assert.equal(w.player.at, 0);
  const s = room('salter'); assert.equal(E.tap(s, s.level.tiles.findIndex(t => t.hidden)), 'unreachable'); // gizli basamak
});

test('oda 1: çevir ve çıkışa yürü; tamamlanma bir kez', () => {
  const w = room('kopru');
  assert.equal(E.requestRotate(w, 'g1', 1), 'started'); run(w, 1);
  assert.equal(E.tap(w, goal(w)), 'ok'); run(w, 5);
  assert.equal(w.done, true);
  assert.equal(w.events.filter(e => e.type === 'complete').length, 1);
  assert.equal(E.tap(w, 0), 'done'); run(w, 2);
  assert.equal(w.events.filter(e => e.type === 'complete').length, 1);
  let s = E.emptySave(); let r = E.completeRoom(s, 'kopru'); assert.equal(r.changed, true);
  r = E.completeRoom(r.save, 'kopru'); assert.equal(r.changed, false); assert.deepEqual(r.save.done, ['kopru']);
  assert.equal(E.unlocked(r.save, 1), true); assert.equal(E.unlocked(r.save, 2), false);
});

test('hareket sırasında dönüş güvenli: adım bitince döner, yol kesilirse güvenli taşta durur', () => {
  const w = room('kopru');
  E.requestRotate(w, 'g1', 1); run(w, 1);
  E.tap(w, goal(w)); E.update(w, 1 / 60); assert.ok(w.player.step);
  for (let k = 0; k < 400; k++) { // köprü üzerindeyken defalarca çevirmeyi dene
    E.requestRotate(w, 'g1', 1); E.update(w, 1 / 60);
    if (w.player.step) { // adım sürerken hiçbir grup dönmüyor
      assert.equal(Object.keys(w.anim).length, 0);
      assert.ok(E.links(w)[w.player.step.from].includes(w.player.step.to) || w.level.tiles[w.player.step.from].g);
    }
    assert.ok(E.isActive(w, w.player.at) || w.level.tiles[w.player.at].g);
  }
  assert.ok(w.events.some(e => e.type === 'rotQueued'));
  run(w, 2); assert.equal(w.player.step, null); assert.equal(w.player.path.length, 0);
});

test('oda 2: şalter mandallı, basamaklar açılır, çıkışa ulaşılır', () => {
  const w = room('salter');
  assert.equal(E.tap(w, w.level.tiles.findIndex(t => t.plate)), 'ok'); run(w, 3);
  assert.equal(w.pressed.s1, true);
  assert.equal(E.tap(w, 0), 'ok'); run(w, 3); assert.equal(w.pressed.s1, true);
  assert.equal(E.tap(w, goal(w)), 'ok'); run(w, 5); assert.equal(w.done, true);
});

test('oda 3: perspektif bağlantısı deterministik ve dönüşe bağlı', () => {
  const w = room('optik'); const A = 3;
  const B = idx(w, 5, 3, 2); assert.ok(E.links(w)[A].includes(B));
  assert.equal(E.findPath(w, 0, goal(w)), null);
  E.requestRotate(w, 'g3', 1); E.update(w, 0.01);
  assert.equal(E.links(w)[A].length, 1); // dönerken mercek bağlantısı yok
  run(w, 1);
  const s1 = JSON.stringify(E.links(w)), s2 = JSON.stringify(E.links(room('optik')).length && E.links(w));
  assert.equal(s1, s2);
  const p1 = E.findPath(w, 0, goal(w)), p2 = E.findPath(w, 0, goal(w));
  assert.ok(p1); assert.deepEqual(p1, p2);
  assert.ok(E.links(w)[A].includes(idx(w, 6, 2, 2)));
  E.tap(w, goal(w)); run(w, 6); assert.equal(w.done, true);
});

test('oda 3: fener döner parçadayken taşınır', () => {
  const w = room('optik'); const piv = idx(w, 6, 3, 2);
  E.tap(w, piv); run(w, 4); assert.equal(w.player.at, piv);
  E.requestRotate(w, 'g3', -1); run(w, 1);
  E.tap(w, goal(w)); run(w, 4); assert.equal(w.done, true);
});

test('bozuk kayıt güvenle boşa döner', () => {
  assert.deepEqual(E.parseSave('{bozuk'), E.emptySave());
  assert.equal(E.parseSave('{"v":1,"done":[],"ses":false}').muzik, true); // eski kayıt uyumlu
  assert.deepEqual(E.parseSave('{"v":1,"done":["kopru","yok"]}').done, ['kopru']);
});

test('her oda çözülebilir ve hiçbiri başlangıçta hamlesiz bitmez', () => {
  for (const o of E.ODALAR) {
    const w = E.createWorld(o), g = o.tiles.findIndex(t => t.goal);
    assert.equal(E.reachable(w, o.start).has(g), false, o.id);
    assert.ok(E.solve(o), o.id + ' çözülemiyor');
  }
});

test('kayan geçit: sınır dışına kaymaz, fener platformla taşınır', () => {
  const w = room('kayan');
  assert.equal(E.requestRotate(w, 'g4', 1), 'blocked');
  assert.equal(E.requestRotate(w, 'g4', -1), 'started'); run(w, 1);
  assert.equal(E.requestRotate(w, 'g4', -1), 'blocked');
  const bar = w.level.tiles.findIndex(t => t.g === 'g4' && t.y === 3);
  assert.equal(E.tap(w, bar), 'ok'); run(w, 3); assert.equal(w.player.at, bar);
  assert.deepEqual(E.pos(w, bar), { x: 2, y: 3, z: 0 });
  E.requestRotate(w, 'g4', 1); run(w, 1);
  assert.deepEqual(E.pos(w, bar), { x: 3, y: 3, z: 0 }); assert.equal(w.player.at, bar);
  const plate = w.level.tiles.findIndex(t => t.plate);
  E.tap(w, plate); run(w, 3); assert.equal(w.pressed.s4, true);
  assert.equal(E.tap(w, goal(w)), 'ok'); run(w, 5); assert.equal(w.done, true);
});

test('gece avlusu: şalter + kaydırma + mercek ile tam çözüm', () => {
  const w = room('avlu'), plate = w.level.tiles.findIndex(t => t.plate);
  E.tap(w, plate); run(w, 3);
  E.requestRotate(w, 'g5', -1); run(w, 1);
  const lens = w.level.tiles.findIndex(t => t.g === 'g5' && t.optic);
  assert.ok(E.links(w)[3].includes(lens));
  E.tap(w, lens); run(w, 4); assert.equal(w.player.at, lens);
  E.requestRotate(w, 'g5', 1); run(w, 1);
  assert.equal(E.tap(w, goal(w)), 'ok'); run(w, 5); assert.equal(w.done, true);
});

test('yıldız kulesi: iki yapı birlikte gerekir', () => {
  const o = E.ODALAR.find(o => o.id === 'kule');
  const r = E.solve(o); assert.ok(r); assert.ok(r.moves >= 3, 'en az 3 yapı hamlesi: ' + r.moves);
  const w = room('kule');
  E.requestRotate(w, 'g6a', 1); run(w, 1);
  E.tap(w, w.level.tiles.findIndex(t => t.plate)); run(w, 4);
  const bar = w.level.tiles.findIndex(t => t.g === 'g6b' && t.x === 9);
  assert.equal(E.tap(w, bar), 'ok'); run(w, 6); assert.equal(w.player.at, bar);
  assert.equal(E.requestRotate(w, 'g6b', 1), 'started'); run(w, 1);
  assert.equal(E.tap(w, goal(w)), 'unreachable');
  E.requestRotate(w, 'g6b', 1); run(w, 1);
  assert.equal(E.requestRotate(w, 'g6b', 1), 'blocked');
  assert.equal(E.tap(w, goal(w)), 'ok'); run(w, 4); assert.equal(w.done, true);
});
