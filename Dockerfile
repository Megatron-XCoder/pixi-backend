# Use the official Node.js 18 LTS image as base
FROM node:18-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy the rest of the application code
COPY . .

# Create a non-root user to run the application
RUN addgroup -g 1001 -S nodejs
RUN adduser -S pixisphere -u 1001

# Change ownership of the app directory to the nodejs user
RUN chown -R pixisphere:nodejs /app
USER pixisphere

# Expose the port the app runs on
EXPOSE 3000

# Define environment variables with default values
ENV NODE_ENV=production
ENV PORT=3000
ENV MONGODB_URI=mongodb://localhost:27017/pixisphere
ENV JWT_SECRET=your-super-secret-jwt-key-please-change-in-production
ENV MOCK_OTP=false

# Health check to ensure the container is healthy
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "const http = require('http'); \
    const options = { host: 'localhost', port: process.env.PORT || 3000, path: '/health', timeout: 2000 }; \
    const req = http.request(options, (res) => { \
      if (res.statusCode === 200) { process.exit(0); } else { process.exit(1); } \
    }); \
    req.on('error', () => process.exit(1)); \
    req.end();"

# Start the application
CMD ["npm", "start"]