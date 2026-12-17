# Second pass on the filled deck, through PowerPoint itself:
#  slide 5: the terminal panel gives way to a screenshot of the coater's screen
#  slide 8: the demo list narrows and the demo video is embedded beside it, with a poster frame
# Usage: powershell -ExecutionPolicy Bypass -File deck/add_media.ps1 <deck.pptx>
param([string]$deck)
$root = Split-Path -Parent $PSScriptRoot
$in = (Resolve-Path $deck).Path
$media = Join-Path $root "deck\media"
$video = Join-Path $root "demo\E-Ledger_demo.mp4"
$pp = New-Object -ComObject PowerPoint.Application
try {
  $d = $pp.Presentations.Open($in, 0, 0, 0)
  $in2 = 72  # points per inch
  # ---- slide 5
  $s = $d.Slides.Item(5)
  foreach ($n in @("Terminal panel", "Terminal text")) { $s.Shapes.Item($n).Delete() }
  $w = 5.88 * $in2; $h = $w * 810 / 1440
  $pic = $s.Shapes.AddPicture((Join-Path $media "coater_plan.png"), 0, -1, 6.75 * $in2, 1.5 * $in2, $w, $h)
  $pic.Name = "Screen coater"; $pic.AlternativeText = "The coater's screen: plan and buy with proven quotes"
  $pic.Line.Visible = -1; $pic.Line.ForeColor.RGB = 0xDCDCDC; $pic.Line.Weight = 0.75
  $s.Shapes.Item("Terminal caption").Top = 1.5 * $in2 + $h + 6
  # ---- slide 8
  $s = $d.Slides.Item(8)
  foreach ($i in 1..5) {
    $s.Shapes.Item("Demo step $i").Width = 1.9 * $in2
    $det = $s.Shapes.Item("Demo detail $i"); $det.Left = 3.45 * $in2; $det.Width = 3.95 * $in2
    if ($i -lt 5) { $s.Shapes.Item("Demo rule $i").Width = 6.75 * $in2 }
  }
  $s.Shapes.Item("Demo headline").Width = 6.75 * $in2
  $vw = 4.95 * $in2; $vh = $vw * 9 / 16
  $v = $s.Shapes.AddMediaObject2($video, 0, -1, 7.65 * $in2, 2.15 * $in2, $vw, $vh)
  $v.Name = "Demo video"; $v.AlternativeText = "Recorded 84-second demo of E-Ledger"
  $v.MediaFormat.SetDisplayPictureFromFile((Join-Path $media "video_poster.png"))
  $v.Line.Visible = -1; $v.Line.ForeColor.RGB = 0xDCDCDC; $v.Line.Weight = 0.75
  $cap = $s.Shapes.AddTextbox(1, 7.65 * $in2, 2.15 * $in2 + $vh + 4, $vw, 22)
  $cap.Name = "Video caption"; $cap.TextFrame.TextRange.Text = "Recorded demo, 84 s (demo/E-Ledger_demo.mp4). Click to play."
  $cap.TextFrame.TextRange.Font.Size = 10; $cap.TextFrame.TextRange.Font.Color.RGB = 0x707070
  $d.Save(); $d.Close()
  Write-Output "media added to $in"
} finally { $pp.Quit() }
