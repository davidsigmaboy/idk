#!/usr/bin/env bash
# Install the APK, open it and check that it is still running after a while.
set -u
PKG=app.umbra.client
adb install -r "$1" || { echo "::error::install failed"; exit 1; }
adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
for t in 5 15 30 45; do
  sleep 10
  echo "after ~${t}s pid: $(adb shell pidof "$PKG" || echo none)"
done
pid="$(adb shell pidof "$PKG" | tr -d '\r')"
adb logcat -d > logcat.txt
echo "----- log lines about the app -----"
grep -E "AndroidRuntime|FATAL|SIGKILL|SIGSEGV|colorado|lowmemorykiller|has died|$PKG" logcat.txt | tail -60
if [ -z "$pid" ]; then echo "::error::DEAD: the app is not running"; exit 1; fi
echo "::notice::ALIVE: the app is still running"
