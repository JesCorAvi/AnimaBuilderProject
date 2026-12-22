Attribute VB_Name = "ExportPDF"
Sub ExportPDF()
    Dim wbA As Workbook
    Dim strTime As String
    Dim strName As String
    Dim strPath As String
    Dim strFile As String
    Dim strPathFile As String
    Dim myFile As Variant
    Dim PDFPrintArea As String
    Dim PDFPage As Integer
    Dim PDFSheets() As String
    
    On Error GoTo errHandler
    
    Application.ScreenUpdating = False
    
    Progress 0, 100
    
    Set wbA = ActiveWorkbook
    
    'get active workbook folder, if saved
    strPath = wbA.Path
    If strPath = "" Then
        strPath = Application.DefaultFilePath
    End If
    strPath = strPath & "\"
    
    Progress 5, 100
    
    'replace spaces and periods in character name
    strName = Replace(Range("ResumenNombre").Value, ".", "_")
    
    'create default name for savng file
    strFile = strName & ".pdf"
    strPathFile = strPath & strFile
    
    'use can enter name and
    ' select folder for file
1   myFile = Application.GetSaveAsFilename _
        (InitialFileName:=strPathFile, _
        FileFilter:="Archivos PDF (*.pdf), *.pdf", _
        Title:="Seleccione directorio y fichero donde guardar")
    
    Progress 10, 100
    
    ' prepare PDF if myFile is available
    If myFile <> "Falso" Then
2       deletePDF
        
        ' Set resumen
3       FillPDFResumen
        
        Progress 30, 100
    
        PDFPage = 1
        ReDim PDFSheets(PDFPage - 1)
        PDFSheets(0) = "PDF"
                
        'Set sheele
        If Range("MostrarSheele").Value Then
4           FillPDFSheele
            
            PDFPage = PDFPage + 1
            ReDim Preserve PDFSheets(PDFPage - 1)
            PDFSheets(PDFPage - 1) = "PDFSheele"
        End If
            
        Progress 50, 100
        
        'Set equipo
        If Range("MostrarEquipo").Value Then
5           FillPDFEquipo
        
            PDFPage = PDFPage + 1
            ReDim Preserve PDFSheets(PDFPage - 1)
            PDFSheets(PDFPage - 1) = "PDFEquipo"
        End If
            
        Progress 70, 100
        
        ' Set notas
        If Range("MostrarNotasPag").Value Then
6           FillPDFNotes
            
            PDFPage = PDFPage + 1
            ReDim Preserve PDFSheets(PDFPage - 1)
            PDFSheets(PDFPage - 1) = "PDFNotas"
        End If
            
        Progress 90, 100
        
        'Select specific sheets from workbook, then save all as PDF
7       ThisWorkbook.Sheets(PDFSheets()).Select
        
        'export to PDF
8       ActiveSheet.ExportAsFixedFormat _
            Type:=xlTypePDF, _
            Filename:=myFile, _
            Quality:=xlQualityStandard, _
            IncludeDocProperties:=False, _
            IgnorePrintAreas:=False, _
            OpenAfterPublish:=True, _
            From:=1, _
            To:=PDFPage

    End If

    GoTo deleteHandler
    
errHandler:
    MsgBox "No se ha podido crear la ficha PDF. Puede que el archivo se encuentre abierto." & Chr(13) & Chr(13) & _
        "    Description: " & Err.Description & Chr(13) & _
        "    HelpContext: " & Err.HelpContext & Chr(13) & _
        "    HelpFile: " & Err.HelpFile & Chr(13) & _
        "    LastDllError: " & Err.LastDllError & Chr(13) & _
        "    Number: " & Err.Number & Chr(13) & _
        "    Source: " & Err.Source & Chr(13) & _
        "    Error line: " & Erl
    Resume deleteHandler
    
deleteHandler:
    Progress 95, 100
    On Error GoTo exitHandler
    Application.DisplayAlerts = False
9   deletePDF
    Resume exitHandler
    
exitHandler:
    Progress 100, 100
    Sheets("General").Activate
    ActiveSheet.Range("Nombre").Select
    Sheets("Resumen").Activate
    Application.StatusBar = False
    Application.DisplayAlerts = True
    Application.ScreenUpdating = True
    Exit Sub

End Sub

Sub deletePDF()
    ' Delete PDF sheet if exists
    For Each Sheet In ActiveWorkbook.Worksheets
        If Sheet.Name = "PDF" Or Sheet.Name = "PDFNotas" Or Sheet.Name = "PDFEquipo" Or Sheet.Name = "PDFSheele" Then
            Sheet.Delete
        End If
    Next Sheet
End Sub

Sub FillPDFResumen()
    Dim address_resumen As String
    Dim ws As Worksheet
    Dim sh As Shape
    Dim res_or As Range
    Dim res_tar As Range
    
    On Error GoTo errHandlerFillPDFResumen
    
    ' Copy Resumen to PDF
    address_resumen = Range("MarcaInicioResumen").Address & ":" & Range("MarcaFinalResumen").Address
    
    Set res_or = Sheets("Resumen").Range(address_resumen)
    
    Set ws = Sheets.Add
    ws.Name = "PDF"
    
    Progress 15, 100
    
    Set res_tar = ws.Range(address_resumen)
    
    Application.CutCopyMode = False  ' Clean clipboard before copy
11  res_or.Copy
12  res_tar.PasteSpecial xlPasteValues  ' paste values
13  res_tar.PasteSpecial xlPasteFormats  ' paste format
14  res_tar.PasteSpecial xlPasteColumnWidths
    For r = 1 To res_or.Rows.Count
        res_tar.Rows(r).RowHeight = res_or.Rows(r).RowHeight  'Set row height
    Next
    
    Progress 20, 100
    
    ' Increase 10% of imageBox height to overcome pdf print distortion
    totalImageBoxHeight = 0#
    For Each r In ws.Range("Y4:AJ15").Rows
        totalImageBoxHeight = totalImageBoxHeight + r.RowHeight
    Next
    
    ws.Range("Y4").RowHeight = ws.Range("Y4").RowHeight + totalImageBoxHeight * 0.05
    ws.Range("Y12").RowHeight = ws.Range("Y12").RowHeight + totalImageBoxHeight * 0.025
    ws.Range("Y15").RowHeight = ws.Range("Y15").RowHeight + totalImageBoxHeight * 0.025
        
    ' Copy image
    ws.Range("Y4").Value = ""
    If Not Range("AhorrarTinta").Value Then
        For Each sh In Sheets("Resumen").Shapes
            If sh.Name = "AnimaImg" Then
                ' Copy Anima Image
                Application.CutCopyMode = False  ' Clean clipboard before copy
15              sh.Copy
16              res_tar.PasteSpecial
                With Selection
                    .Left = sh.Left
                    .Top = sh.Top
                End With
                Exit For
            End If
        Next
        
        'Retrato
17      Call MoveImageToSummary(ws)
        
    Else
        With ws.Range("B2:AK104")
            .Borders(xlEdgeLeft).LineStyle = xlLineStyleNone
            .Borders(xlEdgeRight).LineStyle = xlLineStyleNone
            .Borders(xlEdgeTop).LineStyle = xlLineStyleNone
            .Borders(xlEdgeBottom).LineStyle = xlLineStyleNone
        End With
        ws.Cells.Interior.ColorIndex = 0
        ws.Range("Y4:AJ15").ClearContents
    End If
    
    Progress 25, 100
    
    ' Set break page
    PDFPrintArea = Range("MarcaInicioResumen").Address & ":" & Range("MarcaFinalResumen").Address
    
    ws.Range(Range("MarcaFinalResumen").Address).RowHeight = 0.1
    ws.Rows(Range("MarcaFinalResumen").Row + 1).PageBreak = xlPageBreakManual  ' Set manual page break
    
18  With ws.PageSetup
        .PrintArea = PDFPrintArea
        .CenterHorizontally = True
        .FitToPagesTall = False
        .FitToPagesWide = 1
        .TopMargin = 0
        .BottomMargin = 0
        .LeftMargin = 0
        .RightMargin = 0
        .PrintHeadings = False
        .Zoom = False
    End With
    
    Exit Sub
    
errHandlerFillPDFResumen:
    Err.Raise Err.Number, Err.Source & " " & Erl, Err.Description
    
End Sub

Sub MoveImageToSummary(ws As Worksheet)
    Dim Pic As Variant
    Dim bPic As Boolean
    Dim PicBox As Range
    Dim BoxHeight As Single
    Dim BoxWidth As Single
    
    On Error GoTo errHandlerMoveImageToSummary
    
    ' Find picture
    Dim pic_or As Picture
    For Each Pic In Sheets("General").Pictures
        If (Pic.Left > Sheets("General").Range("M5").Left - 3 And Pic.Left < Sheets("General").Range("M5").Left + 3 And _
                Pic.Top < Sheets("General").Range("M17").Top) Or _
                (Pic.Top > Sheets("General").Range("M5").Top - 3 And Pic.Top < Sheets("General").Range("M5").Top + 3) Then
101         Set pic_or = Pic
            Exit For
        End If
    Next Pic
    
    ' Copy and move picture
    If Not pic_or Is Nothing Then
        Application.CutCopyMode = False  ' Clean clipboard before copy
102     pic_or.CopyPicture
103     ws.Range("A1").PasteSpecial
        Set PicBox = ws.Range("Y4:AJ15").Cells
        With PicBox
            BoxHeight = 0
            BoxWidth = 0
            For Each r In .Rows
                BoxHeight = BoxHeight + r.Height
            Next
            For Each c In .Columns
                BoxWidth = BoxWidth + c.Width
            Next
        End With
        
        ' Increase 10% of each image height to overcome pdf print distortion
        For i = 1 To ws.Pictures.Count
104         With Sheets("PDF").Pictures(i)
                .ShapeRange.LockAspectRatio = msoFalse
                .ShapeRange.Height = .Height * 1.1
            End With
        Next
        
        ' Select last picture
        Dim pic_tar As Picture
        Set pic_tar = ws.Pictures(ws.Pictures.Count)
        If Not pic_tar Is Nothing Then
105         With pic_tar
                .Top = PicBox.Top + (BoxHeight - .Height + 1) / 2
                .Left = PicBox.Left + (BoxWidth - .Width + 1) / 2
            End With
        End If
        
    End If
    
    Exit Sub
    
errHandlerMoveImageToSummary:
    Err.Raise Err.Number, Err.Source & " " & Erl, Err.Description
    
End Sub

Sub FillPDFSheele()
    Dim address_sheele As String
    Dim address_sheele_b As String
    Dim ws As Worksheet
    Dim sheele_or As Range
    Dim sheele_bor As Range
    Dim sheele_tar As Range
    
    On Error GoTo errHandlerFillPDFSheele
    
    Set ws = Sheets.Add(After:=Sheets("PDF"))
    ws.Name = "PDFSheele"
    
    Progress 35, 100
        
    address_sheele = "A1:" & Range("MarcaFinalSheele").Address
    address_sheele_b = "C3:" & Range("MarcaBordeSheele").Address
    Set sheele_or = Sheets("Sheele").Range(address_sheele)
    
    Set sheele_tar = ws.Range(address_sheele)
    Set sheele_bor = ws.Range(address_sheele_b)
    
    Application.CutCopyMode = False  ' Clean clipboard before copy
21  sheele_or.Copy
22  sheele_tar.PasteSpecial xlPasteValues  ' paste values
23  sheele_tar.PasteSpecial xlPasteFormats  ' paste format
24  sheele_tar.PasteSpecial xlPasteColumnWidths
    For r = 1 To sheele_or.Rows.Count
        sheele_tar.Rows(r).RowHeight = sheele_or.Rows(r).RowHeight  'Set row height
    Next
    
    Progress 40, 100
    
    ThinBorders sheele_bor
    
    If Not Range("AhorrarTinta").Value Then
        For i = 1 To Sheets("Sheele").Pictures.Count
            Set pic_or = Sheets("Sheele").Pictures(i)
            If pic_or.Name = "AnimaImg15" Then
                ' Copy Anima Image
                Application.CutCopyMode = False  ' Clean clipboard before copy
25              pic_or.CopyPicture
26              ws.Range("A1").PasteSpecial
                With ws.Pictures(ws.Pictures.Count)
                    .Left = pic_or.Left
                    .Top = pic_or.Top
                End With
                Exit For
            End If
        Next
    Else
        With ws.Range("B2:T88")
            .Borders(xlEdgeLeft).LineStyle = xlLineStyleNone
            .Borders(xlEdgeRight).LineStyle = xlLineStyleNone
            .Borders(xlEdgeTop).LineStyle = xlLineStyleNone
            .Borders(xlEdgeBottom).LineStyle = xlLineStyleNone
        End With
        ws.Cells.Interior.ColorIndex = 0
        ws.Cells.Font.Color = vbBlack
    End If
    
    Application.CutCopyMode = False  ' Clean clipboard before copy
27  Range("Version").Copy
28  ws.Range(Range("VersionSheele").Address).PasteSpecial xlPasteValues
29  ws.Range(Range("VersionSheele").Address).PasteSpecial xlPasteFormats
    
    Progress 45, 100
    
    ' Set manual page break
    ws.Rows(Range("MarcaFinalSheele").Row + 1).PageBreak = xlPageBreakManual
    
    SheelePrintArea = Range("MarcaInicioSheele").Address & ":" & Range("MarcaFinalSheele").Address
    
    With ws.PageSetup
        .PrintArea = SheelePrintArea
        .CenterHorizontally = True
        .FitToPagesTall = 1
        .FitToPagesWide = 1
        .TopMargin = 0
        .BottomMargin = 0
        .LeftMargin = 0
        .RightMargin = 0
        .PrintHeadings = False
        .Zoom = False
    End With
    
    Exit Sub
    
errHandlerFillPDFSheele:
    Err.Raise Err.Number, Err.Source & " " & Erl, Err.Description
    
End Sub

Sub FillPDFEquipo()
    Dim ws As Worksheet
    Dim address_equipo As String
    Dim address_equipo_b As String
    Dim equipo_or As Range
    Dim equipo_bor As Range
    Dim equipo_tar As Range
    
    On Error GoTo errHandlerFillPDFEquipo
    
    Set ws = Sheets.Add(After:=Sheets("PDF"))
    ws.Name = "PDFEquipo"
    
    Progress 55, 100
    
    address_equipo = "A1:" & Range("MarcaFinalEquipo").Address
    address_equipo_b = Range("MarcaBordeInicioEquipo").Address & ":" & Range("MarcaBordeFinalEquipo").Address
    
    Set equipo_or = Sheets("General").Range(address_equipo)
    Set equipo_bor = ws.Range(address_equipo_b)
    Set equipo_tar = ws.Range(address_equipo)
    
    Application.CutCopyMode = False  ' Clean clipboard before copy
31  equipo_or.Copy
32  equipo_tar.PasteSpecial xlPasteValues  ' paste values
33  equipo_tar.PasteSpecial xlPasteFormats  ' paste format
34  equipo_tar.PasteSpecial xlPasteColumnWidths
    For r = 1 To equipo_or.Rows.Count
        equipo_tar.Rows(r).RowHeight = equipo_or.Rows(r).RowHeight  'Set row height
    Next
    
    Progress 60, 100
    
    ThinBorders equipo_bor
    
    If Not Range("AhorrarTinta").Value Then
        For i = 1 To Sheets("General").Pictures.Count
            Set pic_or = Sheets("General").Pictures(i)
            If Sheets("General").Pictures(i).Name = "AnimaImg2" Then
                ' Copy Anima Image
                Application.CutCopyMode = False  ' Clean clipboard before copy
35              pic_or.CopyPicture
36              ws.Range("A1").PasteSpecial
                With ws.Pictures(ws.Pictures.Count)
                    .Left = pic_or.Left
                    .Top = pic_or.Top
                End With
                Exit For
            End If
        Next
    Else
        With ws.Range("W2:AM65")
            .Borders(xlEdgeLeft).LineStyle = xlLineStyleNone
            .Borders(xlEdgeRight).LineStyle = xlLineStyleNone
            .Borders(xlEdgeTop).LineStyle = xlLineStyleNone
            .Borders(xlEdgeBottom).LineStyle = xlLineStyleNone
        End With
        ws.Cells.Interior.ColorIndex = 0
        ws.Cells.Font.Color = vbBlack
    End If
    
    Application.CutCopyMode = False  ' Clean clipboard before copy
37  Range("Version").Copy
38  ws.Range(Range("VersionEquipo").Address).PasteSpecial xlPasteValues
39  ws.Range(Range("VersionEquipo").Address).PasteSpecial xlPasteFormats

    Progress 65, 100
    
    ' Set manual page break
    ws.Rows(Range("MarcaFinalEquipo").Row + 1).PageBreak = xlPageBreakManual

    EquipoPrintArea = Range("MarcaInicioEquipo").Address & ":" & Range("MarcaFinalEquipo").Address
         
    With ws.PageSetup
        .PrintArea = EquipoPrintArea
        .CenterHorizontally = True
        .FitToPagesTall = 1
        .FitToPagesWide = 1
        .TopMargin = 0
        .BottomMargin = 0
        .LeftMargin = 0
        .RightMargin = 0
        .PrintHeadings = False
        .Zoom = False
    End With
    
    Exit Sub
    
errHandlerFillPDFEquipo:
    Err.Raise Err.Number, Err.Source & " " & Erl, Err.Description
    
End Sub

Sub FillPDFNotes()
    Dim address_notas As String
    Dim ws As Worksheet
    Dim notes_or As Range
    Dim notes_tar As Range
    Dim StrCell As Range
    Dim notes(11) As Variant
    Dim NotesTitle(11) As Variant
    Dim i As Integer
    Dim sPos(11) As Integer
    
    On Error GoTo errHandlerFillPDFNotes
    
    address_notas = Range("MarcaInicioNotas").Address & ":" & Range("MarcaFinalNotas").Address
    
    Set notes_or = Sheets("Resumen").Range(address_notas)
        
    Set ws = Sheets.Add(After:=Sheets("PDF"))
    ws.Name = "PDFNotas"
    
    Progress 75, 100
    
    Set notes_tar = ws.Range(address_notas)
    
    Application.CutCopyMode = False  ' Clean clipboard before copy
41  notes_or.Copy
42  notes_tar.PasteSpecial xlPasteValues  ' paste values
43  notes_tar.PasteSpecial xlPasteFormats  ' paste format
44  notes_tar.PasteSpecial xlPasteColumnWidths
    For r = 1 To notes_tar.Rows.Count
        notes_tar.Rows(r).RowHeight = notes_or.Rows(r).RowHeight  'Set row height
    Next
    
    notes_tar.FormatConditions.Delete  ' delete format condition and show notes
    
    Progress 80, 100
    
    ' Copy notes
    Set StrCell = ws.Range(Range("NotasResumen").Address).Cells
    
    buffer = ""
    StrCell.Value = ""
    With StrCell.Font
        .Bold = False
        .Size = 10
    End With
        
    ' Notas idiomas sin line break
    If Range("MostrarIdiomas").Value Then
        notes(1) = Range("NotasIdiomas").Value
        NotesTitle(1) = Range("NotasIdiomasTitulo").Value
    
        If notes(1) <> "" Then
            sPos(1) = Application.Max(Len(buffer) + 1, 1)
            buffer = buffer & NotesTitle(1) & ": " & notes(1) & Chr(10) & Chr(10)
        End If
    End If
    
    ' Resto de notas con line break
    If Range("MostrarNotas").Value Then
        notes(2) = Range("NotasPrincipal").Value
        notes(3) = Range("NotasPoderes").Value
        notes(4) = Range("NotasPDs").Value
        notes(5) = Range("NotasEquipoCombate").Value
        notes(6) = Range("NotasCapacidadesCombate").Value
        notes(7) = Range("NotasKi").Value
        notes(8) = Range("NotasMisticos").Value
        notes(9) = Range("NotasSheele").Value
        notes(10) = Range("NotasPsiquicos").Value
        notes(11) = Range("NotasPersonalizacion").Value
        
        NotesTitle(2) = Range("NotasPrincipalTitulo").Value
        NotesTitle(3) = Range("NotasPoderesTitulo").Value
        NotesTitle(4) = Range("NotasPDsTitulo").Value
        NotesTitle(5) = Range("NotasEquipoCombateTitulo").Value
        NotesTitle(6) = Range("NotasCapacidadesCombateTitulo").Value
        NotesTitle(7) = Range("NotasKiTitulo").Value
        NotesTitle(8) = Range("NotasMisticosTitulo").Value
        NotesTitle(9) = Range("NotasSheeleTitulo").Value
        NotesTitle(10) = Range("NotasPsiquicosTitulo").Value
        NotesTitle(11) = Range("NotasPersonalizacionTitulo").Value
    
        For i = 2 To 11
            If notes(i) <> "" Then
                sPos(i) = Application.Max(Len(buffer) + 1, 1)
                buffer = buffer & NotesTitle(i) & Chr(10) & notes(i) & Chr(10) & Chr(10)
            End If
        Next
    End If
    
    StrCell.Value = buffer
        
    For i = 1 To 11
        If notes(i) <> "" Then
            With StrCell.Characters(Start:=sPos(i), Length:=Len(NotesTitle(i))).Font
                .FontStyle = "Bold"
                .Size = 12
            End With
        End If
    Next
    
    If Range("AhorrarTinta").Value Then
        With ws.Range("B108:AK185")
            .Borders(xlEdgeLeft).LineStyle = xlLineStyleNone
            .Borders(xlEdgeRight).LineStyle = xlLineStyleNone
            .Borders(xlEdgeTop).LineStyle = xlLineStyleNone
            .Borders(xlEdgeBottom).LineStyle = xlLineStyleNone
        End With
        ws.Cells.Interior.ColorIndex = 0
        ws.Cells.Font.Color = vbBlack
    End If
    
    Progress 85, 100
    
    ' Set break page
    PDFPrintArea = Range("MarcaInicioNotas").Address & ":" & Range("MarcaFinalNotas").Address
    
    ws.Rows(Range("MarcaFinalNotas").Row + 1).PageBreak = xlPageBreakManual
    
    With ws.PageSetup
        .PrintArea = PDFPrintArea
        .CenterHorizontally = True
        .FitToPagesTall = 1
        .FitToPagesWide = 1
        .TopMargin = 0
        .BottomMargin = 0
        .LeftMargin = 0
        .RightMargin = 0
        .PrintHeadings = False
        .Zoom = False
    End With
    
    Exit Sub
    
errHandlerFillPDFNotes:
    Err.Raise Err.Number, Err.Source & " " & Erl, Err.Description
          
End Sub

Private Sub ThinBorders(rang)
    For r = 1 To rang.Rows.Count
        For c = 1 To rang.Columns.Count
            For Each b In Array(xlEdgeBottom, xlEdgeLeft, xlEdgeTop, xlEdgeRight)
                If rang.Cells(r, c).Borders(b).LineStyle <> xlLineStyleNone Then
                    rang.Cells(r, c).Borders(b).Weight = xlThin
                End If
            Next
        Next
    Next
End Sub

Private Sub Progress(Current As Integer, Total As Integer)
    Dim NumberOfBars As Integer
    Dim pctDone As Integer
    
    NumberOfBars = 50
    
    ' Display and update Status Bar
    CurrentStatus = Int((Current / Total) * NumberOfBars)
    pctDone = Round(CurrentStatus / NumberOfBars * 100, 0)
    Application.StatusBar = "Progreso" & " [" & String(CurrentStatus, "|") & _
                            Space(NumberOfBars - CurrentStatus) & "]" & _
                            " " & pctDone & "% Terminado"

End Sub
