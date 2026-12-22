Attribute VB_Name = "Mode_Presentation"
Sub Mode_Presentation()
    Dim ws As Worksheet
    Dim colnumber As Long
    Dim i As Integer
    Dim lastRow As Integer
    Dim lastCol As Integer
       
    ' Make all text at the right margin grey, thus invisible
    For Each ws In ActiveWorkbook.Worksheets
        ws.Activate
        
        i = 0
        lastRow = 0
        lastCol = 0
        BuscandoInicio = True
        BuscandoFinal = True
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
                    
                Range(Cells(1, i), Cells(lastRow, lastCol)).Font.Color = RGB(191, 191, 191)
            End If
        Loop
        
        ' Protect all sheets
        ws.Protect DrawingObjects:=False
    
    Next ws
    
    ' Hide certain sheets and allow Macros and images in Resumen and General to work
    Worksheets("Resumen").Protect AllowFormattingRows:=True
    Worksheets("Tablas").Visible = False
    Worksheets("Tablas Magia").Visible = False
    Worksheets("Tablas Sheele").Visible = False
    Worksheets("Tablas Psiquica").Visible = False
    Hoja13.Visible = False  ' Tablas Técnicas
    
    Worksheets(1).Activate
End Sub

