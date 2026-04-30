import { createClient } from '@/lib/supabase/server'
import { TrendingUp, FileText, Users, Clock } from 'lucide-react'

function formatCFA(amount: number) {
  return new Intl.NumberFormat('fr-BJ', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(amount)
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*, clients(name)')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  const { data: clients } = await supabase
    .from('clients')
    .select('id')
    .eq('user_id', user?.id)

  const totalRevenue = invoices
    ?.filter(i => i.status === 'paid')
    .reduce((sum, i) => sum + i.total, 0) ?? 0

  const totalPending = invoices
    ?.filter(i => i.status === 'sent')
    .reduce((sum, i) => sum + i.total, 0) ?? 0

  const totalOverdue = invoices
    ?.filter(i => i.status === 'overdue')
    .reduce((sum, i) => sum + i.total, 0) ?? 0

  const recentInvoices = invoices?.slice(0, 5) ?? []

  const statusConfig = {
    draft: { label: 'Brouillon', bg: 'bg-zinc-800', text: 'text-zinc-400' },
    sent: { label: 'Envoyée', bg: 'bg-amber-900/30', text: 'text-amber-400' },
    paid: { label: 'Payée', bg: 'bg-emerald-900/30', text: 'text-emerald-400' },
    overdue: { label: 'En retard', bg: 'bg-red-900/30', text: 'text-red-400' },
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Bienvenue, {user?.user_metadata?.full_name?.split(' ')[0]} 👋
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">Chiffre d'affaires</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-semibold text-white">{formatCFA(totalRevenue)}</p>
          <p className="text-xs text-zinc-500 mt-1">Factures payées</p>
        </div>

        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">En attente</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-semibold text-white">{formatCFA(totalPending)}</p>
          <p className="text-xs text-zinc-500 mt-1">À encaisser</p>
        </div>

        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">En retard</span>
            <FileText className="h-4 w-4 text-red-500" />
          </div>
          <p className="text-2xl font-semibold text-white">{formatCFA(totalOverdue)}</p>
          <p className="text-xs text-zinc-500 mt-1">Relances nécessaires</p>
        </div>

        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">Clients actifs</span>
            <Users className="h-4 w-4 text-[#7F77DD]" />
          </div>
          <p className="text-2xl font-semibold text-white">{clients?.length ?? 0}</p>
          <p className="text-xs text-zinc-500 mt-1">Total clients</p>
        </div>
      </div>

      {/* Recent invoices */}
      <div className="bg-[#111113] border border-zinc-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-medium text-white">Factures récentes</h2>
          <a href="/dashboard/factures" className="text-xs text-[#7F77DD] hover:text-[#AFA9EC] transition-colors">
            Voir tout →
          </a>
        </div>

        {recentInvoices.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📄</p>
            <p className="text-zinc-400 text-sm">Aucune facture</p>
            <p className="text-zinc-600 text-xs mt-1">Créez votre première facture</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Numéro</th>
                <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Client</th>
                <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Date</th>
                <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Statut</th>
                <th className="text-right text-xs text-zinc-500 font-medium px-6 py-3">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {recentInvoices.map(invoice => {
                const status = statusConfig[invoice.status as keyof typeof statusConfig]
                return (
                  <tr key={invoice.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-[#7F77DD] font-medium">
                      {invoice.invoice_number}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-300">
                      {invoice.clients?.name ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-500">
                      {new Date(invoice.issue_date).toLocaleDateString('fr-BJ')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${status.bg} ${status.text}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-white font-medium text-right">
                      {formatCFA(invoice.total)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}