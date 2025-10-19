import { google } from 'googleapis'
import { JWT } from 'google-auth-library'

export class GmailService {
  private static instance: GmailService
  private gmail: any
  private auth: JWT

  private constructor() {
    this.initializeAuth()
  }

  static getInstance(): GmailService {
    if (!GmailService.instance) {
      GmailService.instance = new GmailService()
    }
    return GmailService.instance
  }

  private initializeAuth() {
    try {
      const serviceAccountKey = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}')
      
      this.auth = new JWT({
        email: serviceAccountKey.client_email,
        key: serviceAccountKey.private_key,
        scopes: [
          'https://www.googleapis.com/auth/gmail.send',
          'https://www.googleapis.com/auth/gmail.readonly'
        ]
      })

      this.gmail = google.gmail({ version: 'v1', auth: this.auth })
      console.log('Gmail service initialized successfully')
    } catch (error) {
      console.error('Failed to initialize Gmail:', error)
      throw error
    }
  }

  private createEmail(to: string, subject: string, body: string, isHtml: boolean = false): string {
    const emailLines = []
    emailLines.push(`To: ${to}`)
    emailLines.push(`Subject: ${subject}`)
    emailLines.push('MIME-Version: 1.0')
    emailLines.push(`Content-Type: ${isHtml ? 'text/html' : 'text/plain'}; charset=utf-8`)
    emailLines.push('')
    emailLines.push(body)

    return emailLines.join('\r\n').trim()
  }

  private base64Encode(str: string): string {
    return Buffer.from(str).toString('base64').replace(/\+/g, '-').replace(/\//g, '_')
  }

  async sendEmail(to: string, subject: string, body: string, isHtml: boolean = false) {
    try {
      const email = this.createEmail(to, subject, body, isHtml)
      const encodedEmail = this.base64Encode(email)

      const response = await this.gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedEmail
        }
      })

      return response.data
    } catch (error) {
      console.error('Error sending email:', error)
      throw error
    }
  }

  async sendSessionReminder(sessionData: {
    clientName: string
    clientEmail: string
    sessionTitle: string
    dateTime: string
    platform: string
    mentorName: string
  }) {
    try {
      const sessionDate = new Date(sessionData.dateTime)
      const formattedDate = sessionDate.toLocaleDateString('pt-BR')
      const formattedTime = sessionDate.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })

      const subject = `Lembrete: Sessão de ${sessionData.sessionTitle} - DuoFuturo`
      
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 24px;">DuoFuturo</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Lembrete de Sessão</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 20px;">
            <h2 style="color: #333; margin: 0 0 15px 0;">Olá, ${sessionData.clientName}!</h2>
            <p style="color: #666; line-height: 1.6; margin: 0 0 20px 0;">
              Este é um lembrete da sua sessão de mentoria agendada:
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f97316;">
              <h3 style="color: #333; margin: 0 0 10px 0; font-size: 18px;">
                ${sessionData.sessionTitle}
              </h3>
              <p style="color: #666; margin: 5px 0;">
                <strong>Data:</strong> ${formattedDate}
              </p>
              <p style="color: #666; margin: 5px 0;">
                <strong>Horário:</strong> ${formattedTime}
              </p>
              <p style="color: #666; margin: 5px 0;">
                <strong>Plataforma:</strong> ${sessionData.platform}
              </p>
              <p style="color: #666; margin: 5px 0;">
                <strong>Mentor:</strong> ${sessionData.mentorName}
              </p>
            </div>
          </div>
          
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="color: #856404; margin: 0; font-size: 14px;">
              <strong>Dica:</strong> Prepare-se com antecedência para aproveitar ao máximo sua sessão!
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #666; font-size: 14px; margin: 0;">
              Se precisar reagendar ou tiver alguma dúvida, entre em contato conosco.
            </p>
            <p style="color: #666; font-size: 14px; margin: 10px 0 0 0;">
              Atenciosamente,<br>
              Equipe DuoFuturo
            </p>
          </div>
        </div>
      `

      return await this.sendEmail(sessionData.clientEmail, subject, htmlBody, true)
    } catch (error) {
      console.error('Error sending session reminder:', error)
      throw error
    }
  }

  async sendWelcomeEmail(clientData: {
    clientName: string
    clientEmail: string
    mentorName: string
    companyName: string
  }) {
    try {
      const subject = 'Bem-vindo(a) à DuoFuturo!'
      
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 24px;">DuoFuturo</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Bem-vindo(a)!</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 20px;">
            <h2 style="color: #333; margin: 0 0 15px 0;">Olá, ${clientData.clientName}!</h2>
            <p style="color: #666; line-height: 1.6; margin: 0 0 20px 0;">
              Seja muito bem-vindo(a) à <strong>DuoFuturo</strong>! Estamos muito felizes em ter você conosco nesta jornada de transformação e crescimento.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f97316;">
              <h3 style="color: #333; margin: 0 0 10px 0;">Seu Mentor</h3>
              <p style="color: #666; margin: 5px 0;">
                <strong>Nome:</strong> ${clientData.mentorName}
              </p>
              <p style="color: #666; margin: 5px 0;">
                <strong>Empresa:</strong> ${clientData.companyName}
              </p>
            </div>
          </div>
          
          <div style="background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="color: #0c5460; margin: 0; font-size: 14px;">
              <strong>Próximos Passos:</strong> Em breve você receberá o contato do seu mentor para agendar sua primeira sessão.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #666; font-size: 14px; margin: 0;">
              Estamos aqui para apoiar você em cada passo desta jornada!
            </p>
            <p style="color: #666; font-size: 14px; margin: 10px 0 0 0;">
              Atenciosamente,<br>
              Equipe DuoFuturo
            </p>
          </div>
        </div>
      `

      return await this.sendEmail(clientData.clientEmail, subject, htmlBody, true)
    } catch (error) {
      console.error('Error sending welcome email:', error)
      throw error
    }
  }

  async sendPaymentConfirmation(paymentData: {
    clientName: string
    clientEmail: string
    amount: number
    description: string
    paymentDate: string
  }) {
    try {
      const subject = 'Confirmação de Pagamento - DuoFuturo'
      
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #22c55e, #16a34a); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 24px;">DuoFuturo</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Pagamento Confirmado!</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 25px; border-radius: 10px; margin-bottom: 20px;">
            <h2 style="color: #333; margin: 0 0 15px 0;">Olá, ${paymentData.clientName}!</h2>
            <p style="color: #666; line-height: 1.6; margin: 0 0 20px 0;">
              Seu pagamento foi processado com sucesso. Abaixo estão os detalhes:
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #22c55e;">
              <h3 style="color: #333; margin: 0 0 10px 0;">Detalhes do Pagamento</h3>
              <p style="color: #666; margin: 5px 0;">
                <strong>Descrição:</strong> ${paymentData.description}
              </p>
              <p style="color: #666; margin: 5px 0;">
                <strong>Valor:</strong> R$ ${paymentData.amount.toFixed(2)}
              </p>
              <p style="color: #666; margin: 5px 0;">
                <strong>Data:</strong> ${new Date(paymentData.paymentDate).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>
          
          <div style="background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="color: #0c5460; margin: 0; font-size: 14px;">
              <strong>Agradecemos sua confiança!</strong> Continuamos comprometidos em oferecer o melhor serviço para você.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #666; font-size: 14px; margin: 0;">
              Em caso de dúvidas, entre em contato conosco.
            </p>
            <p style="color: #666; font-size: 14px; margin: 10px 0 0 0;">
              Atenciosamente,<br>
              Equipe DuoFuturo
            </p>
          </div>
        </div>
      `

      return await this.sendEmail(paymentData.clientEmail, subject, htmlBody, true)
    } catch (error) {
      console.error('Error sending payment confirmation:', error)
      throw error
    }
  }
}