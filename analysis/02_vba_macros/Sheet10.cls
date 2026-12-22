Attribute VB_Name = "Sheet10"
Attribute VB_Base = "0{00020820-0000-0000-C000-000000000046}"
Attribute VB_GlobalNameSpace = False
Attribute VB_Creatable = False
Attribute VB_PredeclaredId = True
Attribute VB_Exposed = True
Attribute VB_TemplateDerived = False
Attribute VB_Customizable = True
Attribute VB_Control = "BtnPoderes, 20, 1, MSForms, ToggleButton"
Attribute VB_Control = "BtnPsiquica, 19, 2, MSForms, ToggleButton"
Attribute VB_Control = "BtnMagia, 18, 3, MSForms, ToggleButton"
Attribute VB_Control = "BtnKi, 17, 4, MSForms, ToggleButton"
Private Sub BtnKi_Click()
    Dim xAddress As String
    
    Application.ScreenUpdating = False
    
    xAddress = "34:45"
    'xSheets = ["Ki","Creación de Técnicas","Compendio Técnicas"]
    If BtnKi.Value Then
        Application.ActiveSheet.Rows(xAddress).Hidden = True
        Worksheets("Ki").Visible = False
        Hoja12.Visible = False  ' Creación de Técnicas
    Else
        Application.ActiveSheet.Rows(xAddress).Hidden = False
        Worksheets("Ki").Visible = True
        Hoja12.Visible = True  ' Creación de Técnicas
    
    End If
    Application.ScreenUpdating = True
End Sub

Private Sub BtnMagia_Click()
    Dim xAddress As String

    Application.ScreenUpdating = False
    
    xAddress = "47:57"
    'xSheets = ["Grimorio de Vía","Sheele","Grimorio magia","Místicos","Metamagia"]
    If BtnMagia.Value Then
        Application.ActiveSheet.Rows(xAddress).Hidden = True
        Hoja10.Visible = False  ' Grimorio de Vía
        Worksheets("Sheele").Visible = False
        Worksheets("Grimorio magia").Visible = False
        Sheet6.Visible = False  ' Místicos"
        Worksheets("Metamagia").Visible = False
    Else
        Application.ActiveSheet.Rows(xAddress).Hidden = False
        Hoja10.Visible = True  ' Grimorio de Vía
        Worksheets("Sheele").Visible = True
        Worksheets("Grimorio magia").Visible = True
        Sheet6.Visible = True  ' Místicos
        Worksheets("Metamagia").Visible = True
    End If
    Application.ScreenUpdating = True
End Sub

Private Sub BtnPsiquica_Click()
    Dim xAddress As String
    
    Application.ScreenUpdating = False
    
    xAddress = "59:70"
    'xSheets = ["Grimorio Psíquica","Psíquicos"]
    If BtnPsiquica.Value Then
        Application.ActiveSheet.Rows(xAddress).Hidden = True
        Hoja11.Visible = False  ' Grimorio Psíquica
        Sheet8.Visible = False  ' Psíquicos
    Else
        Application.ActiveSheet.Rows(xAddress).Hidden = False
        Hoja11.Visible = True  ' Grimorio Psíquica"
        Sheet8.Visible = True  ' Psíquicos"
    End If
    Application.ScreenUpdating = True
End Sub

Private Sub BtnPoderes_Click()
    Dim xAddress As String
    
    Application.ScreenUpdating = False
    
    xAddress = "83:90"
    If BtnPoderes.Value Then
        Application.ActiveSheet.Rows(xAddress).Hidden = True
    Else
        Application.ActiveSheet.Rows(xAddress).Hidden = False
    End If
    Application.ScreenUpdating = True
End Sub
