# Sube al VPS la version compilada con 'npm run package'.
# Uso: .\scripts\publish-update.ps1 -Destino usuario@host
param(
    [Parameter(Mandatory = $true)][string]$Destino,
    [string]$Carpeta = '/home/yago/prod/okarea/updates/desktop',
    [int]$Puerto = 22
)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
$version = (Get-Content (Join-Path $raiz 'package.json') -Raw | ConvertFrom-Json).version
$salida = Join-Path $raiz "release\$version"
$instalador = Join-Path $salida "Okarea-Windows-$version-Setup.exe"
$manifiesto = Join-Path $salida 'latest.yml'

foreach ($archivo in $instalador, $manifiesto) {
    if (-not (Test-Path $archivo)) {
        throw "No existe $archivo. Ejecuta antes 'npm run package'."
    }
}

ssh -p $Puerto $Destino "mkdir -p '$Carpeta'"
if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la carpeta en el servidor.' }

# latest.yml va el ultimo: asi ninguna app ve una version a medio subir
foreach ($archivo in $instalador, $manifiesto) {
    scp -P $Puerto $archivo "${Destino}:$Carpeta/"
    if ($LASTEXITCODE -ne 0) { throw "Fallo al subir $archivo." }
}

Write-Host "Version $version publicada."
