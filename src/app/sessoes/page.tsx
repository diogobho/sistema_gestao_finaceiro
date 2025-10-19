'use client'

import React, { useState } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatDateTime } from '@/lib/theme'
import { Plus, Calendar, Clock, MapPin, Video, Users, TrendingUp } from 'lucide-react'
import { NewSessionDialog } from '@/components/forms/new-session-dialog'

const mockSessions = [
  {
    id: 1,
    title: 'Mentoria de Carreira - Sessão 1',
    client: 'João Silva',
    clientAvatar: '/avatars/joao.jpg',
    clientInitials: 'JS',
    type: 'Mentoria',
    date: '2024-01-20',
    time: '11:00',
    duration: 60,
    status: 'scheduled',
    location: 'Online',
    platform: 'zoom',
    notes: 'Discussão sobre objetivos profissionais'
  },
  {
    id: 2,
    title: 'Coaching - Liderança',
    client: 'Maria Santos',
    clientAvatar: '/avatars/maria.jpg',
    clientInitials: 'MS',
    type: 'Coaching',
    date: '2024-01-22',
    time: '12:30',
    duration: 90,
    status: 'scheduled',
    location: 'Online',
    platform: 'teams',
    notes: 'Desenvolvimento de habilidades de liderança'
  },
  {
    id: 3,
    title: 'Mentoria - Avanço na Carreira',
    client: 'Pedro Costa',
    clientAvatar: '/avatars/pedro.jpg',
    clientInitials: 'PC',
    type: 'Mentoria',
    date: '2024-01-25',
    time: '14:00',
    duration: 60,
    status: 'scheduled',
    location: 'Online',
    platform: 'zoom',
    notes: 'Planejamento de próximos passos profissionais'
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'scheduled':
      return <Badge className="bg-blue-100 text-blue-800">Agendada</Badge>
    case 'completed':
      return <Badge className="bg-green-100 text-green-800">Concluída</Badge>
    case 'canceled':
      return <Badge className="bg-red-100 text-red-800">Cancelada</Badge>
    case 'no-show':
      return <Badge className="bg-yellow-100 text-yellow-800">Não compareceu</Badge>
    default:
      return <Badge className="bg-gray-100 text-gray-800">Desconhecido</Badge>
  }
}

const getTypeBadge = (type: string) => {
  switch (type) {
    case 'Mentoria':
      return <Badge variant="secondary" className="bg-purple-100 text-purple-800">Mentoria</Badge>
    case 'Coaching':
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Coaching</Badge>
    default:
      return <Badge variant="secondary">{type}</Badge>
  }
}

export default function SessoesPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('list')
  const [sessions, setSessions] = useState(mockSessions)
  const [loading, setLoading] = useState(false)

  const fetchSessions = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/sessions')
      if (response.ok) {
        const data = await response.json()
        setSessions(data)
      }
    } catch (error) {
      console.error('Erro ao buscar sessões:', error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchSessions()
  }, [])

  // Simple calendar generation
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()
    
    const days = []
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }
    return days
  }

  const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
  const days = getDaysInMonth(currentMonth)

  return (
    <MainLayout userName="Administrador" userRole="Master Admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Sessões</h1>
            <p className="text-gray-600">Agende e gerencie suas sessões de mentoria e coaching</p>
          </div>
          <NewSessionDialog onSessionAdded={fetchSessions}>
            <Button className="mt-4 sm:mt-0 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">
              <Plus className="mr-2 h-4 w-4" />
              Nova Sessão
            </Button>
          </NewSessionDialog>
        </div>

        {/* View Toggle */}
        <div className="flex space-x-2">
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            onClick={() => setViewMode('list')}
            className={viewMode === 'list' ? 'bg-orange-500 hover:bg-orange-600' : ''}
          >
            Lista
          </Button>
          <Button
            variant={viewMode === 'calendar' ? 'default' : 'outline'}
            onClick={() => setViewMode('calendar')}
            className={viewMode === 'calendar' ? 'bg-orange-500 hover:bg-orange-600' : ''}
          >
            Calendário
          </Button>
        </div>

        {viewMode === 'calendar' ? (
          /* Calendar View */
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Calendário de Sessões</CardTitle>
                <p className="text-sm text-gray-600">Gerencie suas sessões de mentoria e coaching</p>
              </div>
              <div className="flex items-center justify-between">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                >
                  Anterior
                </Button>
                <h3 className="text-lg font-semibold capitalize">
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </h3>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                >
                  Próximo
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                  <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
                    {day}
                  </div>
                ))}
                {days.map((day, index) => (
                  <div 
                    key={index} 
                    className={`aspect-square border rounded-lg p-2 ${
                      day ? 'hover:bg-gray-50 cursor-pointer' : ''
                    } ${day === 1 ? 'bg-orange-50 border-orange-200' : ''} ${day === 7 ? 'bg-blue-50 border-blue-200' : ''}`}
                  >
                    {day && (
                      <div className="h-full flex flex-col">
                        <span className="text-sm font-medium">{day}</span>
                        {day === 1 && (
                          <div className="mt-1 text-xs text-orange-600 truncate">
                            01:57 Ana Silva
                          </div>
                        )}
                        {day === 7 && (
                          <div className="mt-1 text-xs text-blue-600 truncate">
                            01:57 Pedro Santos
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          /* List View */
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Próximas Sessões</CardTitle>
                <p className="text-sm text-gray-600">Suas próximas sessões agendadas</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockSessions.map((session) => (
                    <div key={session.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={session.clientAvatar} />
                            <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-500 text-white">
                              {session.clientInitials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              {getStatusBadge(session.status)}
                              {getTypeBadge(session.type)}
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">{session.title}</h3>
                            <p className="text-sm text-gray-600 mb-2">{session.client}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDateTime(session.date)}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Clock className="h-4 w-4" />
                                <span>{session.time} • {session.duration} min</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-4 w-4" />
                                <span>{session.location}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Video className="h-4 w-4" />
                                <span>{session.platform}</span>
                              </div>
                            </div>
                            {session.notes && (
                              <p className="text-sm text-gray-600 mt-2 italic">{session.notes}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            Editar
                          </Button>
                          <Button variant="outline" size="sm">
                            Iniciar
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total de Sessões</CardTitle>
                  <Calendar className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">24</div>
                  <p className="text-xs text-gray-500">Este mês</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Agendadas</CardTitle>
                  <Clock className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">8</div>
                  <p className="text-xs text-gray-500">Próximas 7 dias</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Concluídas</CardTitle>
                  <Users className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">16</div>
                  <p className="text-xs text-gray-500">Este mês</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Taxa de Presença</CardTitle>
                  <TrendingUp className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">92%</div>
                  <p className="text-xs text-gray-500">Média mensal</p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}