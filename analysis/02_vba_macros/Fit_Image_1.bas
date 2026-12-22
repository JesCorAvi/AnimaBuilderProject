Attribute VB_Name = "Fit_Image_1"
Sub Fit_Image_1()
    On Error GoTo NOT_SHAPE
    
    Dim PicWtoHRatio As Single
    Dim CellWtoHRatio As Single
    Dim BoxHeight As Single
    Dim BoxWidth As Single
    Dim PicBox As Range
    
    Set PicBox = ActiveSheet.Range("M5:S16").Cells
    
    If (Selection.Name = "AnimaImg1" Or Selection.Name = "AnimaImg2") Then
        Err.Raise Number:=vbObjectError, Description:="Invalid image"
    End If
    
    With Selection
        PicWtoHRatio = .Width / .Height
    End With
    
    With PicBox
        BoxHeight = 0
        BoxWidth = 0
        For Each r In .Rows
            BoxHeight = BoxHeight + r.Height
        Next
        For Each c In .Columns
            BoxWidth = BoxWidth + c.Width
        Next
        CellWtoHRatio = BoxWidth / BoxHeight
    End With
    
    Select Case PicWtoHRatio / CellWtoHRatio
        Case Is > 1
            With Selection
                .Width = BoxWidth - 1
                .Height = .Width / PicWtoHRatio
            End With
        Case Else
            With Selection
                .Height = BoxHeight - 1
                .Width = .Height * PicWtoHRatio
            End With
    End Select
    
    With Selection
        .Top = PicBox.Top + (BoxHeight - .Height) / 2
        .Left = PicBox.Left + (BoxWidth - .Width) / 2
    End With
    
    Exit Sub
    
NOT_SHAPE:
    MsgBox "Selecciona primero una imagen válida para ajustar.", vbOKOnly, "Advertencia"
    
End Sub
