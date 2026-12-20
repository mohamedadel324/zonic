import os
import zipfile
import urllib.request

TOOLS_DIR = os.path.abspath('build_apk/tools')
os.makedirs(TOOLS_DIR, exist_ok=True)

AAPT2_JAR_URL = "https://dl.google.com/android/maven2/com/android/tools/build/aapt2/8.2.0-10154469/aapt2-8.2.0-10154469-windows.jar"
R8_JAR_URL = "https://dl.google.com/android/maven2/com/android/tools/r8/8.2.33/r8-8.2.33.jar"
ANDROID_JAR_URL = "https://raw.githubusercontent.com/Sable/android-platforms/master/android-30/android.jar"

aapt2_exe = os.path.join(TOOLS_DIR, "aapt2.exe")
r8_jar = os.path.join(TOOLS_DIR, "r8.jar")
android_jar = os.path.join(TOOLS_DIR, "android.jar")

def download_file(url, target_path, desc):
    if os.path.exists(target_path) and os.path.getsize(target_path) > 1000:
        print(f"[ALREADY EXISTS] {desc}: {target_path} ({os.path.getsize(target_path)} bytes)")
        return
    print(f"[DOWNLOADING] {desc} from {url}...")
    urllib.request.urlretrieve(url, target_path)
    print(f"[DOWNLOADED] {desc} ({os.path.getsize(target_path)} bytes)")

# 1. Download AAPT2 jar and extract aapt2.exe
aapt2_jar_path = os.path.join(TOOLS_DIR, "aapt2_win.jar")
if not os.path.exists(aapt2_exe):
    download_file(AAPT2_JAR_URL, aapt2_jar_path, "AAPT2 Windows Archive")
    with zipfile.ZipFile(aapt2_jar_path, 'r') as z:
        for filename in z.namelist():
            if filename.endswith("aapt2.exe"):
                with open(aapt2_exe, 'wb') as f:
                    f.write(z.read(filename))
                print(f"[EXTRACTED] aapt2.exe to {aapt2_exe}")
                break

# 2. Download R8 / D8
download_file(R8_JAR_URL, r8_jar, "R8 / D8 Compiler Jar")

# 3. Download android.jar (Android 30 SDK Stubs)
download_file(ANDROID_JAR_URL, android_jar, "Android 30 Platform Jar")

print("\n--- ALL TOOLS READY ---")
print("aapt2.exe:", os.path.exists(aapt2_exe), os.path.getsize(aapt2_exe) if os.path.exists(aapt2_exe) else 0)
print("r8.jar:   ", os.path.exists(r8_jar), os.path.getsize(r8_jar) if os.path.exists(r8_jar) else 0)
print("android.jar:", os.path.exists(android_jar), os.path.getsize(android_jar) if os.path.exists(android_jar) else 0)
