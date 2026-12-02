# Travel List – workshop demo app

Small Expo / React Native app used in the workshop "When Agents Use Your App".

- `App.tsx` holds the whole app: a list of saved places (stored on the device with AsyncStorage), a form to add a place, and an "Explore" tab with a long list for performance experiments.
- Stable test IDs: `add-entry`, `title-input`, `note-input`, `category-<Name>`, `save-entry`, `cancel`, `title-error`, `empty-state`, `place-list`, `place-<title>`, `delete-<title>`, `tab-places`, `tab-explore`, `mode-scrollview`, `mode-flatlist`, `explore-list`.
- Android package / iOS bundle id: `app.travellist`.
- Maestro flows live in `maestro/`.

Commands: `npm install`, `npx expo run:android`, `npx expo run:ios`, `npx tsc --noEmit`.
