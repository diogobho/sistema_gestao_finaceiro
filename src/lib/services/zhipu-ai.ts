import ZAI from 'z-ai-web-dev-sdk'

export class ZhipuAIService {
  private static instance: ZhipuAIService
  private zai: any

  private constructor() {
    this.zai = null
  }

  static getInstance(): ZhipuAIService {
    if (!ZhipuAIService.instance) {
      ZhipuAIService.instance = new ZhipuAIService()
    }
    return ZhipuAIService.instance
  }

  async initialize() {
    try {
      this.zai = await ZAI.create()
      console.log('Zhipu AI service initialized successfully')
    } catch (error) {
      console.error('Failed to initialize Zhipu AI:', error)
      throw error
    }
  }

  async generateDailyPrompt(clientPhase: string, clientObjective?: string): Promise<string> {
    try {
      if (!this.zai) await this.initialize()

      const phasePrompts = {
        'ZERO_TO_5K': 'fase inicial de construção de negócio',
        'FIVEK_TO_10K': 'fase de crescimento e escala',
        'TENK_TO_20K': 'fase de expansão e otimização',
        'TWENTYK_PLUS': 'fase de maturidade e liderança'
      }

      const phaseDescription = phasePrompts[clientPhase as keyof typeof phasePrompts] || 'fase de desenvolvimento'

      const completion = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Você é um coach de negócios experiente que ajuda empreendedores a refletir sobre seu progresso. Crie perguntas reflexivas poderosas e específicas para cada fase do negócio.'
          },
          {
            role: 'user',
            content: `Crie uma pergunta reflexiva diária para um empreendedor na ${phaseDescription}${clientObjective ? ` que tem como objetivo "${clientObjective}"` : ''}. A pergunta deve ser: 1) Específica para a fase atual, 2) Acionável, 3) Inspiradora, 4) Focada em progresso. Apenas a pergunta, sem explicações adicionais.`
          }
        ],
        temperature: 0.7,
        max_tokens: 100
      })

      return completion.choices[0]?.message?.content || 'Como você pode dar um pequeno passo hoje em direção aos seus objetivos?'
    } catch (error) {
      console.error('Error generating daily prompt:', error)
      return 'Como você pode dar um pequeno passo hoje em direção aos seus objetivos?'
    }
  }

  async generateSessionSummary(sessionNotes: string, clientName: string): Promise<string> {
    try {
      if (!this.zai) await this.initialize()

      const completion = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Você é um assistente especializado em criar resumos de sessões de mentoria. Crie resumos claros, acionáveis e motivacionais.'
          },
          {
            role: 'user',
            content: `Crie um resumo profissional da sessão de mentoria com ${clientName} baseado nas seguintes notas: "${sessionNotes}". O resumo deve incluir: 1) Pontos principais discutidos, 2) Insights importantes, 3) Próximos passos acionáveis, 4) Uma mensagem motivacional. Mantenha o tom profissional e encorajador.`
          }
        ],
        temperature: 0.6,
        max_tokens: 300
      })

      return completion.choices[0]?.message?.content || 'Sessão concluída com sucesso.'
    } catch (error) {
      console.error('Error generating session summary:', error)
      return 'Sessão concluída com sucesso.'
    }
  }

  async generateBusinessInsights(financialData: any): Promise<string> {
    try {
      if (!this.zai) await this.initialize()

      const { revenue, expenses, profit, clientCount } = financialData

      const completion = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Você é um analista de negócios experiente que fornece insights acionáveis baseados em dados financeiros.'
          },
          {
            role: 'user',
            content: `Analise os seguintes dados financeiros de uma empresa de mentoria: Receita: R$${revenue}, Despesas: R$${expenses}, Lucro: R$${profit}, Número de Clientes: ${clientCount}. Forneça 3 insights acionáveis específicos para melhorar o desempenho do negócio, considerando o contexto de mentoria e coaching.`
          }
        ],
        temperature: 0.7,
        max_tokens: 250
      })

      return completion.choices[0]?.message?.content || 'Continue focando no crescimento e satisfação dos clientes.'
    } catch (error) {
      console.error('Error generating business insights:', error)
      return 'Continue focando no crescimento e satisfação dos clientes.'
    }
  }

  async generateClientReport(clientData: any): Promise<string> {
    try {
      if (!this.zai) await this.initialize()

      const { name, progress, sessions, objectives, achievements } = clientData

      const completion = await this.zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'Você é um coach profissional que cria relatórios de progresso detalhados e motivacionais para clientes.'
          },
          {
            role: 'user',
            content: `Crie um relatório de progresso para o cliente ${name} com os seguintes dados: Progresso: ${progress}, Sessões realizadas: ${sessions}, Objetivos: ${objectives}, Conquistas: ${achievements}. O relatório deve ser: 1) Celebratório das conquistas, 2) Analítico sobre o progresso, 3) Motivacional para os próximos passos, 4) Profissional e pessoal.`
          }
        ],
        temperature: 0.8,
        max_tokens: 400
      })

      return completion.choices[0]?.message?.content || 'Ótimo progresso! Continue assim.'
    } catch (error) {
      console.error('Error generating client report:', error)
      return 'Ótimo progresso! Continue assim.'
    }
  }
}