'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { Stopwatch, formatElapsed } = require('../src/stopwatch');
const { activateWithApi } = require('../src/extension');

test('starts idle, measures real elapsed time, pauses and resumes without counting breaks', () => {
  let now = 0;
  const watch = new Stopwatch(() => now);
  assert.equal(watch.elapsedMs, 0);
  assert.equal(watch.running, false);
  watch.start();
  now = 3200;
  watch.start();
  assert.equal(watch.elapsedMs, 3200);
  watch.pause();
  now = 8300;
  watch.pause();
  assert.equal(watch.elapsedMs, 3200);
  watch.toggle();
  now = 10000;
  assert.equal(watch.elapsedMs, 4900);
});

test('reset stops and clears from both running and paused states', () => {
  let now = 0;
  const watch = new Stopwatch(() => now);
  watch.start();
  now = 500;
  watch.reset();
  now = 2000;
  assert.equal(watch.elapsedMs, 0);
  assert.equal(watch.running, false);
  watch.start();
  now = 4000;
  watch.pause();
  watch.reset();
  assert.equal(watch.elapsedMs, 0);
  assert.equal(watch.running, false);
});

test('formats seconds, minute/hour rollovers, and durations over one day', () => {
  for (const [ms, expected] of [
    [0, '00:00:00'], [999, '00:00:00'], [1000, '00:00:01'],
    [59999, '00:00:59'], [60000, '00:01:00'],
    [3599999, '00:59:59'], [3600000, '01:00:00'],
    [90061000, '25:01:01']
  ]) assert.equal(formatElapsed(ms), expected);
});

test('VS Code command wiring refreshes the status bar and cleans up its single timer', () => {
  let now = 0;
  const registry = new Map();
  const intervals = new Map();
  const items = [];
  let next = 0;
  const vscode = {
    StatusBarAlignment: { Right: 2 },
    window: { createStatusBarItem(id, alignment, priority) {
      const item = { id, alignment, priority, show() { this.visible = true; }, dispose() { this.disposed = true; } };
      items.push(item);
      return item;
    } },
    commands: { registerCommand(id, fn) {
      registry.set(id, fn);
      return { dispose() { registry.delete(id); } };
    } }
  };
  const context = { subscriptions: [] };
  const timers = {
    setInterval(fn) { intervals.set(++next, fn); return next; },
    clearInterval(id) { intervals.delete(id); }
  };
  const tick = () => { for (const fn of intervals.values()) fn(); };
  activateWithApi(vscode, context, new Stopwatch(() => now), timers);
  const [display, toggle, reset] = items;
  assert.ok(display.visible && toggle.visible && reset.visible);
  assert.equal(reset.text, "$(debug-restart)");
  assert.ok(items.every(item => item.alignment === 2));
  assert.ok(display.priority > toggle.priority && toggle.priority > reset.priority);
  assert.ok(display.priority - reset.priority < 0.01);
  assert.match(display.text, /^\$\(clock\) /);
  assert.equal(toggle.command, "stopwatch.toggle");
  assert.match(display.text, /00:00:00/);
  assert.equal(toggle.text, "$(play)");
  assert.equal(toggle.tooltip, "Play stopwatch");
  registry.get(display.command)();
  registry.get('stopwatch.start')();
  assert.equal(intervals.size, 1);
  now = 5123;
  tick();
  assert.match(display.text, /00:00:05/);
  assert.equal(toggle.text, "$(debug-pause)");
  assert.equal(toggle.tooltip, "Pause stopwatch");
  registry.get('stopwatch.pause')();
  assert.equal(intervals.size, 0);
  now = 9000;
  assert.match(display.text, /00:00:05/);
  assert.equal(toggle.text, "$(play)");
  assert.equal(toggle.tooltip, "Resume stopwatch");
  registry.get(toggle.command)();
  now = 10200;
  tick();
  assert.match(display.text, /00:00:06/);
  registry.get(reset.command)();
  assert.match(display.text, /00:00:00/);
  assert.equal(toggle.text, "$(play)");
  assert.equal(toggle.tooltip, "Play stopwatch");
  assert.equal(intervals.size, 0);
  registry.get('stopwatch.start')();
  for (const disposable of context.subscriptions) disposable.dispose();
  assert.equal(intervals.size, 0);
  assert.equal(registry.size, 0);
  assert.ok(items.every(item => item.disposed));
});
