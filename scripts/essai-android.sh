#!/usr/bin/env bash
# Lance les tests sur l'appareil Android connecté, puis capture l'accueil dans les deux sens.
set -euo pipefail
app=io.github.yunight.pirouette
mkdir -p essai-android
trap 'adb logcat -d > essai-android/journal.txt' EXIT

(cd android && ./gradlew :app:connectedDebugAndroidTest)

adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell settings put system accelerometer_rotation 0
adb shell am start -W -n "$app/.MainActivity"
for rotation in 0 1; do
  adb shell settings put system user_rotation "$rotation"
  sleep 8
  adb exec-out screencap -p > "essai-android/rotation-$rotation.png"
done
adb shell pidof "$app"
