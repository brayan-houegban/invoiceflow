import { createClient } from '@/lib/supabase/server'
import { ClientForm } from '@/components/clients/client-form'
import { deleteClientAction } from '@/lib/actions/clients'
import { Users, Mail, Phone, Building2, Trash2 } from 'lucide-react'

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: clients } = await supabase
    .from('clients')
    .select('*, invoices(id, total, status)')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Clients</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {clients?.length ?? 0} client{(clients?.length ?? 0) > 1 ? 's' : ''}
          </p>
        </div>
        <ClientForm />
      </div>

      {/* Liste */}
      {!clients || clients.length === 0 ? (
        <div className="bg-[#111113] border border-zinc-800 rounded-xl text-center py-16">
          <Users className="h-10 w-10 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-400 font-medium">Aucun client</p>
          <p className="text-zinc-600 text-sm mt-1">Ajoutez votre premier client</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clients.map(client => {
            const totalRevenue = client.invoices
              ?.filter((i: { status: string; total: number }) => i.status === 'paid')
              .reduce((sum: number, i: { total: number }) => sum + i.total, 0) ?? 0

            return (
              <div key={client.id} className="bg-[#111113] border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#534AB7]/20 flex items-center justify-center text-[#7F77DD] font-semibold text-sm">
                      {client.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{client.name}</p>
                      {client.company && (
                        <p className="text-zinc-500 text-xs">{client.company}</p>
                      )}
                    </div>
                  </div>
                  <form action={async () => {
                    'use server'
                    await deleteClientAction(client.id)
                  }}>
                    <button type="submit" className="text-zinc-600 hover:text-red-400 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>

                <div className="space-y-2 mb-4">
                  {client.email && (
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Mail className="h-3.5 w-3.5" />
                      <span className="text-xs">{client.email}</span>
                    </div>
                  )}
                  {client.phone && (
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Phone className="h-3.5 w-3.5" />
                      <span className="text-xs">{client.phone}</span>
                    </div>
                  )}
                  {client.address && (
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Building2 className="h-3.5 w-3.5" />
                      <span className="text-xs">{client.address}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                  <span className="text-xs text-zinc-500">
                    {client.invoices?.length ?? 0} facture{(client.invoices?.length ?? 0) > 1 ? 's' : ''}
                  </span>
                  <span className="text-xs font-medium text-emerald-400">
                    {new Intl.NumberFormat('fr-BJ', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(totalRevenue)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}