!include "LogicLib.nsh"

Var khFinalDirectory
Var khNewDirectory
Var khOldDirectory
Var khOldMoved
Var khNewMoved
Var khDirectoryError
Var khDirectorySource
Var khDirectoryDestination
Var khRestoreError
Var khDirectoryLogDirectory
Var khRecoveryStopped

; MoveFileEx preserves the destination and exposes the Windows error before rollback changes it.
; Open files inside a directory can make its rename return access denied (5).
!macro khDirectoryOperation SOURCE DESTINATION RESULT PHASE
  Push $0
  Push $1
  Push $2
  StrCpy $0 0
  ${Do}
    ${If} "${DESTINATION}" == ""
      System::Call 'kernel32::RemoveDirectoryW(w "${SOURCE}") i.r1 ?e'
    ${Else}
      System::Call 'kernel32::MoveFileExW(w "${SOURCE}", w "${DESTINATION}", i 0) i.r1 ?e'
    ${EndIf}
    Pop ${RESULT}
    ${If} "${DESTINATION}" == ""
      ${If} ${RESULT} == 2
      ${OrIf} ${RESULT} == 3
        StrCpy $1 1
      ${EndIf}
    ${EndIf}
    ${If} $1 != 0
      StrCpy ${RESULT} 0
      ${ExitDo}
    ${EndIf}
    ClearErrors
    FileOpen $2 "$PLUGINSDIR\directory-operations.log" a
    ${IfNot} ${Errors}
      FileSeek $2 0 END
      FileWrite $2 "${PHASE}: Windows error: ${RESULT}$\r$\n"
      FileClose $2
    ${EndIf}
    ${If} ${RESULT} != 5
    ${AndIf} ${RESULT} != 32
    ${AndIf} ${RESULT} != 33
      ${ExitDo}
    ${EndIf}
    IntOp $0 $0 + 1
    ${If} $0 >= 10
      ${ExitDo}
    ${EndIf}
    IntOp $1 $0 * 250
    Sleep $1
  ${Loop}
  Pop $2
  Pop $1
  Pop $0
!macroend

!macro khReportDirectoryFailure
  ${If} $khRestoreError != 0
    StrCpy $khRecoveryStopped "1"
  ${EndIf}
  !ifmacrodef customInstallerDirectoryFailed
    !insertmacro customInstallerDirectoryFailed
  !else
    DetailPrint "Directory operation failed ($khDirectoryError): $khDirectorySource -> $khDirectoryDestination; restore error: $khRestoreError"
  !endif
!macroend

!macro khExtractPayload FILE
  !ifmacrodef customInstallerExtract
    !insertmacro customInstallerExtract "${FILE}"
  !else
    nsExec::ExecToStack '"$PLUGINSDIR\kh-7za.exe" x -y -bd -bb0 "-o$INSTDIR" "${FILE}"'
    Pop $R0
    Pop $R1
  !endif
  ${If} $R0 != 0
    DetailPrint $R1
    Call khRollbackDirectories
    !ifmacrodef customInstallerExtractFailed
      !insertmacro customInstallerExtractFailed "${FILE}"
    !else
      MessageBox MB_OK|MB_ICONEXCLAMATION "$(decompressionFailed)" /SD IDOK
    !endif
    SetErrorLevel 2
    Quit
  ${EndIf}
!macroend

!macro khStageApplication
  !ifdef KH_INSTALLER_LOG_DIR
    ; electron-builder defines the cache name after including our function bodies, before this section expands.
    StrCpy $khDirectoryLogDirectory "${KH_INSTALLER_LOG_DIR}"
  !endif
  StrCpy $khFinalDirectory $INSTDIR
  System::Call 'ole32::CoCreateGuid(g .r0) i .r1'
  ${If} $1 != 0
    SetErrorLevel 2
    Quit
  ${EndIf}
  StrCpy $khNewDirectory "$INSTDIR.new-$0"
  StrCpy $khOldDirectory "$INSTDIR.old-$0"
  StrCpy $khOldMoved ""
  StrCpy $khNewMoved ""
  StrCpy $khDirectoryError 0
  StrCpy $khRestoreError 0
  StrCpy $khRecoveryStopped ""
  ClearErrors
  CreateDirectory $khNewDirectory
  ${If} ${Errors}
    SetErrorLevel 2
    Quit
  ${EndIf}
  File /oname=$PLUGINSDIR\kh-7za.exe "${KH_SEVENZIP_PATH}"
  StrCpy $INSTDIR $khNewDirectory
  SetOutPath $INSTDIR
  !insertmacro installApplicationFiles
  !ifdef KH_SEVENZIP_LICENSE_DIR
    File /oname=7zip-installer-LICENSE.txt "${KH_SEVENZIP_LICENSE_DIR}\LICENSE.txt"
    File /oname=7zip-installer-COPYING.txt "${KH_SEVENZIP_LICENSE_DIR}\COPYING"
  !endif
  !ifdef UNINSTALLER_ICON
    File /oname=uninstallerIcon.ico "${UNINSTALLER_ICON}"
  !endif
  StrCpy $INSTDIR $khFinalDirectory
  SetOutPath $PLUGINSDIR
!macroend

Function .onGUIEnd
  Call khCleanupDirectories
FunctionEnd

Function khCleanupDirectories
  ${If} $khRecoveryStopped == "1"
    Return
  ${EndIf}
  ${If} $khFinalDirectory != ""
    Call khRollbackDirectories
  ${EndIf}
FunctionEnd

; Only directories created or renamed by this installer are removed during rollback.
Function khRollbackDirectories
  SetOutPath $PLUGINSDIR
  ${If} $khNewMoved == "1"
    RMDir /r "\\?\$khFinalDirectory"
    StrCpy $khNewMoved ""
  ${EndIf}
  ${If} $khOldMoved == "1"
    !insertmacro khDirectoryOperation "$khOldDirectory" "$khFinalDirectory" $khRestoreError "restore"
    ${If} $khRestoreError != 0
      ; Leave the complete backup in place if another process prevents restoration.
      DetailPrint $khOldDirectory
      RMDir /r "\\?\$khNewDirectory"
      Return
    ${EndIf}
    StrCpy $khOldMoved ""
  ${EndIf}
  ${If} $khNewDirectory != ""
    RMDir /r "\\?\$khNewDirectory"
  ${EndIf}
  StrCpy $INSTDIR $khFinalDirectory
FunctionEnd

Function khPromoteDirectories
  !ifmacrodef InstallerPublishStage
    !insertmacro InstallerPublishStage 2
  !endif
  ; SetOutPath opens a directory handle; release it before either rename.
  SetOutPath $PLUGINSDIR
  ClearErrors
  ${If} ${FileExists} "$khFinalDirectory\*.*"
    StrCpy $khDirectorySource $khFinalDirectory
    StrCpy $khDirectoryDestination $khOldDirectory
    !insertmacro khDirectoryOperation "$khDirectorySource" "$khDirectoryDestination" $khDirectoryError "backup"
    ${If} $khDirectoryError != 0
      Call khRollbackDirectories
      !insertmacro khReportDirectoryFailure
      SetErrors
      Return
    ${EndIf}
    StrCpy $khOldMoved "1"
  ${Else}
    ; NSIS can create the destination before the install section starts.
    StrCpy $khDirectorySource $khFinalDirectory
    StrCpy $khDirectoryDestination ""
    !insertmacro khDirectoryOperation "$khDirectorySource" "" $khDirectoryError "remove-empty"
    ${If} $khDirectoryError != 0
      Call khRollbackDirectories
      !insertmacro khReportDirectoryFailure
      SetErrors
      Return
    ${EndIf}
  ${EndIf}
  ClearErrors
  StrCpy $khDirectorySource $khNewDirectory
  StrCpy $khDirectoryDestination $khFinalDirectory
  !insertmacro khDirectoryOperation "$khDirectorySource" "$khDirectoryDestination" $khDirectoryError "promote"
  ${If} $khDirectoryError != 0
    Call khRollbackDirectories
    !insertmacro khReportDirectoryFailure
    SetErrors
    Return
  ${EndIf}
  StrCpy $khNewMoved "1"
  SetOutPath $khFinalDirectory
  !ifmacrodef InstallerPublishStage
    !insertmacro InstallerPublishStage 3
  !endif
  ClearErrors
FunctionEnd

!macro khFinishDirectories
  StrCpy $khNewMoved ""
  ${If} $khOldMoved == "1"
    RMDir /r "\\?\$khOldDirectory"
    StrCpy $khOldMoved ""
  ${EndIf}
!macroend
