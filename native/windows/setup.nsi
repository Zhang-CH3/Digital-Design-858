Unicode true
ManifestDPIAware true
RequestExecutionLevel user
SetCompressor /SOLID /FINAL lzma
SetCompressorDictSize 64
SetDatablockOptimize on
CRCCheck force
!include "MUI2.nsh"
!include "x64.nsh"
!include "LogicLib.nsh"

!define APP "数电宝典"
!define OLDAPP "858 复试 · 数字电路"
!define APPID "858.Circuits.Desktop"
!define RELEASE "1.2.2"
!define PROGRAM "858Circuits.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\858-Circuits"
!define MUI_ICON "chip.ico"
!define MUI_UNICON "chip.ico"
!define MUI_ABORTWARNING
Name "${APP}"
OutFile "installer.exe"
InstallDir "$LOCALAPPDATA\Programs\858-Circuits"
BrandingText "${APP}  ${RELEASE}"
VIProductVersion "${RELEASE}.0"
VIFileVersion "${RELEASE}.0"
VIAddVersionKey /LANG=2052 "ProductName" "${APP}"
VIAddVersionKey /LANG=2052 "ProductVersion" "${RELEASE}"
VIAddVersionKey /LANG=2052 "FileDescription" "${APP} 安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "${RELEASE}"
VIAddVersionKey /LANG=2052 "LegalCopyright" "教材、试题及第三方组件的权利归各自权利人。仅供个人学习。"
!define MUI_WELCOMEPAGE_TITLE "安装${APP}"
!define MUI_WELCOMEPAGE_TEXT "将为当前用户安装${APP} ${RELEASE}，包含本地网页和电路仿真。$\r$\n$\r$\n安装目录为$\r$\n$INSTDIR$\r$\n$\r$\n桌面与开始菜单会使用新名称。已有版本将原位更新，保留复习记录和自建电路。$\r$\n$\r$\n教材及试题仅供个人学习使用。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${PROGRAM}"
!define MUI_FINISHPAGE_RUN_TEXT "启动${APP}"
!insertmacro MUI_PAGE_FINISH
!define MUI_UNCONFIRMPAGE_TEXT_TOP "将删除程序、桌面及开始菜单快捷方式。复习记录和自建电路会保留在当前用户的应用数据目录中。"
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "SimpChinese"

Function .onInit
  SetShellVarContext current
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP|MB_OK "本程序需要 64 位 Windows。" /SD IDOK
    Abort
  ${EndIf}
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\858-Circuits"
FunctionEnd

Function un.onInit
  SetShellVarContext current
  StrCmp $INSTDIR "$LOCALAPPDATA\Programs\858-Circuits" +2
  Abort
FunctionEnd

!macro CheckClosed
check:
  IfFileExists "$INSTDIR\${PROGRAM}" 0 done
  ClearErrors
  FileOpen $0 "$INSTDIR\${PROGRAM}" a
  IfErrors blocked
  FileClose $0
  Goto done
blocked:
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "请先关闭正在运行的${APP}或旧版复习程序，再单击「重试」。" /SD IDCANCEL IDRETRY check
  Abort
done:
!macroend

; 原位升级只替换同一应用的快捷方式，保留旧版程序路径和 AppUserModelID。
!macro RetireOldLinks
  Delete "$DESKTOP\${OLDAPP}.lnk"
  Delete "$SMPROGRAMS\${OLDAPP}.lnk"
!macroend

Section "程序文件"
  !insertmacro CheckClosed
  SetOutPath "$INSTDIR"
  SetOverwrite on
  File /r "stage\*.*"
  SetOutPath "$INSTDIR"
  Delete "$INSTDIR\resources\app\site\assets\使用说明.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  !insertmacro RetireOldLinks
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\${PROGRAM}" "" "$INSTDIR\${PROGRAM}" 0 SW_SHOWMAXIMIZED "" "${APP}"
  !ifdef USE_WINSHELL
  WinShell::SetLnkAUMI "$DESKTOP\${APP}.lnk" "${APPID}"
  !endif
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${PROGRAM}" "" "$INSTDIR\${PROGRAM}" 0 SW_SHOWMAXIMIZED "" "${APP}"
  !ifdef USE_WINSHELL
  WinShell::SetLnkAUMI "$SMPROGRAMS\${APP}.lnk" "${APPID}"
  !endif
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${RELEASE}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${PROGRAM},0"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNKEY}" "EstimatedSize" ${TOTALKB}
  System::Call 'shell32::SHChangeNotify(i 0x8000000, i 0, p 0, p 0)'
SectionEnd

Section "Uninstall"
  !insertmacro CheckClosed
  !insertmacro RetireOldLinks
  Delete "$DESKTOP\${APP}.lnk"
  Delete "$SMPROGRAMS\${APP}.lnk"
  DeleteRegKey HKCU "${UNKEY}"
  !include "remove.nsh"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  System::Call 'shell32::SHChangeNotify(i 0x8000000, i 0, p 0, p 0)'
SectionEnd
