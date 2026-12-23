"""Build an aligned unsigned APK using Android SDK tools and the local web/ tree."""
from __future__ import annotations

import hashlib
import os
import shutil
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile
from page_assets import add_assets, verify_ranges, TEXT
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent
MAIN = ROOT / "src/main"
SITE = ROOT.parents[1] / "web"
OUT = ROOT / "build"
if not os.environ.get("JAVA_HOME") or not os.environ.get("ANDROID_HOME"):
    raise SystemExit("请设置 JAVA_HOME 和 ANDROID_HOME")
JDK = Path(os.environ["JAVA_HOME"]).resolve()
SDK = Path(os.environ["ANDROID_HOME"]).resolve()
TOOLS = SDK / "build-tools/35.0.1"
PLATFORM = SDK / "platforms/android-35/android.jar"
suffix = ".exe" if os.name == "nt" else ""
JAVA = JDK / "bin" / ("java" + suffix)
JAVAC = JDK / "bin" / ("javac" + suffix)
AAPT = TOOLS / ("aapt2" + suffix)
ALIGN = TOOLS / ("zipalign" + suffix)
D8 = TOOLS / "lib/d8.jar"
LAMBDA = TOOLS / "core-lambda-stubs.jar"
manifest = ElementTree.parse(MAIN / "AndroidManifest.xml").getroot()
NS = "{http://schemas.android.com/apk/res/android}"
VERSION = manifest.attrib[NS + "versionName"]
sdk = manifest.find("uses-sdk")
MIN, TARGET = (int(sdk.attrib[NS + k + "SdkVersion"]) for k in ("min","target"))


def run(tmp, *args, capture=False):
    env = os.environ.copy()
    # Local process environment only. Use explicit binary paths, never the machine JDK.
    env.update({key: str(tmp) for key in ('TMP', 'TEMP', 'ANDROID_USER_HOME', 'ANDROID_SDK_HOME', 'HOME', 'USERPROFILE')})
    for key in ('JAVA_TOOL_OPTIONS', '_JAVA_OPTIONS', 'JDK_JAVA_OPTIONS', 'CLASSPATH'):
        env.pop(key, None)
    command = [str(a) for a in args]
    if args[0] in (JAVA, JAVAC):
        prefix = '' if args[0] == JAVA else '-J'
        opts = (f'-Duser.home={tmp}', f'-Djava.io.tmpdir={tmp}', '-Djava.awt.headless=true', '-Dfile.encoding=UTF-8')
        command[1:1] = [prefix + v for v in opts]
    result = subprocess.run(command, cwd=tmp, env=env, check=True,
                            stdout=subprocess.PIPE if capture else None)
    return result.stdout.decode('utf-8', 'replace') if capture else ''


def digest(fp):
    return hashlib.file_digest(fp, 'sha256').digest()


def check_embedded(apk, site_files):
    with zipfile.ZipFile(apk) as archive:
        names = archive.namelist()
        if len(names) != len(set(names)):
            raise ValueError('Duplicate archive member')
        if not {'classes.dex', 'AndroidManifest.xml', 'assets/mainpage.html'} <= set(names):
            raise ValueError('Missing APK entry point')
        restored = verify_ranges(archive, site_files)
        for name, path in site_files.items():
            if name in restored:
                continue
            info = archive.getinfo(name)
            method = zipfile.ZIP_DEFLATED if path.suffix.lower() in TEXT else zipfile.ZIP_STORED
            if info.compress_type != method or info.file_size != path.stat().st_size:
                raise ValueError(f'Wrong format or size for source data: {name}')
            with archive.open(info) as a, path.open('rb') as b:
                if digest(a) != digest(b):
                    raise ValueError(f'Site file changed during build: {name}')
        if 'resources.arsc' in names and archive.getinfo('resources.arsc').compress_type != zipfile.ZIP_STORED:
            raise ValueError('resources.arsc must be stored uncompressed')


def package(tmp, main, site):
    for f in (main/'AndroidManifest.xml', site/'mainpage.html', JAVA, JAVAC, AAPT, ALIGN, D8, LAMBDA, PLATFORM):
        if not f.is_file():
            raise FileNotFoundError(f)
    files = {'assets/'+p.relative_to(site).as_posix(): p for p in sorted(site.rglob('*')) if p.is_file()}
    res = main/'res'
    classes, generated, dex = [tmp/p for p in ('classes', 'generated', 'dex')]
    for folder in (classes, generated, dex):
        folder.mkdir()
    resources, apk, jar = tmp/'compiled.zip', tmp/'base.apk', tmp/'classes.jar'
    if res.is_dir() and any(p.is_file() for p in res.rglob('*')):
        run(tmp, AAPT, 'compile', '--dir', res, '-o', resources)
    run(tmp, AAPT, 'link', '-I', PLATFORM, '--manifest', main/'AndroidManifest.xml',
        '--java', generated, '--min-sdk-version', MIN, '--target-sdk-version', TARGET,
        '-o', apk, *([resources] if resources.is_file() else []))
    source = sorted((main/'java').rglob('*.java'))
    if not source:
        raise ValueError(f'No Java sources under {main / "java"}')
    boot = os.pathsep.join((str(PLATFORM), str(LAMBDA)))
    run(tmp, JAVAC, '-encoding', 'UTF-8', '-source', '8', '-target', '8', '-g:none',
        '-bootclasspath', boot, '-d', classes, *source, *sorted(generated.rglob('*.java')))
    with zipfile.ZipFile(jar, 'w') as out:
        for f in sorted(classes.rglob('*.class')):
            out.write(f, f.relative_to(classes).as_posix())
    run(tmp, JAVA, '-Xmx768m', '-cp', D8, 'com.android.tools.r8.D8', '--release', '--min-api', MIN,
        '--lib', PLATFORM, '--output', dex, jar)
    print(f'Packaging {len(files)} files, {sum(f.stat().st_size for f in files.values()):,} source bytes')
    with zipfile.ZipFile(apk, 'a', compression=zipfile.ZIP_STORED, allowZip64=False) as out:
        for f in sorted(dex.glob('classes*.dex')):
            out.write(f, f.name)
        add_assets(out, files)
    aligned = tmp/'aligned.apk'
    run(tmp, ALIGN, '-f', '4', apk, aligned)
    run(tmp, ALIGN, '-c', '4', aligned)
    check_embedded(aligned, files)
    manifest = run(tmp, AAPT, 'dump', 'badging', aligned, capture=True)
    for name, n in [('(?:minSdkVersion|sdkVersion)', MIN), ('targetSdkVersion', TARGET)]:
        if not re.search(rf"(?m)^{name}:\s*'{n}'", manifest):
            raise ValueError(f'Expected {name} {n}, got:\n{manifest[:500]}')
    print('\n'.join(s for s in manifest.splitlines() if s.startswith(('package:', 'sdkVersion:', 'minSdkVersion:', 'targetSdkVersion:', 'launchable-activity:'))))
    return aligned

def build():
    if not re.fullmatch(r"\d+\.\d+\.\d+", VERSION):
        raise ValueError("AndroidManifest.xml 的版本号应为 x.y.z")
    OUT.mkdir(exist_ok=True)
    # 一些 Windows 版 aapt2 无法读取含中文的命令行路径。
    with tempfile.TemporaryDirectory(prefix="circuits-") as temp:
        tmp = Path(temp)
        main = tmp / "main"
        shutil.copytree(MAIN, main)
        aligned = package(tmp, main, SITE)
        destination = OUT / f"数电宝典-v{VERSION}-Android-unsigned.apk"
        shutil.copyfile(aligned, destination)
        print("未签名 APK", destination)


if __name__ == "__main__":
    build()
