const webhookService = require('../services/webhookService');

class WebhookController {
  async handleWebhook(req, res) {
    try {
      const { event, data } = req.body;
      
      console.log(`Webhook Cakto recebido: ${event}`);
      console.log('Dados:', JSON.stringify(data, null, 2));

      await webhookService.logWebhook(event, req.body, false, 'processing');

      let result;

      switch (event) {
        case 'subscription_created':
          result = await webhookService.processSubscriptionCreated(req.body);
          break;
          
        case 'purchase_approved':
          result = await webhookService.processPurchaseApproved(req.body);
          break;
          
        case 'subscription_canceled':
          result = await webhookService.processSubscriptionCanceled(req.body);
          break;
          
        case 'subscription_renewed':
          result = await webhookService.processSubscriptionRenewed(req.body);
          break;
          
        default:
          console.log(`Evento Cakto não suportado: ${event}`);
          await webhookService.logWebhook(event, req.body, true, 'unsupported_event');
          return res.status(200).json({ 
            message: 'Evento não suportado, mas processado com sucesso',
            event 
          });
      }

      await webhookService.logWebhook(event, req.body, true, 'success');

      res.status(200).json({
        success: true,
        message: 'Webhook processado com sucesso',
        event,
        data: result
      });

    } catch (error) {
      console.error('Erro ao processar webhook Cakto:', error);
      
      await webhookService.logWebhook(req.body.event, req.body, true, 'error');

      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }
  
  async handleLastlinkWebhook(req, res) {
    try {
      const { Event, Data, Id } = req.body;
      
      console.log(`Webhook Lastlink recebido: ${Event}`);
      console.log('Dados:', JSON.stringify(Data, null, 2));

      await webhookService.logWebhook(Event, req.body, false, 'processing');

      let result;

      switch (Event) {
        case 'Purchase_Order_Confirmed':
          result = await webhookService.processLastlinkPurchaseConfirmed(req.body);
          break;
          
        case 'Recurrent_Payment':
          result = await webhookService.processLastlinkRecurrentPayment(req.body);
          break;
          
        case 'Subscription_Canceled':
          result = await webhookService.processLastlinkSubscriptionCanceled(req.body);
          break;
          
        case 'Subscription_Expired':
          result = await webhookService.processLastlinkSubscriptionExpired(req.body);
          break;
          
        case 'Product_access_started':
          result = await webhookService.processLastlinkAccessStarted(req.body);
          break;
          
        case 'Product_access_ended':
          result = await webhookService.processLastlinkAccessEnded(req.body);
          break;
          
        default:
          console.log(`Evento Lastlink não suportado: ${Event}`);
          await webhookService.logWebhook(Event, req.body, true, 'unsupported_event');
          return res.status(200).json({ 
            message: 'Evento não suportado, mas processado com sucesso',
            event: Event 
          });
      }

      await webhookService.logWebhook(Event, req.body, true, 'success');

      res.status(200).json({
        success: true,
        message: 'Webhook Lastlink processado com sucesso',
        event: Event,
        data: result
      });

    } catch (error) {
      console.error('Erro ao processar webhook Lastlink:', error);
      
      await webhookService.logWebhook(req.body.Event, req.body, true, 'error');

      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: error.message
      });
    }
  }

  async getWebhookLogs(req, res) {
    try {
      const { supabase } = require('../config/database');
      
      const { data, error } = await supabase
        .from('webhook_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        throw new Error(`Erro ao buscar logs: ${error.message}`);
      }

      res.status(200).json({
        success: true,
        data
      });

    } catch (error) {
      console.error('Erro ao buscar logs:', error);
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar logs',
        error: error.message
      });
    }
  }

  async getUserAccessStatus(req, res) {
    try {
      const { supabase } = require('../config/database');
      
      const { data, error } = await supabase
        .from('user_access_status')
        .select('*')
        .eq('id', req.params.userId);

      if (error) {
        throw new Error(`Erro ao buscar status de acesso: ${error.message}`);
      }

      if (!data || data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      res.status(200).json({
        success: true,
        data: data[0]
      });

    } catch (error) {
      console.error('Erro ao buscar status de acesso:', error);
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar status de acesso',
        error: error.message
      });
    }
  }
}

module.exports = new WebhookController();
