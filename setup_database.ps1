# PostgreSQL Database Setup Script
# Run this AFTER installing PostgreSQL

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PostgreSQL Database Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL service is running
Write-Host "Checking PostgreSQL service..." -ForegroundColor Yellow
$pgService = Get-Service | Where-Object { $_.Name -match "postgresql" -or $_.DisplayName -match "PostgreSQL" } | Select-Object -First 1

if ($pgService) {
    Write-Host "Found PostgreSQL service: $($pgService.Name)" -ForegroundColor Green
    
    if ($pgService.Status -eq 'Running') {
        Write-Host "✅ PostgreSQL service is running" -ForegroundColor Green
    } else {
        Write-Host "⚠️  PostgreSQL service is stopped. Starting..." -ForegroundColor Yellow
        try {
            Start-Service -Name $pgService.Name
            Write-Host "✅ PostgreSQL service started" -ForegroundColor Green
            Start-Sleep -Seconds 3
        } catch {
            Write-Host "❌ Failed to start PostgreSQL service: $_" -ForegroundColor Red
            Write-Host "Please start it manually from Services (services.msc)" -ForegroundColor Yellow
            exit 1
        }
    }
} else {
    Write-Host "❌ PostgreSQL service not found!" -ForegroundColor Red
    Write-Host "Please install PostgreSQL first. See POSTGRESQL_INSTALLATION_GUIDE.md" -ForegroundColor Yellow
    exit 1
}

# Check if psql is available
Write-Host ""
Write-Host "Checking PostgreSQL command line tools..." -ForegroundColor Yellow
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue

if (-not $psqlPath) {
    Write-Host "⚠️  psql not found in PATH" -ForegroundColor Yellow
    Write-Host "Trying to find PostgreSQL installation..." -ForegroundColor Yellow
    
    $possiblePaths = @(
        "C:\Program Files\PostgreSQL\*\bin\psql.exe",
        "C:\Program Files (x86)\PostgreSQL\*\bin\psql.exe"
    )
    
    $found = $false
    foreach ($path in $possiblePaths) {
        $psql = Get-ChildItem -Path $path -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($psql) {
            $env:Path += ";$($psql.DirectoryName)"
            $found = $true
            Write-Host "✅ Found psql at: $($psql.FullName)" -ForegroundColor Green
            break
        }
    }
    
    if (-not $found) {
        Write-Host "❌ Could not find psql.exe" -ForegroundColor Red
        Write-Host "Please add PostgreSQL bin directory to PATH or use pgAdmin" -ForegroundColor Yellow
        exit 1
    }
}

# Test connection
Write-Host ""
Write-Host "Testing PostgreSQL connection..." -ForegroundColor Yellow
$env:PGPASSWORD = "root"
$testConnection = & psql -U postgres -h localhost -p 5432 -c "SELECT version();" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ PostgreSQL connection successful!" -ForegroundColor Green
} else {
    Write-Host "❌ Connection failed. Error:" -ForegroundColor Red
    Write-Host $testConnection -ForegroundColor Red
    Write-Host ""
    Write-Host "Please verify:" -ForegroundColor Yellow
    Write-Host "  1. PostgreSQL service is running" -ForegroundColor Yellow
    Write-Host "  2. Password is 'root'" -ForegroundColor Yellow
    Write-Host "  3. Port is 5432" -ForegroundColor Yellow
    exit 1
}

# Create databases
Write-Host ""
Write-Host "Creating databases..." -ForegroundColor Yellow

$databases = @("it_catalyst_dev", "IT-Catalyst")

foreach ($db in $databases) {
    Write-Host "Checking database: $db" -ForegroundColor Cyan
    
    $dbExists = & psql -U postgres -h localhost -p 5432 -lqt 2>&1 | Select-String -Pattern "\b$db\b"
    
    if ($dbExists) {
        Write-Host "  ✅ Database '$db' already exists" -ForegroundColor Green
    } else {
        Write-Host "  Creating database '$db'..." -ForegroundColor Yellow
        $createResult = & psql -U postgres -h localhost -p 5432 -c "CREATE DATABASE `"$db`";" 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✅ Database '$db' created successfully" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  Could not create '$db': $createResult" -ForegroundColor Yellow
        }
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ Database setup complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Run migrations: cd Database && npm run migrate" -ForegroundColor White
Write-Host "  2. (Optional) Run seeds: cd Database && npm run seed" -ForegroundColor White
Write-Host ""

$env:PGPASSWORD = ""

