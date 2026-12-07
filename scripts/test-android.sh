#!/usr/bin/env bash
set -euo pipefail
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
sdkmanager 'system-images;android-35;google_apis;x86_64' 'emulator'
printf 'no\n' | avdmanager create avd --force --name vida-tablet --package 'system-images;android-35;google_apis;x86_64' --device 'pixel_tablet'
nohup emulator -avd vida-tablet -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 2048 -cores 2 > /tmp/vida-emulator.log 2>&1 &
adb wait-for-device
timeout 180 bash -c 'until [[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r")" == "1" ]]; do sleep 2; done'
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell input keyevent 82
adb shell svc wifi disable
adb shell svc data disable
gradle --no-daemon -p android :app:connectedDebugAndroidTest
mkdir -p android-qa
adb pull /sdcard/Android/data/br.com.matheus.vidalocal/files/. android-qa/
