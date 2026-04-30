'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createClientAction(formData: {
  name: string
  email?: string
  phone?: string
  address?: string
  company?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Non authentifié' }

  const { error } = await supabase.from('clients').insert({
    user_id: user.id,
    ...formData,
  })

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/clients')
  return { success: true }
}

export async function deleteClientAction(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Non authentifié' }

  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/clients')
  return { success: true }
}