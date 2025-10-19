'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { 
  Calendar, 
  CreditCard, 
  Settings, 
  ExternalLink, 
  CheckCircle, 
  AlertCircle,
  Zap,
  Mail,
  MessageSquare,
  FileText,
  RefreshCw,
  Loader2
} from 'lucide-react'

interface IntegrationStatus {
  status: 'healthy' | 'unhealthy' | 'unknown'
  message: string
  details?: any
}

interface HealthStatus {
  timestamp: string
  status: 'healthy' | 'degraded' | 'unhealthy'
  services: {
    database: IntegrationStatus
    environment: IntegrationStatus
  }
  integrations: {
    zhipuAI?: IntegrationStatus
    googleCalendar?: IntegrationStatus
    gmail?: IntegrationStatus
    eduzz?: IntegrationStatus
    n8n?: IntegrationStatus
  }
  statistics?: {
    clients: number
    sessions: number
    financialRecords: number
  }
}

const integrations = [
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Sincronize sessões com seu calendário',
    longDescription: 'Integre suas sessões de mentoria com o Google Calendar para manter tudo organizado em um único lugar.',
    icon: Calendar,
    category: 'Calendário',
    status: 'disconnected',
    features: ['Sincronização automática', 'Eventos em tempo real', 'Notificações'],
    color: 'blue',
    apiPath: 'googleCalendar'
  },
  {
    id: 'eduzz',
    name: 'Eduzz',
    description: 'Importe pagamentos e assinaturas',
    longDescription: 'Sincronize automaticamente seus pagamentos e assinaturas da plataforma Eduzz com o sistema.',
    icon: CreditCard,
    category: 'Pagamentos',
    status: 'disconnected',
    features: ['Importação automática', 'Status de pagamentos', 'Relatórios detalhados'],
    color: 'green',
    apiPath: 'eduzz'
  },
  {
    id: 'n8n',
    name: 'n8n Automation',
    description: 'Automação de processos',
    longDescription: 'Crie fluxos de automação personalizados para integrar suas ferramentas favoritas.',
    icon: Zap,
    category: 'Automação',
    status: 'disconnected',
    features: ['Webhooks personalizados', 'Fluxos ilimitados', 'Integração múltipla'],
    color: 'orange',
    apiPath: 'n8n'
  },
  {
    id: 'email',
    name: 'Email Marketing',
    description: 'Comunicação com clientes',
    longDescription: 'Envie emails automáticos para seus clientes sobre sessões, pagamentos e novidades.',
    icon: Mail,
    category: 'Comunicação',
    status: 'disconnected',
    features: ['Emails automáticos', 'Templates personalizados', 'Segmentação'],
    color: 'purple',
    apiPath: 'gmail'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    description: 'Comunicação instantânea',
    longDescription: 'Envie lembretes de sessão e confirmações via WhatsApp.',
    icon: MessageSquare,
    category: 'Comunicação',
    status: 'disconnected',
    features: ['Mensagens automáticas', 'Lembretes', 'Confirmações'],
    color: 'green',
    apiPath: 'n8n'
  },
  {
    id: 'ai',
    name: 'IA - Zhipu AI',
    description: 'Assistente de IA',
    longDescription: 'Use inteligência artificial para gerar prompts, resumos e insights para suas sessões.',
    icon: Zap,
    category: 'IA',
    status: 'disconnected',
    features: ['Geração de prompts', 'Resumos automáticos', 'Insights inteligentes'],
    color: 'orange',
    apiPath: 'zhipuAI'
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'connected':
    case 'healthy':
      return (
        <Badge className="bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Conectado
        </Badge>
      )
    case 'disconnected':
    case 'unhealthy':
      return (
        <Badge className="bg-red-100 text-red-800">
          <AlertCircle className="w-3 h-3 mr-1" />
          Desconectado
        </Badge>
      )
    case 'error':
      return (
        <Badge className="bg-red-100 text-red-800">
          <AlertCircle className="w-3 h-3 mr-1" />
          Erro
        </Badge>
      )
    default:
      return <Badge className="bg-gray-100 text-gray-800">Desconhecido</Badge>
  }
}

const getColorClasses = (color: string) => {
  switch (color) {
    case 'blue':
      return 'bg-blue-100 text-blue-600 border-blue-200'
    case 'green':
      return 'bg-green-100 text-green-600 border-green-200'
    case 'orange':
      return 'bg-orange-100 text-orange-600 border-orange-200'
    case 'purple':
      return 'bg-purple-100 text-purple-600 border-purple-200'
    case 'red':
      return 'bg-red-100 text-red-600 border-red-200'
    default:
      return 'bg-gray-100 text-gray-600 border-gray-200'
  }
}

export default function IntegracoesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [integrationsState, setIntegrationsState] = useState(integrations)
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const categories = ['all', 'Calendário', 'Pagamentos', 'Automação', 'Comunicação', 'IA']

  const filteredIntegrations = selectedCategory === 'all' 
    ? integrationsState 
    : integrationsState.filter(integration => integration.category === selectedCategory)

  const fetchHealthStatus = async () => {
    try {
      const response = await fetch('/api/health/integrations')
      const data = await response.json()
      setHealthStatus(data)
      
      // Update integrations status based on health check
      setIntegrationsState(prev => 
        prev.map(integration => {
          const apiPath = integration.apiPath
          const integrationHealth = data.integrations[apiPath]
          
          if (integrationHealth) {
            return {
              ...integration,
              status: integrationHealth.status === 'healthy' ? 'connected' : 'disconnected',
              healthDetails: integrationHealth
            }
          }
          
          return integration
        })
      )
    } catch (error) {
      console.error('Erro ao buscar status das integrações:', error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchHealthStatus()
  }, [])

  const handleRefresh = () => {
    setIsRefreshing(true)
    fetchHealthStatus()
  }

  const handleTestIntegration = async (integrationId: string, testParams?: any) => {
    try {
      const response = await fetch('/api/health/integrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          integration: integrationId,
          testParams
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        alert('Teste realizado com sucesso!')
      } else {
        alert(`Erro no teste: ${result.error}`)
      }
    } catch (error) {
      alert(`Erro ao testar integração: ${error.message}`)
    }
  }

  const handleToggleIntegration = (id: string) => {
    setIntegrationsState(prev => 
      prev.map(integration => 
        integration.id === id 
          ? { ...integration, status: integration.status === 'connected' ? 'disconnected' : 'connected' }
          : integration
      )
    )
  }

  return (
    <MainLayout userName="Administrador" userRole="Master Admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Integrações</h1>
            <p className="text-gray-600">Conecte suas ferramentas favoritas para automatizar seu trabalho</p>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              Atualizar
            </Button>
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Gerenciar Integrações
            </Button>
          </div>
        </div>

        {/* System Status */}
        {healthStatus && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className={`mr-2 h-5 w-5 ${
                  healthStatus.status === 'healthy' ? 'text-green-500' : 
                  healthStatus.status === 'degraded' ? 'text-yellow-500' : 'text-red-500'
                }`} />
                Status do Sistema
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    healthStatus.services.database.status === 'healthy' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className="text-sm">Banco de Dados: {healthStatus.services.database.status}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    healthStatus.services.environment.status === 'healthy' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className="text-sm">Ambiente: {healthStatus.services.environment.status}</span>
                </div>
                {healthStatus.statistics && (
                  <div className="text-sm text-gray-600">
                    Clientes: {healthStatus.statistics.clients} | 
                    Sessões: {healthStatus.statistics.sessions} | 
                    Financeiro: {healthStatus.statistics.financialRecords}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(category)}
              className={selectedCategory === category ? 'bg-orange-500 hover:bg-orange-600' : ''}
            >
              {category === 'all' ? 'Todas' : category}
            </Button>
          ))}
        </div>

        {/* Integrations Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredIntegrations.map((integration) => {
            const Icon = integration.icon
            const colorClasses = getColorClasses(integration.color)
            
            return (
              <Card key={integration.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className={`p-3 rounded-lg border ${colorClasses}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    {getStatusBadge(integration.status)}
                  </div>
                  <CardTitle className="text-lg">{integration.name}</CardTitle>
                  <p className="text-sm text-gray-600">{integration.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-gray-700">{integration.longDescription}</p>
                    
                    {/* Health Details */}
                    {integration.healthDetails && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs font-medium text-gray-500 mb-1">Status:</p>
                        <p className="text-xs text-gray-700">{integration.healthDetails.message}</p>
                      </div>
                    )}
                    
                    {/* Features */}
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-500">Recursos:</p>
                      <ul className="space-y-1">
                        {integration.features.map((feature, index) => (
                          <li key={index} className="text-xs text-gray-600 flex items-center">
                            <CheckCircle className="w-3 h-3 mr-2 text-green-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={integration.status === 'connected'}
                          onCheckedChange={() => handleToggleIntegration(integration.id)}
                        />
                        <span className="text-sm text-gray-600">
                          {integration.status === 'connected' ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                      
                      {integration.status === 'connected' ? (
                        <div className="flex space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleTestIntegration(integration.apiPath)}
                          >
                            Testar
                          </Button>
                          <Button variant="outline" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button 
                          size="sm"
                          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                          onClick={() => handleTestIntegration(integration.apiPath)}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Conectar
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Webhooks Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Configuração de Webhooks</CardTitle>
            <p className="text-sm text-gray-600">Configure webhooks para receber eventos em tempo real</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Eventos Disponíveis</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• Novo pagamento recebido</li>
                    <li>• Sessão concluída</li>
                    <li>• Cliente criado</li>
                    <li>• Mudança de fase</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">URL de Webhook</h4>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      placeholder="https://seu-webhook.com/endpoint"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <Button variant="outline" size="sm">
                      Salvar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}