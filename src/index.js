require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const webhookRoutes = require('./routes/webhookRoutes');
const registrationRoutes = require('./routes/registrationRoutes');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'hoodie-backend'
  });
});


app.use('/webhook', webhookRoutes);
app.use('/registration', registrationRoutes);


app.get('/', (req, res) => {
  res.json({
    message: 'Hoodie Backend - Integração Cakto e Lastlink',
    version: '1.0.0',
    endpoints: {
      webhook_cakto: '/webhook/cakto',
      webhook_lastlink: '/webhook/lastlink',
      logs: '/webhook/logs',
      registration: '/registration/manual',
      health: '/health'
    }
  });
});


app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Erro interno'
  });
});


app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada'
  });
});


if (process.env.NODE_ENV !== 'production' || process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Webhook Cakto: http://localhost:${PORT}/webhook/cakto`);
    console.log(`Webhook Lastlink: http://localhost:${PORT}/webhook/lastlink`);
    console.log(`Logs: http://localhost:${PORT}/webhook/logs`);
    console.log(`Health check: http://localhost:${PORT}/health`);
  });
}

module.exports = app;
