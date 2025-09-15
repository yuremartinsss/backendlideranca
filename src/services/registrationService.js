const { createClient } = require('@supabase/supabase-js')
const emailService = require('./emailService')

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function createManualUserProfile(userData) {
  try {

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true,
      user_metadata: {
        nome: userData.nome,
        telefone: userData.telefone
      }
    })

    if (authError) {
      console.error('Erro ao criar usuário no Auth:', authError)
      throw authError
    }

    const userId = authData.user.id

    
    const profileData = {
      id: userId,
      email: userData.email,
      nome: userData.nome || null,
      telefone: userData.telefone || null,
      tipo_conta: 'manual',
      ativo: true,
      cakto_customer_id: null
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .upsert(profileData, { onConflict: 'id' })
      .select()
      .single()

    if (profileError) {
      console.error('Erro ao criar perfil:', profileError)
      throw profileError
    }

    const permissionsData = {
      user_id: userId,
      has_free_access: true,
      has_premium_access: false,
      premium_access_until: null
    }

    const { data: permissions, error: permissionsError } = await supabase
      .from('user_permissions')
      .upsert(permissionsData, { onConflict: 'user_id' })
      .select()
      .single()

    if (permissionsError) {
      console.error('Erro ao criar permissões:', permissionsError)
      throw permissionsError
    }


    const subscriptionData = {
      user_id: userId,
      cakto_subscription_id: `manual_${userId}_${Date.now()}`,
      cakto_plan_id: 'manual_free',
      cakto_customer_id: `manual_${userId}`,
      produto_nome: 'Conta Gratuita Manual',
      status: 'active',
      started_at: new Date().toISOString(),
      expires_at: null,
      canceled_at: null,
      valor: 0,
      moeda: 'BRL',
      webhook_data: {
        source: 'manual_registration',
        created_at: new Date().toISOString(),
        user_data: userData
      }
    }

    const { data: subscription, error: subscriptionError } = await supabase
      .from('subscriptions')
      .upsert(subscriptionData, { onConflict: 'cakto_subscription_id' })
      .select()
      .single()

    if (subscriptionError) {
      console.error('Erro ao criar subscription:', subscriptionError)
      throw subscriptionError
    }


    return {
      success: true,
      profile,
      permissions,
      subscription
    }

  } catch (error) {
    console.error('Erro completo ao criar perfil manual:', error)
    throw error
  }
}


async function createProfileForExistingUser(userId, userData) {
  try {
    const profileData = {
      id: userId,
      email: userData.email,
      nome: userData.nome || null,
      telefone: userData.telefone || null,
      tipo_conta: 'manual',
      ativo: true,
      cakto_customer_id: null
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .upsert(profileData, { onConflict: 'id' })
      .select()
      .single()

    if (profileError) {
      console.error('Erro ao criar perfil:', profileError)
      throw profileError
    }


    const permissionsData = {
      user_id: userId,
      has_free_access: true,
      has_premium_access: false,
      premium_access_until: null
    }

    const { data: permissions, error: permissionsError } = await supabase
      .from('user_permissions')
      .upsert(permissionsData, { onConflict: 'user_id' })
      .select()
      .single()

    if (permissionsError) {
      console.error('Erro ao criar permissões:', permissionsError)
      throw permissionsError
    }


    const subscriptionData = {
      user_id: userId,
      cakto_subscription_id: `manual_${userId}_${Date.now()}`,
      cakto_plan_id: 'manual_free',
      cakto_customer_id: `manual_${userId}`,
      produto_nome: 'Conta Gratuita Manual',
      status: 'active',
      started_at: new Date().toISOString(),
      expires_at: null,
      canceled_at: null,
      valor: 0,
      moeda: 'BRL',
      webhook_data: {
        source: 'manual_registration',
        created_at: new Date().toISOString(),
        user_data: userData
      }
    }

    const { data: subscription, error: subscriptionError } = await supabase
      .from('subscriptions')
      .upsert(subscriptionData, { onConflict: 'cakto_subscription_id' })
      .select()
      .single()

    if (subscriptionError) {
      console.error('Erro ao criar subscription:', subscriptionError)
      throw subscriptionError
    }

    // Enviar email de boas-vindas para registro manual
    try {
      const emailResult = await emailService.sendManualRegistrationWelcomeEmail(
        userData.email,
        userData.nome || 'Usuário'
      )
      
      if (emailResult.success) {
        console.log('Email de boas-vindas enviado com sucesso para:', userData.email)
      } else {
        console.error('Erro ao enviar email de boas-vindas:', emailResult.error)
      }
    } catch (emailError) {
      console.error('Erro ao enviar email de boas-vindas:', emailError)
    }

    return {
      success: true,
      profile,
      permissions,
      subscription
    }

  } catch (error) {
    console.error('Erro completo ao criar perfil para usuário existente:', error)
    throw error
  }
}


async function updateUserProfile(userId, userData) {
  try {
    const { data: existingProfile, error: checkError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single()

    if (checkError && checkError.code === 'PGRST116') {
      return await createProfileForExistingUser(userId, userData)
    }

    const updateData = {}
    
    if (userData.nome) updateData.nome = userData.nome
    if (userData.telefone) updateData.telefone = userData.telefone
    if (userData.email) updateData.email = userData.email
    
    if (Object.keys(updateData).length === 0) {
      return { success: true, message: 'Nenhum dado para atualizar' }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single()

    if (error) {
      console.error('Erro ao atualizar perfil:', error)
      throw error
    }

    return { success: true, profile: data }

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error)
    throw error
  }
}

module.exports = {
  createManualUserProfile,
  createProfileForExistingUser,
  updateUserProfile
}
