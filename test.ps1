# PowerShell Test Script for Recruiter Workflow
Write-Host "🧪 Starting Comprehensive Test..." -ForegroundColor Cyan

# Test 1: Backend Health
Write-Host "📡 Testing Backend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000" -UseBasicParsing -ErrorAction Stop
    if ($response.Content -match "message") {
        Write-Host "✅ Backend root endpoint OK" -ForegroundColor Green
    } else {
        Write-Host "❌ Backend root endpoint FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Backend root endpoint FAILED - Server not running?" -ForegroundColor Red
}

# Test 2: Swagger UI
Write-Host "📚 Testing Swagger UI..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/docs" -UseBasicParsing -ErrorAction Stop
    if ($response.Content -match "Swagger" -or $response.Content -match "swagger") {
        Write-Host "✅ Swagger UI OK" -ForegroundColor Green
    } else {
        Write-Host "❌ Swagger UI FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Swagger UI FAILED" -ForegroundColor Red
}

# Test 3: Signup
Write-Host "👤 Testing Signup..." -ForegroundColor Yellow
$random = Get-Random -Minimum 1000 -Maximum 9999
$signupBody = @{
    email = "test$random@test.com"
    username = "testuser$random"
    password = "Test123"
    role = "recruiter"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/auth/signup" `
        -Method Post `
        -ContentType "application/json" `
        -Body $signupBody `
        -ErrorAction Stop
    
    if ($response.email) {
        Write-Host "✅ Signup OK" -ForegroundColor Green
        $testEmail = $response.email
    } else {
        Write-Host "❌ Signup FAILED" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Signup FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Login
Write-Host "🔐 Testing Login..." -ForegroundColor Yellow
$loginBody = @{
    email = "recruiter@test.com"
    password = "Test123!@#"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody `
        -ErrorAction Stop
    
    if ($response.access_token -and $response.access_token.StartsWith("eyJ")) {
        Write-Host "✅ Login OK" -ForegroundColor Green
        $token = $response.access_token
    } else {
        Write-Host "❌ Login FAILED - Token not received" -ForegroundColor Red
        $token = $null
    }
} catch {
    Write-Host "❌ Login FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Note: You may need to create a test user first" -ForegroundColor Yellow
    $token = $null
}

# Test 5: Protected Route
if ($token) {
    Write-Host "🔒 Testing Protected Route..." -ForegroundColor Yellow
    try {
        $headers = @{
            "Authorization" = "Bearer $token"
        }
        $response = Invoke-RestMethod -Uri "http://localhost:8000/user/me" `
            -Method Get `
            -Headers $headers `
            -ErrorAction Stop
        
        if ($response.email) {
            Write-Host "✅ Protected route OK" -ForegroundColor Green
        } else {
            Write-Host "❌ Protected route FAILED" -ForegroundColor Red
        }
    } catch {
        Write-Host "❌ Protected route FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "⏭️  Skipping Protected Route test (no token)" -ForegroundColor Yellow
}

# Test 6: Frontend
Write-Host "🎨 Testing Frontend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -ErrorAction Stop
    if ($response.Content -match "root" -or $response.StatusCode -eq 200) {
        Write-Host "✅ Frontend OK" -ForegroundColor Green
    } else {
        Write-Host "❌ Frontend FAILED" -ForegroundColor Red
    }
} catch {
    # Try Vite default port
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -ErrorAction Stop
        if ($response.Content -match "root" -or $response.StatusCode -eq 200) {
            Write-Host "✅ Frontend OK (on port 5173)" -ForegroundColor Green
        } else {
            Write-Host "❌ Frontend FAILED" -ForegroundColor Red
        }
    } catch {
        Write-Host "❌ Frontend FAILED - Server not running on port 3000 or 5173?" -ForegroundColor Red
    }
}

Write-Host "`n🏁 Test Complete!" -ForegroundColor Cyan

