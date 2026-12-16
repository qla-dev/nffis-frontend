$ErrorActionPreference = 'Stop'
$repoRoot = 'C:\xampp\htdocs\nffis'
$destinationBase = 'D:\nffis-local-data'
$directories = @(
    @{relative='gis\fire-intelligence\vegetation-dryness-bih';name='vegetation-dryness-bih'},
    @{relative='nffis-backend\storage\app\vegetation-validated';name='vegetation-validated'},
    @{relative='nffis-backend\storage\app\private\time-series\ndvi';name='ndvi-archive'},
    @{relative='nffis-backend\storage\app\private\time-series\ndii';name='ndii-archive'}
)
$evidence = @()
foreach ($directory in $directories) {
    $source = Join-Path $repoRoot $directory.relative
    $destination = Join-Path $destinationBase $directory.name
    $backup = $source + '-before-uniform-storage'
    if ((Get-Item -LiteralPath $source).Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
    $resolved = (Resolve-Path -LiteralPath $source).Path
    if ($resolved -ne $source -or -not $resolved.StartsWith($repoRoot+'\') -or (Test-Path -LiteralPath $destination) -or (Test-Path -LiteralPath $backup)) { throw 'Unexpected migration path/state' }
    $queue = [Collections.Generic.Queue[string]]::new(); $queue.Enqueue($source)
    $files = @()
    while ($queue.Count) {
        foreach ($item in Get-ChildItem -LiteralPath $queue.Dequeue() -Force) {
            if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected nested junction' }
            if ($item.PSIsContainer) { $queue.Enqueue($item.FullName) } else { $files += $item }
        }
    }
    $checksums = @()
    New-Item -ItemType Directory -Path $destination | Out-Null
    foreach ($file in $files) {
        $relative = $file.FullName.Substring($source.Length+1)
        $target = Join-Path $destination $relative
        New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
        Copy-Item -LiteralPath $file.FullName -Destination $target
        $hash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
        if ($hash -ne (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash) { throw 'Derived raster copy checksum mismatch' }
        $checksums += @{path=$relative;bytes=$file.Length;sha256=$hash}
    }
    # Both rename targets are verified inside the workspace. No recursive
    # deletion is performed: originals remain available for rollback.
    if ((Resolve-Path -LiteralPath $source).Path -ne $resolved -or -not ([IO.Path]::GetFullPath($backup)).StartsWith($repoRoot+'\')) { throw 'Unsafe rename target' }
    Move-Item -LiteralPath $source -Destination $backup
    New-Item -ItemType Junction -Path $source -Target $destination | Out-Null
    $evidence += @{source=$source;destination=$destination;backup=$backup;files=$checksums}
    Write-Output "$source -> $destination ($($files.Count) checksums verified; original retained)"
}
$evidence | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $PSScriptRoot 'storage-relocation.json') -Encoding UTF8
