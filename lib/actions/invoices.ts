'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createInvoiceAction(formData: {
  client_id: string
  due_date: string
  items: { description: string; quantity: number; unit_price: number; total: number }[]
  tax_rate: number
  notes?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Non authentifié' }

  const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0)
  const tax_amount = (subtotal * formData.tax_rate) / 100
  const total = subtotal + tax_amount

  const { data: lastInvoice } = await supabase
    .from('invoices')
    .select('invoice_number')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  const lastNum = lastInvoice
    ? parseInt(lastInvoice.invoice_number.replace('INV-', '')) + 1
    : 1

  const invoice_number = `INV-${String(lastNum).padStart(3, '0')}`

  const { error } = await supabase.from('invoices').insert({
    user_id: user.id,
    client_id: formData.client_id,
    invoice_number,
    status: 'draft',
    issue_date: new Date().toISOString().split('T')[0],
    due_date: formData.due_date,
    items: formData.items,
    subtotal,
    tax_rate: formData.tax_rate,
    tax_amount,
    total,
    notes: formData.notes,
  })

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/factures')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateInvoiceStatus(id: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Non authentifié' }

  const { error } = await supabase
    .from('invoices')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/factures')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteInvoiceAction(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Non authentifié' }

  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/factures')
  revalidatePath('/dashboard')
  return { success: true }
}