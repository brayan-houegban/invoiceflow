'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

interface Profile {
  id: string
  full_name: string
  business_name?: string
  currency: string
}

interface ParametresFormProps {
  profile: Profile | null
  email: string
}

export function ParametresForm({ profile, email }: ParametresFormProps) {
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const form = e.currentTarget
    const data = new FormData(form)

    const supabase = createClient()
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: data.get('full_name') as string,
        business_name: data.get('business_name') as string,
      })
      .eq('id', profile?.id)

    setIsLoading(false)

    if (error) {
      toast.error('Erreur lors de la mise à jour')
    } else {
      toast.success('Profil mis à jour !')
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="bg-[#111113] border border-zinc-800 rounded-xl p-6">
        <h2 className="text-sm font-medium text-white mb-6">Informations personnelles</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label className="text-zinc-400 text-sm">Email</Label>
            <Input
              value={email}
              disabled
              className="bg-zinc-900 border-zinc-700 text-zinc-500"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-zinc-400 text-sm">Nom complet</Label>
            <Input
              name="full_name"
              defaultValue={profile?.full_name ?? ''}
              placeholder="ex: Samuel Houegban"
              required
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-[#7F77DD]"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-zinc-400 text-sm">Nom de l'entreprise</Label>
            <Input
              name="business_name"
              defaultValue={profile?.business_name ?? ''}
              placeholder="ex: Mon Entreprise SARL"
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 focus:border-[#7F77DD]"
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-[#534AB7] hover:bg-[#4A42A3] text-white border-0 h-11"
            disabled={isLoading}
          >
            {isLoading ? 'Mise à jour...' : 'Enregistrer'}
          </Button>
        </form>
      </div>

      <div className="bg-[#111113] border border-zinc-800 rounded-xl p-6">
        <h2 className="text-sm font-medium text-white mb-2">À propos</h2>
        <p className="text-sm text-zinc-500">InvoiceFlow v1.0</p>
        <p className="text-xs text-zinc-600 mt-1">
          Gérez vos factures professionnellement depuis Cotonou.
        </p>
      </div>
    </div>
  )
}