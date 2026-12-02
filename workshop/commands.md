# Commands – the short version

Exercises and prompts: [README.md](README.md)

## Agent Device

Usually your coding agent types these, not you. The loop is always: **open → snapshot → act → check**.

| Command | What it does |
|---|---|
| `agent-device devices` | List emulators, simulators and phones |
| `agent-device open app.travellist` | Start a session and the app, returns the first snapshot |
| `agent-device snapshot -i` | Read the screen: every interactive element with an `@e` reference |
| `agent-device press @e12` | Tap an element from the last snapshot |
| `agent-device press 'id="add-entry"'` | Tap by test ID (stable, also in scripts) |
| `agent-device fill @e5 "Colosseum"` | Replace the text in a field |
| `agent-device type "text"` | Append text to the focused field |
| `agent-device scroll down` · `back` | Move around |
| `agent-device wait 'text="Colosseum"' 5000` | Check: wait until it is on screen |
| `agent-device screenshot` · `record start` / `record stop` | Evidence: image or video |
| `agent-device logs` · `network` · `perf` | App logs, HTTP traffic, performance data (details: `agent-device help logs`) |
| `agent-device open app.travellist --save-script repro.ad` | Record the session as a script |
| `agent-device replay repro.ad` | Replay it, no model needed |
| `agent-device replay export repro.ad --out flow.yaml` | Turn the recording into a Maestro flow |
| `agent-device close` | End the session |
| `agent-device help <command>` | Exact flags for one command |

Good to know:

- `@e12` references are only valid for the current screen. After a tap, take a new snapshot.
- Add `--platform ios` or `--platform android` when both a simulator and an emulator are running.

## Maestro

```
maestro test maestro/add-place.yaml                     # run one flow
maestro test maestro/                                   # run every flow in the folder
maestro --device emulator-5554 test maestro/add-place.yaml   # pick a device
maestro test -e MODE=flatlist maestro/explore-scroll.yaml    # pass a variable
maestro test --format junit --output report.xml maestro/     # report for CI
maestro hierarchy                                       # every element on screen, with IDs
```

| In a flow | What it does |
|---|---|
| `appId: app.travellist` + `---` | Header: which app the flow is for |
| `- launchApp` | Start the app |
| `- launchApp: { clearState: true }` | Wipe the app's stored data first (like a fresh install), then start |
| `- stopApp` | Kill the app |
| `- tapOn: { id: "add-entry" }` | Tap by test ID |
| `- tapOn: "Add place"` | Tap by visible text |
| `- inputText: "Colosseum"` | Type into the focused field (tap the field first) |
| `- hideKeyboard` | Close the keyboard |
| `- assertVisible: "Colosseum"` | The check: fails the test if it is not on screen |
| `- assertNotVisible: "Colosseum"` | The opposite |
| `- extendedWaitUntil: { visible: "Saved", timeout: 10000 }` | Wait longer, e.g. for a network call |
| `- scroll` · `- swipe: { direction: UP }` · `- back` | Move around |
| `- runFlow: login.yaml` | Run another flow file. Write the login once, reuse it in every test |
| `- takeScreenshot: after-save` | Save a screenshot |

Maestro waits by itself until the screen has settled before each step, so you almost never need sleeps.
