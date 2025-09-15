const crypto = require('crypto');
const https = require('https');
const http = require('http');

// Configurações (aqui não precisa mudar nada)
const WEBHOOK_URL = 'http://localhost:3000/webhook/cakto';
const SECRET = '8402b43f-c839-4090-bbd1-186725d185c7';

// CARA AQUI TU VAI COLOCAR TEUS DADOS DE ACORDO COM A CONTA CRIADA

// TU VAI TROCAR O EVENTO DE ACORDO COM O QUE VOCÊ QUER TESTAR
// AI VC TROCA O NOME, EMAIL E TAMBEM VAI TROCAR O STATUS DO PAGAMENTO
// https://burly-level-c93.notion.site/Webhooks-pt-br-13c5b1d7878780d792f0fcda3411955c

const payload = {
  "secret": "8402b43f-c839-4090-bbd1-186725d185c7",
  "event": "purchase_approved",
  "data": {
    "id": "1f1c81d2-088a-412d-8bb7-3d5269d64f58",
    "refId": "6HngVo6",
    "customer": {
      "name": "S32ilva Roger",
      "birthDate": null,
      "email": "teste22.brogermax@exemplo.com",
      "phone": "11999999999",
      "docNumber": "12345678901"
    },
    "affiliate": "",
    "offer": {
      "id": "jbwjmis",
      "name": "Subscription [Stg]",
      "price": 5
    },
    "offer_type": "main",
    "product": {
      "name": "Subscription [Stg]",
      "id": "f947c21c-d8f0-41a1-a0a6-fede9f27b3b7",
      "short_id": "6dRMZ6z",
      "supportEmail": "teste@teste.com",
      "type": "subscription",
      "invoiceDescription": ""
    },
    "parent_order": "PEtfqq3",
    "subscription": {
      "id": "d464132a-fcfa-4693-a6aa-a99483f06740",
      "status": "active",
      "current_period": 8,
      "recurrence_period": 2,
      "quantity_recurrences": -1,
      "trial_days": 0,
      "max_retries": 2,
      "amount": "5.00",
      "retry_interval": 2,
      "paid_payments_quantity": 8,
      "parent_order": "6a7377f9-da5d-47a8-ba43-dd6c80e46059",
      "paymentMethod": "credit_card",
      "customer": {
        "name": "S32ilva Roger",
        "email": "teste22.brogermax@exemplo.com",
        "phone": "11999999999",
        "birthDate": null,
        "docNumber": "12345678901",
        "docType": "cpf"
      },
      "product": "f947c21c-d8f0-41a1-a0a6-fede9f27b3b7",
      "offer": "jbwjmis",
      "orders": [
        "76c21519-3df3-400d-9c53-3be638a33998",
        "70b81b3f-536c-4ac7-a37a-309602bf2f85",
        "b7d16391-703d-4ebb-9ea8-79171ace8275",
        "196565bf-cebd-483e-816a-ef6c70fd091a",
        "1e8a2c5e-bd90-43fe-a6a8-2297ca413803",
        "2d732302-985a-426f-b4f7-8a0798123530",
        "1f1c81d2-088a-412d-8bb7-3d5269d64f58",
        "5b0d0c6d-b31e-43c5-9d4b-471c8cfb608c",
        "6a7377f9-da5d-47a8-ba43-dd6c80e46059"
      ],
      "next_payment_date": "2025-04-08T14:43:39.724743-03:00",
      "createdAt": "2025-04-08T14:41:42.247628-03:00",
      "updatedAt": "2025-04-08T14:41:42.247138-03:00",
      "canceledAt": null
    },
    "subscription_period": 2,
    "checkoutUrl": null,
    "status": "paid",
    "baseAmount": 5,
    "discount": null,
    "amount": 5,
    "commissions": [
      {
        "user": "tulio.ax@hotmail.com",
        "totalAmount": 2.36,
        "percentage": 100,
        "type": "producer"
      }
    ],
    "fees": 2.64,
    "couponCode": null,
    "reason": null,
    "refund_reason": null,
    "paymentMethod": "credit_card",
    "paymentMethodName": "Cartão de Crédito",
    "installments": 1,
    "utm_source": null,
    "utm_medium": null,
    "utm_campaign": null,
    "utm_term": null,
    "utm_content": null,
    "sck": null,
    "fbc": null,
    "fbp": null,
    "paidAt": "2025-04-08T14:43:43.575271-03:00",
    "createdAt": "2025-04-08T14:43:43.022292-03:00",
    "refundedAt": null,
    "chargedbackAt": null,
    "card": {
      "holderName": "S32ilva Roger",
      "lastDigits": "4242",
      "brand": null
    }
  }
};


function generateSignature(payload, secret) {
  const payloadString = JSON.stringify(payload);
  return crypto
    .createHmac('sha256', secret)
    .update(payloadString)
    .digest('hex');
}


function sendWebhook() {
  const payloadString = JSON.stringify(payload);
  const signature = generateSignature(payload, SECRET);
  
  console.log('Enviando webhook de teste...');
  console.log('URL:', WEBHOOK_URL);
  console.log('Secret:', SECRET);
  console.log('Event:', payload.event);
  console.log('Signature:', signature);
  console.log('---');
  
  const url = new URL(WEBHOOK_URL);
  const isHttps = url.protocol === 'https:';
  const httpModule = isHttps ? https : http;
  
  const options = {
    hostname: url.hostname,
    port: url.port || (isHttps ? 443 : 80),
    path: url.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payloadString),
      'x-cakto-signature': `sha256=${signature}`,
      'User-Agent': 'TesteWebhook/1.0'
    }
  };
  
  const req = httpModule.request(options, (res) => {
    console.log(`Status: ${res.statusCode} ${res.statusMessage}`);
    console.log('Headers:', res.headers);
    console.log('---');
    
    let responseData = '';
    
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      console.log('Resposta do servidor:');
      try {
        const jsonResponse = JSON.parse(responseData);
        console.log(JSON.stringify(jsonResponse, null, 2));
      } catch (e) {
        console.log(responseData);
      }
      
      if (res.statusCode >= 200 && res.statusCode < 300) {
        console.log('Webhook enviado com sucesso!');
      } else {
        console.log('Erro ao enviar webhook');
      }
    });
  });
  

  // CASO DER ERRO, ESSA PARTE VAI APEAR
  req.on('error', (error) => {
    console.error('Erro na requisição:', error.message);
    console.log('');
    console.log('Dicas:');
    console.log('1. Certifique-se de que o servidor está rodando (npm start)');
    console.log('2. Verifique se a porta 3000 está disponível');
    console.log('3. Verifique se o endpoint /webhook/cakto está acessível');
  });
  
  req.write(payloadString);
  req.end();
}


// Função principal (aqui não precisa mudar nada)
function main() {
  console.log('Teste de Webhook - Hoodie Backend');
  console.log('=====================================');
  console.log('');
  
  const healthUrl = 'http://localhost:3000/health';
  const url = new URL(healthUrl);
  const isHttps = url.protocol === 'https:';
  const httpModule = isHttps ? https : http;
  
  const healthOptions = {
    hostname: url.hostname,
    port: url.port || (isHttps ? 443 : 80),
    path: url.pathname,
    method: 'GET'
  };
  
  console.log('Verificando se o servidor está rodando...');
  
  const healthReq = httpModule.request(healthOptions, (res) => {
    if (res.statusCode === 200) {
      console.log('Servidor está rodando!');
      console.log('');
      
      sendWebhook();
      
    } else {
      console.log('Servidor não está respondendo corretamente');
      console.log('Execute: npm start');
    }
  });
  
  healthReq.on('error', (error) => {
    console.log('Servidor não está rodando!');
    console.log('Execute: npm start');
    console.log('');
    console.log('Para rodar o teste:');
    console.log('1. Abra um terminal na pasta hoodie-backend');
    console.log('2. Execute: npm start');
    console.log('3. Em outro terminal, execute: node testeWebhook.js');
  });
  
  healthReq.end();
}

// PARA EXECUTAR O TESTE, BASTA RODAR O COMANDO: node testeWebhook.js
main();
