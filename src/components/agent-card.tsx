'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Settings, Activity, Clock } from 'lucide-react'
import { cn, formatCredits, formatRelativeTime, statusColors } from '@/lib/utils'

interface Agent {
  id: string
  name: string
  description: string
  status: 'running' | 'stopped' | 'pending' | 'error'
  lastRun: Date
  dailyCost: number
  totalCost: number
  tasksCompleted: number
  successRate: number
}

interface AgentCardProps {
  agent: Agent
  onToggle: (id: string) => void
  onConfigure: (id: string) => void
  isLoading?: boolean
}

export function AgentCard({ agent, onToggle, onConfigure, isLoading = false }: AgentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
      className="bg-card rounded-xl border p-6 transition-all duration-200"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-lg">{agent.name}</h3>
            <span className={cn(
              "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium tracking-wide capitalize",
              statusColors[agent.status]
            )}>
              {agent.status}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {agent.description}
          </p>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Tasks</span>
              </div>
              <p className="text-sm font-medium">{agent.tasksCompleted}</p>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-muted-foreground">Success</span>
              </div>
              <p className="text-sm font-medium">{agent.successRate}%</p>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Last run</span>
              </div>
              <p className="text-sm font-medium">{formatRelativeTime(agent.lastRun)}</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className="text-muted-foreground">Daily cost:</span>
              <span className="font-medium ml-1">{formatCredits(agent.dailyCost)}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => onConfigure(agent.id)}
                className="p-2 hover:bg-accent rounded-md transition-colors"
                title="Configure"
              >
                <Settings className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <button
                onClick={() => onToggle(agent.id)}
                disabled={isLoading}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  agent.status === 'running' 
                    ? "bg-red-500/10 hover:bg-red-500/20 text-red-500" 
                    : "bg-primary/10 hover:bg-primary/20 text-primary"
                )}
                title={agent.status === 'running' ? 'Stop agent' : 'Start agent'}
              >
                {agent.status === 'running' ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}