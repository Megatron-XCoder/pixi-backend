@echo off
REM Pixisphere Backend Docker Build and Deployment Script for Windows
REM This script helps build and deploy the Pixisphere backend using Docker

setlocal enabledelayedexpansion

REM Function to check if Docker is running
:check_docker
echo [INFO] Checking Docker status...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running. Please start Docker and try again.
    exit /b 1
)
echo [SUCCESS] Docker is running
goto :eof

REM Function to build the Docker image
:build_image
echo [INFO] Building Pixisphere backend Docker image...
docker build -t pixisphere-backend:latest .
if %errorlevel% eq 0 (
    echo [SUCCESS] Docker image built successfully
) else (
    echo [ERROR] Failed to build Docker image
    exit /b 1
)
goto :eof

REM Function to run with Docker Compose
:run_compose
echo [INFO] Starting Pixisphere backend with Docker Compose...

REM Check if .env file exists, if not create from template
if not exist .env (
    echo [WARNING] .env file not found. Creating from template...
    copy .env.example .env >nul
    echo [WARNING] Please edit .env file with your configuration before running in production
)

REM Start services
docker-compose up -d
if %errorlevel% eq 0 (
    echo [SUCCESS] Services started successfully
    echo [INFO] Backend API: http://localhost:3000
    echo [INFO] MongoDB Admin: http://localhost:8081 (admin/admin)
    echo [INFO] Health Check: http://localhost:3000/health
) else (
    echo [ERROR] Failed to start services
    exit /b 1
)
goto :eof

REM Function to stop services
:stop_compose
echo [INFO] Stopping Pixisphere services...
docker-compose down
echo [SUCCESS] Services stopped
goto :eof

REM Function to view logs
:view_logs
echo [INFO] Viewing logs for Pixisphere backend...
docker-compose logs -f pixisphere-api
goto :eof

REM Function to run tests
:run_tests
echo [INFO] Running API tests...
echo [INFO] Waiting for services to start...
timeout /t 10 /nobreak >nul
docker-compose exec pixisphere-api npm test
goto :eof

REM Function to clean up
:cleanup
echo [INFO] Cleaning up Docker resources...
docker-compose down -v
docker image rm pixisphere-backend:latest 2>nul
echo [SUCCESS] Cleanup completed
goto :eof

REM Main script logic
if "%1"=="build" (
    call :check_docker
    call :build_image
) else if "%1"=="start" (
    call :check_docker
    call :build_image
    call :run_compose
) else if "%1"=="stop" (
    call :stop_compose
) else if "%1"=="restart" (
    call :stop_compose
    timeout /t 2 /nobreak >nul
    call :run_compose
) else if "%1"=="logs" (
    call :view_logs
) else if "%1"=="test" (
    call :run_tests
) else if "%1"=="cleanup" (
    call :cleanup
) else (
    echo Pixisphere Backend Docker Management Script
    echo.
    echo Usage: %0 {build^|start^|stop^|restart^|logs^|test^|cleanup}
    echo.
    echo Commands:
    echo   build    - Build the Docker image
    echo   start    - Build and start all services
    echo   stop     - Stop all services
    echo   restart  - Restart all services
    echo   logs     - View backend logs
    echo   test     - Run API tests
    echo   cleanup  - Stop services and remove containers/images
    echo.
    echo Examples:
    echo   %0 start     # Start the complete stack
    echo   %0 logs      # View real-time logs
    echo   %0 test      # Run API tests
    echo   %0 cleanup   # Clean everything
    exit /b 1
)