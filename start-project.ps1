$root = "D:\Projects\5th Sem Project"

# 1. Auto-detect JDK for JAVA_HOME
$jdk = Get-ChildItem -Path "C:\Program Files\Java", "C:\Program Files\Eclipse Adoptium", "C:\Program Files\Microsoft", "C:\Program Files", "C:\Program Files (x86)", "$env:USERPROFILE\.vscode", "$env:USERPROFILE\.jdk", "$env:LOCALAPPDATA\Programs" -Filter "javac.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $jdk) {
    Write-Host "ERROR: JDK (javac.exe) not found. Please install JDK 17 or 21." -ForegroundColor Red
    exit
}
$javaHome = Split-Path (Split-Path $jdk.FullName)
Write-Host "Using JAVA_HOME: $javaHome" -ForegroundColor Green

# 2. Auto-locate mvn.cmd inside apache-maven-3.9.6
$mvn = Get-ChildItem -Path "$root\apache-maven-3.9.6" -Filter "mvn.cmd" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $mvn) {
    Write-Host "ERROR: mvn.cmd not found inside $root\apache-maven-3.9.6" -ForegroundColor Red
    exit
}

# 3. Launch Spring Boot ERP (Port 8080)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\ev-erp-service'; `$env:JAVA_HOME='$javaHome'; & '$($mvn.FullName)' spring-boot:run"

# 4. Launch Node.js Telemetry Service (Port 5000)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\ev-telemetry-service'; node server.js"

# 5. Launch React Dashboard (Port 5173)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\ev-fleet-dashboard'; npm run dev"

# 6. Wait 5 seconds, then start the IoT Simulator
Start-Sleep -Seconds 5
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\ev-telemetry-service'; node simulator.js"
