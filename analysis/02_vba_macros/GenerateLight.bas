Attribute VB_Name = "GenerateLight"
Sub GenerateLight()
    Dim wb As Workbook
    Dim answer As Integer
    Dim sheetsToRemove(1 To 2) As Variant
 
    answer = MsgBox("Esta macro genera una version ligera de la ficha." & Chr(13) _
        & "ATENCION: Esta es una funcionalidad en pruebas y puede que pierdas los datos guardados. Quieres continuar?", _
        vbExclamation + vbYesNo + vbDefaultButton2, "Generar Version Lite")
        
    If answer = vbNo Then
        Exit Sub
    End If

    Set wb = ThisWorkbook
    
    sheetsToRemove(1) = "DISCLAIMER"
    sheetsToRemove(2) = "Grimorio"
    
    Application.ScreenUpdating = False
    Application.DisplayAlerts = False
    
    Call Mode_Edition.Mode_Edition
    
    light_workbook = Replace(ThisWorkbook.FullName, ".xlsm", "") + " - lite.xlsx"
    ActiveWorkbook.SaveAs Filename:=light_workbook, FileFormat:=xlOpenXMLWorkbook
    
    With Workbooks.Open(light_workbook)
        .Activate
        Range("Version").Value = Range("Version").Value & " - lite"
        For Each sht In Worksheets
            For Each shp In sht.Shapes
                ' If shp.Type <> msoPicture And shp.Type <> msoComment Then shp.Delete
                shp.Delete
            Next shp
            
            For Each shtToRemove In sheetsToRemove
                If InStr(1, sht.Name, shtToRemove) Then
                    sht.Delete
                    Exit For
                End If
            Next
        Next sht
        Sheets("Tablas Magia").Range("G:Z").EntireColumn.Delete
        .Save
        '.Close
    End With
    
    wb.Activate
    
    Call Mode_Presentation.Mode_Presentation
        
    Application.ScreenUpdating = True
    Application.DisplayAlerts = True
        
End Sub


