"use client"

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Menu, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

export default function InvoiceDetails() {
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const params = useParams()
  const router = useRouter()
  const invoiceId = params.id

  useEffect(() => {
    async function fetchInvoice() {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/m/login')
        return
      }

      const API_URL = "http://localhost:8000"
      
      try {
        const res = await fetch(`${API_URL}/invoices/${invoiceId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (!res.ok) throw new Error("Impossible de charger les détails.")
        
        const data = await res.json()
        setInvoice(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (invoiceId) fetchInvoice()
  }, [invoiceId, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FE] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    )
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-[#F8F9FE] p-8 flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
        <p className="text-slate-600 mb-6">{error || "Facture introuvable"}</p>
        <button onClick={() => router.push('/dashboard')} className="px-6 py-2 bg-primary text-white rounded-xl">
          Retour au tableau de bord
        </button>
      </div>
    )
  }

  const data = invoice.extracted_data || {}
  const confidence = Math.round((data.confidence_score || 0.95) * 100)
  
  const formatTND = (val: number) => {
    return (val || 0).toLocaleString('fr-TN', { minimumFractionDigits: 3 }) + " TND"
  }

  return (
    <div className="min-h-screen bg-[#F8F9FE] flex flex-col font-sans">
      <header className="bg-white px-6 pt-12 pb-4 flex justify-between items-center border-b border-slate-100">
        <button onClick={() => router.back()} className="p-2 -ml-2">
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="text-xl font-bold text-slate-800">Invoice Details</h1>
        <button className="p-2 -mr-2">
          <Menu className="w-6 h-6 text-slate-700" />
        </button>
      </header>

      <main className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="inline-flex items-center gap-2 bg-[#E7F7F0] text-[#1E9E6D] px-4 py-2 rounded-xl text-sm font-bold">
          <div className="w-5 h-5 rounded-full border-2 border-[#1E9E6D] border-t-transparent" />
          Confidence: {confidence}%
        </div>

        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 relative">
          <div className="absolute top-6 right-6 w-12 h-12 bg-[#EEF2FF] rounded-2xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Supplier</p>
            <h2 className="text-2xl font-bold text-slate-900">{invoice.supplier_name || "Unknown"}</h2>
            <p className="text-slate-500 font-medium">{invoice.category || "Achats"}</p>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-50 space-y-1">
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Tax ID</p>
            <p className="text-slate-900 font-bold tracking-wide">{invoice.tax_id || "Not found"}</p>
          </div>
        </div>

        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 space-y-6">
          <h3 className="text-lg font-bold text-slate-900">Information</h3>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Invoice Date</span>
              <span className="text-slate-900 font-bold">{invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString('en-US') : "N/A"}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Invoice No</span>
              <span className="text-slate-900 font-bold">{invoice.invoice_no || "N/A"}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Description</span>
              <span className="text-slate-900 font-bold text-right max-w-[150px] truncate">{data.description || "Invoice Scan"}</span>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-50">
              <span className="text-slate-500 font-semibold">Net Amount (HT)</span>
              <span className="text-slate-900 font-bold">{formatTND(data.ht_amount)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">VAT (19%)</span>
              <span className="text-slate-900 font-bold">{formatTND(data.vat_amount)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">Total Amount (TTC)</span>
              <span className="text-primary font-extrabold text-lg">{formatTND(data.total_amount)}</span>
            </div>
          </div>
        </div>
      </main>

      <div className="p-6 pb-10 bg-white border-t border-slate-100">
        <button 
          onClick={() => router.push(`/m/invoice/${invoiceId}/entries`)}
          className="w-full py-5 bg-[#EEF2FF] text-primary rounded-[24px] font-bold text-lg hover:bg-primary hover:text-white transition-all shadow-sm"
        >
          Confirm Details
        </button>
      </div>
    </div>
  )
}
