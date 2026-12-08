import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileText, Settings,
  ClipboardList, FolderOpen, ScrollText, ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import logo from '@/assets/images/logo.png'

const navItems = [
  { to: '/dashboard',           icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/customers',           icon: Users,           label: 'Customers' },
  { to: '/document-generator',  icon: FileText,        label: 'Document Generator' },
  { to: '/template-management', icon: ClipboardList,   label: 'Template Management' },
  { to: '/generated-files',     icon: FolderOpen,      label: 'Generated Files' },
  { to: '/audit-logs',          icon: ScrollText,      label: 'Audit Logs' },
  { to: '/settings',            icon: Settings,        label: 'Settings' },
]

export default function Sidebar() {
  return (
    <aside className="w-[200px] min-w-[200px] h-screen flex flex-col bg-navy-950 text-white overflow-hidden">
      <div className="flex flex-col items-center px-4 py-6 border-b border-navy-800">
        <img src={logo} alt="NovaNest" className="h-14 w-auto object-contain mb-2" />
        <p className="text-gold-500 text-[10px] font-semibold tracking-widest uppercase">Properties</p>
        <p className="text-slate-400 text-[9px] tracking-wide">Live Smart. Live Better.</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
              isActive
                ? 'bg-gold-500 text-white shadow-lg'
                : 'text-slate-400 hover:bg-navy-800 hover:text-white'
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-white' : 'text-slate-400 group-hover:text-white')} />
                <span className="truncate">{label}</span>
                {isActive && <ChevronRight className="h-3 w-3 ml-auto" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="h-28 bg-gradient-to-t from-navy-950 to-navy-800 flex items-end justify-center overflow-hidden">
          <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjExMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjExMiIgZmlsbD0iIzEwMmE0MyIvPjxyZWN0IHg9IjIwIiB5PSIzMCIgd2lkdGg9IjMwIiBoZWlnaHQ9IjgyIiBmaWxsPSIjMjQzYjUzIi8+PHJlY3QgeD0iNjAiIHk9IjEwIiB3aWR0aD0iNDAiIGhlaWdodD0iMTAyIiBmaWxsPSIjMzM0ZTY4Ii8+PHJlY3QgeD0iMTEwIiB5PSIyMCIgd2lkdGg9IjMwIiBoZWlnaHQ9IjkyIiBmaWxsPSIjMjQzYjUzIi8+PHJlY3QgeD0iMTUwIiB5PSI0MCIgd2lkdGg9IjMwIiBoZWlnaHQ9IjcyIiBmaWxsPSIjMzM0ZTY4Ii8+PC9zdmc+')] bg-cover opacity-40" />
        </div>
        <div className="px-4 py-3 border-t border-navy-800">
          <p className="text-slate-500 text-[9px] text-center leading-relaxed">
            © 2026 NovaNest Properties (Pvt) Ltd.<br />All rights reserved.
          </p>
        </div>
      </div>
    </aside>
  )
}
