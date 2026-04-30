'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Trash2 } from 'lucide-react'
import { createInvoiceAction } from '@/lib/actions/invoices'
import type { Client } from '@/types'

interface InvoiceFormProps {
  clients: Client[]
}

interface Item {
  description: string
  quantity: number
  unit_price: number
  total: number
}

function formatCFA(amount: number) {
  return new Intl.NumberFormat('fr-BJ', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function InvoiceForm({ clients }: InvoiceFormProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [clientId, setClientId] = useState('')
  const [taxRate, setTaxRate] = useState(0)
  const [items, setItems] = useState<Item[]>([
    { description: '', quantity: 1, unit_price: 0, total: 0 }
  ])

  const subtotal = items.reduce((sum, item) => sum + item.total, 0)
  const taxAmount = (subtotal * taxRate) / 100
  const total = subtotal + taxAmount

  function updateItem(index: number, field: keyof Item, value: string | number) {
    const updated = [...items]
    updated[index] = { ...updated[index], [field]: value }
    if (field === 'quantity' || field === 'unit_price') {
      updated[index].total = updated[index].quantity * updated[index].unit_price
    }
    setItems(updated)
  }

  function addItem() {
    setItems([...items, { description: '', quantity: 1, unit_price: 0, total: 0 }])
  }

  function removeItem(index: number) {
    if (items.length === 1) return
    setItems(items.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!clientId) { toast.error('Sélectionnez un client'); return }
    if (items.some(i => !i.description)) { toast.error('Remplissez toutes les descriptions'); return }

    setIsLoading(true)
    const form = e.currentTarget
    const data = new FormData(form)

    const result = await createInvoiceAction({
      client_id: clientId,
      due_date: data.get('due_date') as string,
      items,
      tax_rate: taxRate,
      notes: data.get('notes') as string,
    })

    setIsLoading(false)

    if (result.success) {
      toast.success('Facture créée !')
      setOpen(false)
      setItems([{ description: '', quantity: 1, unit_price: 0, total: 0 }])
      setClientId('')
    } else {
      toast.error(result.error || 'Erreur')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#534AB7] hover:bg-[#4A42A3] text-white border-0">
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle facture
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl bg-[#111113] border-zinc-800 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Nouvelle facture</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Client + Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-zinc-300 text-sm">Client *</Label>
              <Select onValueChange={setClientId} required>
                <SelectTrigger className="bg-zinc-900 border-zinc-700 text-white">
                  <SelectValue placeholder="Choisir un client" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700">
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id} className="text-white">
                      {client.name} {client.company ? `— ${client.company}` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-zinc-300 text-sm">Date d'échéance *</Label>
              <Input
                name="due_date"
                type="date"
                required
                className="bg-zinc-900 border-zinc-700 text-white"
              />
            </div>
          </div>

          {/* Items */}
          <div className="space-y-3">
            <Label className="text-zinc-300 text-sm">Prestations</Label>
            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-12 md:col-span-5">
                  <Input
                    placeholder="Description"
                    value={item.description}
                    onChange={e => updateItem(index, 'description', e.target.value)}
                    className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 text-sm"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Input
                    type="number"
                    min="1"
                    placeholder="Qté"
                    value={item.quantity}
                    onChange={e => updateItem(index, 'quantity', Number(e.target.value))}
                    className="bg-zinc-900 border-zinc-700 text-white text-sm"
                  />
                </div>
                <div className="col-span-5 md:col-span-3">
                  <Input
                    type="number"
                    min="0"
                    placeholder="Prix unitaire"
                    value={item.unit_price}
                    onChange={e => updateItem(index, 'unit_price', Number(e.target.value))}
                    className="bg-zinc-900 border-zinc-700 text-white text-sm"
                  />
                </div>
                <div className="col-span-2 md:col-span-1 text-xs text-zinc-400 text-right">
                  {formatCFA(item.total)}
                </div>
                <div className="col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="text-zinc-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addItem}
              className="text-sm text-[#7F77DD] hover:text-[#AFA9EC] transition-colors flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              Ajouter une ligne
            </button>
          </div>

          {/* Tax + Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-zinc-300 text-sm">TVA (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={taxRate}
                onChange={e => setTaxRate(Number(e.target.value))}
                className="bg-zinc-900 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-zinc-300 text-sm">Notes</Label>
              <Input
                name="notes"
                placeholder="ex: Paiement sous 30 jours"
                className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
              />
            </div>
          </div>

          {/* Totaux */}
          <div className="bg-zinc-900 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Sous-total</span>
              <span className="text-white">{formatCFA(subtotal)}</span>
            </div>
            {taxRate > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">TVA ({taxRate}%)</span>
                <span className="text-white">{formatCFA(taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-semibold border-t border-zinc-700 pt-2 mt-2">
              <span className="text-white">Total</span>
              <span className="text-[#7F77DD]">{formatCFA(total)}</span>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-[#534AB7] hover:bg-[#4A42A3] text-white border-0 h-11"
            disabled={isLoading || !clientId}
          >
            {isLoading ? 'Création...' : 'Créer la facture'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}