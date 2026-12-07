Add-Type -AssemblyName System.Drawing

$W = 300; $H = 188
$bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g   = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode     = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# ── Background gradient: deep violet -> teal ──────────────────────────────────
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Rectangle(0, 0, $W, $H)),
    [System.Drawing.Color]::FromArgb(255, 56, 28, 160),   # #381CA0 deep violet
    [System.Drawing.Color]::FromArgb(255, 10, 160, 145),  # #0AA091 deep teal
    [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal
)
$g.FillRectangle($bgBrush, 0, 0, $W, $H)
$bgBrush.Dispose()

# ── Decorative circles (semi-transparent white) ───────────────────────────────
$deco = [System.Drawing.Color]::FromArgb(30, 255, 255, 255)
$decoBr = New-Object System.Drawing.SolidBrush($deco)
$g.FillEllipse($decoBr, -40, -40, 160, 160)
$g.FillEllipse($decoBr, 210, 100, 130, 130)
$decoBr.Dispose()

# ── Icon badge (rounded square, 60x60, top-left area) ────────────────────────
$badgeSize = 60; $badgeX = 24; $badgeY = 30; $br = 12
$badgeBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Rectangle($badgeX, $badgeY, $badgeSize, $badgeSize)),
    [System.Drawing.Color]::FromArgb(255, 91, 60, 196),
    [System.Drawing.Color]::FromArgb(255, 22, 184, 166),
    [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal
)
$badgePath = New-Object System.Drawing.Drawing2D.GraphicsPath
$badgePath.AddArc($badgeX,                   $badgeY,                   $br*2,$br*2, 180, 90)
$badgePath.AddArc($badgeX+$badgeSize-$br*2,  $badgeY,                   $br*2,$br*2, 270, 90)
$badgePath.AddArc($badgeX+$badgeSize-$br*2,  $badgeY+$badgeSize-$br*2,  $br*2,$br*2, 0,   90)
$badgePath.AddArc($badgeX,                   $badgeY+$badgeSize-$br*2,  $br*2,$br*2, 90,  90)
$badgePath.CloseFigure()
$g.FillPath($badgeBrush, $badgePath)
$badgeBrush.Dispose()

# Badge border (subtle white glow)
$badgePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(80,255,255,255), 1.5)
$g.DrawPath($badgePen, $badgePath)
$badgePen.Dispose()

# White cross inside badge
$whiteBr = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$cx = $badgeX + $badgeSize/2; $cy = $badgeY + $badgeSize/2
$cw = 8; $cl = 28
$g.FillRectangle($whiteBr, ($cx - $cl/2), ($cy - $cw/2), $cl, $cw)
$g.FillRectangle($whiteBr, ($cx - $cw/2), ($cy - $cl/2), $cw, $cl)

# Small magnifier on badge (bottom-right of badge)
$mgPen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, 1.8)
$g.DrawEllipse($mgPen, ($badgeX+$badgeSize-20), ($badgeY+$badgeSize-20), 11, 11)
$g.DrawLine($mgPen, ($badgeX+$badgeSize-10), ($badgeY+$badgeSize-10), ($badgeX+$badgeSize-6), ($badgeY+$badgeSize-6))
$mgPen.Dispose()
$whiteBr.Dispose()

# ── Title text ────────────────────────────────────────────────────────────────
$titleFont = New-Object System.Drawing.Font("Segoe UI", 15, [System.Drawing.FontStyle]::Bold)
$titleBr   = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$g.DrawString("Diseases Checker", $titleFont, $titleBr, 100, 34)
$titleFont.Dispose()

# ── Subtitle ──────────────────────────────────────────────────────────────────
$subFont = New-Object System.Drawing.Font("Segoe UI", 7.5, [System.Drawing.FontStyle]::Regular)
$subBr   = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(220, 255, 255, 255))
$g.DrawString("Symptom Information Guide", $subFont, $subBr, 101, 58)
$subFont.Dispose()
$subBr.Dispose()

# ── Divider line ──────────────────────────────────────────────────────────────
$divPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(80,255,255,255), 1)
$g.DrawLine($divPen, 24, 104, 276, 104)
$divPen.Dispose()

# ── Feature pills ─────────────────────────────────────────────────────────────
$pillData = @(
    @{text="Offline & Private"; x=24;  y=112},
    @{text="100+ Conditions";   x=140; y=112},
    @{text="No Tracking";       x=24;  y=138},
    @{text="Free to Use";       x=140; y=138}
)
$pillFont  = New-Object System.Drawing.Font("Segoe UI", 7, [System.Drawing.FontStyle]::Regular)
$pillBr    = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(50, 255,255,255))
$pillTextBr= New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
foreach ($p in $pillData) {
    $sz     = $g.MeasureString($p.text, $pillFont)
    $pW     = [int]$sz.Width + 16
    $pH     = 18
    $pRect  = New-Object System.Drawing.Drawing2D.GraphicsPath
    $pr     = 9
    $pRect.AddArc($p.x,       $p.y,       $pr*2,$pr*2, 180, 90)
    $pRect.AddArc($p.x+$pW-$pr*2, $p.y,  $pr*2,$pr*2, 270, 90)
    $pRect.AddArc($p.x+$pW-$pr*2, $p.y+$pH-$pr*2, $pr*2,$pr*2, 0, 90)
    $pRect.AddArc($p.x,       $p.y+$pH-$pr*2, $pr*2,$pr*2, 90, 90)
    $pRect.CloseFigure()
    $g.FillPath($pillBr, $pRect)
    $g.DrawString($p.text, $pillFont, $pillTextBr, ($p.x + 8), ($p.y + 3))
}
$pillFont.Dispose(); $pillBr.Dispose(); $pillTextBr.Dispose()

# ── Bottom tagline ────────────────────────────────────────────────────────────
$tagFont = New-Object System.Drawing.Font("Segoe UI", 7, [System.Drawing.FontStyle]::Italic)
$tagBr   = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(180, 255,255,255))
$g.DrawString("Not a substitute for professional medical advice.", $tagFont, $tagBr, 24, 166)
$tagFont.Dispose(); $tagBr.Dispose()

$g.Dispose()

$outPath = "D:\laragon\www\Dr. irshad Extention\store-assets\promo-small-300x188.png"
$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()

Write-Output "Saved: $outPath"
Write-Output "Size : $((Get-Item $outPath).Length) bytes"
