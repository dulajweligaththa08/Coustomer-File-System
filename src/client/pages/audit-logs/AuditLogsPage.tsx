import React, { useEffect, useState } from 'react'
import { ScrollText, RefreshCw, User, FileText, LogIn, Download, Edit, Trash2, CheckSquare } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AuditLog } from '@/types'
import { formatDate } from '@/lib/utils'
import { api } from '@/lib/api'

const ACTION_ICONS: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  LOGIN:               { icon: LogIn,       color: 'text-green-600',  bg: 'bg-green-100' },
  LOGOUT:              { icon: LogIn,       color: 'text-slate-500',  bg: 'bg-slate-100' },
  CUSTOMER_CREATED:    { icon: User,        color: 'text-blue-600',   bg: 'bg-blue-100' },
  CUSTOMER_UPDATED:    { icon: Edit,        color: 'text-gold-600',   bg: 'bg-gold-100' },
  CUSTOMER_DELETED:    { icon: Trash2,      color: 'text-red-600',    bg: 'bg-red-100' },
  DOCUMENTS_GENERATED: { icon: Download,    color: 'text-purple-600', bg: 'bg-purple-100' },
  CHECKLIST_UPDATED:   { icon: CheckSquare, color: 'text-teal-600',   bg: 'bg-teal-100' },
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1)  return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function AuditLogsPage() {
  const [logs, setLogs]       = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const res = await api.getAuditLogs({ limit: 200 })
    if (res.success) setLogs(res.data)
    setLoading(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Audit Logs</h2>
          <p className="text-sm text-slate-500">{logs.length} events recorded</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-slate-400">Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className="p-12 flex flex-col items-center gap-3">
              <ScrollText className="h-10 w-10 text-slate-200" />
              <p className="text-slate-400">No audit logs yet</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {logs.map(log => {
                const meta = ACTION_ICONS[log.action] || { icon: FileText, color: 'text-slate-500', bg: 'bg-slate-100' }
                const Icon = meta.icon
                return (
                  <div key={log.id} className="flex items-start gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                    <div className={`h-8 w-8 rounded-full ${meta.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <Icon className={`h-4 w-4 ${meta.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-slate-800">{log.user?.fullName || 'System'}</span>
                        <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${meta.bg} ${meta.color}`}>{log.action}</span>
                        {log.customer && (
                          <span className="text-xs text-slate-500">
                            → {log.customer.fullName} <span className="font-mono text-gold-600">({log.customer.fileReferenceNo})</span>
                          </span>
                        )}
                      </div>
                      {log.details && <p className="text-sm text-slate-600 mt-0.5 truncate">{log.details}</p>}
                    </div>
                    <div className="text-xs text-slate-400 shrink-0 text-right">
                      <div>{timeAgo(log.createdAt)}</div>
                      <div className="text-slate-300 mt-0.5">{formatDate(log.createdAt)}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
