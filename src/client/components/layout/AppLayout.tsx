import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard':           { title: 'Customer File Generation System', subtitle: 'Automate • Generate • Download' },
  '/customers':           { title: 'Customers',                        subtitle: 'Manage and search customer records' },
  '/document-generator':  { title: 'Document Generator',               subtitle: 'Generate customer document packages' },
  '/template-management': { title: 'Template Management',              subtitle: 'View and manage form templates' },
  '/generated-files':     { title: 'Generated Files',                  subtitle: 'History of all generated document packages' },
  '/audit-logs':          { title: 'Audit Logs',                       subtitle: 'System activity and accountability log' },
  '/settings':            { title: 'Settings',                         subtitle: 'System configuration and user management' },
}

export default function AppLayout() {
  const location = useLocation()
  const page = pageTitles[location.pathname] || { title: 'NovaNest', subtitle: '' }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopBar title={page.title} subtitle={page.subtitle} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
