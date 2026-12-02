#!/usr/bin/env bash
# Run on a Mac with Xcode. Builds the app for the iOS simulator and installs it on the booted simulator.
set -euo pipefail
cd "$(dirname "$0")/.."
npm install
npx expo prebuild --platform ios --clean
xcodebuild -workspace ios/TravelList.xcworkspace -scheme TravelList -configuration Release \
  -sdk iphonesimulator -derivedDataPath build/ios CODE_SIGNING_ALLOWED=NO -quiet
APP=build/ios/Build/Products/Release-iphonesimulator/TravelList.app
mkdir -p dist && rm -rf "dist/TravelList-$(git rev-parse --abbrev-ref HEAD).app" && cp -R "$APP" "dist/TravelList-$(git rev-parse --abbrev-ref HEAD).app"
xcrun simctl install booted "$APP" && echo "Installed on booted simulator. Copy dist/*.app to share (zip it first)."
