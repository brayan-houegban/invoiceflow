export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue'

export interface Client {
  id: string
  user_id: string
  name: string
  email?: string
  phone?: string
  address?: string
  company?: string
  created_at: string
}

export interface InvoiceItem {
  description: string
  quantity: number
  unit_price: number
  total: number
}

export interface Invoice {
  id: string
  user_id: string
  client_id?: string
  invoice_number: string
  status: InvoiceStatus
  issue_date: string
  due_date: string
  items: InvoiceItem[]
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  notes?: string
  created_at: string
  clients?: Client
}

export interface Profile {
  id: string
  full_name: string
  business_name?: string
  currency: string
}