const express = require('express');
const router = express.Router();

// GET home page
router.get('/', function(req, res, next) {
  res.json({
    success: true,
    message: 'Bienvenido a NodePop API',
    version: '1.0.0',
    endpoints: {
      products: '/api/products',
      users: '/users'
    }
  });
});

// GET health check
router.get('/health', function(req, res, next) {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
