'use client'

import React, { useState } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDateTime } from '@/lib/theme'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Users, 
  UserCheck, 
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Mail,
  Calendar
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { NewUserDialog } from '@/components/forms/new-user-dialog'

const mockUsers = [
  {
    id: 1,
    name: 'Mentor Exemplo',
    email: 'mentor@demo.com',
    role: 'MENTOR',
    status: 'approved',
    company: 'Empresa Demo',
    clients: 3,
    sessions: 0,
    lastAccess: 'Nunca',
    initials: 'ME',
    registrationDate: '2024-01-10T10:00:00.000Z'
  },
  {
    id: 2,
    name: 'Administrador',
    email: 'admin@demo.com',
    role: 'ADMIN',
    status: 'approved',
    company: 'Empresa Demo',
    clients: 0,
    sessions: 0,
    lastAccess: 'Nunca',
    initials: 'AD',
    registrationDate: '2024-01-09T15:30:00.000Z'
  },
  {
    id: 3,
    name: 'Master Administrator',
    email: 'master@demo.com',
    role: 'MASTER_ADMIN',
    status: 'approved',
    company: 'Empresa Demo',
    clients: 0,
    sessions: 0,
    lastAccess: 'Nunca',
    initials: 'MA',
    registrationDate: '2024-01-08T09:15:00.000Z'
  },
  {
    id: 4,
    name: 'João Mentor',
    email: 'mentor@exemplo.com',
    role: 'MENTOR',
    status: 'approved',
    company: 'Mentoria & Coaching Ltda',
    clients: 6,
    sessions: 6,
    lastAccess: '02/10/2025',
    initials: 'JM',
    registrationDate: '2024-01-05T14:20:00.000Z'
  },
  {
    id: 5,
    name: 'Carlos Mentor',
    email: 'carlos@novo.com',
    role: 'MENTOR',
    status: 'pending',
    company: 'Coaching Pro',
    clients: 0,
    sessions: 0,
    lastAccess: 'Nunca',
    initials: 'CM',
    registrationDate: '2024-01-15T11:45:00.000Z'
  },
  {
    id: 6,
    name: 'Ana Coach',
    email: 'ana@coach.com',
    role: 'MENTOR',
    status: 'pending',
    company: 'Life Coaching',
    clients: 0,
    sessions: 0,
    lastAccess: 'Nunca',
    initials: 'AC',
    registrationDate: '2024-01-16T16:30:00.000Z'
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'approved':
      return <Badge className="bg-green-100 text-green-800">Ativo</Badge>
    case 'pending':
      return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
    case 'rejected':
      return <Badge className="bg-red-100 text-red-800">Rejeitado</Badge>
    default:
      return <Badge className="bg-gray-100 text-gray-800">Desconhecido</Badge>
  }
}

const getRoleBadge = (role: string) => {
  switch (role) {
    case 'MASTER_ADMIN':
      return <Badge className="bg-purple-100 text-purple-800">Master Admin</Badge>
    case 'ADMIN':
      return <Badge className="bg-blue-100 text-blue-800">Admin</Badge>
    case 'MENTOR':
      return <Badge className="bg-orange-100 text-orange-800">Mentor</Badge>
    default:
      return <Badge className="bg-gray-100 text-gray-800">{role}</Badge>
  }
}

export default function AdminPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [roleFilter, setRoleFilter] = useState('all')
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [approveDialogOpen, setApproveDialogOpen] = useState(false)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [users, setUsers] = useState(mockUsers)
  const [loading, setLoading] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/users')
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchUsers()
  }, [])

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.company.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter
    const matchesRole = roleFilter === 'all' || user.role === roleFilter
    return matchesSearch && matchesStatus && matchesRole
  })

  const pendingUsers = filteredUsers.filter(user => user.status === 'pending')
  const approvedUsers = filteredUsers.filter(user => user.status === 'approved')
  const totalUsers = filteredUsers.length
  const totalMentors = filteredUsers.filter(user => user.role === 'MENTOR').length

  const handleApproveUser = (user: any) => {
    setSelectedUser(user)
    setApproveDialogOpen(true)
  }

  const handleRejectUser = (user: any) => {
    setSelectedUser(user)
    setRejectDialogOpen(true)
  }

  const confirmApprove = () => {
    // Simulate approval
    console.log(`Approved user: ${selectedUser?.name}`)
    setApproveDialogOpen(false)
    setSelectedUser(null)
  }

  const confirmReject = () => {
    // Simulate rejection
    console.log(`Rejected user: ${selectedUser?.name}`)
    setRejectDialogOpen(false)
    setSelectedUser(null)
  }

  return (
    <MainLayout userName="Administrador" userRole="Master Admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Painel Administrativo</h1>
            <p className="text-gray-600">Gestão de Usuários</p>
          </div>
          <NewUserDialog onUserAdded={fetchUsers}>
            <Button className="mt-4 sm:mt-0 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700">
              <Plus className="mr-2 h-4 w-4" />
              Novo Usuário
            </Button>
          </NewUserDialog>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{totalUsers}</div>
              <p className="text-xs text-gray-500">Cadastrados no sistema</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Usuários Ativos</CardTitle>
              <UserCheck className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{approvedUsers.length}</div>
              <p className="text-xs text-gray-500">Com acesso ao sistema</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Pendentes</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{pendingUsers.length}</div>
              <p className="text-xs text-gray-500">Aguardando aprovação</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Mentores</CardTitle>
              <Users className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{totalMentors}</div>
              <p className="text-xs text-gray-500">Mentores e coaches</p>
            </CardContent>
          </Card>
        </div>

        {/* Pending Approvals Alert */}
        {pendingUsers.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800 flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Aprovações Pendentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-yellow-700 mb-4">
                Você tem {pendingUsers.length} usuário(s) aguardando aprovação de acesso.
              </p>
              <div className="space-y-2">
                {pendingUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={`/avatars/${user.id}.jpg`} />
                        <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-500 text-white text-xs">
                          {user.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email} • {user.company}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleRejectUser(user)}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Rejeitar
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => handleApproveUser(user)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Aprovar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Buscar usuários..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="approved">Ativos</SelectItem>
                  <SelectItem value="pending">Pendentes</SelectItem>
                  <SelectItem value="rejected">Rejeitados</SelectItem>
                </SelectContent>
              </Select>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Função" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="MASTER_ADMIN">Master Admin</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="MENTOR">Mentor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Lista de Usuários</CardTitle>
            <p className="text-sm text-gray-600">{filteredUsers.length} usuários encontrados</p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Usuário</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Função</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Empresa</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Clientes</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Sessões</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Último Acesso</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={`/avatars/${user.id}.jpg`} />
                            <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-500 text-white text-xs">
                              {user.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="py-3 px-4">
                        {getStatusBadge(user.status)}
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm text-gray-900">{user.company}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm text-gray-900">{user.clients}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm text-gray-900">{user.sessions}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm text-gray-900">{user.lastAccess}</p>
                      </td>
                      <td className="py-3 px-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Ver detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Mail className="h-4 w-4 mr-2" />
                              Enviar email
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Calendar className="h-4 w-4 mr-2" />
                              Ver agenda
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {user.status === 'pending' && (
                              <>
                                <DropdownMenuItem 
                                  onClick={() => handleApproveUser(user)}
                                  className="text-green-600"
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Aprovar
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleRejectUser(user)}
                                  className="text-red-600"
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Rejeitar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                              </>
                            )}
                            <DropdownMenuItem className="text-red-600">
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aprovar Usuário</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja aprovar o acesso de {selectedUser?.name} ao sistema?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={confirmApprove} className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="h-4 w-4 mr-2" />
              Aprovar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Usuário</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja rejeitar o acesso de {selectedUser?.name} ao sistema?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmReject}>
              <XCircle className="h-4 w-4 mr-2" />
              Rejeitar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  )
}