# Test SQL Server Connection and Apply Migrations
Write-Host "=== Testing SQL Server Connection ===" -ForegroundColor Cyan

# Check if LocalDB is installed
Write-Host "`nChecking for SQL Server LocalDB..." -ForegroundColor Yellow
$localDbInstances = sqllocaldb info

if ($localDbInstances -contains "mssqllocaldb") {
    Write-Host "✓ LocalDB instance 'mssqllocaldb' found" -ForegroundColor Green

    # Start LocalDB if not running
    $instanceInfo = sqllocaldb info mssqllocaldb
    if ($instanceInfo -notcontains "Running") {
        Write-Host "Starting LocalDB instance..." -ForegroundColor Yellow
        sqllocaldb start mssqllocaldb
    }
} else {
    Write-Host "✗ LocalDB instance 'mssqllocaldb' not found" -ForegroundColor Red
    Write-Host "Creating LocalDB instance..." -ForegroundColor Yellow
    sqllocaldb create mssqllocaldb
    sqllocaldb start mssqllocaldb
}

# Apply EF Core Migrations
Write-Host "`nApplying Entity Framework Migrations..." -ForegroundColor Yellow
cd $PSScriptRoot
dotnet ef database update

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Database migrations applied successfully!" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to apply migrations" -ForegroundColor Red
    Write-Host "Try running manually: dotnet ef database update" -ForegroundColor Yellow
}

Write-Host "`nPress any key to continue..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
