const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');
const { verifyCaktoWebhook } = require('../middleware/webhookAuth');
const { verifyLastlinkWebhook } = require('../middleware/lastlinkWebhookAuth');


router.post('/cakto', verifyCaktoWebhook, webhookController.handleWebhook);

// Novo endpoint para webhooks da Lastlink
router.post('/lastlink', verifyLastlinkWebhook, webhookController.handleLastlinkWebhook);


router.get('/logs', webhookController.getWebhookLogs);


router.get('/user/:userId/access-status', webhookController.getUserAccessStatus);

module.exports = router;
