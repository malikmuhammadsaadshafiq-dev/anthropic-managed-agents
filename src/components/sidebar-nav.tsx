'use client'

import * as React from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  Hammer, 
  History, 
  Settings, 
  Plus, 
  Bot,
  Wallet
} from 'lucide-react'
import Link from 'next/link'

interface NavItem {
  title: string
  href: string
  icon: React.ElementType
  badge?: string
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: Bot,
    badge: '3 running'
  },
  {
    title: 'Create Agent',
    href: '/dashboard/create',
    icon: Plus
  },
  {
    title: 'Task History',
    href: '/dashboard/history',
    icon: History
  },
  {
    title: 'Settings',
    href: '/dashboard/settings',
    icon: Settings
  }
]

const navigation = [
  {
    title: 'Agents',
    items: [
      { title: 'Overview', href: '/dashboard', icon: Bot },
      { title: 'Create New', href: '/dashboard/create', icon: Plus },
    ]
  },
  {
    title: 'Activity',
    items: [
      { title: 'Task History', href: '/dashboard/history', icon: History },
    ]
  },
  {
    title: 'Account',
    items: [
      { title: 'Settings', href: '/dashboard/settings', icon: Settings },
    ]
  }
]

export function SidebarNav({ className }: { className?: string }) {
  const pathname = usePathname()
  
  return (
    <div className={cn("flex flex-col h-full bg-card border-r", className)}>
      {/* Logo Header */}
      <div className="p-6 border-b">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-lg">Managed Agents</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((section) => (
          <div key={section.title} className="space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground tracking-[.025em] uppercase">
              {section.title}
            </h3>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all",
                      isActive
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.title}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Credit Balance */}
      <div className="p-4 border-t">
        <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium">Credits</span>
          </div>
          <span className="text-sm font-semibold">$150.00</span>
        </div>
      </div>
    </div>
  )
}