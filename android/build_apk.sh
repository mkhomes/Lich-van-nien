#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="/home/antigravity/lich-van-nien"
ANDROID_DIR="$ROOT_DIR/android"
ART_DIR="/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9338352d-fddb-4959-bc0d-36ac01746457"

SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$SDK_DIR/build-tools/35.0.0"
PLATFORM_JAR="$SDK_DIR/platforms/android-35/android.jar"

BUILD_DIR="$ANDROID_DIR/build"
DIST_DIR="$ANDROID_DIR/dist"
ASSETS_DIR="$ANDROID_DIR/assets"
KEYSTORE="$ANDROID_DIR/mkxd-release-v2.keystore"
KEY_ALIAS="mkxd_lvn"
KEY_PASS="mkxd2027lvn"
APK_NAME="LichVanNien-MKXD-v1.9.0.apk"

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/res_flat" "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex" "$ASSETS_DIR" "$DIST_DIR"

echo "[1/7] Re-bundling standalone offline HTML into assets/index.html ..."
python3 - << 'PYEOF'
import re, json, os

src_dir = '/home/antigravity/lich-van-nien'
art_dir = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9338352d-fddb-4959-bc0d-36ac01746457'

html = open(f'{src_dir}/index.html', 'r', encoding='utf-8').read()
css_bundled = open(f'{src_dir}/styles.css', 'r', encoding='utf-8').read().replace(':root {', 'html[data-season] {', 1)
assert ':root' not in css_bundled, 'Residual :root found'

zodiac_uris = json.load(open(f'{art_dir}/scratch/zodiac_uris.json', 'r', encoding='utf-8'))
tinhhoa_uris = json.load(open(f'{art_dir}/scratch/tinhhoa_uris.json', 'r', encoding='utf-8'))
hd_path = f'{art_dir}/scratch/tinhhoa_hd_uris.json'
tinhhoa_hd_uris = json.load(open(hd_path, 'r', encoding='utf-8')) if os.path.exists(hd_path) else tinhhoa_uris
js_parts = [
    f'window.ZODIAC_DATA_URIS = {json.dumps(zodiac_uris, ensure_ascii=False)};',
    f'window.TINHHOA_DATA_URIS = {json.dumps(tinhhoa_uris, ensure_ascii=False)};',
    f'window.TINHHOA_HD_DATA_URIS = {json.dumps(tinhhoa_hd_uris, ensure_ascii=False)};',
]
for jf in ['engine.js', 'visuals.js', 'folklore.js', 'vankhan.js', 'tuvi2027_data.js', 'tuvi_trondoi.js', 'tuoi_giadao.js', 'app.js', 'tv.js']:
    js_parts.append(f'// === {jf} ===\n' + open(f'{src_dir}/{jf}', 'r', encoding='utf-8').read())
combined_js = '\n\n'.join(js_parts)

html = re.sub(r'\s*<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*', '\n', html)
html = html.replace('<link rel="stylesheet" href="./styles.css" />', f'<style>\n{css_bundled}\n</style>')
script_pat = re.compile(
    r'<script src="\./engine\.js"></script>\s*'
    r'<script src="\./visuals\.js"></script>\s*'
    r'<script src="\./folklore\.js"></script>\s*'
    r'<script src="\./vankhan\.js"></script>\s*'
    r'<script src="\./tuvi2027_data\.js"></script>\s*'
    r'<script src="\./tuvi_trondoi\.js"></script>\s*'
    r'<script src="\./tuoi_giadao\.js"></script>\s*'
    r'<script src="\./app\.js"></script>\s*'
    r'<script src="\./tv\.js"></script>', re.S
)
assert script_pat.search(html), 'Script tags did not match'
html = script_pat.sub(lambda _: f'<script>\n{combined_js}\n</script>', html, count=1)

for out in (
    f'{art_dir}/lich_van_nien.html',
    f'{src_dir}/lich-van-nien-standalone.html',
    f'{src_dir}/android/assets/index.html'
):
    open(out, 'w', encoding='utf-8').write(html)
print('Bundled HTML synced to standalone + android/assets/index.html')
PYEOF

echo "[2/7] Compiling Android resources with aapt2 ..."
"$BUILD_TOOLS/aapt2" compile --dir "$ANDROID_DIR/res" -o "$BUILD_DIR/res_flat/compiled_res.zip"

echo "[3/7] Linking resources & assets into base APK ..."
"$BUILD_TOOLS/aapt2" link \
  -I "$PLATFORM_JAR" \
  --manifest "$ANDROID_DIR/AndroidManifest.xml" \
  -A "$ASSETS_DIR" \
  --java "$BUILD_DIR/gen" \
  -o "$BUILD_DIR/unsigned-unaligned.apk" \
  "$BUILD_DIR/res_flat/compiled_res.zip"

echo "[4/7] Compiling Java sources (MainActivity + LunarCalc + Widgets) with javac ..."
javac \
  --release 11 \
  -classpath "$PLATFORM_JAR" \
  -d "$BUILD_DIR/classes" \
  "$BUILD_DIR/gen/com/mkxd/lichvannien/R.java" \
  "$ANDROID_DIR/src/com/mkxd/lichvannien/"*.java

echo "[5/7] Converting bytecode to classes.dex with d8 ..."
"$BUILD_TOOLS/d8" \
  --release \
  --min-api 24 \
  --lib "$PLATFORM_JAR" \
  --output "$BUILD_DIR/dex" \
  "$BUILD_DIR/classes/com/mkxd/lichvannien/"*.class

echo "[6/7] Packaging classes.dex (UNCOMPRESSED, valid past timestamp) & running zipalign ..."
python3 - << 'PYEOF'
import zipfile

dex_bytes = open('/home/antigravity/lich-van-nien/android/build/dex/classes.dex', 'rb').read()
zi = zipfile.ZipInfo('classes.dex', date_time=(2024, 1, 1, 0, 0, 0))
zi.compress_type = zipfile.ZIP_STORED
with zipfile.ZipFile('/home/antigravity/lich-van-nien/android/build/unsigned-unaligned.apk', 'a') as zf:
    zf.writestr(zi, dex_bytes)
PYEOF

"$BUILD_TOOLS/zipalign" -f -p 4 \
  "$BUILD_DIR/unsigned-unaligned.apk" \
  "$BUILD_DIR/unsigned-aligned.apk"

echo "[7/7] Signing APK (backdated 2024-01-01 SHA256withRSA, Scheme v1 + v2 + v3) ..."
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storetype PKCS12 \
    -alias "$KEY_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -sigalg SHA256withRSA \
    -startdate "2024/01/01 00:00:00" \
    -validity 10000 \
    -storepass "$KEY_PASS" \
    -keypass "$KEY_PASS" \
    -dname "CN=MK-XD.COM, OU=Mobile, O=MK-XDNHA, L=Ho Chi Minh, S=HCM, C=VN"
fi

OUT_APK="$DIST_DIR/$APK_NAME"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$KEY_PASS" \
  --key-pass "pass:$KEY_PASS" \
  --min-sdk-version 24 \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$OUT_APK" \
  "$BUILD_DIR/unsigned-aligned.apk"

cp "$OUT_APK" "$ART_DIR/$APK_NAME"
ls -lh "$OUT_APK" "$ART_DIR/$APK_NAME"
echo "BUILD SUCCESS: $OUT_APK"
