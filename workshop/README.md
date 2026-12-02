# Workshop – exercises and prompts

Short command reference: [commands.md](commands.md)

## Setup

```
npm i -g agent-device@latest
npx skills add callstack/agent-device
agent-device devices            # must list your emulator, simulator or phone
```

Download the builds from the release page: https://github.com/dstudera/travel-list/releases/tag/workshop

**Android** (emulator or phone):

```
adb install -r travellist-buggy.apk
```

**iOS simulator** (Mac):

```
unzip TravelList-buggy.app.zip
xcrun simctl install booted TravelList-main.app
```

The fixed build is `travellist-fixed.apk` (Android) or `TravelList-fixed.app.zip` → `TravelList-solution.app` (iOS).

---

## Hands-on 1 – let your agent reproduce a bug

Paste this into your coding agent. Don't add hints.

```
A beta tester reported this bug in the Travel List app (package / bundle id app.travellist, already installed on my running emulator or simulator):

"I add a place and it shows up in my list. When I open the app again later, it's gone. Happened twice."

Use agent-device to reproduce the bug. Tell me exactly which steps you took, what you expected and what you saw, and give me evidence (screenshots).
```

Write down: which agent and model, how long it took, did it really close and reopen the app, what evidence it gave.

---

## Hands-on 2 – turn the bug into a Maestro test

Three tasks. Work through them in order and get as far as you can.

1. **Catch the bug.** Start from `maestro/add-place.yaml` (it passes on both builds). Extend it so it **fails on the buggy build** and **passes on the fixed build**.
2. **Empty title.** New flow: tap Save without a title. The error message (`title-error`) must show up.
3. **Delete a place.** New flow: add a place, delete it, check that it is gone.

```
maestro test maestro/add-place.yaml
```

Test IDs you can use: `add-entry`, `title-input`, `note-input`, `category-<Name>`, `save-entry`, `cancel`, `title-error`, `empty-state`, `place-<title>`, `delete-<title>`.
To see every element on the current screen: `maestro hierarchy`

Switch builds (Android):

```
adb install -r travellist-buggy.apk
adb install -r travellist-fixed.apk
```

Switch builds (iOS simulator):

```
xcrun simctl install booted TravelList-main.app       # buggy
xcrun simctl install booted TravelList-solution.app   # fixed
```

If something goes wrong:

- **"Unable to launch app"**: the app isn't installed on the device Maestro picked. With more than one device running, choose one: `maestro --device <id> test maestro/add-place.yaml` (id from `adb devices` or `xcrun simctl list devices booted`).
- **Maestro hangs at "driver did not start" after using Agent Device** (Android): `adb shell am force-stop com.callstack.agentdevice.snapshothelper`, then try again.

---

## Hands-on 3 – let the agent write the test

**A – ask for the flow:**

```
Write a Maestro flow (YAML) for the Travel List app (appId app.travellist) that catches this bug: "I add a place and it shows up in my list. When I open the app again later, it's gone." Use the test IDs from the app (add-entry, title-input, save-entry). The flow must fail on the buggy build. Run it with maestro and show me the result.
```

**B – record with Agent Device and export to Maestro:**

```
Use agent-device to add a place called "Donau Walk" in the Travel List app (app.travellist) and record the session with --save-script repro.ad. Then export the recording to Maestro with "agent-device replay export repro.ad --out maestro/recorded.yaml" and run it with maestro.
```

Then for both: install the buggy build and run the flow again. **Does it fail?** If not, the test doesn't catch the bug yet.

Solutions are in `maestro/solutions/` – no peeking.
