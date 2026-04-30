'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { FileText } from 'lucide-react'

interface InvoiceItem {
  description: string
  quantity: number
  unit_price: number
  total: number
}

interface Invoice {
  id: string
  invoice_number: string
  status: string
  issue_date: string
  due_date: string
  items: InvoiceItem[]
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  notes?: string
  clients?: {
    name: string
    company?: string
    email?: string
    address?: string
  }
}

interface Profile {
  full_name: string
  business_name?: string
}

function formatCFA(amount: number) {
  return new Intl.NumberFormat('fr-BJ', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function InvoicePdfButton({ invoice, profile }: { invoice: Invoice; profile: Profile | null }) {
  const [isLoading, setIsLoading] = useState(false)

  async function generatePDF() {
    setIsLoading(true)

    const { pdf, Document, Page, Text, View, StyleSheet } = await import('@react-pdf/renderer')

    const styles = StyleSheet.create({
      page: { padding: 48, fontFamily: 'Helvetica', backgroundColor: '#FFFFFF' },
      header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 40 },
      logoText: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: '#534AB7' },
      logoSub: { fontSize: 10, color: '#71717A', marginTop: 2 },
      invoiceTitle: { fontSize: 28, fontFamily: 'Helvetica-Bold', color: '#18181B', textAlign: 'right' },
      invoiceNum: { fontSize: 12, color: '#534AB7', textAlign: 'right', marginTop: 4 },
      divider: { borderBottom: '1px solid #E4E4E7', marginVertical: 20 },
      twoCol: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
      colLabel: { fontSize: 9, color: '#71717A', marginBottom: 4, fontFamily: 'Helvetica-Bold' },
      colValue: { fontSize: 11, color: '#18181B' },
      colValueSub: { fontSize: 10, color: '#71717A', marginTop: 2 },
      tableHeader: { flexDirection: 'row', backgroundColor: '#F4F4F5', padding: 10, borderRadius: 4 },
      tableHeaderText: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#71717A' },
      tableRow: { flexDirection: 'row', padding: 10, borderBottom: '1px solid #F4F4F5' },
      tableCell: { fontSize: 10, color: '#3F3F46' },
      col1: { width: '45%' },
      col2: { width: '15%', textAlign: 'center' },
      col3: { width: '20%', textAlign: 'right' },
      col4: { width: '20%', textAlign: 'right' },
      totalsSection: { marginTop: 20, alignItems: 'flex-end' },
      totalRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 40, marginBottom: 6 },
      totalLabel: { fontSize: 10, color: '#71717A' },
      totalValue: { fontSize: 10, color: '#18181B', width: 100, textAlign: 'right' },
      grandTotalRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 40, marginTop: 8, paddingTop: 8, borderTop: '1px solid #E4E4E7' },
      grandTotalLabel: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: '#18181B' },
      grandTotalValue: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: '#534AB7', width: 100, textAlign: 'right' },
      notes: { marginTop: 32, padding: 14, backgroundColor: '#F4F4F5', borderRadius: 4 },
      notesLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#71717A', marginBottom: 4 },
      notesText: { fontSize: 10, color: '#3F3F46' },
      footer: { marginTop: 'auto', paddingTop: 20, borderTop: '1px solid #E4E4E7' },
      footerText: { fontSize: 8, color: '#A1A1AA', textAlign: 'center' },
      statusBadge: { fontSize: 9, color: '#534AB7', fontFamily: 'Helvetica-Bold', textAlign: 'right' },
    })

    const statusLabel: Record<string, string> = {
      draft: 'BROUILLON',
      sent: 'ENVOYÉE',
      paid: 'PAYÉE',
      overdue: 'EN RETARD',
    }

    const MyDocument = (
      <Document>
        <Page size="A4" style={styles.page}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.logoText}>InvoiceFlow</Text>
              <Text style={styles.logoSub}>{profile?.business_name ?? profile?.full_name ?? ''}</Text>
            </View>
            <View>
              <Text style={styles.invoiceTitle}>FACTURE</Text>
              <Text style={styles.invoiceNum}>{invoice.invoice_number}</Text>
              <Text style={styles.statusBadge}>{statusLabel[invoice.status]}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Infos */}
          <View style={styles.twoCol}>
            <View>
              <Text style={styles.colLabel}>FACTURÉ À</Text>
              <Text style={styles.colValue}>{invoice.clients?.name ?? '—'}</Text>
              {invoice.clients?.company && <Text style={styles.colValueSub}>{invoice.clients.company}</Text>}
              {invoice.clients?.email && <Text style={styles.colValueSub}>{invoice.clients.email}</Text>}
              {invoice.clients?.address && <Text style={styles.colValueSub}>{invoice.clients.address}</Text>}
            </View>
            <View>
              <Text style={styles.colLabel}>DATES</Text>
              <Text style={styles.colValue}>
                Émission : {new Date(invoice.issue_date).toLocaleDateString('fr-FR')}
              </Text>
              <Text style={styles.colValueSub}>
                Échéance : {new Date(invoice.due_date).toLocaleDateString('fr-FR')}
              </Text>
            </View>
          </View>

          {/* Table */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.col1]}>Description</Text>
            <Text style={[styles.tableHeaderText, styles.col2]}>Qté</Text>
            <Text style={[styles.tableHeaderText, styles.col3]}>Prix unitaire</Text>
            <Text style={[styles.tableHeaderText, styles.col4]}>Total</Text>
          </View>

          {invoice.items.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.col1]}>{item.description}</Text>
              <Text style={[styles.tableCell, styles.col2]}>{item.quantity}</Text>
              <Text style={[styles.tableCell, styles.col3]}>{formatCFA(item.unit_price)}</Text>
              <Text style={[styles.tableCell, styles.col4]}>{formatCFA(item.total)}</Text>
            </View>
          ))}

          {/* Totaux */}
          <View style={styles.totalsSection}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Sous-total</Text>
              <Text style={styles.totalValue}>{formatCFA(invoice.subtotal)}</Text>
            </View>
            {invoice.tax_rate > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>TVA ({invoice.tax_rate}%)</Text>
                <Text style={styles.totalValue}>{formatCFA(invoice.tax_amount)}</Text>
              </View>
            )}
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>Total</Text>
              <Text style={styles.grandTotalValue}>{formatCFA(invoice.total)}</Text>
            </View>
          </View>

          {/* Notes */}
          {invoice.notes && (
            <View style={styles.notes}>
              <Text style={styles.notesLabel}>NOTES</Text>
              <Text style={styles.notesText}>{invoice.notes}</Text>
            </View>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Généré par InvoiceFlow · {new Date().toLocaleDateString('fr-FR')}
            </Text>
          </View>
        </Page>
      </Document>
    )

    const blob = await pdf(MyDocument).toBlob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${invoice.invoice_number}.pdf`
    link.click()
    URL.revokeObjectURL(url)
    setIsLoading(false)
  }

  return (
    <Button
      onClick={generatePDF}
      variant="outline"
      size="sm"
      disabled={isLoading}
      className="border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 bg-transparent"
    >
      <FileText className="h-3.5 w-3.5 mr-1.5" />
      {isLoading ? 'Génération...' : 'PDF'}
    </Button>
  )
}