#!/bin/bash

# Pixisphere Backend Docker Build and Deployment Script
# This script helps build and deploy the Pixisphere backend using Docker

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
    print_success "Docker is running"
}

# Function to build the Docker image
build_image() {
    print_status "Building Pixisphere backend Docker image..."
    
    # Build the image
    docker build -t pixisphere-backend:latest .
    
    if [ $? -eq 0 ]; then
        print_success "Docker image built successfully"
    else
        print_error "Failed to build Docker image"
        exit 1
    fi
}

# Function to run with Docker Compose
run_compose() {
    print_status "Starting Pixisphere backend with Docker Compose..."
    
    # Check if .env file exists, if not create from template
    if [ ! -f .env ]; then
        print_warning ".env file not found. Creating from template..."
        cp .env.example .env
        print_warning "Please edit .env file with your configuration before running in production"
    fi
    
    # Start services
    docker-compose up -d
    
    if [ $? -eq 0 ]; then
        print_success "Services started successfully"
        print_status "Backend API: http://localhost:3000"
        print_status "MongoDB Admin: http://localhost:8081 (admin/admin)"
        print_status "Health Check: http://localhost:3000/health"
    else
        print_error "Failed to start services"
        exit 1
    fi
}

# Function to stop services
stop_compose() {
    print_status "Stopping Pixisphere services..."
    docker-compose down
    print_success "Services stopped"
}

# Function to view logs
view_logs() {
    print_status "Viewing logs for Pixisphere backend..."
    docker-compose logs -f pixisphere-api
}

# Function to run tests
run_tests() {
    print_status "Running API tests..."
    
    # Wait for services to be ready
    print_status "Waiting for services to start..."
    sleep 10
    
    # Run tests
    docker-compose exec pixisphere-api npm test
}

# Function to clean up
cleanup() {
    print_status "Cleaning up Docker resources..."
    docker-compose down -v
    docker image rm pixisphere-backend:latest 2>/dev/null || true
    print_success "Cleanup completed"
}

# Main script logic
case "$1" in
    build)
        check_docker
        build_image
        ;;
    start)
        check_docker
        build_image
        run_compose
        ;;
    stop)
        stop_compose
        ;;
    restart)
        stop_compose
        sleep 2
        run_compose
        ;;
    logs)
        view_logs
        ;;
    test)
        run_tests
        ;;
    cleanup)
        cleanup
        ;;
    *)
        echo "Pixisphere Backend Docker Management Script"
        echo ""
        echo "Usage: $0 {build|start|stop|restart|logs|test|cleanup}"
        echo ""
        echo "Commands:"
        echo "  build    - Build the Docker image"
        echo "  start    - Build and start all services"
        echo "  stop     - Stop all services"
        echo "  restart  - Restart all services"
        echo "  logs     - View backend logs"
        echo "  test     - Run API tests"
        echo "  cleanup  - Stop services and remove containers/images"
        echo ""
        echo "Examples:"
        echo "  $0 start     # Start the complete stack"
        echo "  $0 logs      # View real-time logs"
        echo "  $0 test      # Run API tests"
        echo "  $0 cleanup   # Clean everything"
        exit 1
        ;;
esac