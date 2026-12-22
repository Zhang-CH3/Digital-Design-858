"""用本地 Electron 压缩包、rcedit 和 NSIS 打包仓库内的 web/，不安装程序。"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parent
SITE = ROOT.parents[1] / "web"
OUT = ROOT / "build"
SETUP = (ROOT / "setup.nsi").read_text(encoding="utf-8-sig")
TITLE = re.search(r'^!define APP "([^"]+)"', SETUP, re.M)[1]
VERSION = re.search(r'^!define RELEASE "(\d+\.\d+\.\d+)"', SETUP, re.M)[1]
PROGRAM = re.search(r'^!define PROGRAM "([^"]+\.exe)"', SETUP, re.M)[1]

# Electron 45.8.2 Windows x64 和 rcedit 4.0.1。
def check(path, expected):
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != expected:
            raise ValueError(f"工具版本或校验值不符 {path}")


def stage_app(tmp, electron, editor):
    check(electron, "995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3")
    check(editor, "b8dda19cd775798beeca7b4bf6fe2d27580d38d7d8c833ea173f7a1ba529d9cb")
    stage = tmp / "stage"
    with zipfile.ZipFile(electron) as z:
        for name in z.namelist():
            if name == "resources/default_app.asar":
                continue
            if name.startswith("locales/") and name not in (
                "locales/en-US.pak", "locales/zh-CN.pak", "locales/zh-TW.pak"
            ):
                continue
            z.extract(name, stage)
    exe = stage / PROGRAM
    (stage / "electron.exe").rename(exe)
    subprocess.run([
        editor, exe, "--set-icon", ROOT / "chip.ico",
        "--set-version-string", "FileDescription", TITLE,
        "--set-version-string", "ProductName", TITLE,
        "--set-version-string", "InternalName", exe.stem,
        "--set-version-string", "OriginalFilename", PROGRAM,
        "--set-version-string", "CompanyName", TITLE,
        "--set-version-string", "LegalCopyright", "第三方组件见各自许可文件。",
        "--set-file-version", VERSION + ".0", "--set-product-version", VERSION + ".0",
    ], check=True)
    app = stage / "resources/app"
    app.mkdir(parents=True)
    for name in ("chip.ico", "main.cjs", "preload.cjs"):
        shutil.copy2(ROOT / name, app / name)
    package = dict(name="circuits858", productName=TITLE, version=VERSION, main="main.cjs")
    site = app / "site"
    shutil.copytree(SITE, site)
    files = sorted(p.relative_to(site).as_posix() for p in site.rglob("*") if p.is_file())
    for name, data in (("package", package), ("files", files)):
        (app / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    return stage


def package(tmp, stage, nsis):
    files = sorted(p.relative_to(stage) for p in stage.rglob("*") if p.is_file())
    if any("$" in str(path) for path in files):
        raise ValueError("请移除文件名中的 $ 字符")
    total = sum((stage / f).stat().st_size for f in files)
    dirs = {p for f in files for p in f.parents if str(p) != "."}
    lines = [f'Delete "$INSTDIR\\{p}"' for p in files]
    lines.extend(f'RMDir "$INSTDIR\\{p}"' for p in sorted(dirs, key=lambda p: -len(p.parts)))
    (tmp / "remove.nsh").write_text("\n".join(lines) + "\n", encoding="utf-8-sig")
    for name in ("setup.nsi", "chip.ico"):
        shutil.copy2(ROOT / name, tmp / name)
    options = ["/INPUTCHARSET", "UTF8", "/V2", f"/DTOTALKB={(total+1023)//1024}"]
    if (nsis / "Plugins/x86-unicode/WinShell.dll").is_file():
        options.append("/DUSE_WINSHELL")
    subprocess.run([nsis / "makensis.exe", *options, "setup.nsi"], cwd=tmp, check=True,
                   env={**os.environ, "NSISDIR": str(nsis)})
    dest = OUT / f"{TITLE}-v{VERSION}-Windows-x64-Setup.exe"
    os.replace(tmp / "installer.exe", dest)
    print("已生成", dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--electron", type=Path, required=True, help="Electron 45.8.2 Windows x64 ZIP")
    parser.add_argument("--rcedit", type=Path, required=True, help="rcedit 4.0.1 的 rcedit-x64.exe")
    parser.add_argument("--nsis", type=Path, required=True, help="包含 makensis.exe 的 NSIS 3 目录")
    args = parser.parse_args()
    if not (SITE / "mainpage.html").is_file():
        raise SystemExit("缺少 web/mainpage.html")
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        work = Path(folder)
        payload = stage_app(work, args.electron.resolve(), args.rcedit.resolve())
        package(work, payload, args.nsis.resolve())

