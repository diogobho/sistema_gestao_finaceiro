import axios from 'axios'
import { createHmac } from 'node:crypto'

export class EduzzService {
  private static instance: EduzzService
  private clientId: string
  private secret: string
  private accessToken: string | null = null
  private tokenExpiry: number = 0

  private constructor() {
    this.clientId = process.env.EDUZZ_CLIENT_ID || ''
    this.secret = process.env.EDUZZ_SECRET || ''
  }

  static getInstance(): EduzzService {
    if (!EduzzService.instance) {
      EduzzService.instance = new EduzzService()
    }
    return EduzzService.instance
  }

  private async getAccessToken(): Promise<string> {
    try {
      // Check if token is still valid
      if (this.accessToken && Date.now() < this.tokenExpiry) {
        return this.accessToken
      }

      const response = await axios.post('https://api.eduzz.com/oauth2/token', {
        grant_type: 'client_credentials',
        client_id: this.clientId,
        client_secret: this.secret
      })

      this.accessToken = response.data.access_token
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000 // Refresh 1 minute before expiry

      return this.accessToken
    } catch (error) {
      console.error('Error getting Eduzz access token:', error)
      throw error
    }
  }

  private async makeRequest(method: string, endpoint: string, data?: any) {
    try {
      const token = await this.getAccessToken()
      
      const config = {
        method,
        url: `https://api.eduzz.com/v1${endpoint}`,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        data
      }

      const response = await axios(config)
      return response.data
    } catch (error) {
      console.error(`Error making ${method} request to ${endpoint}:`, error)
      throw error
    }
  }

  async getSales(startDate?: string, endDate?: string, page: number = 1, limit: number = 50) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      })

      if (startDate) params.append('start_date', startDate)
      if (endDate) params.append('end_date', endDate)

      const response = await this.makeRequest('GET', `/sales?${params}`)
      return response
    } catch (error) {
      console.error('Error getting sales:', error)
      throw error
    }
  }

  async getSubscriptions(page: number = 1, limit: number = 50) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      })

      const response = await this.makeRequest('GET', `/subscriptions?${params}`)
      return response
    } catch (error) {
      console.error('Error getting subscriptions:', error)
      throw error
    }
  }

  async getCustomers(page: number = 1, limit: number = 50) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      })

      const response = await this.makeRequest('GET', `/customers?${params}`)
      return response
    } catch (error) {
      console.error('Error getting customers:', error)
      throw error
    }
  }

  async getProducts(page: number = 1, limit: number = 50) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      })

      const response = await this.makeRequest('GET', `/products?${params}`)
      return response
    } catch (error) {
      console.error('Error getting products:', error)
      throw error
    }
  }

  async getSaleById(saleId: string) {
    try {
      const response = await this.makeRequest('GET', `/sales/${saleId}`)
      return response
    } catch (error) {
      console.error('Error getting sale by ID:', error)
      throw error
    }
  }

  async getWebhooks() {
    try {
      const response = await this.makeRequest('GET', '/webhooks')
      return response
    } catch (error) {
      console.error('Error getting webhooks:', error)
      throw error
    }
  }

  async createWebhook(webhookData: {
    url: string
    events: string[]
    active: boolean
    secret?: string
  }) {
    try {
      const response = await this.makeRequest('POST', '/webhooks', webhookData)
      return response
    } catch (error) {
      console.error('Error creating webhook:', error)
      throw error
    }
  }

  async updateWebhook(webhookId: string, webhookData: any) {
    try {
      const response = await this.makeRequest('PUT', `/webhooks/${webhookId}`, webhookData)
      return response
    } catch (error) {
      console.error('Error updating webhook:', error)
      throw error
    }
  }

  async deleteWebhook(webhookId: string) {
    try {
      const response = await this.makeRequest('DELETE', `/webhooks/${webhookId}`)
      return response
    } catch (error) {
      console.error('Error deleting webhook:', error)
      throw error
    }
  }

  // Sincronização de dados com o sistema local
  async syncSales(startDate?: string, endDate?: string) {
    try {
      const salesData = await this.getSales(startDate, endDate)
      
      const syncedSales = []
      let page = 1
      let hasMore = true

      while (hasMore) {
        const response = await this.getSales(startDate, endDate, page, 100)
        
        if (response.data && response.data.length > 0) {
          for (const sale of response.data) {
            // Transformar dados do Eduzz para o formato do sistema
            const transformedSale = {
              externalId: sale.id,
              description: sale.product_name || 'Venda Eduzz',
              value: sale.amount || 0,
              type: 'REVENUE' as const,
              category: 'MENTORSHIP_PAYMENT' as const,
              date: new Date(sale.created_at),
              clientId: null, // Será mapeado pelo email do cliente
              paymentMethod: this.mapPaymentMethod(sale.payment_method),
              status: this.mapPaymentStatus(sale.status),
              customerEmail: sale.customer?.email,
              customerName: sale.customer?.name
            }
            
            syncedSales.push(transformedSale)
          }
          page++
        } else {
          hasMore = false
        }
      }

      return {
        success: true,
        totalSynced: syncedSales.length,
        sales: syncedSales
      }
    } catch (error) {
      console.error('Error syncing sales:', error)
      throw error
    }
  }

  async syncSubscriptions() {
    try {
      const subscriptionsData = await this.getSubscriptions()
      
      const syncedSubscriptions = []
      let page = 1
      let hasMore = true

      while (hasMore) {
        const response = await this.getSubscriptions(page, 100)
        
        if (response.data && response.data.length > 0) {
          for (const subscription of response.data) {
            // Transformar dados do Eduzz para o formato do sistema
            const transformedSubscription = {
              externalId: subscription.id,
              description: `Assinatura: ${subscription.product_name}`,
              value: subscription.amount || 0,
              type: 'REVENUE' as const,
              category: 'MENTORSHIP_PAYMENT' as const,
              date: new Date(subscription.created_at),
              clientId: null,
              paymentMethod: this.mapPaymentMethod(subscription.payment_method),
              status: this.mapPaymentStatus(subscription.status),
              isRecurring: true,
              recurringInterval: 'MONTHLY' as const,
              customerEmail: subscription.customer?.email,
              customerName: subscription.customer?.name
            }
            
            syncedSubscriptions.push(transformedSubscription)
          }
          page++
        } else {
          hasMore = false
        }
      }

      return {
        success: true,
        totalSynced: syncedSubscriptions.length,
        subscriptions: syncedSubscriptions
      }
    } catch (error) {
      console.error('Error syncing subscriptions:', error)
      throw error
    }
  }

  private mapPaymentMethod(method: string): string {
    const methodMap: { [key: string]: string } = {
      'credit_card': 'CREDIT_CARD',
      'boleto': 'BANK_SLIP',
      'pix': 'PIX',
      'paypal': 'PAYPAL'
    }
    return methodMap[method] || 'OTHER'
  }

  private mapPaymentStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      'paid': 'PAID',
      'pending': 'PENDING',
      'cancelled': 'CANCELED',
      'refunded': 'CANCELED',
      'expired': 'OVERDUE'
    }
    return statusMap[status] || 'PENDING'
  }

  // Webhook verification
  verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
    try {
      // Implementar verificação de assinatura do webhook
      // Este é um exemplo básico - implementar conforme documentação Eduzz
      const expectedSignature = createHmac('sha256', secret)
        .update(payload)
        .digest('hex')
      
      return signature === expectedSignature
    } catch (error) {
      console.error('Error verifying webhook signature:', error)
      return false
    }
  }
}