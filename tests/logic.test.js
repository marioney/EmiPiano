// Logic tests: open tests/index.html in a browser (or run with `node tests/run-node.mjs`).
import { Player, orderSongs, isLong, noteName, listenTimeline, CATALOG } from '../js/logic.js';

export const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const eq = (a, b, msg = '') => { if (a !== b) throw new Error(`${msg} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); };
const types = evs => evs.map(e => e.type).join(',');

// Mi(short) Re(short) Do(long 2) Re(short)
const SONG = { id: 't', bpm: 60, split: 60, count: 4, lines: [[[64, 1], [62, 1]], [[60, 2], [62, 1]]] };
const P = (o = {}) => new Player(SONG, o);
const MI = 64, RE = 62, DO = 60, SOL3 = 55;

test('correct note advances once the mash window has passed', () => {
  const p = P();
  eq(types(p.noteOn(MI, 1000)), 'press');
  eq(types(p.tick(1100)), '', 'too early');
  eq(p.pos, 0);
  eq(types(p.tick(1150)), 'advance');
  eq(p.pos, 1);
  eq(p.current.midi, RE);
});

test('wrong note is ignored', () => {
  const p = P();
  eq(types(p.noteOn(RE, 1000)), 'wrong');
  p.tick(5000);
  eq(p.pos, 0);
});

test('a short tap counts even if released before the window ends', () => {
  const p = P();
  p.noteOn(MI, 1000); p.noteOff(MI, 1040);
  eq(types(p.tick(1200)), 'advance');
});

test('anti-mash: wrong then correct within 150 ms does not count', () => {
  const p = P();
  p.noteOn(RE, 1000);
  eq(types(p.noteOn(MI, 1080)), 'mash');
  p.tick(2000);
  eq(p.pos, 0);
});

test('anti-mash: correct then wrong within 150 ms cancels', () => {
  const p = P();
  p.noteOn(MI, 1000);
  eq(types(p.noteOn(RE, 1100)), 'cancel,wrong');
  p.tick(2000);
  eq(p.pos, 0);
});

test('anti-mash: chord (same instant) does not count', () => {
  const p = P();
  p.noteOn(MI, 1000); p.noteOn(RE, 1000); p.noteOn(DO, 1001);
  p.tick(3000);
  eq(p.pos, 0);
});

test('notes further apart than 150 ms are fine', () => {
  const p = P();
  p.noteOn(RE, 1000);
  eq(types(p.noteOn(MI, 1200)), 'press');
  eq(types(p.tick(1350)), 'advance');
});

test('after a mash, a clean press counts', () => {
  const p = P();
  p.noteOn(MI, 1000); p.noteOn(RE, 1010);
  p.tick(1500); eq(p.pos, 0);
  p.noteOn(MI, 2000);
  eq(types(p.tick(2200)), 'advance');
});

function toLong(p, t) { // play Mi, Re to reach the long Do
  p.noteOn(MI, t); p.tick(t + 200);
  p.noteOn(RE, t + 300); p.tick(t + 500);
  eq(p.current.midi, DO);
}

test('long note must be held 1 s (note-off before cancels)', () => {
  const p = P();
  toLong(p, 0);
  eq(p.needsHold(), true);
  eq(types(p.noteOn(DO, 1000)), 'hold-start');
  eq(p.holdProgress(1500), 0.5);
  eq(types(p.noteOff(DO, 1600)), 'cancel');
  eq(p.holdProgress(1700), null);
  p.tick(3000);
  eq(p.pos, 2, 'still on the long note');
  p.noteOn(DO, 4000);
  eq(types(p.tick(4999)), '');
  eq(types(p.tick(5000)), 'advance');
  eq(p.pos, 3);
});

test('releasing after the hold completed is harmless', () => {
  const p = P();
  toLong(p, 0);
  p.noteOn(DO, 1000); p.tick(2000);
  eq(types(p.noteOff(DO, 2100)), '');
  eq(p.pos, 3);
});

test('holdLongs off: long notes act like short ones', () => {
  const p = P({ holdLongs: false });
  toLong(p, 0);
  eq(p.needsHold(), false);
  eq(types(p.noteOn(DO, 1000)), 'press');
  eq(types(p.tick(1150)), 'advance');
});

test('repeated notes need a new key press', () => {
  const song = { id: 'r', bpm: 60, split: 60, lines: [[[64, 1], [64, 1], [64, 2]]] };
  const p = new Player(song);
  p.noteOn(64, 0); p.tick(200);
  eq(p.pos, 1);
  p.tick(5000);
  eq(p.pos, 1, 'holding the key does not advance');
  p.noteOff(64, 5100); p.noteOn(64, 5200); p.tick(5400);
  eq(p.pos, 2);
});

test('done after the last note; further input ignored', () => {
  const p = P({ holdLongs: false });
  let t = 0;
  for (const m of [MI, RE, DO, RE]) { p.noteOn(m, t); p.noteOff(m, t + 50); var ev = p.tick(t + 200); t += 400; }
  eq(types(ev), 'advance,done');
  eq(p.done, true);
  eq(types(p.noteOn(MI, t)), '');
});

test('hint after 4 s without progress, resets on advance', () => {
  const p = P();
  p.reset(0);
  eq(p.hintActive(3999), false);
  eq(p.hintActive(4000), true);
  p.noteOn(MI, 4100); eq(p.hintActive(4120), false, 'not while a press is pending');
  p.tick(4300);
  eq(p.hintActive(5000), false);
  eq(p.hintActive(8300), true);
  const q = P({ hintMs: 0 });
  eq(q.hintActive(99999), false, 'hint off');
});

test('wrong notes do not reset the hint timer', () => {
  const p = P();
  p.noteOn(SOL3, 3000);
  eq(p.hintActive(4000), true);
});

test('figures: >= 1.5 beats is long', () => {
  eq(isLong(1.5), true); eq(isLong(2), true); eq(isLong(1), false); eq(isLong(0.5), false);
});

test('solfège names', () => {
  eq(noteName(60), 'Do'); eq(noteName(55), 'Sol'); eq(noteName(71), 'Si'); eq(noteName(77), 'Fa'); eq(noteName(61), '');
});

test('cards follow the brief order (pollitos last), with hands and level', () => {
  const json = ['navidad', 'maria', 'granja', 'estrellita', 'alegria', 'mundo', 'pollitos', 'paz'].map(id => ({ id }));
  const o = orderSongs(json);
  eq(o.map(s => s.id).join(), CATALOG.map(c => c.id).join());
  eq(o[7].id, 'pollitos'); eq(o[6].id, 'paz'); eq(o[6].level, 3); eq(o[1].twoHands, false);
});

test('listen timeline: count-in and tempo', () => {
  const slow = listenTimeline(SONG, true), normal = listenTimeline(SONG, false);
  eq(normal.beat, 1); eq(slow.beat, 1.5);
  eq(normal.clicks.length, 4);
  eq(normal.notes[0].t, 4);
  eq(normal.total, 4 + 1 + 1 + 2 + 1);
  eq(listenTimeline({ ...SONG, count: 3 }, false).clicks.length, 3);
});

export async function runAll(log = console.log) {
  let pass = 0, fail = 0;
  for (const t of tests) {
    try { await t.fn(); pass++; log(`✔ ${t.name}`, true); }
    catch (e) { fail++; log(`✘ ${t.name}: ${e.message}`, false); }
  }
  return { pass, fail };
}
