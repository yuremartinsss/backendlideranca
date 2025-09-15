const BACKEND_URL = 'http://localhost:3000'

async function testarRegistroManual() {
  console.log('🎯 Teste de Registro Manual - Hoodie Backend')
  console.log('=============================================\n')

  // CARA AQUI TU VAI COLOCAR TEUS DADOS
  const testData = {
    userData: {
      email: 'teste22.brogermax@exemplo.com',
      nome: 'S32ilva Roger',
      telefone: '11999999999',
      password: 'senha123456'
    }
  }

  try {
    console.log('Enviando dados de registro manual...')
    console.log('Usuário:', testData.userData.nome)
    console.log('Email:', testData.userData.email)
    console.log('Telefone:', testData.userData.telefone)
    console.log('---')

    const response = await fetch(`${BACKEND_URL}/registration/manual`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    })

    const result = await response.json()

    console.log('Status:', response.status, response.statusText)
    console.log('Headers:', Object.fromEntries(response.headers.entries()))
    console.log('---')
    console.log('Resposta do servidor:')
    console.log(JSON.stringify(result, null, 2))

    if (result.success) {
      console.log('\nRegistro manual realizado com sucesso!')
      console.log('Dados criados:')
      console.log('  - Profile ID:', result.data.profile.id)
      console.log('  - Permissions ID:', result.data.permissions.id)
      console.log('  - Subscription ID:', result.data.subscription.id)
    } else {
      console.log('\nErro no registro manual:', result.message)
    }

  } catch (error) {
    console.error('Erro na requisição:', error.message)
  }
}

// PARA EXECUTAR O TESTE, BASTA RODAR O COMANDO: node testeRegistroManual.js
testarRegistroManual()
