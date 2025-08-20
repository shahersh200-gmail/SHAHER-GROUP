# اختبار API endpoints
Write-Host "Testing API endpoints..." -ForegroundColor Green

$baseUrl = "http://localhost:3000/api"

# اختبار تسجيل الدخول
Write-Host "`n1. Testing login..." -ForegroundColor Yellow
try {
    $loginBody = @{
        phoneNumber = "01234567890"
        password = "123456"
    } | ConvertTo-Json
    
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/login" -Method POST -Body $loginBody -ContentType "application/json" -SessionVariable session
    Write-Host "Login successful" -ForegroundColor Green
    Write-Host "User: $($loginResponse.user.fullName)" -ForegroundColor Cyan
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

# اختبار التسجيل الجديد
Write-Host "`n2. Testing registration..." -ForegroundColor Yellow
try {
    $registerBody = @{
        fullName = "Sara Mohamed"
        phoneNumber = "01222222222"
        password = "123456"
        address = "Mansoura, Egypt"
    } | ConvertTo-Json
    
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/register" -Method POST -Body $registerBody -ContentType "application/json"
    Write-Host "Registration successful" -ForegroundColor Green
    Write-Host "New user: $($registerResponse.user.fullName)" -ForegroundColor Cyan
} catch {
    Write-Host "Registration failed: $($_.Exception.Message)" -ForegroundColor Red
}

# اختبار قائمة الكتب
Write-Host "`n3. Testing books list..." -ForegroundColor Yellow
try {
    $booksResponse = Invoke-RestMethod -Uri "$baseUrl/books" -Method GET
    Write-Host "Books list retrieved successfully" -ForegroundColor Green
    Write-Host "Number of books: $($booksResponse.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "Failed to retrieve books: $($_.Exception.Message)" -ForegroundColor Red
}

# اختبار فئات الكتب
Write-Host "`n4. Testing categories..." -ForegroundColor Yellow
try {
    $categoriesResponse = Invoke-RestMethod -Uri "$baseUrl/categories" -Method GET
    Write-Host "Categories retrieved successfully" -ForegroundColor Green
    Write-Host "Number of categories: $($categoriesResponse.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "Failed to retrieve categories: $($_.Exception.Message)" -ForegroundColor Red
}

# اختبار كتاب محدد
Write-Host "`n5. Testing specific book..." -ForegroundColor Yellow
try {
    $bookResponse = Invoke-RestMethod -Uri "$baseUrl/books/1" -Method GET
    Write-Host "Book details retrieved successfully" -ForegroundColor Green
    Write-Host "Book: $($bookResponse.title)" -ForegroundColor Cyan
} catch {
    Write-Host "Failed to retrieve book details: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nAPI endpoints testing completed!" -ForegroundColor Green