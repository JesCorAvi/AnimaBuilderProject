Attribute VB_Name = "Mode_Edition"
Sub Mode_Edition()
    Dim ws As Worksheet
    Dim i As Integer
    Dim j As Integer
    
    'Make all Sheets visible and unprotected
    For Each ws In ActiveWorkbook.Worksheets
        ws.Visible = xlSheetVisible
        ws.Unprotect
        
        ' Make all text at the rigth margin black
        ws.Activate
        i = 0
        BuscandoInicio = True
        Do While BuscandoInicio
            i = i + 1
            If i > 100 Then
                BuscandoInicio = False
            End If
            If Cells(1, i).Value = "Zona de tablas auxiliares" Then
                BuscandoInicio = False
                
                'Find the last non-blank cell in column A(1)
                lastRow = Cells(1, 1).SpecialCells(xlCellTypeLastCell).Row
    
                'Find the last non-blank cell in row 1
                lastCol = Cells(1, 1).SpecialCells(xlCellTypeLastCell).Column
                    
                Range(Cells(1, i), Cells(lastRow, lastCol)).Font.Color = RGB(0, 0, 0)
            End If
        Loop
        
    Next ws
    
Worksheets(1).Activate
End Sub
