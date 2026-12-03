// const express = require('express');
// const router = express.Router();
// const ctrl = require('../controllers/appController');
// const { requireAuth, requireAdmin } = require('../middleware/auth');

// router.get('/health', ctrl.health);
// router.post('/auth/login', ctrl.login);

// router.get('/products', ctrl.getProducts);
// router.post('/products', requireAuth, requireAdmin, ctrl.createProduct);

// router.get('/scan/:code', ctrl.scanCode);
// router.post('/scan/:code/cut', ctrl.cutRoll);

// router.post('/enquiries', ctrl.createEnquiry);
// router.get('/enquiries', requireAuth, ctrl.getEnquiries);

// router.get('/dashboard/summary', requireAuth, ctrl.getSummary);

// module.exports = router;


const express = require('express');
const router = express.Router();

const ctrl = require('../controllers/appController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Health
router.get('/health', ctrl.health);

// Authentication (kept for other protected features)
router.post('/auth/login', ctrl.login);

// Products
router.get('/products', ctrl.getProducts);
router.post('/products', requireAuth, requireAdmin, ctrl.createProduct);

// Scanner
router.get('/scan/:code', ctrl.scanCode);
router.post('/scan/:code/cut', ctrl.cutRoll);

// Customer enquiries
router.post('/enquiries', ctrl.createEnquiry);

// Admin enquiries - NO LOGIN REQUIRED
router.get('/enquiries', ctrl.getEnquiries);

// Dashboard
router.get('/dashboard/summary', requireAuth, ctrl.getSummary);

module.exports = router;
