Attribute VB_Name = "Módulo2"
Sub ExportNamedRanges()
    Dim n As Name
    Dim ws As Worksheet
    
    ' Add a new worksheet
    Set ws = ThisWorkbook.Sheets.Add
    ws.Name = "NamedRangesList2"
    
    ' Add headers
    ws.Cells(1, 1).Value = "Name"
    ws.Cells(1, 2).Value = "Refers To"
    ws.Cells(1, 3).Value = "Value"
    
    Dim i As Integer
    i = 2
    
    ' Loop through each named range
    For Each n In ThisWorkbook.Names
        ws.Cells(i, 1).Value = n.Name
        ws.Cells(i, 2).Value = n.RefersTo
        ws.Cells(i, 3).Value = n.Value
        i = i + 1
    Next n
    
    MsgBox "Named ranges have been exported to the new sheet 'NamedRangesList2'."
End Sub
