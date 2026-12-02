# Travel List – demo app for "When Agents Use Your App"

A tiny Expo / React Native app for the workshop. You get two Android builds:

| File | What it is |
|---|---|
| `travellist-buggy.apk` | The app as shipped. Has a bug (see the bug report in the workshop). |
| `travellist-fixed.apk` | Same app with the bug fixed. |

Mac users can also use the iOS simulator build (`TravelList-buggy.app.zip` / `TravelList-fixed.app.zip`): unzip, then `xcrun simctl install booted TravelList-main.app` (fixed build: `TravelList-solution.app`).

## Setup

1. **Android emulator or Android phone.** Android Studio → Device Manager → create and start any phone.
   Check with `adb devices`.
2. **Install the app:** `adb install -r travellist-buggy.apk`
3. **Maestro:** https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli – check with `maestro --version`.
4. **Agent Device** (lets your coding agent use the phone): https://github.com/callstack/agent-device – install the CLI and add its skill/MCP to your agent (Claude Code, Codex, Gemini, OpenCode…). Check with `agent-device devices`.

## Exercises

All prompts and commands to copy: **[WORKSHOP.md](WORKSHOP.md)**


- **Hands-on 1:** give your agent the bug report and let it reproduce the bug on `travellist-buggy.apk`.
- **Hands-on 2:** extend `maestro/add-place.yaml` so it fails on the buggy build and passes on the fixed one.
  Run it with `maestro test maestro/add-place.yaml`. Test IDs are listed in WORKSHOP.md (or run `maestro hierarchy`).
- **Hands-on 3:** let your agent write the test (or record an Agent Device session and export it to Maestro YAML). Check that it fails on the buggy build.

Solutions are in `maestro/solutions/` – no peeking.

## Performance demo

The **Explore** tab shows the same 400 spots twice: "Simple list" (ScrollView, renders everything) and "Optimized list" (FlatList).
`maestro/explore-scroll.yaml` scrolls through one of them (`-e MODE=scrollview` or `-e MODE=flatlist`), e.g. with Flashlight:

```
flashlight test --bundleId app.travellist --testCommand "maestro test -e MODE=scrollview maestro/explore-scroll.yaml" --iterationCount 5
```

## Building yourself

```
npm install
npx expo run:android          # or: npx expo run:ios (Mac)
./scripts/build-ios-simulator.sh   # Release build for the iOS simulator (Mac)
```
