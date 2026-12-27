'use strict';

const { Stopwatch, formatElapsed } = require('./stopwatch');

function activateWithApi(vscode, context, stopwatch = new Stopwatch(), timers = globalThis) {
  const { window, commands, StatusBarAlignment } = vscode;
  const display = window.createStatusBarItem('stopwatch.timer', StatusBarAlignment.Right, 100);
  const reset = window.createStatusBarItem('stopwatch.resetButton', StatusBarAlignment.Right, 99);
  let ticker;

  display.name = 'Stopwatch';
  display.command = 'stopwatch.toggle';
  reset.name = 'Stopwatch Reset';
  reset.text = '$(discard)';
  reset.tooltip = 'Reset stopwatch to zero and stop';
  reset.command = 'stopwatch.reset';
  reset.accessibilityInformation = { label: 'Reset stopwatch', role: 'button' };

  function render() {
    const time = formatElapsed(stopwatch.elapsedMs);
    const action = stopwatch.running ? 'Pause' : stopwatch.elapsedMs ? 'Resume' : 'Start';
    const text = `$(watch) ${time} $(${stopwatch.running ? 'debug-pause' : 'play'})`;
    const label = `${action} stopwatch, elapsed ${time}`;
    if (display.text !== text) {
      display.text = text;
      display.accessibilityInformation = { label, role: 'button' };
      display.tooltip = `${action} stopwatch`;
    }
  }

  function stopTicker() {
    if (ticker !== undefined) {
      timers.clearInterval(ticker);
      ticker = undefined;
    }
  }

  function sync() {
    if (stopwatch.running && ticker === undefined) {
      ticker = timers.setInterval(render, 200);
    } else if (!stopwatch.running) {
      stopTicker();
    }
    render();
  }

  const bind = (id, method) => commands.registerCommand(id, () => {
    method.call(stopwatch);
    sync();
  });

  context.subscriptions.push(
    display, reset,
    bind('stopwatch.toggle', stopwatch.toggle),
    bind('stopwatch.start', stopwatch.start),
    bind('stopwatch.pause', stopwatch.pause),
    bind('stopwatch.reset', stopwatch.reset),
    { dispose: stopTicker }
  );

  render();
  display.show();
  reset.show();
}

function activate(context) {
  activateWithApi(require('vscode'), context);
}

module.exports = { activate, activateWithApi };
