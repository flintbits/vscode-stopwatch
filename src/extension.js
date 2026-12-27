'use strict';

const { Stopwatch, formatElapsed } = require('./stopwatch');

function activateWithApi(vscode, context, stopwatch = new Stopwatch(), timers = globalThis) {
  const { window, commands, StatusBarAlignment } = vscode;
  // Reserve a narrow priority range to keep the three items together.
  // Integer priorities in between previously let other extensions split the controls.
  const display = window.createStatusBarItem('stopwatch.timer', StatusBarAlignment.Right, 102.003);
  const toggle = window.createStatusBarItem('stopwatch.actionToggle', StatusBarAlignment.Right, 102.002);
  const reset = window.createStatusBarItem('stopwatch.actionReset', StatusBarAlignment.Right, 102.001);
  let ticker;

  display.name = 'CodeLap Stopwatch';
  display.command = 'stopwatch.toggle';
  toggle.name = 'CodeLap Play/Pause';
  toggle.command = 'stopwatch.toggle';
  reset.name = 'CodeLap Reset';
  reset.text = '$(debug-restart)';
  reset.tooltip = 'Reset stopwatch to zero and stop';
  reset.command = 'stopwatch.reset';
  reset.accessibilityInformation = { label: 'Reset stopwatch', role: 'button' };

  function render() {
    const time = formatElapsed(stopwatch.elapsedMs);
    const action = stopwatch.running ? 'Pause' : stopwatch.elapsedMs ? 'Resume' : 'Play';
    const text = `$(clock) ${time}`;
    const actionText = `$(${stopwatch.running ? 'debug-pause' : 'play'})`;
    if (display.text !== text) {
      display.text = text;
      display.accessibilityInformation = { label: `Stopwatch, elapsed ${time}`, role: 'button' };
    }
    if (toggle.text !== actionText) {
      toggle.text = actionText;
    }
    if (toggle.tooltip !== `${action} stopwatch`) {
      toggle.tooltip = `${action} stopwatch`;
      toggle.accessibilityInformation = { label: `${action} stopwatch`, role: 'button' };
      display.tooltip = `Elapsed time. Click to ${action.toLowerCase()}; use Reset to clear.`;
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
    display, toggle, reset,
    bind('stopwatch.toggle', stopwatch.toggle),
    bind('stopwatch.start', stopwatch.start),
    bind('stopwatch.pause', stopwatch.pause),
    bind('stopwatch.reset', stopwatch.reset),
    { dispose: stopTicker }
  );

  render();
  display.show();
  toggle.show();
  reset.show();
}

function activate(context) {
  activateWithApi(require('vscode'), context);
}

module.exports = { activate, activateWithApi };
