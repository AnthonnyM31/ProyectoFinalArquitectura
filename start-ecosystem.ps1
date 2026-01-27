$host.ui.RawUI.WindowTitle = "Launcher Sistema EDA"

Write-Host "🚀 Iniciando Ecosistema EDA..." -ForegroundColor Green

# 0. Iniciar Infraestructura (RabbitMQ + Redis)
Write-Host "🐳 Levantando contenedores Docker..." -ForegroundColor Yellow
docker-compose up -d
Start-Sleep -Seconds 5

# Iniciar Notification Core
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd notification-service; npm start"
Start-Sleep -Seconds 2

# Iniciar API Gateway
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd api-gateway; npm start"
Start-Sleep -Seconds 2

# Iniciar Apps Clientes
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd mobile-app; npm start"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd web-app; npm start"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd operator-app; npm start"

Write-Host "✅ Todos los servicios han sido lanzados en ventanas separadas." -ForegroundColor Cyan
Write-Host "   - API Gateway: http://localhost:3000"
Write-Host "   - Notification Service: http://localhost:3001"
Write-Host "   - Mobile App: http://localhost:4001"
Write-Host "   - Web App: http://localhost:4002"
Write-Host "   - Operator App: http://localhost:4003"
