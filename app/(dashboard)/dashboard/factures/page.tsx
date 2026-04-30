import { createClient } from '@/lib/supabase/server'
import { StatusSelect } from '@/components/factures/status-select'
import { InvoiceForm } from '@/components/factures/invoice-form'
import { deleteInvoiceAction } from '@/lib/actions/invoices'
import { FileText, Trash2 } from 'lucide-react'

function formatCFA(amount: number) {
  return new Intl.NumberFormat('fr-BJ', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(amount)
}

const statusConfig = {
  draft: { label: 'Brouillon', bg: 'bg-zinc-800', text: 'text-zinc-400' },
  sent: { label: 'Envoyée', bg: 'bg-amber-900/30', text: 'text-amber-400' },
  paid: { label: 'Payée', bg: 'bg-emerald-900/30', text: 'text-emerald-400' },
  overdue: { label: 'En retard', bg: 'bg-red-900/30', text: 'text-red-400' },
}

export default async function FacturesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*, clients(name, company)')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  const { data: clients } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', user?.id)

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-white">Factures</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {invoices?.length ?? 0} facture{(invoices?.length ?? 0) > 1 ? 's' : ''}
          </p>
        </div>
        <InvoiceForm clients={clients ?? []} />
      </div>

      {/* Liste */}
      {!invoices || invoices.length === 0 ? (
        <div className="bg-[#111113] border border-zinc-800 rounded-xl text-center py-16">
          <FileText className="h-10 w-10 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-400 font-medium">Aucune facture</p>
          <p className="text-zinc-600 text-sm mt-1">Créez votre première facture</p>
        </div>
      ) : (
        <div className="bg-[#111113] border border-zinc-800 rounded-xl overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Numéro</th>
                  <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Client</th>
                  <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Échéance</th>
                  <th className="text-left text-xs text-zinc-500 font-medium px-6 py-3">Statut</th>
                  <th className="text-right text-xs text-zinc-500 font-medium px-6 py-3">Montant</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {invoices.map(invoice => (
                  <tr key={invoice.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-[#7F77DD] font-medium">
                      {invoice.invoice_number}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-zinc-300">{invoice.clients?.name}</p>
                      {invoice.clients?.company && (
                        <p className="text-xs text-zinc-500">{invoice.clients.company}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-500">
                      {new Date(invoice.due_date).toLocaleDateString('fr-BJ')}
                    </td>
                    <td className="px-6 py-4">
                      <StatusSelect id={invoice.id} status={invoice.status} />
                    </td>
                    <td className="px-6 py-4 text-sm text-white font-medium text-right">
                      {formatCFA(invoice.total)}
                    </td>
                    <td className="px-6 py-4">
                      <form action={async () => {
                        'use server'
                        await deleteInvoiceAction(invoice.id)
                      }}>
                        <button type="submit" className="text-zinc-600 hover:text-red-400 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-zinc-800">
            {invoices.map(invoice => {
              const status = statusConfig[invoice.status as keyof typeof statusConfig]
              return (
                <div key={invoice.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#7F77DD] font-medium">{invoice.invoice_number}</span>
                    <StatusSelect id={invoice.id} status={invoice.status} />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-300">{invoice.clients?.name}</p>
                    {invoice.clients?.company && (
                      <p className="text-xs text-zinc-500">{invoice.clients.company}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">
                      Échéance : {new Date(invoice.due_date).toLocaleDateString('fr-BJ')}
                    </span>
                    <span className="text-sm text-white font-semibold">{formatCFA(invoice.total)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}