import React, { useState } from 'react'
import { Eye, FileText, CheckCircle, Info } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const TEMPLATES = [
  {
    id: 'FM001', formNo: 'NN-CR-FM-001', name: 'Customer Master File Document Checklist',
    sections: ['Customer Identification', '29-Item Document Checklist (6 Categories)', 'Signature Block'],
    fields: 32, pages: 1, color: 'bg-amber-500',
  },
  {
    id: 'FM002', formNo: 'NN-CR-FM-002', name: 'KYC Customer Information Form',
    sections: ['Personal Details', 'Employment / Income Details', 'Next of Kin / Emergency Contact', 'Supporting Documents Checklist', 'Declaration'],
    fields: 18, pages: 1, color: 'bg-blue-500',
  },
  {
    id: 'FM003', formNo: 'NN-CR-FM-003', name: 'Sales Application Form',
    sections: ['Applicant Details', 'Co-Applicant Details', 'Project / Unit Details', 'Payment Method', 'Reservation & Payment Schedule', 'Legal Acknowledgment & Reservation Terms', 'Declaration'],
    fields: 24, pages: 2, color: 'bg-green-500',
  },
  {
    id: 'FM004', formNo: 'NN-CR-FM-004', name: 'Discount Approval Form',
    sections: ['Discount Details', 'Requested By', 'Recommendation', 'Approval (CEO Required > LKR 1,000,000)'],
    fields: 8, pages: 1, color: 'bg-red-500',
    conditional: 'Generated only when a discount is applied',
  },
  {
    id: 'FM005', formNo: 'NN-CR-FM-005', name: 'Instruction Sheet',
    sections: ['Customer & Agreement Details', 'Financial Summary', 'Payment Schedule (4 Installments)', 'Special Instructions / Remarks'],
    fields: 11, pages: 1, color: 'bg-purple-500',
  },
]

export default function TemplateManagementPage() {
  const [selected, setSelected] = useState<typeof TEMPLATES[0] | null>(null)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Template Management</h2>
          <p className="text-sm text-slate-500">{TEMPLATES.length} form templates configured</p>
        </div>
        <Badge variant="success" className="gap-1.5 px-3 py-1.5">
          <CheckCircle className="h-3.5 w-3.5" /> All Templates Active
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {TEMPLATES.map(t => (
          <Card key={t.id} className={`border-l-4 ${selected?.id === t.id ? 'ring-2 ring-gold-400' : ''}`}
            style={{ borderLeftColor: t.color.includes('amber') ? '#f59e0b' : t.color.includes('blue') ? '#3b82f6' : t.color.includes('green') ? '#22c55e' : t.color.includes('red') ? '#ef4444' : '#a855f7' }}>
            <CardContent className="pt-4 pb-4">
              <div className="flex items-start gap-4">
                <div className={`h-10 w-10 rounded-lg ${t.color} flex items-center justify-center shrink-0`}>
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs text-slate-500 font-semibold">{t.formNo}</span>
                    <h3 className="font-semibold text-slate-800">{t.name}</h3>
                    {t.conditional && <Badge variant="outline" className="text-xs">{t.conditional}</Badge>}
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    <span>{t.fields} data fields</span>
                    <span>{t.pages} page{t.pages > 1 ? 's' : ''}</span>
                    <span>{t.sections.length} sections</span>
                  </div>
                  {selected?.id === t.id && (
                    <div className="mt-3 bg-slate-50 rounded-lg p-3">
                      <p className="text-xs font-semibold text-slate-600 mb-2">Sections:</p>
                      <div className="flex flex-wrap gap-2">
                        {t.sections.map(s => (
                          <span key={s} className="text-xs bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded-full">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="gap-1 text-xs">
                    <CheckCircle className="h-3 w-3" /> Active
                  </Badge>
                  <Button variant="ghost" size="sm"
                    onClick={() => setSelected(selected?.id === t.id ? null : t)}
                    className="gap-1.5 text-slate-600">
                    <Eye className="h-4 w-4" />
                    {selected?.id === t.id ? 'Hide' : 'Details'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-blue-800">Extensible Template System</p>
              <p className="text-sm text-blue-700 mt-1">New form templates can be added to the system by configuring an HTML template and field mapping. Contact your system administrator to add new forms.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
