const { supabase } = require('../config/database');
const emailService = require('./emailService');

class WebhookService {
  async processSubscriptionCreated(webhookData) {
    try {
      const { data: payload } = webhookData;
      
      let { data: existingProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', payload.customer.email)
        .single();

      let profile;
      const isNewUser = profileError || !existingProfile;

      if (isNewUser) {
        const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
          email: payload.customer.email,
          password: this.generateRandomPassword(),
          email_confirm: true,
          user_metadata: {
            name: payload.customer.name,
            phone: payload.customer.phone,
            cakto_customer_id: payload.customer.docNumber
          }
        });

        if (authError) {
          throw new Error(`Erro ao criar usuário no Auth: ${authError.message}`);
        }

        const profileData = {
          id: authUser.user.id,
          email: payload.customer.email,
          nome: payload.customer.name,
          telefone: payload.customer.phone,
          cakto_customer_id: payload.customer.docNumber,
          tipo_conta: 'webhook',
          ativo: true
        };

        const { data: newProfile, error: newProfileError } = await supabase
          .from('profiles')
          .insert(profileData)
          .select()
          .single();

        if (newProfileError) {
          throw new Error(`Erro ao criar perfil: ${newProfileError.message}`);
        }

        profile = newProfile;
      } else {
        const { data: updatedProfile, error: updateError } = await supabase
          .from('profiles')
          .update({
            nome: payload.customer.name,
            telefone: payload.customer.phone,
            cakto_customer_id: payload.customer.docNumber,
            tipo_conta: 'webhook',
            ativo: true,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id)
          .select()
          .single();

        if (updateError) {
          throw new Error(`Erro ao atualizar perfil: ${updateError.message}`);
        }

        profile = updatedProfile;
      }

      const subscriptionData = {
        user_id: profile.id,
        cakto_subscription_id: payload.id,
        cakto_plan_id: payload.offer.id,
        cakto_customer_id: payload.customer.docNumber,
        produto_nome: payload.product.name,
        status: this.mapCaktoStatusToDb(payload.status),
        started_at: new Date(payload.createdAt).toISOString(),
        valor: payload.amount,
        moeda: 'BRL',
        webhook_data: webhookData
      };

      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .upsert(subscriptionData, { 
          onConflict: 'cakto_subscription_id',
          ignoreDuplicates: false 
        })
        .select()
        .single();

      if (subscriptionError) {
        throw new Error(`Erro ao criar/atualizar assinatura: ${subscriptionError.message}`);
      }


      await this.updateUserPermissions(profile.id, subscription.status);

     
      if (isNewUser) {
        try {

          const emailResult = await emailService.sendWelcomeEmail(
            profile.email,
            profile.nome,
            password
          );
          
          if (emailResult.success) {
            console.log('E-mail de boas-vindas enviado com sucesso');
          } else {
            console.error('Erro ao enviar e-mail de boas-vindas:', emailResult.error);
          }
        } catch (emailError) {
          console.error('Erro ao enviar e-mail de boas-vindas:', emailError);
         
        }
      }

      return {
        success: true,
        profile,
        subscription
      };

    } catch (error) {
      console.error('Erro ao processar subscription_created:', error);
      throw error;
    }
  }

  async processPurchaseApproved(webhookData) {
    try {
      const { data: payload } = webhookData;
      
     
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('cakto_customer_id', payload.customer.docNumber)
        .single();

      
      if (profileError || !profile) {
        const { data: profilesByEmail, error: emailError } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', payload.customer.email)
          .limit(1);

        const profileByEmail = profilesByEmail && profilesByEmail.length > 0 ? profilesByEmail[0] : null;


        if (emailError || !profileByEmail) {
          
          const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
            email: payload.customer.email,
            password: this.generateRandomPassword(),
            email_confirm: true,
            user_metadata: {
              name: payload.customer.name,
              phone: payload.customer.phone,
              cakto_customer_id: payload.customer.docNumber
            }
          });

          if (authError) {
            throw new Error(`Erro ao criar usuário no Auth: ${authError.message}`);
          }

          
          const profileData = {
            id: authUser.user.id,
            email: payload.customer.email,
            nome: payload.customer.name,
            telefone: payload.customer.phone,
            cakto_customer_id: payload.customer.docNumber,
            tipo_conta: 'webhook',
            ativo: true
          };
          
          const { data: newProfile, error: newProfileError } = await supabase
            .from('profiles')
            .upsert(profileData, { 
              onConflict: 'id',
              ignoreDuplicates: false 
            })
            .select()
            .single();

          if (newProfileError) {
            throw new Error(`Erro ao criar perfil: ${newProfileError.message}`);
          }

          profile = newProfile;
        } else {
          console.log('Usando perfil existente encontrado por email');
          profile = profileByEmail;
        }
      } else {
        console.log('Usando perfil existente encontrado por CPF');
      }

     
      const subscriptionData = {
        user_id: profile.id,
        cakto_subscription_id: payload.subscription.id,
        cakto_plan_id: payload.offer.id,
        cakto_customer_id: payload.customer.docNumber,
        produto_nome: payload.product.name,
        status: this.mapCaktoStatusToDb(payload.subscription.status),
        started_at: new Date(payload.subscription.createdAt).toISOString(),
        expires_at: payload.subscription.next_payment_date ? 
          new Date(payload.subscription.next_payment_date).toISOString() : null,
        valor: parseFloat(payload.subscription.amount),
        moeda: 'BRL',
        webhook_data: webhookData
      };

      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .upsert(subscriptionData, { 
          onConflict: 'cakto_subscription_id',
          ignoreDuplicates: false 
        })
        .select()
        .single();

      if (subscriptionError) {
        throw new Error(`Erro ao criar/atualizar assinatura: ${subscriptionError.message}`);
      }

      
      await this.updateUserPermissions(profile.id, subscription.status);

      return {
        success: true,
        profile,
        subscription
      };

    } catch (error) {
      console.error('Erro ao processar purchase_approved:', error);
      throw error;
    }
  }

  async updateUserPermissions(userId, subscriptionStatus) {
    try {
      const hasPremiumAccess = subscriptionStatus === 'active';
      
      
      
      const premiumAccessUntil = subscriptionStatus === 'active' ? 
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : 
        (subscriptionStatus === 'canceled' ? new Date().toISOString() : null);
      
      const { error } = await supabase
        .from('user_permissions')
        .upsert({
          user_id: userId,
          has_premium_access: hasPremiumAccess,
          premium_access_until: premiumAccessUntil
        }, { 
          onConflict: 'user_id',
          ignoreDuplicates: false 
        });

      if (error) {
        throw new Error(`Erro ao atualizar permissões: ${error.message}`);
      }

    } catch (error) {
      console.error('Erro ao atualizar permissões do usuário:', error);
      throw error;
    }
  }

  generateRandomPassword() {

    const randomNumbers = Math.floor(1000 + Math.random() * 9000);
    const password = `lideranca${randomNumbers}`;
    

    
    return password;
  }

  mapCaktoStatusToDb(caktoStatus) {
    const statusMap = {
      'waiting_payment': 'pending',
      'paid': 'active',
      'active': 'active',
      'canceled': 'canceled',
      'inactive': 'inactive',
      'past_due': 'past_due'
    };

    return statusMap[caktoStatus] || 'pending';
  }
  
  mapLastlinkStatusToDb(lastlinkEvent) {
    const statusMap = {
      'Purchase_Order_Confirmed': 'active',
      'Recurrent_Payment': 'active',
      'Subscription_Canceled': 'canceled',
      'Subscription_Expired': 'inactive',
      'Product_access_started': 'active',
      'Product_access_ended': 'inactive'
    };

    return statusMap[lastlinkEvent] || 'active'; // Default para active em caso de compra confirmada
  }

  async processSubscriptionCanceled(webhookData) {
    try {
      const { data: payload } = webhookData;
      
      
      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .select('*, profiles(*)')
        .eq('cakto_subscription_id', payload.subscription.id)
        .single();

      if (subscriptionError || !subscription) {
        throw new Error(`Assinatura não encontrada: ${subscriptionError?.message || 'Assinatura não existe'}`);
      }

      
      const { data: updatedSubscription, error: updateError } = await supabase
        .from('subscriptions')
        .update({
          status: 'canceled',
          canceled_at: new Date(payload.subscription.canceledAt).toISOString(),
          expires_at: new Date(payload.subscription.canceledAt).toISOString(),
          updated_at: new Date().toISOString(),
          webhook_data: webhookData
        })
        .eq('id', subscription.id)
        .select()
        .single();

      if (updateError) {
        throw new Error(`Erro ao cancelar assinatura: ${updateError.message}`);
      }

      
      await this.updateUserPermissions(subscription.user_id, 'canceled');

      
      try {
        const emailResult = await emailService.sendCancellationEmail(
          subscription.profiles.email,
          subscription.profiles.nome
        );
        
        if (emailResult.success) {
          console.log('E-mail de cancelamento enviado com sucesso');
        } else {
          console.error('Erro ao enviar e-mail de cancelamento:', emailResult.error);
        }
      } catch (emailError) {
        console.error('Erro ao enviar e-mail de cancelamento:', emailError);
        
      }

      return {
        success: true,
        subscription: updatedSubscription,
        profile: subscription.profiles
      };

    } catch (error) {
      console.error('Erro ao processar subscription_canceled:', error);
      throw error;
    }
  }

  async processSubscriptionRenewed(webhookData) {
    try {
      const { data: payload } = webhookData;
      
      
      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .select('*, profiles(*)')
        .eq('cakto_subscription_id', payload.subscription.id)
        .single();

      if (subscriptionError || !subscription) {
        throw new Error(`Assinatura não encontrada: ${subscriptionError?.message || 'Assinatura não existe'}`);
      }

      
      const { data: updatedSubscription, error: updateError } = await supabase
        .from('subscriptions')
        .update({
          status: 'active',
          valor: parseFloat(payload.subscription.amount),
          expires_at: payload.subscription.next_payment_date ? 
            new Date(payload.subscription.next_payment_date).toISOString() : null,
          updated_at: new Date().toISOString(),
          webhook_data: webhookData
        })
        .eq('id', subscription.id)
        .select()
        .single();

      if (updateError) {
        throw new Error(`Erro ao renovar assinatura: ${updateError.message}`);
      }

        
      await this.updateUserPermissions(subscription.user_id, 'active');

      return {
        success: true,
        subscription: updatedSubscription,
        profile: subscription.profiles
      };

    } catch (error) {
      console.error('Erro ao processar subscription_renewed:', error);
      throw error;
    }
  }

  async logWebhook(webhookType, payload, processed = false, processingStatus = null) {
    try {
      const { data, error } = await supabase
        .from('webhook_logs')
        .insert({
          webhook_type: webhookType,
          payload: payload,
          processed: processed,
          processing_status: processingStatus,
          processed_at: processed ? new Date().toISOString() : null
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao logar webhook:', error);
      }

      return data;
    } catch (error) {
      console.error('Erro ao logar webhook:', error);
      return null;
    }
  }
  
  // Métodos para processar webhooks da Lastlink
  
  async processLastlinkPurchaseConfirmed(webhookData) {
    try {
      const { Event, Data } = webhookData;
      
      // Verificar se o usuário já existe
      let { data: existingProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', Data.Buyer.Email)
        .single();

      let profile;
      const isNewUser = profileError || !existingProfile;

      if (isNewUser) {
        // Criar novo usuário
        const password = this.generateRandomPassword();
        
        const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
          email: Data.Buyer.Email,
          password: password,
          email_confirm: true,
          user_metadata: {
            name: Data.Buyer.Name,
            phone: Data.Buyer.PhoneNumber,
            cakto_customer_id: Data.Buyer.Id // Usando o ID do comprador da Lastlink
          }
        });

        if (authError) {
          throw new Error(`Erro ao criar usuário no Auth: ${authError.message}`);
        }

        const profileData = {
          id: authUser.user.id,
          email: Data.Buyer.Email,
          nome: Data.Buyer.Name,
          telefone: Data.Buyer.PhoneNumber,
          cakto_customer_id: Data.Buyer.Id, // Usando o ID do comprador da Lastlink
          tipo_conta: 'webhook',
          ativo: true
        };

        const { data: newProfile, error: newProfileError } = await supabase
          .from('profiles')
          .insert(profileData)
          .select()
          .single();

        if (newProfileError) {
          throw new Error(`Erro ao criar perfil: ${newProfileError.message}`);
        }

        profile = newProfile;
        
        // Enviar e-mail de boas-vindas
        try {
          const emailResult = await emailService.sendWelcomeEmail(
            profile.email,
            profile.nome,
            password
          );
          
          if (emailResult.success) {
            console.log('E-mail de boas-vindas enviado com sucesso');
          } else {
            console.error('Erro ao enviar e-mail de boas-vindas:', emailResult.error);
          }
        } catch (emailError) {
          console.error('Erro ao enviar e-mail de boas-vindas:', emailError);
        }
      } else {
        // Atualizar perfil existente
        const { data: updatedProfile, error: updateError } = await supabase
          .from('profiles')
          .update({
            nome: Data.Buyer.Name,
            telefone: Data.Buyer.PhoneNumber,
            cakto_customer_id: Data.Buyer.Id, // Usando o ID do comprador da Lastlink
            tipo_conta: 'webhook',
            ativo: true,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProfile.id)
          .select()
          .single();

        if (updateError) {
          throw new Error(`Erro ao atualizar perfil: ${updateError.message}`);
        }

        profile = updatedProfile;
      }

      // Criar ou atualizar assinatura
      const subscriptionId = Data.Subscriptions && Data.Subscriptions.length > 0 ? 
        Data.Subscriptions[0].Id : 
        `lastlink-${webhookData.Id}`;
        
      const productId = Data.Products && Data.Products.length > 0 ? 
        Data.Products[0].Id : 
        null;
        
      const productName = Data.Products && Data.Products.length > 0 ? 
        Data.Products[0].Name : 
        'Produto Lastlink';

      const subscriptionData = {
        user_id: profile.id,
        cakto_subscription_id: subscriptionId,
        cakto_plan_id: Data.Offer ? Data.Offer.Id : productId,
        cakto_customer_id: Data.Buyer.Id,
        produto_nome: productName,
        status: this.mapLastlinkStatusToDb(Event),
        started_at: new Date(webhookData.CreatedAt).toISOString(),
        expires_at: null, // A Lastlink não fornece data de expiração neste evento
        valor: Data.Purchase ? Data.Purchase.Price.Value : 0,
        moeda: 'BRL',
        webhook_data: webhookData
      };

      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .upsert(subscriptionData, { 
          onConflict: 'cakto_subscription_id',
          ignoreDuplicates: false 
        })
        .select()
        .single();

      if (subscriptionError) {
        throw new Error(`Erro ao criar/atualizar assinatura: ${subscriptionError.message}`);
      }

      // Atualizar permissões do usuário
      await this.updateUserPermissions(profile.id, subscription.status);

      return {
        success: true,
        profile,
        subscription
      };

    } catch (error) {
      console.error('Erro ao processar Purchase_Order_Confirmed:', error);
      throw error;
    }
  }

  async processLastlinkRecurrentPayment(webhookData) {
    try {
      const { Event, Data } = webhookData;
      
      // Buscar usuário pelo e-mail
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', Data.Buyer.Email)
        .single();

      if (profileError || !profile) {
        throw new Error(`Perfil não encontrado para o e-mail: ${Data.Buyer.Email}`);
      }

      // Buscar assinatura existente
      const subscriptionId = Data.Subscriptions && Data.Subscriptions.length > 0 ? 
        Data.Subscriptions[0].Id : 
        null;
        
      if (!subscriptionId) {
        throw new Error('ID de assinatura não encontrado no payload');
      }
      
      let { data: existingSubscription, error: subError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('cakto_subscription_id', subscriptionId)
        .single();
        
      if (subError) {
        // Se não encontrar pelo ID da assinatura, tenta pelo ID do usuário
        const { data: userSubs, error: userSubError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(1);
          
        if (!userSubError && userSubs && userSubs.length > 0) {
          existingSubscription = userSubs[0];
        } else {
          // Criar nova assinatura se não encontrar
          const productId = Data.Products && Data.Products.length > 0 ? 
            Data.Products[0].Id : 
            null;
            
          const productName = Data.Products && Data.Products.length > 0 ? 
            Data.Products[0].Name : 
            'Produto Lastlink';
            
          existingSubscription = {
            user_id: profile.id,
            cakto_subscription_id: subscriptionId,
            cakto_plan_id: Data.Offer ? Data.Offer.Id : productId,
            cakto_customer_id: Data.Buyer.Id,
            produto_nome: productName,
            status: 'pending'
          };
        }
      }

      // Calcular data de expiração (30 dias a partir de agora)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      // Atualizar assinatura
      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .upsert({
          ...existingSubscription,
          status: 'active',
          expires_at: expiresAt.toISOString(),
          valor: Data.Purchase ? Data.Purchase.Price.Value : existingSubscription.valor,
          updated_at: new Date().toISOString(),
          webhook_data: webhookData
        }, { 
          onConflict: 'cakto_subscription_id',
          ignoreDuplicates: false 
        })
        .select()
        .single();

      if (subscriptionError) {
        throw new Error(`Erro ao atualizar assinatura: ${subscriptionError.message}`);
      }

      // Atualizar permissões do usuário
      await this.updateUserPermissions(profile.id, 'active');

      return {
        success: true,
        profile,
        subscription
      };

    } catch (error) {
      console.error('Erro ao processar Recurrent_Payment:', error);
      throw error;
    }
  }

  async processLastlinkSubscriptionCanceled(webhookData) {
    try {
      const { Event, Data } = webhookData;
      
      // Buscar assinatura pelo ID
      const subscriptionId = Data.Subscriptions && Data.Subscriptions.length > 0 ? 
        Data.Subscriptions[0].Id : 
        null;
        
      if (!subscriptionId) {
        // Se não tiver subscription ID, tentar buscar por e-mail do usuário
        console.log('ID de assinatura não encontrado, buscando por e-mail do usuário');
      }
      
      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .select('*, profiles(*)')
        .eq('cakto_subscription_id', subscriptionId)
        .single();

      if (subscriptionError || !subscription) {
        // Tentar encontrar por e-mail do usuário
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', Data.Buyer.Email)
          .single();
          
        if (profileError || !profile) {
          throw new Error(`Assinatura e perfil não encontrados: ${subscriptionError?.message || 'Assinatura não existe'}`);
        }
        
        // Buscar assinatura pelo ID do usuário
        const { data: userSubs, error: userSubError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(1);
          
        if (userSubError || !userSubs || userSubs.length === 0) {
          throw new Error(`Assinatura não encontrada para o usuário: ${profile.email}`);
        }
        
        // Atualizar a assinatura encontrada
        const { data: updatedSubscription, error: updateError } = await supabase
          .from('subscriptions')
          .update({
            status: 'canceled',
            canceled_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            webhook_data: webhookData
          })
          .eq('id', userSubs[0].id)
          .select()
          .single();
          
        if (updateError) {
          throw new Error(`Erro ao cancelar assinatura: ${updateError.message}`);
        }
        
        // Atualizar permissões
        await this.updateUserPermissions(profile.id, 'canceled');
        
        return {
          success: true,
          subscription: updatedSubscription,
          profile
        };
      }

      // Atualizar assinatura existente
      const { data: updatedSubscription, error: updateError } = await supabase
        .from('subscriptions')
        .update({
          status: 'canceled',
          canceled_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          webhook_data: webhookData
        })
        .eq('id', subscription.id)
        .select()
        .single();

      if (updateError) {
        throw new Error(`Erro ao cancelar assinatura: ${updateError.message}`);
      }

      // Atualizar permissões
      await this.updateUserPermissions(subscription.user_id, 'canceled');

      // Enviar e-mail de cancelamento
      try {
        const emailResult = await emailService.sendCancellationEmail(
          subscription.profiles.email,
          subscription.profiles.nome
        );
        
        if (emailResult.success) {
          console.log('E-mail de cancelamento enviado com sucesso');
        } else {
          console.error('Erro ao enviar e-mail de cancelamento:', emailResult.error);
        }
      } catch (emailError) {
        console.error('Erro ao enviar e-mail de cancelamento:', emailError);
      }

      return {
        success: true,
        subscription: updatedSubscription,
        profile: subscription.profiles
      };

    } catch (error) {
      console.error('Erro ao processar Subscription_Canceled:', error);
      throw error;
    }
  }

  async processLastlinkSubscriptionExpired(webhookData) {
    try {
      const { Event, Data } = webhookData;
      
      // Buscar assinatura pelo ID
      const subscriptionId = Data.Subscriptions && Data.Subscriptions.length > 0 ? 
        Data.Subscriptions[0].Id : 
        null;
        
      if (!subscriptionId) {
        throw new Error('ID de assinatura não encontrado no payload');
      }
      
      const { data: subscription, error: subscriptionError } = await supabase
        .from('subscriptions')
        .select('*, profiles(*)')
        .eq('cakto_subscription_id', subscriptionId)
        .single();

      if (subscriptionError || !subscription) {
        // Tentar encontrar por e-mail do usuário
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', Data.Buyer.Email)
          .single();
          
        if (profileError || !profile) {
          throw new Error(`Assinatura e perfil não encontrados: ${subscriptionError?.message || 'Assinatura não existe'}`);
        }
        
        // Buscar assinatura pelo ID do usuário
        const { data: userSubs, error: userSubError } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(1);
          
        if (userSubError || !userSubs || userSubs.length === 0) {
          throw new Error(`Assinatura não encontrada para o usuário: ${profile.email}`);
        }
        
        // Atualizar a assinatura encontrada
        const { data: updatedSubscription, error: updateError } = await supabase
          .from('subscriptions')
          .update({
            status: 'inactive',
            expires_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            webhook_data: webhookData
          })
          .eq('id', userSubs[0].id)
          .select()
          .single();
          
        if (updateError) {
          throw new Error(`Erro ao expirar assinatura: ${updateError.message}`);
        }
        
        // Atualizar permissões
        await this.updateUserPermissions(profile.id, 'inactive');
        
        return {
          success: true,
          subscription: updatedSubscription,
          profile
        };
      }

      // Atualizar assinatura existente
      const { data: updatedSubscription, error: updateError } = await supabase
        .from('subscriptions')
        .update({
          status: 'inactive',
          expires_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          webhook_data: webhookData
        })
        .eq('id', subscription.id)
        .select()
        .single();

      if (updateError) {
        throw new Error(`Erro ao expirar assinatura: ${updateError.message}`);
      }

      // Atualizar permissões
      await this.updateUserPermissions(subscription.user_id, 'inactive');

      return {
        success: true,
        subscription: updatedSubscription,
        profile: subscription.profiles
      };

    } catch (error) {
      console.error('Erro ao processar Subscription_Expired:', error);
      throw error;
    }
  }

  async processLastlinkAccessStarted(webhookData) {
    try {
      const { Event, Data } = webhookData;
      
      // Buscar usuário pelo e-mail
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', Data.Buyer.Email)
        .single();

      if (profileError || !profile) {
        throw new Error(`Perfil não encontrado para o e-mail: ${Data.Buyer.Email}`);
      }

      // Atualizar permissões do usuário para acesso premium
      await this.updateUserPermissions(profile.id, 'active');

      return {
        success: true,
        profile,
        message: 'Acesso premium concedido'
      };

    } catch (error) {
      console.error('Erro ao processar Product_access_started:', error);
      throw error;
    }
  }

  async processLastlinkAccessEnded(webhookData) {
    try {
      const { Event, Data } = webhookData;
      
      // Buscar usuário pelo e-mail
      let { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', Data.Buyer.Email)
        .single();

      if (profileError || !profile) {
        throw new Error(`Perfil não encontrado para o e-mail: ${Data.Buyer.Email}`);
      }

      // Atualizar permissões do usuário para remover acesso premium
      await this.updateUserPermissions(profile.id, 'inactive');

      return {
        success: true,
        profile,
        message: 'Acesso premium revogado'
      };

    } catch (error) {
      console.error('Erro ao processar Product_access_ended:', error);
      throw error;
    }
  }
}

module.exports = new WebhookService();
