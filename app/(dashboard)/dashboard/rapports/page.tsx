import { createClient } from '@/lib/supabase/server'
import { InvoicePdfButton } from '@/components/rapports/invoice-pdf-button'

function formatCFA(amount: number) {
  return new Intl.NumberFormat('fr-BJ', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(amount)
}

export default async function RapportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id)
    .single()

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*, clients(name, company, email, address)')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  const totalPaid = invoices?.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0) ?? 0
  const totalPending = invoices?.filter(i => i.status === 'sent').reduce((sum, i) => sum + i.total, 0) ?? 0
  const totalOverdue = invoices?.filter(i => i.status === 'overdue').reduce((sum, i) => sum + i.total, 0) ?? 0

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-semibold text-white">Rapports</h1>
        <p className="text-zinc-400 text-sm mt-1">Exportez vos factures en PDF</p>
      </div>

      {/* Résumé global */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <p className="text-xs text-zinc-500 mb-2">Total encaissé</p>
          <p className="text-2xl font-semibold text-emerald-400">{formatCFA(totalPaid)}</p>
        </div>
        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <p className="text-xs text-zinc-500 mb-2">En attente</p>
          <p className="text-2xl font-semibold text-amber-400">{formatCFA(totalPending)}</p>
        </div>
        <div className="bg-[#111113] border border-zinc-800 rounded-xl p-5">
          <p className="text-xs text-zinc-500 mb-2">En retard</p>
          <p className="text-2xl font-semibold text-red-400">{formatCFA(totalOverdue)}</p>
        </div>
      </div>

      {/* Liste factures avec export PDF */}
      <div className="bg-[#111113] border border-zinc-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-medium text-white">Exporter une facture en PDF</h2>
        </div>
        <div className="divide-y divide-zinc-800">
          {!invoices || invoices.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-zinc-400 text-sm">Aucune facture à exporter</p>
            </div>
          ) : (
            invoices.map(invoice => (
              <div key={invoice.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#7F77DD]">{invoice.invoice_number}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{invoice.clients?.name} · {formatCFA(invoice.total)}</p>
                </div>
                <InvoicePdfButton
                  invoice={invoice}
                  profile={profile}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}