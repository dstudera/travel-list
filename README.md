# Travel List – demo app for "When Agents Use Your App"

A tiny Expo / React Native app for the workshop. It has an intentional bug (see the bug report in the exercises) and a fixed version.

**Workshop material: [workshop/](workshop/)** – [exercises and prompts](workshop/README.md) · [command reference for Agent Device and Maestro](workshop/commands.md)

## Builds

Download them from the release page: https://github.com/dstudera/travel-list/releases/tag/workshop

| | Buggy (as shipped) | Fixed |
|---|---|---|
| Android (emulator or phone) | `travellist-buggy.apk` | `travellist-fixed.apk` |
| iOS simulator (Mac) | `TravelList-buggy.app.zip` → `TravelList-main.app` | `TravelList-fixed.app.zip` → `TravelList-solution.app` |

Android package and iOS bundle id: `app.travellist`. The iOS builds run on the simulator only, not on a real iPhone.

## Setup

1. **A device.** Android: Android Studio → Device Manager → start a phone emulator (check: `adb devices`). Mac: Xcode → start an iOS simulator (check: `xcrun simctl list devices booted`). One is enough.
2. **Install the buggy build.**
   - Android: `adb install -r travellist-buggy.apk`
   - iOS: `unzip TravelList-buggy.app.zip`, then `xcrun simctl install booted TravelList-main.app`
3. **Maestro** (needs Java 17+): https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli – check: `maestro --version`
4. **Agent Device** (lets your coding agent use the device):
   ```
   npm i -g agent-device@latest
   npx skills add callstack/agent-device
   agent-device devices
   ```

## Exercises

All prompts and commands are in [workshop/README.md](workshop/README.md).

- **Hands-on 1:** give your agent the bug report and let it reproduce the bug on the buggy build.
- **Hands-on 2:** three Maestro tasks, get as far as you can: (1) extend `maestro/add-place.yaml` so it fails on the buggy build and passes on the fixed one, (2) a test for an empty title, (3) a test for deleting a place.
- **Hands-on 3:** let your agent write the test, then check that it really fails on the buggy build.

Solutions are in `maestro/solutions/` – no peeking.

## Performance demo

The **Explore** tab shows the same 400 spots twice: "Simple list" (ScrollView, renders everything at once) and "Optimized list" (FlatList, renders only what is visible).

Let your agent compare them, e.g.:

```
In Travel List (app.travellist) open the Explore tab. Scroll through "Simple list", then "Optimized list", measure each with agent-device perf frames, compare the numbers and explain the difference by looking at App.tsx.
```

Frame health on iOS needs a real, connected iPhone (the simulator reports "unavailable"); on Android try an emulator or phone.

`maestro/explore-scroll.yaml` does the same scroll with Maestro (`-e MODE=scrollview` or `-e MODE=flatlist`).

## Building yourself

```
npm install
npx expo run:android          # or: npx expo run:ios (Mac)
./scripts/build-ios-simulator.sh   # Release build for the iOS simulator (Mac)
```
