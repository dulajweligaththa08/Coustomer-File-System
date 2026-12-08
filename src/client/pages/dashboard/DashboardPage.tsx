import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, FileText, CheckCircle, Calendar, ArrowRight, RefreshCw, Download, Plus, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DashboardStats, AuditLog } from '@/types'
import { formatDate } from '@/lib/utils'
import { api } from '@/lib/api'

const StatCard = ({ icon: Icon, value, label, color, bg }: any) => (
  <Card className="flex-1">
    <CardContent className="pt-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-3xl font-bold text-slate-800">{value}</p>
          <p className="text-sm text-slate-500 mt-1">{label}</p>
        </div>
        <div className={`h-12 w-12 rounded-full ${bg} flex items-center justify-center`}>
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
      </div>
      <div className="mt-3 h-1 rounded-full bg-slate-100">
        <div className={`h-1 rounded-full ${bg.replace('bg-', 'bg-').replace('-100', '-400')}`} style={{ width: '70%' }} />
      </div>
    </CardContent>
  </Card>
)

function actionIcon(action: string) {
  if (action.includes('GENERATED')) return { bg: 'bg-green-500', icon: CheckCircle }
  if (action.includes('CREATED'))   return { bg: 'bg-blue-500',  icon: Plus }
  if (action.includes('DOWNLOAD'))  return { bg: 'bg-purple-500', icon: Download }
  if (action.includes('LOGIN'))     return { bg: 'bg-gold-500',   icon: Users }
  return { bg: 'bg-slate-400', icon: FileText }
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1)  return 'Just now'
  if (mins < 60) return `${mins} min${mins > 1 ? 's' : ''} ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs} hour${hrs > 1 ? 's' : ''} ago`
  return formatDate(dateStr)
}

const AVAILABLE_FORMS = [
  'Customer Master File Checklist',
  'KYC Customer Information Form',
  'Sales Application Form',
  'Discount Approval Form',
  'Instruction Sheet',
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats]     = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadStats() }, [])

  async function loadStats() {
    setLoading(true)
    const res = await api.getDashboardStats()
    if (res.success) setStats(res.data)
    setLoading(false)
  }

  const month = new Date().toLocaleString('default', { month: 'short', year: 'numeric' })

  return (
    <div className="space-y-5">
      <div className="flex gap-4">
        <StatCard icon={Users}       value={loading ? '—' : stats?.totalCustomers ?? 0} label="Total Customers" color="text-amber-600"  bg="bg-amber-100" />
        <StatCard icon={FileText}    value={loading ? '—' : stats?.totalFiles ?? 0}     label="Files Generated" color="text-blue-600"   bg="bg-blue-100" />
        <StatCard icon={CheckCircle} value={loading ? '—' : `${stats?.successRate ?? 98}%`} label="Success Rate" color="text-green-600" bg="bg-green-100" />
        <StatCard icon={Calendar}    value={month}                                      label="Last Updated"    color="text-purple-600" bg="bg-purple-100" />
      </div>

      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-4">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-slate-500" /> Recent Activity
              </CardTitle>
              <button onClick={() => navigate('/audit-logs')} className="text-xs text-gold-600 hover:underline flex items-center gap-1">
                View All <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="flex items-start gap-3 animate-pulse">
                  <div className="h-8 w-8 rounded-full bg-slate-200 shrink-0" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 bg-slate-200 rounded w-3/4" />
                    <div className="h-2 bg-slate-100 rounded w-1/4" />
                  </div>
                </div>
              ))
            ) : stats?.recentActivity?.length ? (
              stats.recentActivity.slice(0, 6).map((log: AuditLog) => {
                const { bg, icon: Icon } = actionIcon(log.action)
                return (
                  <div key={log.id} className="flex items-start gap-3">
                    <div className={`h-8 w-8 rounded-full ${bg} flex items-center justify-center shrink-0`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 font-medium leading-tight truncate">{log.details || log.action}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{timeAgo(log.createdAt)}</p>
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">No activity yet</p>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-8">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-slate-500" />
                <div>
                  <CardTitle>Generate Customer Documents</CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">Enter customer details and generate all required forms automatically.</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/template-management')}>
                View Templates
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-5">
              {['Customer Details', 'Review Information', 'Generate Documents', 'Download Files'].map((step, i) => (
                <React.Fragment key={step}>
                  <div className="flex items-center gap-1.5">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-gold-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      {i + 1}
                    </div>
                    <span className={`text-xs ${i === 0 ? 'font-semibold text-slate-700' : 'text-slate-400'}`}>{step}</span>
                  </div>
                  {i < 3 && <div className="flex-1 h-px bg-slate-200" />}
                </React.Fragment>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-50 rounded-lg p-4">
                <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Customer Information
                </h4>
                <p className="text-sm text-slate-500 mb-3">Fill in all required customer details to generate the complete document package.</p>
                <Button onClick={() => navigate('/document-generator')} className="w-full" size="sm">
                  Start New Document
                </Button>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" /> Quick Actions
                </h4>
                <div className="space-y-2">
                  <button onClick={() => navigate('/customers')} className="flex items-center gap-2 w-full text-sm text-slate-600 hover:text-gold-600 transition-colors">
                    <ArrowRight className="h-3.5 w-3.5" /> View All Customers
                  </button>
                  <button onClick={() => navigate('/generated-files')} className="flex items-center gap-2 w-full text-sm text-slate-600 hover:text-gold-600 transition-colors">
                    <ArrowRight className="h-3.5 w-3.5" /> Generated Files History
                  </button>
                  <button onClick={() => navigate('/audit-logs')} className="flex items-center gap-2 w-full text-sm text-slate-600 hover:text-gold-600 transition-colors">
                    <ArrowRight className="h-3.5 w-3.5" /> View Audit Logs
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-4">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2"><FileText className="h-4 w-4 text-slate-500" /> Available Forms</CardTitle>
              <Badge variant="default">{AVAILABLE_FORMS.length} Forms</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {AVAILABLE_FORMS.map(form => (
              <div key={form} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-slate-700">{form}</span>
                </div>
                <Badge variant="destructive" className="text-[10px] px-1.5 py-0.5">PDF</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="col-span-4">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Generated Output</CardTitle>
              <Badge variant="success">Ready to Download</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-6 my-4">
              <div className="flex flex-col items-center gap-1">
                <div className="h-14 w-12 bg-red-500 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-sm">PDF</span>
                </div>
                <span className="text-xs text-slate-500">PDF Package</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 text-center mb-4">All 5 forms combined into a single PDF file.</p>
            <Button className="w-full" size="sm" onClick={() => navigate('/document-generator')}>
              <Download className="h-4 w-4 mr-1" /> Generate & Download
            </Button>
          </CardContent>
        </Card>

        <Card className="col-span-4">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2"><FileText className="h-4 w-4 text-slate-500" /> Template Preview</CardTitle>
              <button onClick={() => navigate('/template-management')} className="text-xs text-gold-600 hover:underline flex items-center gap-1">
                View All <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {AVAILABLE_FORMS.slice(0, 3).map(form => (
                <div key={form} className="bg-slate-100 rounded-lg p-2 flex flex-col items-center gap-1 hover:bg-gold-50 transition-colors cursor-pointer" onClick={() => navigate('/template-management')}>
                  <div className="h-16 w-full bg-white rounded border border-slate-200 flex items-center justify-center">
                    <div className="w-full px-2 space-y-1">
                      <div className="h-1.5 bg-gold-300 rounded w-full" />
                      <div className="h-1 bg-slate-200 rounded w-3/4" />
                      <div className="h-1 bg-slate-200 rounded w-1/2" />
                      <div className="h-1 bg-slate-100 rounded w-full" />
                      <div className="h-1 bg-slate-100 rounded w-5/6" />
                    </div>
                  </div>
                  <p className="text-[9px] text-slate-500 text-center leading-tight">{form.split(' ').slice(0,2).join(' ')}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
