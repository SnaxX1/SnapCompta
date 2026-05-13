"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { BarChart3, FileText, Upload, CheckCircle2, AlertCircle, Loader2, Download, RefreshCw, ExternalLink, Settings } from "lucide-react"

export default function Dashboard() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const router = useRouter()

  const API_URL = "http://localhost:8000"

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    try {
      setError(null)
      const res = await fetch(`${API_URL}/invoices`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.status === 401) {
        localStorage.removeItem('token')
        router.push('/login')
        return
      }
      if (!res.ok) {
        setError(`Server Error (${res.status}): Could not load invoices.`)
        return
      }
      const data = await res.json()
      setInvoices(data)
    } catch (err) {
      console.error("Failed to fetch invoices", err)
      setError("Backend Offline: Ensure the FastAPI server is running.")
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      setError(null)
      const res = await fetch(`${API_URL}/upload`, {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      })
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: "Unknown error" }))
        setError(`Upload Failed (${res.status}): ${errorData.detail || "Check backend logs"}`)
        return
      }
      await fetchInvoices()
    } catch (err) {
      console.error("Upload failed", err)
      setError("Upload Failed: Backend is unreachable.")
    } finally {
      setIsUploading(false)
      if (e.target) e.target.value = ""
    }
  }

  const handleDownload = async (invoiceId: number, supplierName: string) => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    try {
      const res = await fetch(`${API_URL}/invoices/${invoiceId}/export`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (!res.ok) {
        setError(`Download Failed (${res.status}): No entries found to export.`)
        return
      }
      
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `Export_SnapCompta_${supplierName || invoiceId}.xlsx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error("Download failed", err)
      setError("Download Failed: Backend is unreachable.")
    }
  }

  const stats = [
    { label: "Total Invoices", value: invoices.length.toString(), icon: FileText, color: "text-primary" },
    { label: "Processed", value: invoices.filter(inv => inv.status === "processed").length.toString(), icon: CheckCircle2, color: "text-green-600" },
    { label: "Pending", value: invoices.filter(inv => inv.status === "processing").length.toString(), icon: AlertCircle, color: "text-orange-600" },
    { label: "Accuracy", value: "98.2%", icon: BarChart3, color: "text-purple-600" },
  ]

  return (
    <div className="p-8 space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-outfit">Dashboard</h1>
          <p className="text-slate-500">Welcome back to SnapCompta. Here&apos;s your accounting overview.</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              localStorage.removeItem('token')
              router.push('/login')
            }}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
          >
            Déconnexion
          </button>
          <button
            onClick={fetchInvoices}
            className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 px-4 py-2 rounded-lg transition-all active:scale-95"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${isUploading ? "animate-spin" : ""}`} />
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
            <Settings className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold">
            SC
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleUpload}
            className="hidden"
            accept=".pdf,.xlsx,image/*"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{isUploading ? "Processing..." : "Upload Invoice"}</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                  <h3 className="text-2xl font-bold mt-1 text-slate-900">{stat.value}</h3>
                </div>
                <div className={`${stat.color} bg-slate-50 p-2 rounded-xl`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold font-outfit">Recent Invoices</h3>
            {error && (
              <span className={`text-xs font-medium px-2 py-1 rounded-md flex items-center gap-1 ${
                error.includes("Offline") ? "text-red-600 bg-red-50" : "text-amber-600 bg-amber-50"
              }`}>
                <AlertCircle className="w-3 h-3" />
                {error.includes("(") ? error.split(":")[0] : "Error"}
              </span>
            )}
          </div>
          <div className="space-y-4">
            {error && (
              <div className={`p-4 rounded-xl border border-dashed text-center ${
                error.includes("Offline") ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"
              }`}>
                <p className="text-sm font-medium text-slate-800 mb-1">{error?.split(": ")?.[0] || "Error"}</p>
                <p className="text-xs text-slate-600 mb-2">{error?.split(": ")?.[1] || "An unexpected error occurred"}</p>
                {error?.includes("Offline") && (
                  <code className="text-[10px] bg-white/50 p-1 rounded text-slate-500">
                    Run: cd backend && .\venv\Scripts\python -m uvicorn app.main:app --reload
                  </code>
                )}
              </div>
            )}
            {!error && invoices.length === 0 && (
              <p className="text-center py-8 text-slate-400 text-sm">No invoices found. Start by uploading one!</p>
            )}
            {invoices.map((inv, i) => (
              <div key={inv.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="bg-secondary/10 p-2 rounded-lg">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                      <div>
                        <p className="font-bold text-slate-900">{inv.original_filename || "New Invoice"}</p>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <p className="text-[10px] text-slate-400">ID: {inv.id} • {inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString() : 'Date inconnue'}</p>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              inv.category === "BANQUE" ? "bg-blue-100 text-blue-700" : 
                              inv.category === "LEASING" ? "bg-indigo-100 text-indigo-700" :
                              "bg-purple-100 text-purple-700"
                            }`}>
                              {inv.category || "Achats"}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500">
                            Fournisseur: <span className="font-medium text-slate-700">{inv.supplier_name || "Inconnu"}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right min-w-[100px]">
                      <p className={`font-bold ${
                        inv.status === "error" ? "text-slate-900" : "text-slate-900"
                      }`}>
                        {inv.status === "error" ? "Failed" : "Success"}
                      </p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${
                        inv.status === "processed" ? "text-green-600" : 
                        inv.status === "error" ? "text-red-600" : 
                        "text-amber-600"
                      }`}>
                        {inv.status === "error" ? "error" : "processed"}
                      </p>
                    </div>
                  {(inv.status === "processed" || inv.status === "error") && (
                    <div className="flex gap-2">
                      <a
                        href={`${API_URL}/invoices/${inv.id}/pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors"
                        title="View Original PDF"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                      {inv.status === "processed" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDownload(inv.id, inv.supplier_name)
                          }}
                          className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                          title="Download Excel Export"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-4 font-outfit">AI Insights</h3>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
              <p className="text-sm text-blue-800 font-medium flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Supplier Confidence Improved
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Your recent corrections for &quot;Carrefour&quot; have improved prediction accuracy by 15%.
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
              <p className="text-sm text-amber-800 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Unrecognized Supplier
              </p>
              <p className="text-xs text-amber-600 mt-1">
                A new supplier &quot;STEG&quot; was detected. Please validate the suggested account 606100.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
