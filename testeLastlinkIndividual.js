const axios = require('axios');

const WEBHOOK_URL = 'http://localhost:3000/webhook/lastlink';
const WEBHOOK_TOKEN = 'f75fe387d908497e882ae955c496e5c1';

const EMAIL_TESTE = 'rogermfsouza@gmail.com';
const NOME_TESTE = 'Roger Max';

async function enviarWebhook(payload, nomeTeste) {
  try {
    console.log(`Enviando: ${nomeTeste}`);
    console.log(`Evento: ${payload.Event}`);
    
    const response = await axios.post(WEBHOOK_URL, payload, {
      headers: {
        'Content-Type': 'application/json',
        'x-lastlink-token': WEBHOOK_TOKEN,
      },
      timeout: 10000
    });
    
    console.log(`Sucesso! Status: ${response.status}`);
    console.log('Resposta:', JSON.stringify(response.data, null, 2));
    
    return { success: true, response };
  } catch (error) {
    console.log(`Erro: ${nomeTeste}`);
    if (error.response) {
      console.log(`Status: ${error.response.status}`);
      console.log('Dados:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Erro:', error.message);
    }
    return { success: false, error };
  }
}

const pagamentoConfirmado = {
  "Id": "aec22c98-5e04-4156-9af7-a4ef6c0a8f2e",
  "IsTest": true,
  "Event": "Purchase_Order_Confirmed",
  "CreatedAt": "2024-08-19T13:14:02",
  "Data": {
    "Products": [
      {
        "Id": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2",
        "Name": "TheBossPagamentoUnico"
      }
    ],
    "Buyer": {
      "Id": "369cc2de-9426-44ae-b652-f78d62118c0b",
      "Email": EMAIL_TESTE,
      "Name": NOME_TESTE,
      "PhoneNumber": "+5500999999999",
      "Document": "999.999.999-99",
      "Address": {
        "ZipCode": "15056-131",
        "Street": "Rua Mariana Pereira Butinhon",
        "StreetNumber": "1",
        "Complement": "Complemento",
        "District": "Village Damha Rio Preto III",
        "City": "São Paulo",
        "State": "São Paulo"
      }
    },
    "Seller": {
      "Id": "e410241c-06f9-43f8-819d-8aa65f311ec8",
      "Email": "membro@lastlink.com"
    },
    "Commissions": [
      {
        "Value": 0.99,
        "Source": "MARKETPLACE"
      },
      {
        "Value": 15.25,
        "Source": "PRODUCER"
      },
      {
        "Value": 10.5,
        "Source": "COPRODUCER"
      },
      {
        "Value": 5.25,
        "Source": "AFFILIATE"
      }
    ],
    "Purchase": {
      "PaymentId": "0ec89590-d6e9-4933-a54c-fe61ac1db8f1",
      "Recurrency": 1,
      "PaymentDate": "2024-08-19T13:14:02.9100593Z",
      "OriginalPrice": {
        "Value": 97.0
      },
      "Price": {
        "Value": 97.0
      },
      "Payment": {
        "NumberOfInstallments": 1,
        "PaymentMethod": "credit_card"
      },
      "Affiliate": {
        "Id": "b2236ca8-327a-4979-92a2-e41265b2764f",
        "Email": "test.affiliate@mail.com"
      }
    },
    "Subscriptions": [
      {
        "Id": "aba91ea1-d082-4e59-afc9-7cadbf9aad3a",
        "ProductId": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2"
      }
    ],
    "Offer": {
      "Id": "08da2c73-7b51-4e47-8e1c-3a079926ecd4",
      "Name": "TheBossPagamentoUnico",
      "Url": "https://lastlink.com/p/CE49A5331"
    },
    "Utm": {
      "UtmSource": "instagram",
      "UtmMedium": "social",
      "UtmCampaign": "lancamento2024",
      "UtmTerm": "",
      "UtmContent": ""
    },
    "DeviceInfo": {
      "UserAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3",
      "ip": "3.212.6.212"
    }
  }
};

const assinaturaCancelada = {
  "Id": "2dba7f33-4c56-498b-84e4-22ed41d6d328",
  "IsTest": true,
  "Event": "Subscription_Canceled",
  "CreatedAt": "2024-08-19T13:14:03",
  "Data": {
    "Products": [
      {
        "Id": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2",
        "Name": "TheBossPagamentoUnico"
      }
    ],
    "Buyer": {
      "Id": "d86a0fd7-eb96-4508-b520-2494f139fdbe",
      "Email": EMAIL_TESTE,
      "Name": NOME_TESTE,
      "PhoneNumber": "+5500999999999",
      "Document": "999.999.999-99",
      "Address": {
        "ZipCode": "15056-131",
        "Street": "Rua Mariana Pereira Butinhon",
        "StreetNumber": "1",
        "Complement": "Complemento",
        "District": "Village Damha Rio Preto III",
        "City": "São Paulo",
        "State": "São Paulo"
      }
    },
    "Seller": {
      "Id": "e410241c-06f9-43f8-819d-8aa65f311ec8",
      "Email": "membro@lastlink.com"
    },
    "Commissions": [
      {
        "Value": 0.99,
        "Source": "MARKETPLACE"
      },
      {
        "Value": 15.25,
        "Source": "PRODUCER"
      },
      {
        "Value": 10.5,
        "Source": "COPRODUCER"
      },
      {
        "Value": 5.25,
        "Source": "AFFILIATE"
      }
    ],
    "Purchase": {
      "Recurrency": 1,
      "OriginalPrice": {
        "Value": 97.0
      },
      "Price": {
        "Value": 97.0
      },
      "Payment": {
        "NumberOfInstallments": 1,
        "PaymentMethod": "pix"
      },
      "Affiliate": {
        "Id": "7f10b864-b1a9-4b8c-abee-f6338a7a8999",
        "Email": "test.affiliate@mail.com"
      }
    },
    "Subscriptions": [
      {
        "Id": "3d191777-4269-4f7d-871b-9d84b317700c",
        "ProductId": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2",
        "CanceledDate": "2024-08-19T13:14:03.1570675Z",
        "CancellationReason": "Teste de cancelamento"
      }
    ],
    "Offer": {
      "Id": "08da2c73-7b51-4e47-8e1c-3a079926ecd4",
      "Name": "TheBossPagamentoUnico",
      "Url": "https://lastlink.com/p/CE49A5331"
    },
    "Utm": {
      "UtmSource": "utm_source",
      "UtmMedium": "utm_medium",
      "UtmCampaign": "utm_campaign",
      "UtmTerm": "utm_term",
      "UtmContent": "utm_content"
    },
    "DeviceInfo": {
      "UserAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3",
      "ip": "3.212.6.212"
    }
  }
};

const inicioAcesso = {
  "Id": "402f8d25-aa13-44c3-a185-d95ff515b420",
  "IsTest": true,
  "Event": "Product_access_started",
  "CreatedAt": "2024-08-19T13:14:03",
  "Data": {
    "Action": "Add",
    "Product": {
      "Id": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2",
      "Name": "TheBossPagamentoUnico"
    },
    "Buyer": {
      "Id": "9462abf8-97e3-47fc-93a9-4835e90d6324",
      "Email": EMAIL_TESTE,
      "Name": NOME_TESTE,
      "PhoneNumber": "+5500999999999",
      "Document": "999.999.999-99",
      "Address": {
        "ZipCode": "15056-131",
        "Street": "Rua Mariana Pereira Butinhon",
        "StreetNumber": "1",
        "Complement": "Complemento",
        "District": "Village Damha Rio Preto III",
        "City": "São Paulo",
        "State": "São Paulo"
      }
    },
    "Seller": {
      "Id": "e410241c-06f9-43f8-819d-8aa65f311ec8",
      "Email": "membro@lastlink.com"
    },
    "Subscription": {
      "Id": "72d3bfcd-bb5d-4430-852f-ff7a91608741",
      "ProductId": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2"
    }
  }
};

const fimAcesso = {
  "Id": "402f8d25-aa13-44c3-a185-d95ff515b420",
  "IsTest": true,
  "Event": "Product_access_ended",
  "CreatedAt": "2024-08-19T13:14:03",
  "Data": {
    "Action": "Remove",
    "Product": {
      "Id": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2",
      "Name": "TheBossPagamentoUnico"
    },
    "Buyer": {
      "Id": "9462abf8-97e3-47fc-93a9-4835e90d6324",
      "Email": EMAIL_TESTE,
      "Name": NOME_TESTE,
      "PhoneNumber": "+5500999999999",
      "Document": "999.999.999-99",
      "Address": {
        "ZipCode": "15056-131",
        "Street": "Rua Mariana Pereira Butinhon",
        "StreetNumber": "1",
        "Complement": "Complemento",
        "District": "Village Damha Rio Preto III",
        "City": "São Paulo",
        "State": "São Paulo"
      }
    },
    "Seller": {
      "Id": "e410241c-06f9-43f8-819d-8aa65f311ec8",
      "Email": "membro@lastlink.com"
    },
    "Subscription": {
      "Id": "72d3bfcd-bb5d-4430-852f-ff7a91608741",
      "ProductId": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2"
    }
  }
};

const pagamentoRecorrente = {
  "Id": "26e76dd4-3a2f-48d0-815f-0759bd4cf151",
  "IsTest": true,
  "Event": "Recurrent_Payment",
  "CreatedAt": "2024-08-19T13:14:03",
  "Data": {
    "Products": [
      {
        "Id": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2",
        "Name": "TheBossPagamentoUnico"
      }
    ],
    "Buyer": {
      "Id": "6fa99c29-b6b2-4786-8877-29ed728e56bd",
      "Email": EMAIL_TESTE,
      "Name": NOME_TESTE,
      "PhoneNumber": "+5500999999999",
      "Document": "999.999.999-99",
      "Address": {
        "ZipCode": "15056-131",
        "Street": "Rua Mariana Pereira Butinhon",
        "StreetNumber": "1",
        "Complement": "Complemento",
        "District": "Village Damha Rio Preto III",
        "City": "São Paulo",
        "State": "São Paulo"
      }
    },
    "Seller": {
      "Id": "e410241c-06f9-43f8-819d-8aa65f311ec8",
      "Email": "membro@lastlink.com"
    },
    "Commissions": [
      {
        "Value": 0.99,
        "Source": "MARKETPLACE"
      },
      {
        "Value": 15.25,
        "Source": "PRODUCER"
      },
      {
        "Value": 10.5,
        "Source": "COPRODUCER"
      },
      {
        "Value": 5.25,
        "Source": "AFFILIATE"
      }
    ],
    "Purchase": {
      "PaymentId": "9248b36e-9d12-4f58-bc08-185468ed212a",
      "Recurrency": 1,
      "PaymentDate": "2024-08-19T13:14:03.0497592Z",
      "OriginalPrice": {
        "Value": 97.0
      },
      "Price": {
        "Value": 97.0
      },
      "Payment": {
        "NumberOfInstallments": 1,
        "PaymentMethod": "credit_card"
      },
      "Affiliate": {
        "Id": "9d7dcb4d-60a2-49f9-b7b6-65450479084a",
        "Email": "test.affiliate@mail.com"
      }
    },
    "Subscriptions": [
      {
        "Id": "807baf52-155f-4413-8fc4-57eb3762187e",
        "ProductId": "ed4bf7d8-5928-4bd8-b87c-c752c74f9fc2"
      }
    ],
    "Offer": {
      "Id": "08da2c73-7b51-4e47-8e1c-3a079926ecd4",
      "Name": "TheBossPagamentoUnico",
      "Url": "https://lastlink.com/p/CE49A5331"
    }
  }
};

async function executarTeste() {
  const args = process.argv.slice(2);
  const evento = args[0];

  console.log('TESTE INDIVIDUAL - LASTLINK WEBHOOK');
  console.log('=====================================');
  console.log(`Usuario: ${EMAIL_TESTE} (${NOME_TESTE})`);
  console.log('=====================================');

  switch (evento) {
    case '1':
    case 'compra':
      await enviarWebhook(pagamentoConfirmado, 'Pagamento Confirmado');
      break;
    
    case '2':
    case 'cancelamento':
      await enviarWebhook(assinaturaCancelada, 'Assinatura Cancelada');
      break;
    
    case '3':
    case 'acesso-inicio':
      await enviarWebhook(inicioAcesso, 'Inicio de Acesso');
      break;
    
    case '4':
    case 'acesso-fim':
      await enviarWebhook(fimAcesso, 'Fim de Acesso');
      break;
    
    case '5':
    case 'recorrente':
      await enviarWebhook(pagamentoRecorrente, 'Pagamento Recorrente');
      break;
    
    default:
      console.log('Como usar:');
      console.log('node testeLastlinkIndividual.js [evento]');
      console.log('');
      console.log('Eventos disponiveis:');
      console.log('1 ou compra          - Pagamento Confirmado');
      console.log('2 ou cancelamento    - Assinatura Cancelada');
      console.log('3 ou acesso-inicio   - Inicio de Acesso');
      console.log('4 ou acesso-fim      - Fim de Acesso');
      console.log('5 ou recorrente      - Pagamento Recorrente');
      console.log('');
      console.log('Exemplos:');
      console.log('node testeLastlinkIndividual.js 1');
      console.log('node testeLastlinkIndividual.js compra');
      console.log('node testeLastlinkIndividual.js cancelamento');
  }
}

executarTeste().catch(console.error);
