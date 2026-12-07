#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
export ANDROID_AVD_HOME="${RUNNER_TEMP:-/tmp}/vida-local-avd"
mkdir -p "$ANDROID_AVD_HOME"
trap 'mkdir -p android-qa; timeout 10 adb pull /sdcard/Android/data/br.com.matheus.vidalocal/files/. android-qa/ 2>/dev/null || true; tail -n 120 /tmp/vida-emulator.log 2>/dev/null || true' EXIT
sdkmanager 'system-images;android-35;google_apis;x86_64' 'emulator'
printf 'no\n' | avdmanager create avd --force --name vida-tablet --package 'system-images;android-35;google_apis;x86_64' --device 'pixel_tablet' --path "$ANDROID_AVD_HOME/vida-tablet.avd"
nohup emulator -avd vida-tablet -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader -memory 2048 -cores 2 > /tmp/vida-emulator.log 2>&1 &
vida_emulator_pid=$!
for attempt in {1..60}; do
  if ! kill -0 "$vida_emulator_pid" 2>/dev/null; then cat /tmp/vida-emulator.log; exit 1; fi
  if [[ "$(adb get-state 2>/dev/null)" == "device" ]]; then break; fi
  sleep 2
done
timeout 30 adb wait-for-device
timeout 180 bash -c 'until [[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r")" == "1" ]]; do sleep 2; done'
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell input keyevent 82
adb shell svc wifi disable
adb shell svc data disable || true
gradle --no-daemon -p android :app:connectedDebugAndroidTest
mkdir -p android-qa
adb pull /sdcard/Android/data/br.com.matheus.vidalocal/files/. android-qa/
