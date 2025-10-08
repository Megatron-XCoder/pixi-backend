// middlewares/auth.js
          const jwt = require('jsonwebtoken');
          const User = require('../models/User');
          const { verifyToken } = require('../config/jwt');

          const authenticate = async (req, res, next) => {
            try {
              // Get token from header
              const authHeader = req.header('Authorization');

              if (!authHeader) {
                return res.status(401).json({
                  error: 'Access denied. No token provided.'
                });
              }

              if (!authHeader.startsWith('Bearer ')) {
                return res.status(401).json({
                  error: 'Access denied. Invalid token format. Use: Bearer <token>'
                });
              }

              const token = authHeader.replace('Bearer ', '');

              if (!token) {
                return res.status(401).json({
                  error: 'Access denied. No token provided.'
                });
              }

              // Verify token
              const decoded = verifyToken(token);
              console.log('Decoded token:', decoded); // Debug log

              // Find user
              const user = await User.findById(decoded.userId);
              console.log('Found user:', user ? user.email : 'No user found'); // Debug log

              if (!user) {
                console.log('User lookup failed for ID:', decoded.userId); // Debug log
                return res.status(401).json({
                  error: 'Invalid token. User not found.'
                });
              }

              req.user = user;
              next();
            } catch (error) {
              console.error('Auth middleware error:', error.message);

              if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({ error: 'Invalid token format.' });
              }
              if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ error: 'Token expired.' });
              }

              res.status(401).json({ error: 'Invalid token.' });
            }
          };

          const authorize = (...roles) => {
            return (req, res, next) => {
              if (!req.user) {
                return res.status(401).json({
                  error: 'Authentication required.'
                });
              }

              if (!roles.includes(req.user.role)) {
                return res.status(403).json({
                  error: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`
                });
              }
              next();
            };
          };

          const requireOTPVerification = (req, res, next) => {
            if (!req.user) {
              return res.status(401).json({
                error: 'Authentication required.'
              });
            }

            if (!req.user.otpVerified) {
              return res.status(403).json({
                error: 'Account verification required. Please verify your account with OTP.',
                requiresOTPVerification: true,
                userId: req.user._id
              });
            }

            next();
          };

          const requireAdminOTPVerification = (req, res, next) => {
            if (!req.user) {
              return res.status(401).json({
                error: 'Authentication required.'
              });
            }

            if (req.user.role === 'admin' && !req.user.otpVerified) {
              return res.status(403).json({
                error: 'Admin account verification required. Please verify with OTP for security.',
                requiresOTPVerification: true,
                userId: req.user._id
              });
            }

            next();
          };

          module.exports = { authenticate, authorize, requireOTPVerification, requireAdminOTPVerification };