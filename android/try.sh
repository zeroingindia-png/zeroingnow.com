#!/usr/bin/env bash
# Opens both apps on an Android 15 phone in the cloud, uses them the way a person would, and keeps the pictures. bash try.sh <folder>
set -uo pipefail; THING="${THING:-ethicus-whisper}"
O="$1"; T="$ANDROID_HOME/cmdline-tools/latest/bin"; IMG="system-images;android-35;google_apis;x86_64"; : > "$O/try.txt"; say(){ echo "$*" | tee -a "$O/try.txt"; }
export ANDROID_AVD_HOME=/tmp/avd; mkdir -p /tmp/avd; sudo chmod 666 /dev/kvm 2>/dev/null; ls -l /dev/kvm >> "$O/try.txt" 2>&1
yes 2>/dev/null | timeout 300 "$T/sdkmanager" "$IMG" emulator platform-tools > "$O/sdk.txt" 2>&1; tail -2 "$O/sdk.txt"; echo no | timeout 60 "$T/avdmanager" create avd -n p -k "$IMG" -d pixel_7 --force > "$O/avd.txt" 2>&1; ls /tmp/avd >> "$O/try.txt"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
setsid nohup emulator -avd p -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 3072 -timezone Asia/Kolkata </dev/null >"$O/emu.txt" 2>&1 &
timeout 200 adb wait-for-device; for _ in $(seq 60); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 3; done
adb shell settings put global window_animation_scale 0; adb shell settings put system screen_off_timeout 1800000; adb shell input keyevent 82
adb(){ timeout 60 "$ANDROID_HOME/platform-tools/adb" "$@"; }; say "booted: $(adb shell getprop sys.boot_completed)"; shot(){ adb exec-out screencap -p > "$O/$1.png"; }; top(){ adb shell dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity" | grep -o 'com\.[a-zA-Z.]*/[a-zA-Z.]*' | head -1; }
adb install -r "$O/app-zeroing-debug.apk" | tail -1 | tee -a "$O/try.txt"; adb install -r "$O/app-boot-debug.apk" | tail -1 | tee -a "$O/try.txt"
Z=com.zeroingnow.app; B=com.zeroingnow.boot; A=com.zeroingnow.MainActivity
adb logcat -c
adb shell am start -W -n $Z/$A | grep TotalTime | tee -a "$O/try.txt"; sleep 14; shot z1-home
adb shell am start -a android.intent.action.VIEW -n $Z/$A -d "https://zeroingnow.com/app/#/shop" >/dev/null; sleep 6; shot z2-shelves
adb shell am start -a android.intent.action.VIEW -n $Z/$A -d "https://zeroingnow.com/app/#/lists" >/dev/null; sleep 5; shot z3-lists
adb shell input keyevent 4; sleep 3; say "back once stays in the app: $(top)"; shot z4-back
go(){ adb shell "am start -a android.intent.action.VIEW -n $Z/$A -d 'https://zeroingnow.com/app/#$1'" >/dev/null; sleep "${3:-8}"; shot "$2"; }
G=$(ls public/app/t | grep -i "$THING" | head -1 | sed 's/.html//'); go "/t/$G" z6-thing 10; go "/makers" z7-makers; go "/craft" z8-crafts; go "/you" z9-you
adb shell am start -W -n $B/$A | grep TotalTime | tee -a "$O/try.txt"; sleep 12; shot b1-home
adb shell "am start -a android.intent.action.SEND -t text/plain -n $B/$A --es android.intent.extra.TEXT 'Look at this https://indso.in/products/white-tea-gel-with-goji-berry-extract-for-acne-oily-skin'" >/dev/null; sleep 30; shot b2-shared-link
adb shell svc wifi disable; adb shell svc data disable; sleep 3; adb shell am force-stop $Z; adb shell am start -n $Z/$A >/dev/null; sleep 12; shot z5-no-internet
adb shell svc wifi enable; adb shell svc data enable
say "crashes: $(adb logcat -d -b crash | grep -c 'FATAL EXCEPTION')"; adb logcat -d -b crash | head -40 >> "$O/try.txt"; adb logcat -d | grep -E "chromium.*(Uncaught|Refused|ERROR)" | head -20 >> "$O/try.txt"
adb emu kill >/dev/null 2>&1; exit 0
