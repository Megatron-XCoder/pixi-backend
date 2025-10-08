# 🐳 Pixisphere Backend - Docker Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the Pixisphere backend using Docker. The Docker setup includes the complete stack with MongoDB, admin interface, and automatic initialization.

## 📋 Prerequisites

- Docker Desktop installed and running
- Docker Compose (usually included with Docker Desktop)
- Git (for cloning the repository)
- 8GB RAM minimum for smooth operation

## 🚀 Quick Start

### 1. Start Docker Desktop
Ensure Docker Desktop is running on your system.

### 2. Clone and Deploy
```bash
# Clone the repository
git clone <your-repository-url>
cd backend-task

# Quick deployment (Windows)
docker-deploy.bat start

# Quick deployment (Linux/Mac)
chmod +x docker-deploy.sh
./docker-deploy.sh start
```

### 3. Access the Application
- **API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **MongoDB Admin**: http://localhost:8081 (username: admin, password: admin)

## 📁 Docker Files Overview

### Dockerfile
- **Base Image**: Node.js 18 Alpine (lightweight)
- **Security**: Non-root user execution
- **Health Checks**: Built-in container health monitoring
- **Multi-layer**: Optimized layer caching for faster builds

### docker-compose.yml
- **pixisphere-api**: Main backend service
- **mongodb**: Database with persistent storage
- **mongo-express**: Web-based database admin interface
- **Networks**: Isolated container communication
- **Volumes**: Data persistence across container restarts

### .dockerignore
Excludes unnecessary files from build context:
- node_modules
- logs
- .git
- documentation files
- test files

## 🛠️ Manual Docker Commands

### Build the Image
```bash
docker build -t pixisphere-backend:latest .
```

### Run the Container
```bash
# Basic run
docker run -p 3000:3000 pixisphere-backend:latest

# With environment variables
docker run -p 3000:3000 \
  -e NODE_ENV=production \
  -e MONGODB_URI=mongodb://localhost:27017/pixisphere \
  -e JWT_SECRET=your-secret-key \
  pixisphere-backend:latest
```

### Docker Compose Operations
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f pixisphere-api

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# Remove everything including volumes
docker-compose down -v
```

## 🔧 Environment Configuration

### .env File Setup
Copy `.env.example` to `.env` and configure:

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://mongodb:27017/pixisphere
JWT_SECRET=your-super-secret-jwt-key-change-in-production
MOCK_OTP=false
```

### Production Configuration
For production deployment:
1. Change JWT_SECRET to a secure random string
2. Set MOCK_OTP=false and configure real SMS/Email services
3. Use strong MongoDB credentials
4. Configure proper CORS origins
5. Set up SSL/TLS certificates

## 📊 Container Architecture

```
┌─────────────────────┐
│   Frontend/Client   │
└──────────┬──────────┘
           │ HTTP
           ▼
┌─────────────────────┐
│   pixisphere-api    │ ← Main API Container
│   (Node.js App)    │
└──────────┬──────────┘
           │ MongoDB Protocol
           ▼
┌─────────────────────┐
│     mongodb         │ ← Database Container
│  (Data Storage)     │
└─────────────────────┘
           ▲
           │ HTTP
┌─────────────────────┐
│   mongo-express     │ ← Admin Interface
│  (DB Management)    │
└─────────────────────┘
```

## 🔍 Monitoring & Debugging

### Health Checks
```bash
# Container health status
docker ps

# API health endpoint
curl http://localhost:3000/health

# View container logs
docker logs pixisphere-backend
```

### Common Issues & Solutions

1. **Port Already in Use**
   ```bash
   # Find process using port 3000
   netstat -ano | findstr :3000
   # Kill the process or change port in docker-compose.yml
   ```

2. **MongoDB Connection Issues**
   ```bash
   # Check MongoDB container status
   docker logs pixisphere-mongodb
   # Verify network connectivity
   docker network ls
   ```

3. **Permission Issues**
   ```bash
   # On Linux/Mac, fix permissions
   sudo chown -R $USER:$USER .
   ```

## 🚀 Production Deployment

### AWS/Cloud Deployment
```bash
# Build for production
docker build -t pixisphere-backend:prod .

# Tag for registry
docker tag pixisphere-backend:prod your-registry/pixisphere-backend:latest

# Push to registry
docker push your-registry/pixisphere-backend:latest
```

### Docker Swarm Deployment
```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml pixisphere
```

### Kubernetes Deployment
See `k8s/` directory for Kubernetes manifests (if available).

## 📈 Scaling

### Horizontal Scaling
```yaml
# In docker-compose.yml
services:
  pixisphere-api:
    deploy:
      replicas: 3
    ports:
      - "3000-3002:3000"
```

### Load Balancing
Add nginx or traefik for load balancing multiple API instances.

## 🔒 Security Best Practices

1. **Image Security**
   - Regular base image updates
   - Vulnerability scanning
   - Non-root user execution

2. **Network Security**
   - Isolated docker networks
   - Firewall configuration
   - TLS/SSL termination

3. **Data Security**
   - Encrypted volumes
   - Secure secrets management
   - Regular backups

## 📝 Maintenance

### Regular Tasks
```bash
# Update containers
docker-compose pull
docker-compose up -d

# Cleanup unused resources
docker system prune -a

# Backup database
docker exec pixisphere-mongodb mongodump --out /backup

# View resource usage
docker stats
```

### Log Management
```bash
# Rotate logs
docker-compose logs --tail=100 > logs/app-$(date +%Y%m%d).log

# Clear container logs
docker container prune
```

## 🆘 Support

For issues or questions:
1. Check container logs: `docker logs <container-name>`
2. Verify health endpoints: `curl http://localhost:3000/health`
3. Review environment configuration
4. Check Docker system resources: `docker system df`

---

**🎉 Your Pixisphere backend is now containerized and ready for deployment!**