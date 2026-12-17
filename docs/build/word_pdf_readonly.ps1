# Exports a .docx to PDF through Word without saving the document first (the poster's converted layout
# shifts if Word re-saves it). Usage: powershell -ExecutionPolicy Bypass -File docs/build/word_pdf_readonly.ps1 <file.docx>
param([Parameter(Mandatory=$true)][string]$docx)
$in = (Resolve-Path $docx).Path
$pdf = [System.IO.Path]::ChangeExtension($in, ".pdf")
$w = New-Object -ComObject Word.Application
$w.Visible = $false; $w.DisplayAlerts = 0
try { $d = $w.Documents.Open($in, $false, $true); $d.SaveAs([ref]$pdf, [ref]17); $d.Close([ref]0); Write-Output "wrote $pdf" } finally { $w.Quit() }
