import { createClient } from '@/lib/supabase/server'
import { ParametresForm } from '@/components/parametres/parametres-form'

export default async function ParametresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id)
    .single()

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-semibold text-white">Paramètres</h1>
        <p className="text-zinc-400 text-sm mt-1">Gérez votre profil</p>
      </div>
      <ParametresForm profile={profile} email={user?.email ?? ''} />
    </div>
  )
}