const crypto = require('crypto');

const verifyCaktoWebhook = (req, res, next) => {
  const signature = req.headers['x-cakto-signature'];
  
  if (!signature) {
    return res.status(401).json({ error: 'Missing webhook signature' });
  }
  
  
  const webhookSecret = req.body.secret;
  
  if (!webhookSecret) {
    return res.status(401).json({ error: 'Missing webhook secret in payload' });
  }

  const payload = JSON.stringify(req.body);
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(payload)
    .digest('hex');

  const providedSignature = signature.replace('sha256=', '');

  if (!crypto.timingSafeEqual(
    Buffer.from(expectedSignature, 'hex'),
    Buffer.from(providedSignature, 'hex')
  )) {
    return res.status(401).json({ error: 'Invalid webhook signature' });
  }

  next();
};

module.exports = { verifyCaktoWebhook };
