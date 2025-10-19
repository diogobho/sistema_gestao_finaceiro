'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Plus } from 'lucide-react'

interface NewRevenueDialogProps {
  children: React.ReactNode
  onRevenueAdded?: () => void
}

interface Client {
  id: string
  name: string
  email: string
}

export function NewRevenueDialog({ children, onRevenueAdded }: NewRevenueDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  
  const getCurrentDate = () => {
    if (!mounted) return '' // Retorna string vazia no servidor
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    value: '',
    date: '',
    paymentMethod: '',
    status: 'PENDING',
    isInstallment: false,
    installments: '',
    clientId: '',
    observations: ''
  })

  useEffect(() => {
    setMounted(true)
    setFormData(prev => ({ ...prev, date: getCurrentDate() }))
  }, [])

  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await fetch('/api/clients')
        if (response.ok) {
          const data = await response.json()
          setClients(data)
        }
      } catch (error) {
        console.error('Erro ao carregar clientes:', error)
      }
    }
    
    if (open) {
      loadClients()
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Validação básica
    if (!formData.description || !formData.value || !formData.date || !formData.category) {
      alert('Por favor, preencha todos os campos obrigatórios.')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/revenues', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: formData.description,
          category: formData.category,
          value: parseFloat(formData.value),
          date: new Date(formData.date).toISOString(),
          paymentMethod: formData.paymentMethod,
          status: formData.status,
          clientId: formData.clientId || null,
          installments: formData.isInstallment && formData.installments ? parseInt(formData.installments) : null
        }),
      })

      if (response.ok) {
        setFormData({
          category: '',
          description: '',
          value: '',
          date: getCurrentDate(),
          paymentMethod: '',
          status: 'PENDING',
          isInstallment: false,
          installments: '',
          clientId: '',
          observations: ''
        })
        setOpen(false)
        onRevenueAdded?.()
      } else {
        const error = await response.json()
        console.error('Erro ao cadastrar receita:', error)
        alert('Erro ao cadastrar receita: ' + (error.error || 'Erro desconhecido'))
      }
    } catch (error) {
      console.error('Erro ao cadastrar receita:', error)
      alert('Erro ao cadastrar receita. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova Receita</DialogTitle>
          <DialogDescription>
            Registre uma nova entrada financeira no sistema.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="category">Categoria *</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MENTORIA">Mentoria</SelectItem>
                  <SelectItem value="COACHING">Coaching</SelectItem>
                  <SelectItem value="WORKSHOP">Workshop</SelectItem>
                  <SelectItem value="CONSULTORIA">Consultoria</SelectItem>
                  <SelectItem value="VENDA_DIGITAL">Venda Digital</SelectItem>
                  <SelectItem value="ASSINATURA">Assinatura</SelectItem>
                  <SelectItem value="OUTROS">Outros</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Ex: Mentoria Individual - João Silva"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="value">Valor (R$) *</Label>
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  value={formData.value}
                  onChange={(e) => handleInputChange('value', e.target.value)}
                  placeholder="1500.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Data *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Método de Pagamento *</Label>
                <Select value={formData.paymentMethod} onValueChange={(value) => handleInputChange('paymentMethod', value)} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PIX">Pix</SelectItem>
                    <SelectItem value="TRANSFER">Transferência Bancária</SelectItem>
                    <SelectItem value="CARD">Cartão de Crédito</SelectItem>
                    <SelectItem value="BANK_SLIP">Boleto</SelectItem>
                    <SelectItem value="CASH">Dinheiro</SelectItem>
                    <SelectItem value="EDUZZ">Eduzz</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pendente</SelectItem>
                    <SelectItem value="CONFIRMED">Confirmado</SelectItem>
                    <SelectItem value="PAID">Pago</SelectItem>
                    <SelectItem value="OVERDUE">Atrasado</SelectItem>
                    <SelectItem value="CANCELED">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="client">Cliente</Label>
              <Select value={formData.clientId} onValueChange={(value) => handleInputChange('clientId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cliente (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Nenhum cliente vinculado</SelectItem>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Label className="text-sm font-medium">Pagamento Parcelado?</Label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="isInstallment"
                      checked={!formData.isInstallment}
                      onChange={() => handleInputChange('isInstallment', false)}
                      className="text-blue-600"
                    />
                    <span className="text-sm">Não</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="isInstallment"
                      checked={formData.isInstallment}
                      onChange={() => handleInputChange('isInstallment', true)}
                      className="text-blue-600"
                    />
                    <span className="text-sm">Sim</span>
                  </label>
                </div>
              </div>

              {formData.isInstallment && (
                <div className="pl-6">
                  <div className="space-y-2">
                    <Label htmlFor="installments">Número de Parcelas *</Label>
                    <Input
                      id="installments"
                      type="number"
                      min="2"
                      max="12"
                      value={formData.installments}
                      onChange={(e) => handleInputChange('installments', e.target.value)}
                      placeholder="Ex: 12"
                      required={formData.isInstallment}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="observations">Observações</Label>
              <Textarea
                id="observations"
                value={formData.observations}
                onChange={(e) => handleInputChange('observations', e.target.value)}
                placeholder="Informações adicionais sobre esta receita"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Cadastrar Receita'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}