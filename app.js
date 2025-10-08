// app.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { authLimiter, generalLimiter } = require('./middlewares/rateLimiter');
const connectDB = require('./config/database');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
// app.use(generalLimiter); // Temporarily disabled for testing

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth')); // authLimiter temporarily disabled
app.use('/api/partner', require('./routes/partner'));
app.use('/api/inquiry', require('./routes/inquiry'));
app.use('/api/admin', require('./routes/admin'));

// Welcome endpoint
app.get('/', (req, res) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pixisphere API</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .container {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            max-width: 800px;
            box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .title {
            font-size: 3rem;
            font-weight: bold;
            margin-bottom: 10px;
            background: linear-gradient(45deg, #ffd700, #ffeb3b);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        .subtitle {
            font-size: 1.2rem;
            opacity: 0.9;
            margin-bottom: 20px;
        }
        
        .status {
            display: inline-block;
            background: #4caf50;
            padding: 8px 20px;
            border-radius: 25px;
            font-weight: bold;
            font-size: 0.9rem;
        }
        
        .section {
            margin: 25px 0;
        }
        
        .section-title {
            font-size: 1.3rem;
            margin-bottom: 15px;
            color: #ffd700;
        }
        
        .endpoints {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        
        .endpoint {
            background: rgba(255, 255, 255, 0.1);
            padding: 15px;
            border-radius: 10px;
            border-left: 4px solid #ffd700;
            transition: transform 0.3s ease;
        }
        
        .endpoint:hover {
            transform: translateY(-2px);
            background: rgba(255, 255, 255, 0.2);
        }
        
        .endpoint-path {
            font-family: 'Courier New', monospace;
            font-weight: bold;
            color: #ffd700;
        }
        
        .timestamp {
            text-align: center;
            opacity: 0.7;
            font-size: 0.9rem;
            margin-top: 30px;
        }
        
        .docs {
            background: rgba(255, 255, 255, 0.1);
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }
        
        .docs-item {
            margin: 10px 0;
            padding: 10px;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 5px;
        }
        
        .emoji {
            font-size: 1.5rem;
            margin-right: 10px;
        }
        
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.7; }
            100% { opacity: 1; }
        }
        
        .pulse {
            animation: pulse 2s infinite;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="title">🌟 Pixisphere API 🌟</h1>
            <p class="subtitle">AI-powered photography marketplace connecting clients with verified photographers across India</p>
            <div class="status pulse">✨ Server Running Smoothly ✨</div>
        </div>
        
        <div class="section">
            <h2 class="section-title">📍 Available Endpoints</h2>
            <div class="endpoints">
                <div class="endpoint">
                    <div class="endpoint-path">/health</div>
                    <div>Health check endpoint</div>
                </div>
                <div class="endpoint">
                    <div class="endpoint-path">/api/auth</div>
                    <div>Authentication & user management</div>
                </div>
                <div class="endpoint">
                    <div class="endpoint-path">/api/partner</div>
                    <div>Partner profile & portfolio management</div>
                </div>
                <div class="endpoint">
                    <div class="endpoint-path">/api/inquiry</div>
                    <div>Client inquiries & lead management</div>
                </div>
                <div class="endpoint">
                    <div class="endpoint-path">/api/admin</div>
                    <div>Admin dashboard & verification</div>
                </div>
            </div>
        </div>
        
        <div class="section">
            <h2 class="section-title">📚 Documentation & Testing</h2>
            <div class="docs">
                <div class="docs-item">
                    <span class="emoji">📖</span>
                    <strong>Complete API Documentation:</strong> Check README.md for detailed endpoint information
                </div>
                <div class="docs-item">
                    <span class="emoji">🧪</span>
                    <strong>Postman Collection:</strong> Import Pixisphere_API_Collection.postman_collection.json for easy testing
                </div>
                <div class="docs-item">
                    <span class="emoji">🔐</span>
                    <strong>Authentication:</strong> JWT-based auth with client, partner, and admin roles
                </div>
                <div class="docs-item">
                    <span class="emoji">🚀</span>
                    <strong>Version:</strong> 1.0.0
                </div>
            </div>
        </div>
        
        <div class="timestamp">
            Server started at: ${new Date().toISOString()}
        </div>
    </div>
</body>
</html>`;
  
  res.send(html);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ message: 'Server is running!', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

// Only connect to database and start server if not in test environment
if (process.env.NODE_ENV !== 'test') {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  }).catch(err => {
    console.error('Failed to start server:', err);
  });
}

module.exports = app;