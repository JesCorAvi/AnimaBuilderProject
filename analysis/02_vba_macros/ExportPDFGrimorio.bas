Attribute VB_Name = "ExportPDFGrimorio"
Sub ExportPDFGrimorio()
    Dim wbA As Workbook
    Dim wsA As Worksheet
    Dim strTime As String
    Dim strName As String
    Dim strPath As String
    Dim strFile As String
    Dim strPathFile As String
    Dim myFile As Variant
    Dim PDFPage As Integer
    On Error GoTo errHandler
    
    Application.ScreenUpdating = False
    
    Set wbA = ActiveWorkbook
    Set wsA = ActiveSheet
    
    'get active workbook folder, if saved
    strPath = wbA.Path
    If strPath = "" Then
        strPath = Application.DefaultFilePath
    End If
    strPath = strPath & "\"
    
    'replace spaces and periods in character name
    strName = Replace(Range("ResumenNombre").Value, ".", "_") & " - " & wsA.Name
    
    'create default name for savng file
    strFile = strName & ".pdf"
    strPathFile = strPath & strFile
    
    'use can enter name and
    ' select folder for file
    myFile = Application.GetSaveAsFilename _
        (InitialFileName:=strPathFile, _
        FileFilter:="Archivos PDF (*.pdf), *.pdf", _
        Title:="Seleccione directorio y fichero donde guardar")
    
    ' export PDF if myFile is available
    If myFile <> "Falso" Then
        wsA.ExportAsFixedFormat _
            Type:=xlTypePDF, _
            Filename:=myFile, _
            Quality:=xlQualityStandard, _
            IncludeDocProperties:=True, _
            IgnorePrintAreas:=False, _
            OpenAfterPublish:=True

    End If

    GoTo exitHandler
    
errHandler:
    MsgBox "No se ha podido crear el grimorio PDF"
    Resume exitHandler

exitHandler:
    Application.DisplayAlerts = True
    Application.ScreenUpdating = True
    Exit Sub

End Sub
