'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { SidebarNav } from '@/components/sidebar-nav'
import { AgentCard } from '@/components/agent-card'
import { Plus } from 'lucide-react'

const mockAgents = [
  {
    id: '1',
    name: 'Email Assistant',
    description: 'Reads and responds to customer emails automatically. Handles support tickets and appointment scheduling.',
    status: 'running' as const,
    lastRun: new Date(Date.now() - 2 * 60 * 1000),
    dailyCost: 2.50,
    totalCost: 15.75,
    tasksCompleted: 247,
    successRate: 94
  },
  {
    id: '2',
    name: 'Data Sync',
    description: 'Synchronizes customer data between CRM and email campaigns every hour.',
    status: 'running' as const,
    lastRun: new Date(Date.now() - 5 * 60 * 1000),
    dailyCost: 1.20,
    totalCost: 8.40,
    tasksCompleted: 156,
    successRate: 98
  },
  {
    id: '3',
    name: 'Lead Qualifier',
    description: 'Reviews and qualifies new leads from web forms, sends personalized follow-up sequences.',
    status: 'stopped' as const,
    lastRun: new Date(Date.now() - 12 * 60 * 60 * 1000),
    dailyCost: 3.00,
    totalCost: 45.20,
    tasksCompleted: 89,
    successRate: 87
  },
  {
    id: '4',
    name: 'Report Generator',
    description: 'Creates comprehensive sales reports every Monday morning. Sends to stakeholders.',
    status: 'stopped' as const,
    lastRun: new Date(Date.now() - 24 * 60 * 60 * 1000),
    dailyCost: 0.50,
    totalCost: 3.50,
    tasksCompleted: 32,
    successRate: 100
  }
]

export default function DashboardPage() {
  const [agents, setAgents] = React.useState(mockAgents)

  const handleToggle = (id: string) => {
    setAgents(agents.map(agent => 
      agent.id === id 
        ? { 
            ...agent, 
            status: agent.status === 'running' ? 'stopped' : 'running',
            lastRun: new Date()
          }
        : agent
    ))
  }

  const handleConfigure = (id: string) => {
    console.log('Configure agent:', id)
  }

  return (
    <div className="flex h-[100dvh]">
      <SidebarNav className="w-64 flex-shrink-0" />
      
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="h-16 border-b px-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Agent
          </motion.button>
        </header>

        {/* Main Content */}
        <div className="p-6">
          {/* Stats Cards */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Agents</p>
                  <p className="text-2xl font-semibold">{agents.filter(a => a.status === 'running').length}</p>
                </div>
                <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                </div>
              </div>
            </div>

            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Tasks Today</p>
                  <p className="text-2xl font-semibold">1,247</p>
                </div>
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                </div>
              </div>
            </div>

            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Credits Used</p>
                  <p className="text-2xl font-semibold">$73.85</p>
                </div>
                <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
                  <div className="w-2 h-2 bg-amber-500 rounded-full" />
                </div>
              </div>
            </div>

            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-semibold">94%</p>
                </div>
                <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Agents Grid */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Your Agents</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {agents.map((agent, index) => (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <AgentCard
                    agent={agent}
                    onToggle={handleToggle}
                    onConfigure={handleConfigure}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}