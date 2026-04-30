import { createClient } from '@/lib/supabase/server'
import { CheckCircle, Clock, AlertCircle } from 'lucide-react'

function formatCFA(amount: number) {
  return new Intl.NumberFormat('fr-BJ', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(amount)
}

export default async function PaiementsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*, clients(name, company)')
    .eq('user_id', user?.id)
    .order('due_date', { ascending: true })

  const paid = invoices?.filter(i => i.status === 'paid') ?? []
  const pending = invoices?.filter(i => i.status === 'sent') ?? []
  const overdue = invoices?.filter(i => i.status === 'overdue') ?? []

  const totalPaid = paid.reduce((sum, i) => sum + i.total, 0)
  const totalPending = pending.reduce((sum, i) => sum + i.total, 0)
  const totalOverdue = overdue.reduce((sum, i) => sum + i.total, 0)

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-semibold text-white">Paiements</h1>
        <p className="text-zinc-400 text-sm mt-1">Suivi de vos encaissements</p>
      </div>

      {/* Résumé */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            <span className="text-xs text-zinc-500">Encaissé</span>
          </div>
          <p className="text-2xl font-semibold text-white">{formatCFA(totalPaid)}</p>
          <p className="text-xs text-zinc-500 mt-1">{paid.length} facture{paid.length > 1 ? 's' : ''}</p>
        </div>

        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-amber-500" />
            <span className="text-xs text-zinc-500">En attente</span>
          </div>
          <p className="text-2xl font-semibold text-white">{formatCFA(totalPending)}</p>
          <p className="text-xs text-zinc-500 mt-1">{pending.length} facture{pending.length > 1 ? 's' : ''}</p>
        </div>

        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <span className="text-xs text-zinc-500">En retard</span>
          </div>
          <p className="text-2xl font-semibold text-white">{formatCFA(totalOverdue)}</p>
          <p className="text-xs text-zinc-500 mt-1">{overdue.length} facture{overdue.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Factures en retard */}
      {overdue.length > 0 && (
        <div className="bg-[#111113] border border-red-900/50 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-red-900/50 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-400" />
            <h2 className="text-sm font-medium text-red-400">Factures en retard</h2>
          </div>
          <div className="divide-y divide-zinc-800">
            {overdue.map(invoice => (
              <div key={invoice.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-300">{invoice.clients?.name}</p>
                  <p className="text-xs text-zinc-500">{invoice.invoice_number} · Échéance {new Date(invoice.due_date).toLocaleDateString('fr-BJ')}</p>
                </div>
                <span className="text-sm font-semibold text-red-400">{formatCFA(invoice.total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Factures en attente */}
      {pending.length > 0 && (
        <div className="bg-[#111113] border border-zinc-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-medium text-amber-400">En attente de paiement</h2>
          </div>
          <div className="divide-y divide-zinc-800">
            {pending.map(invoice => (
              <div key={invoice.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-300">{invoice.clients?.name}</p>
                  <p className="text-xs text-zinc-500">{invoice.invoice_number} · Échéance {new Date(invoice.due_date).toLocaleDateString('fr-BJ')}</p>
                </div>
                <span className="text-sm font-semibold text-amber-400">{formatCFA(invoice.total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Factures payées */}
      {paid.length > 0 && (
        <div className="bg-[#111113] border border-zinc-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-medium text-emerald-400">Paiements reçus</h2>
          </div>
          <div className="divide-y divide-zinc-800">
            {paid.map(invoice => (
              <div key={invoice.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-300">{invoice.clients?.name}</p>
                  <p className="text-xs text-zinc-500">{invoice.invoice_number}</p>
                </div>
                <span className="text-sm font-semibold text-emerald-400">{formatCFA(invoice.total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!invoices || invoices.length === 0 && (
        <div className="bg-[#111113] border border-zinc-800 rounded-xl text-center py-16">
          <p className="text-zinc-400 text-sm">Aucune facture pour le moment</p>
        </div>
      )}
    </div>
  )
}