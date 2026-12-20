$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$weightsDir = Join-Path $root "weights"
$target = Join-Path $weightsDir "plate_model.pt"
$temporary = Join-Path $weightsDir "plate_model.pt.download"
$expectedSha256 = "75C9C5487E69D96A3076EAF6660B8DC4F84896055F786EE28FD90BDC3B48C1EC"
$modelUrl = "https://huggingface.co/joker5914/yolov8n-license-plate/resolve/main/best.pt"

New-Item -ItemType Directory -Force -Path $weightsDir | Out-Null

if (Test-Path -LiteralPath $target) {
    $existingHash = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
    if ($existingHash -eq $expectedSha256) {
        Write-Host "Demo detector is already installed at weights/plate_model.pt."
        exit 0
    }
    throw "weights/plate_model.pt exists but does not match the demo checkpoint. Move it before installing the demo model."
}

try {
    Invoke-WebRequest -Uri $modelUrl -OutFile $temporary -MaximumRedirection 5
    $actualSha256 = (Get-FileHash -LiteralPath $temporary -Algorithm SHA256).Hash
    if ($actualSha256 -ne $expectedSha256) {
        throw "Downloaded checkpoint SHA-256 does not match the expected value."
    }
    Move-Item -LiteralPath $temporary -Destination $target
    Write-Host "Installed verified demo detector at weights/plate_model.pt."
}
finally {
    if (Test-Path -LiteralPath $temporary) {
        Remove-Item -LiteralPath $temporary
    }
}
