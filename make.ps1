# Gwan Social - bootstrap do ambiente de desenvolvimento (Windows PowerShell 5.1+).
#
#   .\make.ps1 setup     copia apps/api/.env.example e apps/web/.env.example para .env (nunca sobrescreve)
#   .\make.ps1 install   npm ci (workspaces)
#   .\make.ps1 infra     sobe PostgreSQL (5443) e Redis (6390) e espera ficarem healthy
#   .\make.ps1 migrate   prisma generate + prisma migrate deploy
#   .\make.ps1 seed      prisma db seed (inclui o login demo / demo123)
#   .\make.ps1 dev       API em http://localhost:3010 e web em http://localhost:5183
#   .\make.ps1 down      para a infra (os dados ficam nos volumes)
#   .\make.ps1 health    confere Postgres, Redis, GET /api/v1/health e a web
#
# Sequencia num clone novo: setup -> install -> infra -> migrate -> seed -> dev
#
# Este arquivo e ASCII de proposito: o PowerShell 5.1 le .ps1 sem BOM como ANSI e quebraria acentos.

param(
    [Parameter(Position = 0)]
    [string]$Target = 'help'
)

$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
$ComposeFile = Join-Path $Root 'docker-compose.infra.yml'

# Nome do projeto compose sobrescrevivel (ex.: rodar uma copia isolada para teste).
$ComposeProject = 'gwan-social-dev'
if ($env:GS_COMPOSE_PROJECT) { $ComposeProject = $env:GS_COMPOSE_PROJECT }

# Portas do slot 10 do ecossistema GWAN.
$ApiPort = 3010
$WebPort = 5183
$PostgresPort = 5443
$RedisPort = 6390

function Write-Info([string]$Message) { Write-Host "[gwan-social] $Message" -ForegroundColor Cyan }
function Write-Ok([string]$Message) { Write-Host "  OK    $Message" -ForegroundColor Green }
function Write-Fail([string]$Message) { Write-Host "  FALHA $Message" -ForegroundColor Red }

# Roda um executavel nativo e aborta se o codigo de saida nao for 0
# ($ErrorActionPreference nao cobre exe nativo no PowerShell 5.1).
function Invoke-Native {
    param([string]$Exe, [string[]]$Arguments)
    # 'Continue' local: aviso em stderr (npm, prisma, docker) nao pode virar erro terminante
    # quando quem chama redireciona a saida (ex.: .\make.ps1 migrate 2>&1).
    $ErrorActionPreference = 'Continue'
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "'$Exe $($Arguments -join ' ')' terminou com codigo $LASTEXITCODE"
    }
}

function Invoke-Compose([string[]]$Arguments) {
    Invoke-Native 'docker' (@('compose', '-p', $ComposeProject, '-f', $ComposeFile) + $Arguments)
}

function Invoke-Setup {
    $pairs = @(
        @{ Example = 'apps\api\.env.example'; Env = 'apps\api\.env' },
        @{ Example = 'apps\web\.env.example'; Env = 'apps\web\.env' }
    )
    foreach ($pair in $pairs) {
        $example = Join-Path $Root $pair.Example
        $envFile = Join-Path $Root $pair.Env
        if (Test-Path $envFile) {
            Write-Host "  $($pair.Env) ja existe - mantido intacto (nada foi sobrescrito)." -ForegroundColor Yellow
        } else {
            Copy-Item -Path $example -Destination $envFile
            Write-Ok "$($pair.Env) criado a partir de $($pair.Example)"
        }
    }
    Write-Info 'Segredos opcionais (JWT_SECRET, MINIO_*) ficam a seu criterio em apps/api/.env; nenhum foi gerado.'
}

function Invoke-Install {
    Push-Location $Root
    try { Invoke-Native 'npm' @('ci') } finally { Pop-Location }
}

function Invoke-Infra {
    Write-Info "Subindo PostgreSQL (:$PostgresPort) e Redis (:$RedisPort) - projeto compose '$ComposeProject'"
    Invoke-Compose @('up', '-d', '--wait')
    Invoke-Compose @('ps')
}

function Invoke-Migrate {
    Push-Location $Root
    try {
        Invoke-Native 'npm' @('run', 'prisma:generate', '--workspace=api')
        Invoke-Native 'npm' @('run', 'prisma:deploy', '--workspace=api')
    } finally { Pop-Location }
}

function Invoke-Seed {
    Push-Location $Root
    try { Invoke-Native 'npm' @('run', 'prisma:seed', '--workspace=api') } finally { Pop-Location }
}

function Invoke-Dev {
    Write-Info "API http://localhost:$ApiPort  |  web http://localhost:$WebPort  (Ctrl+C encerra os dois)"
    Push-Location $Root
    try { Invoke-Native 'npm' @('run', 'dev') } finally { Pop-Location }
}

function Invoke-Down {
    Invoke-Compose @('down')
    Write-Info "Dados preservados. Para apagar: docker compose -p $ComposeProject -f docker-compose.infra.yml down -v"
}

function Test-ServiceHealthy([string]$Service) {
    # No PowerShell 5.1, redirecionar stderr de exe nativo com 'Stop' vira erro terminante.
    $ErrorActionPreference = 'Continue'
    $id = (& docker compose -p $ComposeProject -f $ComposeFile ps -q $Service 2>$null | Out-String).Trim()
    if (-not $id) { return 'ausente' }
    $status = (& docker inspect --format '{{.State.Health.Status}}' $id 2>$null | Out-String).Trim()
    if (-not $status) { return 'desconhecido' }
    return $status
}

function Test-Http([string]$Url) {
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
        return [int]$response.StatusCode
    } catch {
        return 0
    }
}

function Invoke-Health {
    $failed = 0

    foreach ($check in @(@{ Name = 'postgres'; Port = $PostgresPort }, @{ Name = 'redis'; Port = $RedisPort })) {
        $status = Test-ServiceHealthy $check.Name
        if ($status -eq 'healthy') { Write-Ok "$($check.Name) (:$($check.Port)) healthy" }
        else { Write-Fail "$($check.Name) (:$($check.Port)) $status - rode .\make.ps1 infra"; $failed++ }
    }

    $apiUrl = "http://localhost:$ApiPort/api/v1/health"
    $code = Test-Http $apiUrl
    if ($code -eq 200) { Write-Ok "API $apiUrl -> 200" }
    else { Write-Fail "API $apiUrl -> $code - rode .\make.ps1 dev"; $failed++ }

    $webUrl = "http://localhost:$WebPort/"
    $code = Test-Http $webUrl
    if ($code -eq 200) { Write-Ok "web $webUrl -> 200" }
    else { Write-Fail "web $webUrl -> $code - rode .\make.ps1 dev"; $failed++ }

    if ($failed -gt 0) {
        Write-Host "$failed verificacao(oes) falharam." -ForegroundColor Red
        exit 1
    }
    Write-Info 'Tudo no ar.'
}

function Show-Help {
    Get-Content -Path $PSCommandPath -TotalCount 12 | ForEach-Object { $_ -replace '^# ?', '' }
}

switch ($Target) {
    'setup'   { Invoke-Setup }
    'install' { Invoke-Install }
    'infra'   { Invoke-Infra }
    'migrate' { Invoke-Migrate }
    'seed'    { Invoke-Seed }
    'dev'     { Invoke-Dev }
    'down'    { Invoke-Down }
    'health'  { Invoke-Health }
    'help'    { Show-Help }
    default {
        Write-Host "Alvo desconhecido: $Target" -ForegroundColor Red
        Show-Help
        exit 1
    }
}
