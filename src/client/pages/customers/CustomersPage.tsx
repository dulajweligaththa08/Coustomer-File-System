import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Download, Eye, Edit, Trash2, FileText } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Customer } from '@/types'
import { formatDate, formatCurrency, paymentMethodLabel } from '@/lib/utils'
import { api } from '@/lib/api'

export default function CustomersPage() {
  const navigate = useNavigate()
  const [customers, setCustomers]   = useState<Customer[]>([])
  const [search, setSearch]         = useState('')
  const [loading, setLoading]       = useState(true)
  const [generating, setGenerating] = useState<string | null>(null)
  const [deleting, setDeleting]     = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await api.getCustomers({ search })
    if (res.success) setCustomers(res.data)
    setLoading(false)
  }, [search])

  useEffect(() => { load() }, [load])

  async function handleGenerate(customer: Customer) {
    setGenerating(customer.id)
    const res = await api.generateDocuments(customer.id)
    setGenerating(null)
    if (!res.success && res.message !== 'Cancelled') alert('Error: ' + res.message)
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete customer record for ${name}? This cannot be undone.`)) return
    setDeleting(id)
    await api.deleteCustomer(id)
    setDeleting(null)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">All Customers</h2>
          <p className="text-sm text-slate-500">{customers.length} records found</p>
        </div>
        <Button onClick={() => navigate('/document-generator')} className="gap-2">
          <Plus className="h-4 w-4" /> New Customer
        </Button>
      </div>

      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name, NIC, project or file reference..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-400">Loading customers...</div>
          ) : customers.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No customers found</p>
              <p className="text-slate-400 text-sm mt-1">Add your first customer to get started</p>
              <Button className="mt-4 gap-2" onClick={() => navigate('/document-generator')}>
                <Plus className="h-4 w-4" /> Add Customer
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">File Ref.</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Customer</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">NIC/Passport</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Project</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Unit</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Net Price</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Payment</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Created</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Docs</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c, i) => (
                    <tr key={c.id} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-25'}`}>
                      <td className="px-4 py-3 font-mono text-xs text-gold-600 font-semibold">{c.fileReferenceNo}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{c.fullName}</div>
                        <div className="text-xs text-slate-400">{c.email}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.nicPassportNo}</td>
                      <td className="px-4 py-3 text-slate-600">{c.projectName}</td>
                      <td className="px-4 py-3 text-slate-600">{c.parcelLotNo}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">LKR {formatCurrency(c.netSellingPrice)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={c.paymentMethod === 'INVESTMENT_PLAN' ? 'blue' : 'outline'} className="text-xs">
                          {paymentMethodLabel(c.paymentMethod)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{c.generatedFiles?.length ?? 0}x</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => handleGenerate(c)} disabled={generating === c.id} title="Download PDF"
                            className="p-1.5 rounded hover:bg-green-100 text-green-600 transition-colors disabled:opacity-50">
                            {generating === c.id ? '...' : <Download className="h-4 w-4" />}
                          </button>
                          <button onClick={() => handleDelete(c.id, c.fullName)} disabled={deleting === c.id} title="Delete"
                            className="p-1.5 rounded hover:bg-red-100 text-red-500 transition-colors disabled:opacity-50">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
