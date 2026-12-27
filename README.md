# CodeLap Stopwatch

A lightweight stopwatch for coding sessions, interview practice, and timed exercises, right in your VS Code status bar.

## Usage

Look for the elapsed time, **Play / Pause / Resume**, and **Reset** controls at the bottom-right of VS Code. Clicking the elapsed time also toggles play/pause.

- Play starts counting; Pause freezes the current time; Resume continues counting.
- Reset stops the timer and returns to `00:00:00`.
- If a control is hidden, right-click the status bar and enable it.

The Command Palette offers Stopwatch: Start / Resume, Stopwatch: Pause, Stopwatch: Start / Pause, and Stopwatch: Reset.

Completely offline: no accounts, telemetry, network requests, or runtime dependencies. Time is session-local to each VS Code window. Closing or reloading the window resets it.

## Install

Search for **CodeLap Stopwatch** in the VS Code Extensions view, or install by ID:

```sh
code --install-extension flintbits.vscode-stopwatch
```

Requires desktop VS Code 1.85 or newer.

## Develop locally

Clone this repository, open the folder in VS Code, and press **F5** to launch an Extension Development Host.

```sh
npm test
npm run package
```

Tests use a fake monotonic clock and a mocked VS Code API. The timer uses elapsed clock time, not interval ticks. Packaging downloads the official VS Code extension packager if necessary.

## Release notes

- 0.1.1: Separate, labeled play/pause and reset controls; CodeLap branding.
- 0.1.0: Initial stopwatch, play/pause and reset commands.
