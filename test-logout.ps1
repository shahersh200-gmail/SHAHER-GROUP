# Test script for logout functionality
Write-Host "Testing ROEIA Logout Functionality" -ForegroundColor Green

# Test if server is running
$serverRunning = Test-NetConnection -ComputerName localhost -Port 3000 -InformationLevel Quiet
if ($serverRunning) {
    Write-Host "✅ Server is running on port 3000" -ForegroundColor Green
    
    # Test logout endpoint
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/logout" -Method POST -TimeoutSec 10
        Write-Host "✅ Logout endpoint is accessible (Status: $($response.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Logout endpoint test: $($_.Exception.Message)" -ForegroundColor Yellow
    }
    
    # Test main page
    try {
        $mainPage = Invoke-WebRequest -Uri "http://localhost:3000" -Method GET -TimeoutSec 10
        Write-Host "✅ Main page is accessible (Status: $($mainPage.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "❌ Main page test failed: $($_.Exception.Message)" -ForegroundColor Red
    }
    
} else {
    Write-Host "❌ Server is not running on port 3000" -ForegroundColor Red
    Write-Host "Please start the server with: npm run dev" -ForegroundColor Yellow
}

Write-Host "`n🔗 Application URL: http://localhost:3000" -ForegroundColor Cyan
Write-Host "📱 Test login credentials:" -ForegroundColor Cyan
Write-Host "   Phone: 01234567890" -ForegroundColor White
Write-Host "   Password: 123456" -ForegroundColor White