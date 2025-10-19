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

interface NewExpenseDialogProps {
  children: React.ReactNode
  onExpenseAdded?: () => void
}

export function NewExpenseDialog({ children, onExpenseAdded }: NewExpenseDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  
  const getCurrentDate = () => {
    if (!mounted) return '' // Retorna string vazia no servidor
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  
  const [formData, setFormData] = useState({
    type: '',
    category: '',
    description: '',
    value: '',
    date: '',
    paymentMethod: '',
    status: 'PENDING',
    isInstallment: false,
    installments: '',
    observations: ''
  })

  useEffect(() => {
    setMounted(true)
    setFormData(prev => ({ ...prev, date: getCurrentDate() }))
  }, [])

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
      const response = await fetch('/api/expenses', {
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
          installments: formData.isInstallment && formData.installments ? parseInt(formData.installments) : null
        }),
      })

      if (response.ok) {
        setFormData({
          type: '',
          category: '',
          description: '',
          value: '',
          date: getCurrentDate(),
          paymentMethod: '',
          status: 'PENDING',
          isInstallment: false,
          installments: '',
          observations: ''
        })
        setOpen(false)
        onExpenseAdded?.()
      } else {
        const error = await response.json()
        console.error('Erro ao cadastrar despesa:', error)
        alert('Erro ao cadastrar despesa: ' + (error.error || 'Erro desconhecido'))
      }
    } catch (error) {
      console.error('Erro ao cadastrar despesa:', error)
      alert('Erro ao cadastrar despesa. Tente novamente.')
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
          <DialogTitle>Nova Despesa</DialogTitle>
          <DialogDescription>
            Registre uma nova despesa no sistema.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo *</Label>
                <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixa">Fixa</SelectItem>
                    <SelectItem value="variavel">Variável</SelectItem>
                    <SelectItem value="investimento">Investimento</SelectItem>
                    <SelectItem value="imprevisto">Imprevisto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Categoria *</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SOFTWARE">Software</SelectItem>
                    <SelectItem value="MARKETING">Marketing</SelectItem>
                    <SelectItem value="IMPOSTOS">Impostos</SelectItem>
                    <SelectItem value="ALUGUEL">Aluguel</SelectItem>
                    <SelectItem value="ESCRITORIO">Escritório</SelectItem>
                    <SelectItem value="OUTROS">Outros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Ex: Assinatura Zoom Pro"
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
                  placeholder="299.00"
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
                    <SelectItem value="DEBIT_CARD">Cartão de Débito</SelectItem>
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
                    <SelectItem value="PAID">Pago</SelectItem>
                    <SelectItem value="OVERDUE">Atrasado</SelectItem>
                    <SelectItem value="CANCELED">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
                placeholder="Informações adicionais sobre esta despesa"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Cadastrar Despesa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}