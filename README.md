# Stopwatch for VS Code

A small, offline stopwatch for coding sessions, interview prep, and timed exercises. No accounts, telemetry, network requests, or runtime dependencies.

## Usage

Find the stopwatch on the right side of the status bar:

- Click the elapsed time / play icon to start or resume.
- Click it again to pause. Paused time does not count.
- Click the adjacent reset icon to stop and return to `00:00:00`.

The Command Palette also provides **Stopwatch: Start / Resume**, **Stopwatch: Pause**, **Stopwatch: Start / Pause**, and **Stopwatch: Reset**.

Time is session-local to each VS Code window; closing or reloading the window resets it.

## Run locally

Requires desktop VS Code 1.85 or newer. Clone the repository, open its folder in VS Code, and press **F5** to launch an Extension Development Host. No npm install is needed to develop or test the runtime.

```sh
npm test
npm run package
```

Packaging downloads the official VS Code extension packager if necessary. In VS Code, open Extensions → … → **Install from VSIX…** and choose `vscode-stopwatch-0.1.0.vsix`. Or run:

```sh
code --install-extension vscode-stopwatch-0.1.0.vsix
```

Tests use a fake monotonic clock and exercise the status-bar commands with a mocked VS Code API. The extension measures elapsed time using a monotonic clock rather than counting interval ticks; the interval updates the display only while running.
