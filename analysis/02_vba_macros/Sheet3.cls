Attribute VB_Name = "Sheet3"
Attribute VB_Base = "0{00020820-0000-0000-C000-000000000046}"
Attribute VB_GlobalNameSpace = False
Attribute VB_Creatable = False
Attribute VB_PredeclaredId = True
Attribute VB_Exposed = True
Attribute VB_TemplateDerived = False
Attribute VB_Customizable = True
Attribute VB_Control = "ComboPDs, 1, 0, MSForms, ComboBox"
'==========================
Private Sub Worksheet_BeforeDoubleClick _
        (ByVal Target As Range, _
        Cancel As Boolean)

    Dim str As String
    Dim cboTemp As OLEObject
    Dim ws As Worksheet
    
    Set ws = ActiveSheet
    Set cboTemp = ws.OLEObjects("ComboPDs")
    
    On Error Resume Next
    
    With cboTemp
        'clear and hide the combo box
        .ListFillRange = ""
        .LinkedCell = ""
        .Visible = False
    End With
    
    On Error GoTo errHandler
    
    If Target.Validation.Type = 3 Then
        'if the cell contains
        'a data validation list
        Cancel = True
        Application.EnableEvents = False
        'get the data validation formula
        str = Target.Validation.Formula1
        str = Right(str, Len(str) - 1)
        'for simple INDIRECT function (English)
        ' e.g. =INDIRECT(B2)
        'will create dependent list of items
        
        If Left(str, 4) = "INDI" Then
            lSplit = InStr(1, str, "(")
            str = Right(str, Len(str) - lSplit)
            str = Left(str, Len(str) - 1)
            str = Range(str).Value
        End If
        
        With cboTemp
            'show the combobox with the list
            .Visible = True
            .Left = Target.Left
            .Top = Target.Top
            .Width = Target.Width + 5
            .Height = Target.Height + 5
            .ListFillRange = str
            .LinkedCell = Target.Address
        End With
        
        cboTemp.Activate
        'open the drop down list automatically
        Me.ComboPDs.DropDown
    End If
    
errHandler:
    Application.EnableEvents = True
    Exit Sub

End Sub
'=========================================
Private Sub ComboPDs_LostFocus()
    With Me.ComboPDs
        .Top = 10
        .Left = 10
        .Width = 0
        .ListFillRange = ""
        .LinkedCell = ""
        .Visible = False
        .Value = ""
    End With
End Sub

'====================================
'Optional code to move to next cell
'if Tab or Enter are pressed
'from code by Ted Lanham
'***NOTE: if KeyDown causes problems,
'change to KeyUp
'Table with numbers for other keys
'such as Right Arrow (39)
'https://msdn.microsoft.com/en-us/library/aa243025%28v=vs.60%29.aspx

'Private Sub ComboPDs_KeyDown _
'        (ByVal KeyCode As MSForms.ReturnInteger, _
'        ByVal Shift As Integer)
'
'    Select Case KeyCode
'        Case 9 'Tab
'            ActiveCell.Offset(0, 1).Activate
'        Case 13 'Enter
'            ActiveCell.Offset(1, 0).Activate
'        Case Else
'           'do nothing
'    End Select
'
'End Sub
Private Sub ComboPDs_KeyDown _
        (ByVal KeyCode As MSForms.ReturnInteger, _
        ByVal Shift As Integer)

    Select Case KeyCode
        Case 13 'Enter
            ActiveCell.Offset(0, 0).Activate
        Case Else
           'do nothing
    End Select

End Sub
'====================================
'Private Sub Worksheet_Change(ByVal Target As Range)
'    If Not Intersect(Target, Worksheets("PDs").Range("x5")) Is Nothing Or _
'            Not Intersect(Target, Worksheets("PDs").Range("x7")) Is Nothing Or _
'            Not Intersect(Target, Worksheets("PDs").Range("x9")) Is Nothing Or _
'            Not Intersect(Target, Worksheets("PDs").Range("x11")) Is Nothing Or _
'            Not Intersect(Target, Worksheets("PDs").Range("x13")) Is Nothing Then
'
'        If Worksheets("General").Range("V12").Value <> "" Then
'            Worksheets("General").Range("V12:x13").Value = 0
'        End If
'
'    End If
'End Sub




