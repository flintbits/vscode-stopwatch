'use strict';

const { performance } = require('node:perf_hooks');

class Stopwatch {
  constructor(now = () => performance.now()) {
    this.now = now;
    this.accumulatedMs = 0;
    this.startedAt = null;
  }

  get running() {
    return this.startedAt !== null;
  }

  get elapsedMs() {
    return this.accumulatedMs + (this.running ? this.now() - this.startedAt : 0);
  }

  start() {
    if (!this.running) this.startedAt = this.now();
  }

  pause() {
    if (!this.running) return;
    this.accumulatedMs = this.elapsedMs;
    this.startedAt = null;
  }

  reset() {
    this.accumulatedMs = 0;
    this.startedAt = null;
  }

  toggle() {
    if (this.running) this.pause();
    else this.start();
  }
}

function formatElapsed(ms) {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const pad = n => String(n).padStart(2, '0');
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60]
    .map(pad).join(':');
}

module.exports = { Stopwatch, formatElapsed };
