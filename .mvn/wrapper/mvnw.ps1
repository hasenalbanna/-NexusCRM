param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$MavenArgs
)

$ErrorActionPreference = 'Stop'

$projectDir = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$propertiesPath = Join-Path $projectDir '.mvn/wrapper/maven-wrapper.properties'

if (-not (Test-Path $propertiesPath)) {
    throw "Missing Maven wrapper properties: $propertiesPath"
}

$properties = Get-Content -Raw $propertiesPath | ConvertFrom-StringData
$distributionUrl = $properties.distributionUrl

if (-not $distributionUrl) {
    throw "distributionUrl is missing from $propertiesPath"
}

if ($distributionUrl -notmatch '/apache-maven/([^/]+)/apache-maven-([^/]+)-bin\.zip$') {
    throw "Unsupported distributionUrl: $distributionUrl"
}

$mavenVersion = $Matches[1]
$expectedDirectory = "apache-maven-$mavenVersion"
$mavenUserHome = if ($env:MAVEN_USER_HOME) { $env:MAVEN_USER_HOME } else { Join-Path $HOME '.m2' }
$wrapperRoot = Join-Path $mavenUserHome 'wrapper/dists'
$distributionHash = [System.BitConverter]::ToString([System.Security.Cryptography.SHA256]::Create().ComputeHash([System.Text.Encoding]::UTF8.GetBytes($distributionUrl))).Replace('-', '').ToLowerInvariant()
$mavenHome = Join-Path (Join-Path $wrapperRoot $expectedDirectory) $distributionHash
$mavenCmd = Join-Path $mavenHome 'bin/mvn.cmd'

if (-not (Test-Path $mavenCmd)) {
    $tempRoot = New-Item -ItemType Directory -Path ([System.IO.Path]::Combine([System.IO.Path]::GetTempPath(), [System.Guid]::NewGuid().ToString()))
    try {
        $zipPath = Join-Path $tempRoot.FullName ([System.IO.Path]::GetFileName($distributionUrl))
        Invoke-WebRequest -Uri $distributionUrl -OutFile $zipPath

        Expand-Archive -Path $zipPath -DestinationPath $tempRoot.FullName

        $extractedDir = Get-ChildItem -Path $tempRoot.FullName -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'bin/mvn.cmd') } | Select-Object -First 1
        if (-not $extractedDir) {
            throw 'Could not find the extracted Maven distribution directory.'
        }

        New-Item -ItemType Directory -Path (Split-Path -Parent $mavenHome) -Force | Out-Null
        if (Test-Path $mavenHome) {
            Remove-Item -Recurse -Force $mavenHome
        }
        Move-Item -Path $extractedDir.FullName -Destination $mavenHome
    }
    finally {
        Remove-Item -Recurse -Force $tempRoot.FullName -ErrorAction SilentlyContinue
    }
}

& $mavenCmd @MavenArgs
exit $LASTEXITCODE