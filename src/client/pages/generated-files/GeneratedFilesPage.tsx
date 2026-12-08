import React, { useEffect, useState } from 'react'
import { FolderOpen, Download, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Customer } from '@/types'
import { formatDate, formatCurrency } from '@/lib/utils'
import { api } from '@/lib/api'

export default function GeneratedFilesPage() {
  const [customers, setCustomers]   = useState<Customer[]>([])
  const [loading, setLoading]       = useState(true)
  const [generating, setGenerating] = useState<string | null>(null)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const res = await api.getCustomers({})
    if (res.success) setCustomers(res.data)
    setLoading(false)
  }

  async function handleReGenerate(customerId: string) {
    setGenerating(customerId)
    const res = await api.generateDocuments(customerId)
    setGenerating(null)
    if (!res.success && res.message !== 'Cancelled') alert('Error: ' + res.message)
    load()
  }

  const withFiles = customers.filter(c => (c.generatedFiles?.length ?? 0) > 0)
  const totalDocs = customers.reduce((sum, c) => sum + (c.generatedFiles?.length ?? 0), 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Generated Files</h2>
          <p className="text-sm text-slate-500">{totalDocs} document packages across {withFiles.length} customers</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {loading ? (
        <Card><CardContent className="py-12 text-center text-slate-400">Loading...</CardContent></Card>
      ) : withFiles.length === 0 ? (
        <Card>
          <CardContent className="py-16 flex flex-col items-center gap-3">
            <FolderOpen className="h-12 w-12 text-slate-200" />
            <p className="text-slate-500 font-medium">No documents generated yet</p>
            <p className="text-slate-400 text-sm">Generate a customer document package to see it here.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">File Ref.</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Customer</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Project / Unit</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Net Price</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Times Generated</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Last Generated</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {withFiles.map(c => {
                  const lastFile = c.generatedFiles?.[0]
                  return (
                    <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gold-600 font-semibold">{c.fileReferenceNo}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{c.fullName}</div>
                        <div className="text-xs text-slate-400">{c.nicPassportNo}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.projectName} / {c.parcelLotNo}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">LKR {formatCurrency(c.netSellingPrice)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-gold-100 text-gold-700 text-xs font-bold">
                          {c.generatedFiles?.length}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {lastFile ? formatDate(lastFile.generatedAt) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="outline"
                          onClick={() => handleReGenerate(c.id)} disabled={generating === c.id} className="gap-1.5">
                          <Download className="h-3.5 w-3.5" />
                          {generating === c.id ? 'Generating...' : 'Re-Download'}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
