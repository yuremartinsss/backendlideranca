const verifyLastlinkWebhook = (req, res, next) => {
  // Verificar se o corpo da requisição contém os campos necessários
  const { Id, Event, Data } = req.body;
  
  if (!Id || !Event || !Data) {
    return res.status(400).json({ error: 'Formato de webhook inválido' });
  }

  // Verificar o token de autenticação da Lastlink
  const webhookToken = req.headers['x-lastlink-token'] || req.headers['authorization']?.replace('Bearer ', '');
  const expectedToken = process.env.LASTLINK_WEBHOOK_TOKEN || 'f75fe387d908497e882ae955c496e5c1';
  
  if (!webhookToken || webhookToken !== expectedToken) {
    return res.status(401).json({ error: 'Token de webhook inválido' });
  }

  next();
};

module.exports = { verifyLastlinkWebhook };
