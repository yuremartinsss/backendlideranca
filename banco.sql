CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    nome VARCHAR(255),
    telefone VARCHAR(20),
    cakto_customer_id VARCHAR(100),
    tipo_conta VARCHAR(50) DEFAULT 'manual' CHECK (tipo_conta IN ('webhook', 'manual')),
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ultimo_acesso TIMESTAMP WITH TIME ZONE,
    ativo BOOLEAN DEFAULT true,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.subscriptions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    cakto_subscription_id VARCHAR UNIQUE NOT NULL,
    cakto_plan_id VARCHAR NOT NULL,
    cakto_customer_id VARCHAR NOT NULL,
    produto_nome VARCHAR(255),
    status VARCHAR NOT NULL CHECK (status IN ('active', 'inactive', 'canceled', 'pending', 'past_due')),
    started_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    valor DECIMAL(10,2),
    moeda VARCHAR(3) DEFAULT 'BRL',
    webhook_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_permissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  has_free_access BOOLEAN DEFAULT true,
  has_premium_access BOOLEAN DEFAULT false,
  premium_access_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE TABLE public.webhook_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    webhook_type VARCHAR NOT NULL,
    payload JSONB,
    processed BOOLEAN DEFAULT false,
    processing_status VARCHAR,
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_webhook_logs_updated_at BEFORE UPDATE ON public.webhook_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver próprio perfil" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar próprio perfil" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);
 
CREATE POLICY "Usuários veem próprias subscriptions" ON public.subscriptions
    FOR SELECT USING (auth.uid() = user_id);

CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_cakto_customer_id ON public.profiles(cakto_customer_id);

CREATE INDEX idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON public.subscriptions(status);
CREATE INDEX idx_subscriptions_cakto_subscription_id ON public.subscriptions(cakto_subscription_id);


CREATE VIEW user_access_status AS
SELECT 
  p.id,
  p.email,
  p.nome as full_name,
  p.tipo_conta as registration_source,
  p.ativo as is_active,
  p.cakto_customer_id,
  
  s.status as subscription_status,
  s.expires_at as subscription_expires_at,
  s.cakto_subscription_id,
  s.produto_nome,
  s.valor as subscription_amount,
  
  up.has_free_access,
  up.has_premium_access,

  CASE 
    WHEN s.status = 'active' AND (s.expires_at IS NULL OR s.expires_at > NOW()) THEN true
    WHEN up.premium_access_until > NOW() THEN true
    ELSE false
  END as can_access_premium_module
  
FROM public.profiles p
LEFT JOIN public.subscriptions s ON p.id = s.user_id AND s.status = 'active'
LEFT JOIN user_permissions up ON p.id = up.user_id;

CREATE OR REPLACE FUNCTION update_user_permissions()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_permissions (user_id, has_premium_access)
  VALUES (NEW.user_id, NEW.status = 'active')
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    has_premium_access = NEW.status = 'active',
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER subscription_permission_update
  AFTER INSERT OR UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_user_permissions();

CREATE OR REPLACE FUNCTION process_cakto_webhook(
  webhook_type_param VARCHAR,
  payload_param JSONB
)
RETURNS UUID AS $$
DECLARE
  user_record profiles%ROWTYPE;
  subscription_record subscriptions%ROWTYPE;
  webhook_log_id UUID;
BEGIN
 
  INSERT INTO webhook_logs (webhook_type, payload)
  VALUES (webhook_type_param, payload_param)
  RETURNING id INTO webhook_log_id;

 
  CASE webhook_type_param
    WHEN 'subscription_created' THEN
      INSERT INTO profiles (email, cakto_customer_id, tipo_conta)
      VALUES (
        payload_param->>'customer_email',
        payload_param->>'customer_id',
        'webhook'
      )
      ON CONFLICT (email) DO UPDATE SET
        cakto_customer_id = EXCLUDED.cakto_customer_id,
        updated_at = NOW()
      RETURNING * INTO user_record;


      INSERT INTO subscriptions (
        user_id, 
        cakto_subscription_id, 
        cakto_customer_id,
        cakto_plan_id,
        status,
        valor,
        webhook_data
      )
      VALUES (
        user_record.id,
        payload_param->>'subscription_id',
        payload_param->>'customer_id',
        payload_param->>'plan_id',
        payload_param->>'status',
        (payload_param->>'amount')::DECIMAL,
        payload_param
      );

    WHEN 'subscription_updated' THEN
      UPDATE subscriptions 
      SET 
        status = payload_param->>'status',
        expires_at = (payload_param->>'expires_at')::TIMESTAMP,
        updated_at = NOW(),
        webhook_data = payload_param
      WHERE cakto_subscription_id = payload_param->>'subscription_id';

  END CASE;

  UPDATE webhook_logs 
  SET processed = true, processing_status = 'success', processed_at = NOW()
  WHERE id = webhook_log_id;

  RETURN webhook_log_id;
END;
$$ LANGUAGE plpgsql;