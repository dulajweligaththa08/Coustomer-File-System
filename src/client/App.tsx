import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import AppLayout from '@/components/layout/AppLayout'
import LoginPage              from '@/pages/auth/LoginPage'
import DashboardPage          from '@/pages/dashboard/DashboardPage'
import CustomersPage          from '@/pages/customers/CustomersPage'
import DocumentGeneratorPage  from '@/pages/document-generator/DocumentGeneratorPage'
import TemplateManagementPage from '@/pages/template-management/TemplateManagementPage'
import GeneratedFilesPage     from '@/pages/generated-files/GeneratedFilesPage'
import AuditLogsPage          from '@/pages/audit-logs/AuditLogsPage'
import SettingsPage           from '@/pages/settings/SettingsPage'
import { api } from '@/lib/api'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore()
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950">
      <div className="text-center">
        <div className="h-10 w-10 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-white text-sm">Loading...</p>
      </div>
    </div>
  )
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const { setUser, setLoading } = useAuthStore()

  useEffect(() => {
    api.getSession().then(res => {
      if (res.success) setUser(res.user)
      else setLoading(false)
    })
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"           element={<DashboardPage />} />
          <Route path="customers"           element={<CustomersPage />} />
          <Route path="document-generator"  element={<DocumentGeneratorPage />} />
          <Route path="template-management" element={<TemplateManagementPage />} />
          <Route path="generated-files"     element={<GeneratedFilesPage />} />
          <Route path="audit-logs"          element={<AuditLogsPage />} />
          <Route path="settings"            element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
