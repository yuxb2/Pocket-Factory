<#
.SYNOPSIS
  Pocket Factory: creates a viewer from a scene, or updates the engine of an existing viewer without touching its scene or data.

.DESCRIPTION
  A viewer is a single HTML file split into blocks <!--BLOC:name--> ... <!--/BLOC:name-->.
  Engine blocks (replaced by this script): css, html, moteur, objets, edition, ui.
  Site blocks (kept, unless a file is given): scene, objets-site, donnees.
  Windows PowerShell 5.1, no dependency.

.EXAMPLE
  # build the demo
  & .\tools\build.ps1 -Cible .\index.html -Scene .\demo\scene.json -ObjetsSite .\demo\site-objects.js

.EXAMPLE
  # update the engine of an existing viewer (a backup goes to backups\)
  & .\tools\build.ps1 -Cible "D:\...\My line.html"

.EXAMPLE
  # check without writing
  & .\tools\build.ps1 -Cible "D:\...\My line.html" -Verifier
#>
param(
  [Parameter(Mandatory = $true)][string]$Cible,
  [string]$Moteur = (Join-Path (Split-Path -Parent $PSScriptRoot) 'engine.html'),
  [string]$Scene,
  [string]$ObjetsSite,
  [string]$Donnees,
  [switch]$Verifier
)
$ErrorActionPreference = 'Stop'
$utf8SansBom = New-Object System.Text.UTF8Encoding($false)
$blocsMoteur = @('css', 'html', 'moteur', 'objets', 'edition', 'ui')
$blocsSite = @('scene', 'objets-site', 'donnees')

function Get-Bloc([string]$texte, [string]$nomBloc) {
  $debut = '<!--BLOC:' + $nomBloc + '-->'; $fin = '<!--/BLOC:' + $nomBloc + '-->'
  $iDeb = $texte.IndexOf($debut, [StringComparison]::Ordinal)
  if ($iDeb -lt 0) { return $null }
  $iFin = $texte.IndexOf($fin, $iDeb, [StringComparison]::Ordinal)
  if ($iFin -lt 0) { return $null }
  return @{ Debut = $iDeb; Fin = $iFin + $fin.Length; Texte = $texte.Substring($iDeb, $iFin + $fin.Length - $iDeb) }
}
function Set-Bloc([string]$texte, [string]$nomBloc, [string]$nouveau) {
  $blocTrouve = Get-Bloc $texte $nomBloc
  if (-not $blocTrouve) { throw "Block $nomBloc not found." }
  return $texte.Substring(0, $blocTrouve.Debut) + $nouveau + $texte.Substring($blocTrouve.Fin)
}
function Get-Version([string]$texte) {
  $mVersion = [regex]::Match($texte, 'const MOTEUR_VERSION = "([^"]+)"')
  if ($mVersion.Success) { return $mVersion.Groups[1].Value } else { return '?' }
}
function Read-Texte([string]$chemin) { return [IO.File]::ReadAllText((Resolve-Path -LiteralPath $chemin).ProviderPath, [Text.Encoding]::UTF8) }

if (-not (Test-Path -LiteralPath $Moteur)) { throw "Engine not found: $Moteur" }
$texteMoteur = Read-Texte $Moteur
foreach ($nomB in ($blocsMoteur + $blocsSite)) { if (-not (Get-Bloc $texteMoteur $nomB)) { throw "The engine has no block $nomB." } }
$versionNeuve = Get-Version $texteMoteur

$existe = Test-Path -LiteralPath $Cible
if ($existe) { $texteCible = Read-Texte $Cible } else { $texteCible = $texteMoteur }
$versionAvant = if ($existe) { Get-Version $texteCible } else { '(new)' }
foreach ($nomB in ($blocsMoteur + $blocsSite)) { if (-not (Get-Bloc $texteCible $nomB)) { throw "The target has no block ${nomB}: not a Pocket Factory viewer." } }

# 1. blocs du moteur
$resultat = $texteCible
foreach ($nomB in $blocsMoteur) { $resultat = Set-Bloc $resultat $nomB (Get-Bloc $texteMoteur $nomB).Texte }

# 2. blocs du site fournis
if ($Scene) {
  $jsonScene = (Read-Texte $Scene).Trim()
  $null = $jsonScene | ConvertFrom-Json   # erreur claire si le JSON est invalide
  $jsonScene = $jsonScene.Replace('</', '<\/')
  $resultat = Set-Bloc $resultat 'scene' ("<!--BLOC:scene-->`n<script id=""scene"" type=""application/json"">" + $jsonScene + "</script>`n<!--/BLOC:scene-->")
  $titreScene = ($jsonScene | ConvertFrom-Json).meta.title
  if ($titreScene) {
    # seulement le premier <title> (celui du <head>) : le code JavaScript contient aussi le mot <title>
    $reTitre = New-Object System.Text.RegularExpressions.Regex('<title>[^<]*</title>')
    $resultat = $reTitre.Replace($resultat, [Text.RegularExpressions.MatchEvaluator] { param($mt) '<title>' + [Net.WebUtility]::HtmlEncode($titreScene) + '</title>' }, 1)
  }
}
if ($ObjetsSite) {
  $codeSite = (Read-Texte $ObjetsSite).Trim()
  if ($codeSite.StartsWith('<!--BLOC:objets-site-->')) { $blocSite = $codeSite }
  else { $blocSite = "<!--BLOC:objets-site-->`n<script>`n" + $codeSite + "`n</script>`n<!--/BLOC:objets-site-->" }
  $resultat = Set-Bloc $resultat 'objets-site' $blocSite
}
if ($Donnees) {
  $jsonDonnees = (Read-Texte $Donnees).Trim()
  $null = $jsonDonnees | ConvertFrom-Json
  $resultat = Set-Bloc $resultat 'donnees' ("<!--BLOC:donnees-->`n<script id=""ubi-data"" type=""application/json"">" + $jsonDonnees.Replace('</', '<\/') + "</script>`n<!--/BLOC:donnees-->")
}

# 3. contrôle : les blocs du site non fournis sont restés identiques
foreach ($nomB in $blocsSite) {
  $fourni = ($nomB -eq 'scene' -and $Scene) -or ($nomB -eq 'objets-site' -and $ObjetsSite) -or ($nomB -eq 'donnees' -and $Donnees)
  if ($existe -and -not $fourni -and (Get-Bloc $resultat $nomB).Texte -ne (Get-Bloc $texteCible $nomB).Texte) { throw "Check failed: block $nomB changed." }
}

$nomCible = Split-Path -Leaf $Cible
Write-Output ("Engine: " + $versionAvant + " -> " + $versionNeuve + "  (" + $nomCible + ")")
if ($Verifier) { Write-Output "Check only: nothing written."; return }
if ($existe) {
  $dossierSauv = Join-Path (Split-Path -Parent (Resolve-Path -LiteralPath $Cible).ProviderPath) 'backups'
  if (-not (Test-Path -LiteralPath $dossierSauv)) { $null = New-Item -ItemType Directory -Path $dossierSauv }
  $copie = Join-Path $dossierSauv ([IO.Path]::GetFileNameWithoutExtension($nomCible) + ' ' + (Get-Date -Format 'yyyy-MM-dd HHmm') + '.html')
  Copy-Item -LiteralPath $Cible -Destination $copie -Force
  Write-Output ("Backup: " + $copie)
}
$cheminFinal = if ($existe) { (Resolve-Path -LiteralPath $Cible).ProviderPath } else { [IO.Path]::GetFullPath($Cible) }
[IO.File]::WriteAllText($cheminFinal, $resultat, $utf8SansBom)
Write-Output ("Written: " + $cheminFinal + " (" + [math]::Round($resultat.Length / 1024) + " KB)")
