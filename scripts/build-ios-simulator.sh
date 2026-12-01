#!/usr/bin/env bash
# Run on a Mac with Xcode. Builds the app for the iOS simulator and installs it on the booted simulator.
set -euo pipefail
cd "$(dirname "$0")/.."
npm install
npx expo prebuild --platform ios --clean
xcodebuild -workspace ios/Wanderlist.xcworkspace -scheme Wanderlist -configuration Release \
  -sdk iphonesimulator -derivedDataPath build/ios CODE_SIGNING_ALLOWED=NO -quiet
APP=build/ios/Build/Products/Release-iphonesimulator/Wanderlist.app
mkdir -p dist && rm -rf "dist/Wanderlist-$(git rev-parse --abbrev-ref HEAD).app" && cp -R "$APP" "dist/Wanderlist-$(git rev-parse --abbrev-ref HEAD).app"
xcrun simctl install booted "$APP" && echo "Installed on booted simulator. Copy dist/*.app to share (zip it first)."
