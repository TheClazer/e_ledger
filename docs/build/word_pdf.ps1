# Opens a .docx in Microsoft Word, updates every field (contents page numbers, PAGE), saves it,
# and writes a PDF next to it. Usage: powershell -ExecutionPolicy Bypass -File docs/build/word_pdf.ps1 <file.docx>
param([Parameter(Mandatory=$true)][string]$docx)
$in = (Resolve-Path $docx).Path
$pdf = [System.IO.Path]::ChangeExtension($in, ".pdf")
$w = New-Object -ComObject Word.Application
$w.Visible = $false
$w.DisplayAlerts = 0
try {
  $d = $w.Documents.Open($in, $false, $false)
  $d.Repaginate()
  $d.Fields.Update() | Out-Null
  foreach ($s in $d.Sections) { foreach ($f in $s.Footers) { $f.Range.Fields.Update() | Out-Null } }
  $d.Save()
  $d.SaveAs([ref]$pdf, [ref]17)
  $d.Close([ref]0)
  Write-Output "wrote $pdf"
} finally { $w.Quit() }
