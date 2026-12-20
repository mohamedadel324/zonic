import os
import sys
import shutil
import subprocess

BASE_DIR = os.path.abspath('build_apk')
TOOLS_DIR = os.path.join(BASE_DIR, 'tools')
JDK_BIN = r"C:\Program Files\Java\jdk-22\bin"

AAPT2 = os.path.join(TOOLS_DIR, "aapt2.exe")
R8_JAR = os.path.join(TOOLS_DIR, "r8.jar")
ANDROID_JAR = os.path.join(TOOLS_DIR, "android.jar")
UBER_SIGNER = os.path.join(TOOLS_DIR, "uber-apk-signer.jar")

KEYTOOL = os.path.join(JDK_BIN, "keytool.exe")
JAVAC = os.path.join(JDK_BIN, "javac.exe")
JAR = os.path.join(JDK_BIN, "jar.exe")
JAVA = os.path.join(JDK_BIN, "java.exe")

KEYSTORE = os.path.join(BASE_DIR, "logan.keystore")
KEY_PASS = "mohamedlogan"
KEY_ALIAS = "logankey"

def run(cmd, desc):
    print(f"\n[RUNNING] {desc}...")
    res = subprocess.run(cmd, shell=True, capture_output=True, text=True, errors='replace')
    if res.returncode != 0:
        print(f"[ERROR in {desc}] Exit code: {res.returncode}")
        print("STDOUT:", res.stdout)
        print("STDERR:", res.stderr)
        sys.exit(1)
    else:
        print(f"[OK] {desc}")
        if res.stdout.strip():
            print(res.stdout.strip())

# 1. Check tools
for tool_name, tool_path in [("aapt2", AAPT2), ("r8.jar", R8_JAR), ("android.jar", ANDROID_JAR), ("uber-apk-signer.jar", UBER_SIGNER)]:
    if not os.path.exists(tool_path):
        print(f"Missing required tool: {tool_path}")
        sys.exit(1)

# 2. Keystore
if not os.path.exists(KEYSTORE):
    cmd = f'"{KEYTOOL}" -genkey -v -keystore "{KEYSTORE}" -alias {KEY_ALIAS} -keyalg RSA -keysize 2048 -validity 10000 -storepass {KEY_PASS} -keypass {KEY_PASS} -dname "CN=mohamed LOGAN, OU=Audio, O=LOGAN, L=Cairo, C=EG"'
    run(cmd, "Generate Signing Keystore")

# 3. Compile Resources
compiled_res = os.path.join(BASE_DIR, "compiled_res.zip")
if os.path.exists(compiled_res):
    os.remove(compiled_res)
cmd = f'"{AAPT2}" compile --dir "{os.path.join(BASE_DIR, "res")}" -o "{compiled_res}"'
run(cmd, "AAPT2 Compile Resources")

# 4. Link Resources & Generate R.java (Targeting SDK 34 with min SDK 21)
manifest = os.path.join(BASE_DIR, "AndroidManifest.xml")
unaligned_apk = os.path.join(BASE_DIR, "unaligned.apk")
src_dir = os.path.join(BASE_DIR, "src")
if os.path.exists(unaligned_apk):
    os.remove(unaligned_apk)

cmd = f'"{AAPT2}" link -I "{ANDROID_JAR}" --min-sdk-version 21 --target-sdk-version 34 --manifest "{manifest}" -o "{unaligned_apk}" --java "{src_dir}" -A "{os.path.join(BASE_DIR, "assets")}" "{compiled_res}"'
run(cmd, "AAPT2 Link Resources & Gen R.java (Min SDK 21, Target SDK 34, Bundled Assets)")

# 5. Compile Java Sources to .class (Java 8 bytecode compatibility)
bin_dir = os.path.join(BASE_DIR, "bin")
os.makedirs(bin_dir, exist_ok=True)
java_files = []
for root, _, files in os.walk(src_dir):
    for f in files:
        if f.endswith(".java"):
            java_files.append(f'"{os.path.join(root, f)}"')

cmd = f'"{JAVAC}" --release 8 -cp "{ANDROID_JAR}" -d "{bin_dir}" ' + ' '.join(java_files)
run(cmd, "Compile Java Sources with javac (Release 8)")

# 6. D8 Dexing (.class -> classes.dex, min-api 21)
dex_dir = os.path.join(BASE_DIR, "dex")
os.makedirs(dex_dir, exist_ok=True)
class_files = []
for root, _, files in os.walk(bin_dir):
    for f in files:
        if f.endswith(".class"):
            class_files.append(f'"{os.path.join(root, f)}"')

cmd = f'"{JAVA}" -cp "{R8_JAR}" com.android.tools.r8.D8 --output "{dex_dir}" --min-api 21 ' + ' '.join(class_files)
run(cmd, "Convert to classes.dex with D8 (Min-API 21)")

# 7. Add classes.dex into unaligned.apk
cmd = f'cd /d "{dex_dir}" && "{JAR}" uf "{unaligned_apk}" classes.dex'
run(cmd, "Package classes.dex into APK")

# 8. Sign and ZipAlign using uber-apk-signer (V1 + V2 + V3 schemes + 4-byte ZipAlign)
# Output aligned and signed APK into build_apk/out
out_dir = os.path.join(BASE_DIR, "out")
if os.path.exists(out_dir):
    shutil.rmtree(out_dir)
os.makedirs(out_dir, exist_ok=True)

cmd = f'"{JAVA}" -jar "{UBER_SIGNER}" -a "{unaligned_apk}" -o "{out_dir}" --ks "{KEYSTORE}" --ksAlias {KEY_ALIAS} --ksPass {KEY_PASS} --ksKeyPass {KEY_PASS} --verbose'
run(cmd, "ZipAlign & Sign APK (v1, v2, v3 schemes)")

# Find signed APK in out directory
signed_apk = None
for f in os.listdir(out_dir):
    if f.endswith("-aligned-signed.apk") or f.endswith(".apk"):
        signed_apk = os.path.join(out_dir, f)
        break

if not signed_apk or not os.path.exists(signed_apk):
    print("[ERROR] Signed APK not found in out directory!")
    sys.exit(1)

# 9. Verify Signed APK
verify_cmd = f'"{JAVA}" -jar "{UBER_SIGNER}" -y -a "{signed_apk}" --verbose'
run(verify_cmd, "Verify APK Alignment & Signatures")

# 10. Copy Final APK to outputs
final_apk_static = os.path.abspath("static/mohamed-LOGAN.apk")
final_apk_root = os.path.abspath("mohamed-LOGAN.apk")
shutil.copyfile(signed_apk, final_apk_static)
shutil.copyfile(signed_apk, final_apk_root)

size_mb = os.path.getsize(final_apk_static) / (1024 * 1024)
print("\n" + "="*60)
print("     UNIVERSAL ANDROID APK BUILD COMPLETED SUCCESSFULLY!     ")
print("="*60)
print(f"Android Compatibility:  Android 5.0 (API 21) up to Android 15 (API 35)")
print(f"Signatures Included:    v1 (JAR), v2 (APK Signature Block), v3 (Modern)")
print(f"ZipAlignment:           4-byte Boundary Aligned (Compliant with Android 11+)")
print(f"File on Desktop:        {final_apk_root}")
print(f"Static Download File:   {final_apk_static}")
print(f"Size:                   {size_mb:.2f} MB")
print(f"Download URL:           http://192.168.1.13:5000/mohamed-LOGAN.apk")
print("="*60)
