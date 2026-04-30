'use client'

import { updateInvoiceStatus } from '@/lib/actions/invoices'
import { toast } from 'sonner'

const statusConfig = {
  draft: { label: 'Brouillon', bg: 'bg-zinc-800', text: 'text-zinc-400' },
  sent: { label: 'Envoyée', bg: 'bg-amber-900/30', text: 'text-amber-400' },
  paid: { label: 'Payée', bg: 'bg-emerald-900/30', text: 'text-emerald-400' },
  overdue: { label: 'En retard', bg: 'bg-red-900/30', text: 'text-red-400' },
}

export function StatusSelect({ id, status }: { id: string; status: string }) {
  const config = statusConfig[status as keyof typeof statusConfig]

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const result = await updateInvoiceStatus(id, e.target.value)
    if (result.success) {
      toast.success('Statut mis à jour !')
    } else {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  return (
    <select
      defaultValue={status}
      onChange={handleChange}
      className={`text-xs px-2.5 py-1 rounded-full font-medium border-0 cursor-pointer ${config.bg} ${config.text}`}
    >
      <option value="draft">Brouillon</option>
      <option value="sent">Envoyée</option>
      <option value="paid">Payée</option>
      <option value="overdue">En retard</option>
    </select>
  )
}