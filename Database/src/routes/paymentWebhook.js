const express = require('express');
const router = express.Router();
const paymentWebhookController = require('../controllers/paymentWebhookController');

// Stripe requires raw body for signature verification
router.post('/webhook', express.raw({ type: 'application/json' }), paymentWebhookController.handleWebhook);

module.exports = router;
