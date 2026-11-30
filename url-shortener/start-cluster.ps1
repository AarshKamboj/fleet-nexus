$dir = "D:\Projects\5th Sem Project\url-shortener"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$dir'; `$env:PORT=3001; node server.js"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$dir'; `$env:PORT=3002; node server.js"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$dir'; `$env:PORT=3003; node server.js"

Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$dir'; node balancer.js"