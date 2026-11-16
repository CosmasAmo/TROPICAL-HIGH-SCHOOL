# ===========================================================================
# Create Production Deployment ZIP for HestiaCP / VPS Upload
# ===========================================================================
$ProgressPreference = 'SilentlyContinue'

Write-Host "1. Building production frontend bundle..." -ForegroundColor Cyan
npm run build

Write-Host "2. Packaging production files into tropical-deploy.zip..." -ForegroundColor Cyan

$zipName = "tropical-deploy.zip"
if (Test-Path $zipName) {
    Remove-Item $zipName -Force
}

$tempDir = Join-Path $env:TEMP "ths_deploy_$(Get-Random)"
New-Item -ItemType Directory -Path $tempDir | Out-Null

try {
    # Copy essential production files
    Copy-Item -Path "package.json" -Destination $tempDir
    Copy-Item -Path "package-lock.json" -Destination $tempDir
    Copy-Item -Path "ecosystem.config.cjs" -Destination $tempDir
    if (Test-Path ".htaccess") {
        Copy-Item -Path ".htaccess" -Destination $tempDir
    }
    if (Test-Path "deploy.sh") {
        Copy-Item -Path "deploy.sh" -Destination $tempDir
    }
    if (Test-Path "api_proxy.php") {
        Copy-Item -Path "api_proxy.php" -Destination $tempDir
    }
    
    # Copy built client
    New-Item -ItemType Directory -Path (Join-Path $tempDir "client") | Out-Null
    Copy-Item -Path "client/dist" -Destination (Join-Path $tempDir "client/dist") -Recurse

    # Copy server code
    New-Item -ItemType Directory -Path (Join-Path $tempDir "server") | Out-Null
    Copy-Item -Path "server/src" -Destination (Join-Path $tempDir "server/src") -Recurse
    Copy-Item -Path "server/package.json" -Destination (Join-Path $tempDir "server/package.json")
    Copy-Item -Path "server/.env.production.example" -Destination (Join-Path $tempDir "server/.env.production.example")

    # Copy uploads (default public school webp images and empty upload directories)
    $uploadFolders = @("school", "news", "gallery", "facilities", "programmes", "brand")
    foreach ($folder in $uploadFolders) {
        $destFolder = Join-Path $tempDir "server/uploads/$folder"
        New-Item -ItemType Directory -Path $destFolder -Force | Out-Null
        $srcFolder = "server/uploads/$folder"
        if (Test-Path $srcFolder) {
            Copy-Item -Path "$srcFolder/*" -Destination $destFolder -Recurse -Force -ErrorAction SilentlyContinue
        }
        # Place an empty .keep file if directory has no files so Linux extraction preserves the folder
        if ((Get-ChildItem -Path $destFolder).Count -eq 0) {
            New-Item -ItemType File -Path (Join-Path $destFolder ".keep") -Force | Out-Null
        }
    }

    # Zip the archive using forward slashes (POSIX compatible for Linux/Ubuntu/HestiaCP)
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zipPath = Join-Path (Get-Location) $zipName
    $archive = [System.IO.Compression.ZipFile]::Open($zipPath, 'Create')

    $allFiles = Get-ChildItem -Path $tempDir -Recurse -File
    $prefixLen = $tempDir.TrimEnd('\', '/').Length + 1

    foreach ($file in $allFiles) {
        $relativePath = $file.FullName.Substring($prefixLen).Replace('\', '/')
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
            $archive,
            $file.FullName,
            $relativePath,
            'Optimal'
        )
    }

    $archive.Dispose()

    $fileSize = (Get-Item $zipName).Length / 1MB
    Write-Host ("✅ Successfully generated {0} ({1:N2} MB) ready for upload to HestiaCP!" -f $zipName, $fileSize) -ForegroundColor Green
} finally {
    if (Test-Path $tempDir) {
        Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
