// config/jwt.js
  const jwt = require('jsonwebtoken');

  const generateToken = (payload) => {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable is not set');
    }

    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });
  };

  const verifyToken = (token) => {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable is not set');
    }

    return jwt.verify(token, process.env.JWT_SECRET);
  };

  module.exports = { generateToken, verifyToken };