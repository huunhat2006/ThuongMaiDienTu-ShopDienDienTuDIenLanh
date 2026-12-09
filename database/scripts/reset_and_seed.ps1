param(
    [string]$DbHost = "localhost",
    [string]$DbPort = "3306",
    [string]$DbUser = "root",
    [string]$DbName = "shop_dien_tu_dien_lanh"
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)

Write-Host "Applying init_database.sql..."
Get-Content "$RootDir\database\scripts\init_database.sql" | mysql -h $DbHost -P $DbPort -u $DbUser -p

Write-Host "Applying migrations..."
Get-ChildItem "$RootDir\database\migrations\*.sql" | Sort-Object Name | ForEach-Object {
    Write-Host " -> $($_.Name)"
    Get-Content $_.FullName | mysql -h $DbHost -P $DbPort -u $DbUser -p $DbName
}

Write-Host "Applying seeds..."
Get-ChildItem "$RootDir\database\seeds\*.sql" | Sort-Object Name | ForEach-Object {
    Write-Host " -> $($_.Name)"
    Get-Content $_.FullName | mysql -h $DbHost -P $DbPort -u $DbUser -p $DbName
}

Write-Host "Database initialized and seeded successfully."
