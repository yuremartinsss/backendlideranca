const { Resend } = require('resend');

class EmailService {
  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
    this.fromEmail = 'noreply@liderancaclub.com.br';
  }

  async sendWelcomeEmail(userEmail, userName, password) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: [userEmail],
        subject: '🎉 Bem-vindo ao Liderança Club! Suas credenciais de acesso',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Bem-vindo ao Liderança Club</title>
            <style>
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
              }
              .container {
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.1);
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
              }
              .logo {
                font-size: 28px;
                font-weight: bold;
                color: #2c3e50;
                margin-bottom: 10px;
              }
              .welcome-title {
                color: #27ae60;
                font-size: 24px;
                margin-bottom: 20px;
              }
              .credentials-box {
                background: #f8f9fa;
                border: 2px solid #e9ecef;
                border-radius: 8px;
                padding: 20px;
                margin: 20px 0;
              }
              .credential-item {
                margin: 10px 0;
                font-size: 16px;
              }
              .credential-label {
                font-weight: bold;
                color: #495057;
              }
              .credential-value {
                color: #007bff;
                font-family: monospace;
                background: white;
                padding: 5px 10px;
                border-radius: 4px;
                border: 1px solid #dee2e6;
                display: inline-block;
                margin-left: 10px;
              }
              .warning {
                background: #fff3cd;
                border: 1px solid #ffeaa7;
                color: #856404;
                padding: 15px;
                border-radius: 5px;
                margin: 20px 0;
              }
              .cta-button {
                display: inline-block;
                background: #007bff;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                font-weight: bold;
                margin: 20px 0;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                color: #6c757d;
                font-size: 14px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="logo">🏆 Liderança Club</div>
                <h1 class="welcome-title">Bem-vindo, ${userName}!</h1>
              </div>
              
              <p>Parabéns! Sua assinatura foi ativada com sucesso e você agora tem acesso completo à nossa plataforma de liderança.</p>
              
              <div class="credentials-box">
                <h3>🔑 Suas credenciais de acesso:</h3>
                <div class="credential-item">
                  <span class="credential-label">E-mail:</span>
                  <span class="credential-value">${userEmail}</span>
                </div>
                <div class="credential-item">
                  <span class="credential-label">Senha:</span>
                  <span class="credential-value">${password}</span>
                </div>
              </div>
              
              <div class="warning">
                <strong>⚠️ Importante:</strong> Guarde essas informações em local seguro. Recomendamos alterar sua senha após o primeiro acesso.
              </div>
              
              <p>Com sua assinatura ativa, você terá acesso a:</p>
              <ul>
                <li>📚 Conteúdos exclusivos de liderança</li>
                <li>🎯 Ferramentas práticas de gestão</li>
                <li>👥 Comunidade de líderes</li>
                <li>📈 Materiais de desenvolvimento pessoal</li>
              </ul>
              
              <div style="text-align: center;">
                <a href="https://liderancaclub.com.br/login" class="cta-button">Acessar Plataforma</a>
              </div>
              
              <div class="footer">
                <p>Se você tiver alguma dúvida, entre em contato conosco.</p>
                <p>© 2025 Liderança Club. Todos os direitos reservados.</p>
              </div>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Erro ao enviar e-mail de boas-vindas:', error);
        return { success: false, error };
      }

      console.log('E-mail de boas-vindas enviado com sucesso:', data);
      return { success: true, data };

    } catch (error) {
      console.error('Erro ao enviar e-mail de boas-vindas:', error);
      return { success: false, error };
    }
  }

  async sendManualRegistrationWelcomeEmail(userEmail, userName) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: [userEmail],
        subject: '🎉 Bem-vindo ao Liderança Club! Sua conta foi criada com sucesso',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Bem-vindo ao Liderança Club</title>
            <style>
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
              }
              .container {
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.1);
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
              }
              .logo {
                font-size: 28px;
                font-weight: bold;
                color: #2c3e50;
                margin-bottom: 10px;
              }
              .welcome-title {
                color: #27ae60;
                font-size: 24px;
                margin-bottom: 20px;
              }
              .info-box {
                background: #f8f9fa;
                border: 2px solid #e9ecef;
                border-radius: 8px;
                padding: 20px;
                margin: 20px 0;
              }
              .success-message {
                background: #d4edda;
                border: 1px solid #c3e6cb;
                color: #155724;
                padding: 15px;
                border-radius: 5px;
                margin: 20px 0;
              }
              .cta-button {
                display: inline-block;
                background: #007bff;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                font-weight: bold;
                margin: 20px 0;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                color: #6c757d;
                font-size: 14px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="logo">🏆 Liderança Club</div>
                <h1 class="welcome-title">Bem-vindo, ${userName}!</h1>
              </div>
              
              <div class="success-message">
                <strong>✅ Sua conta foi criada com sucesso!</strong><br>
                Você já pode acessar a plataforma e começar sua jornada de liderança.
              </div>
              
              <p>Ficamos muito felizes em tê-lo(a) conosco! Agora você faz parte da nossa comunidade de líderes e tem acesso a:</p>
              
              <div class="info-box">
                <h3>🚀 O que você pode fazer agora:</h3>
                <ul>
                  <li>📚 Acessar conteúdos exclusivos de liderança</li>
                  <li>🎯 Utilizar ferramentas práticas de gestão</li>
                  <li>👥 Conectar-se com outros líderes</li>
                  <li>📈 Desenvolver suas habilidades de liderança</li>
                  <li>💡 Participar de discussões e trocar experiências</li>
                </ul>
              </div>
              
              <p>Estamos aqui para apoiar seu crescimento como líder. Explore a plataforma e descubra tudo que temos para oferecer!</p>
              
              <div style="text-align: center;">
                <a href="https://liderancaclub.com.br/login" class="cta-button">Acessar Plataforma</a>
              </div>
              
              <div class="footer">
                <p>Se você tiver alguma dúvida, entre em contato conosco.</p>
                <p>© 2025 Liderança Club. Todos os direitos reservados.</p>
              </div>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Erro ao enviar e-mail de boas-vindas para registro manual:', error);
        return { success: false, error };
      }

      console.log('E-mail de boas-vindas para registro manual enviado com sucesso:', data);
      return { success: true, data };

    } catch (error) {
      console.error('Erro ao enviar e-mail de boas-vindas para registro manual:', error);
      return { success: false, error };
    }
  }

  async sendCancellationEmail(userEmail, userName) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to: [userEmail],
        subject: '😔 Sua assinatura foi cancelada - Liderança Club',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Assinatura Cancelada - Liderança Club</title>
            <style>
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f4f4f4;
              }
              .container {
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 0 20px rgba(0,0,0,0.1);
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
              }
              .logo {
                font-size: 28px;
                font-weight: bold;
                color: #2c3e50;
                margin-bottom: 10px;
              }
              .cancellation-title {
                color: #e74c3c;
                font-size: 24px;
                margin-bottom: 20px;
              }
              .info-box {
                background: #f8f9fa;
                border: 2px solid #e9ecef;
                border-radius: 8px;
                padding: 20px;
                margin: 20px 0;
              }
              .warning {
                background: #f8d7da;
                border: 1px solid #f5c6cb;
                color: #721c24;
                padding: 15px;
                border-radius: 5px;
                margin: 20px 0;
              }
              .cta-button {
                display: inline-block;
                background: #28a745;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                font-weight: bold;
                margin: 20px 0;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                color: #6c757d;
                font-size: 14px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="logo">🏆 Liderança Club</div>
                <h1 class="cancellation-title">Assinatura Cancelada</h1>
              </div>
              
              <p>Olá ${userName},</p>
              
              <p>Informamos que sua assinatura do Liderança Club foi cancelada conforme solicitado.</p>
              
              <div class="info-box">
                <h3>📋 O que isso significa:</h3>
                <ul>
                  <li>Você não terá mais acesso aos conteúdos premium</li>
                  <li>Seus dados continuam seguros em nossa plataforma</li>
                  <li>Você pode reativar sua assinatura a qualquer momento</li>
                </ul>
              </div>
              
              <div class="warning">
                <strong>⚠️ Importante:</strong> A partir de agora, você terá acesso apenas aos conteúdos gratuitos da plataforma.
              </div>
              
              <p>Foi um prazer tê-lo(a) conosco! Se mudar de ideia, estaremos aqui para recebê-lo(a) novamente.</p>
              
              <div style="text-align: center;">
                <a href="https://liderancaclub.com.br/reativar" class="cta-button">Reativar Assinatura</a>
              </div>
              
              <div class="footer">
                <p>Se você tiver alguma dúvida, entre em contato conosco.</p>
                <p>© 2025 Liderança Club. Todos os direitos reservados.</p>
              </div>
            </div>
          </body>
          </html>
        `
      });

      if (error) {
        console.error('Erro ao enviar e-mail de cancelamento:', error);
        return { success: false, error };
      }

      console.log('E-mail de cancelamento enviado com sucesso:', data);
      return { success: true, data };

    } catch (error) {
      console.error('Erro ao enviar e-mail de cancelamento:', error);
      return { success: false, error };
    }
  }
}

module.exports = new EmailService();
