import React, { useEffect, useState } from 'react'
import { Plus, Edit, UserX, Shield, User, KeyRound, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody } from '@/components/ui/dialog'
import { useAuthStore } from '@/store/authStore'
import { User as UserType, Role } from '@/types'
import { formatDate, roleLabel } from '@/lib/utils'
import { api } from '@/lib/api'

const ROLE_BADGES: Record<Role, string> = {
  ADMINISTRATOR:   'bg-red-100 text-red-700',
  GM_SALES:        'bg-blue-100 text-blue-700',
  SALES_EXECUTIVE: 'bg-green-100 text-green-700',
}

export default function SettingsPage() {
  const { user: currentUser } = useAuthStore()
  const [users, setUsers]         = useState<UserType[]>([])
  const [loading, setLoading]     = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editUser, setEditUser]   = useState<UserType | null>(null)
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'SALES_EXECUTIVE' as Role })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const res = await api.getUsers()
    if (res.success) setUsers(res.data)
    setLoading(false)
  }

  function openCreate() {
    setEditUser(null)
    setForm({ fullName: '', email: '', password: '', role: 'SALES_EXECUTIVE' })
    setError('')
    setDialogOpen(true)
  }

  function openEdit(u: UserType) {
    setEditUser(u)
    setForm({ fullName: u.fullName, email: u.email, password: '', role: u.role })
    setError('')
    setDialogOpen(true)
  }

  async function handleSave() {
    if (!form.fullName || !form.email) { setError('Name and email are required'); return }
    if (!editUser && !form.password)   { setError('Password is required for new users'); return }
    setSaving(true)
    setError('')
    try {
      if (editUser) {
        const res = await api.updateUser({ id: editUser.id, ...form, isActive: true })
        if (!res.success) { setError(res.message); return }
      } else {
        const res = await api.createUser(form)
        if (!res.success) { setError(res.message); return }
      }
      setDialogOpen(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  async function handleDeactivate(id: string, name: string) {
    if (!confirm(`Deactivate user account for ${name}?`)) return
    await api.deleteUser(id)
    load()
  }

  const isAdmin = currentUser?.role === 'ADMINISTRATOR'

  return (
    <div className="space-y-5 max-w-4xl">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-gold-500" /> User Management
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={load} className="gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </Button>
              {isAdmin && (
                <Button size="sm" onClick={openCreate} className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" /> Add User
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-center text-slate-400">Loading users...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Created</th>
                  {isAdmin && <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-gold-500 flex items-center justify-center text-white font-semibold text-sm">
                          {u.fullName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-slate-800">{u.fullName} {u.id === currentUser?.id && <span className="text-xs text-gold-600">(you)</span>}</div>
                          <div className="text-xs text-slate-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${ROLE_BADGES[u.role]}`}>
                        {roleLabel(u.role)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.isActive ? 'success' : 'outline'} className="text-xs">
                        {u.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDate(u.createdAt || '')}</td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => openEdit(u)} className="p-1.5 rounded hover:bg-gold-100 text-gold-600 transition-colors" title="Edit">
                            <Edit className="h-4 w-4" />
                          </button>
                          {u.id !== currentUser?.id && (
                            <button onClick={() => handleDeactivate(u.id, u.fullName)} className="p-1.5 rounded hover:bg-red-100 text-red-500 transition-colors" title="Deactivate">
                              <UserX className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="h-4 w-4 text-gold-500" />System Information</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {[
              ['Application', 'NovaNest Customer File Generation System'],
              ['Version',     '1.0.0 (Web)'],
              ['Company',     'NovaNest Properties (Pvt) Limited'],
              ['Database',    'Neon (PostgreSQL)'],
              ['Forms',       '5 Active Templates (NN-CR-FM-001 to NN-CR-FM-005)'],
              ['Output Formats', 'PDF'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-slate-500 font-medium">{k}</dt>
                <dd className="text-slate-800 mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-gold-500" />
              {editUser ? 'Edit User' : 'Add New User'}
            </DialogTitle>
          </DialogHeader>
          <DialogBody className="space-y-4">
            <div>
              <Label>Full Name *</Label>
              <Input className="mt-1" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} placeholder="Full name" />
            </div>
            <div>
              <Label>Email Address *</Label>
              <Input className="mt-1" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="email@novanest.com" />
            </div>
            <div>
              <Label>{editUser ? 'New Password (leave blank to keep current)' : 'Password *'}</Label>
              <div className="relative mt-1">
                <Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" />
                <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>
            <div>
              <Label>Role *</Label>
              <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v as Role }))}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="SALES_EXECUTIVE">Sales Executive</SelectItem>
                  <SelectItem value="GM_SALES">GM-Sales</SelectItem>
                  <SelectItem value="ADMINISTRATOR">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editUser ? 'Update User' : 'Create User'}</Button>
            </div>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  )
}
