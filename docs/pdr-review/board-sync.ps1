# Osvježava opise PDR kartica na Agent boardu iz board-opisi-finalno.md.
#
# Lozinku upisuješ ti, maskirano. Ne zapisuje se nigdje: ni u fajl, ni u log,
# ni u komandnu liniju, i briše se iz okruženja kad skripta završi.
#
# Pokretanje iz ovog foldera:  & .\board-sync.ps1

$ErrorActionPreference = 'Stop'

$secure = Read-Host 'Lozinka za board agenta aki-claude' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
$env:BOARD_AGENT_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)

# Board je na Akropoli iza Dockera (tamo 127.0.0.1:8001). board.qla.dev pokazuje
# na javnu adresu koja odavde ne odgovara, pa ide kroz SSH tunel:
#   ssh -N -L 8011:127.0.0.1:8001 akropola
$env:BOARD_URL = 'http://127.0.0.1:8011'
$env:BOARD_AGENT = 'aki-claude'

Write-Host ''
Write-Host '--- provjera prijave ---'
node board-update-descriptions.mjs --probe
if ($LASTEXITCODE -ne 0) {
    $env:BOARD_AGENT_PASSWORD = $null
    Write-Host 'Prijava ne prolazi, nista nije upisano.'
    exit 1
}

Write-Host ''
Write-Host '--- upis opisa ---'
node board-update-descriptions.mjs
$code = $LASTEXITCODE

$env:BOARD_AGENT_PASSWORD = $null
exit $code
