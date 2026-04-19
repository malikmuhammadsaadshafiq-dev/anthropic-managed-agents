'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Clock, CheckCircle, XCircle, AlertCircle, Download } from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

interface Task {
  id: string
  agentName: string
  timestamp: Date
  status: 'success' | 'failed' | 'pending'
  duration: number
  credits: number
  result: string
  logUrl?: string
}

const mockTasks: Task[] = [
  {
    id: 'task_1',
    agentName: 'Email Assistant',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    status: 'success',
    duration: 2.3,
    credits: 0.15,
    result: 'Successfully processed 3 customer emails and scheduled 2 follow-ups',
    logUrl: '/api/logs/task_1'
  },
  {
    id: 'task_2',
    agentName: 'Data Sync',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    status: 'success',
    duration: 4.1,
    credits: 0.25,
    result: 'Synchronized 47 customer records between CRM and email list',
    logUrl: '/api/logs/task_2'
  },
  {
    id: 'task_3',
    agentName: 'Lead Qualifier',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    status: 'failed',
    duration: 8.2,
    credits: 0.40,
    result: 'Failed to process form submission - API rate limit exceeded',
    logUrl: '/api/logs/task_3'
  },
  {
    id: 'task_4',
    agentName: 'Email Assistant',
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    status: 'success',
    duration: 1.8,
    credits: 0.12,
    result: 'Replied to 2 customer inquiries with relevant product recommendations',
    logUrl: '/api/logs/task_4'
  },
  {
    id: 'task_5',
    agentName: 'Report Generator',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    status: 'pending',
    duration: 0,
    credits: 0,
    result: 'Preparing weekly sales analytics report...',
    logUrl: '/api/logs/task_5'
  }
]

export function TaskHistory() {
  const [tasks, setTasks] = React.useState(mockTasks)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-emerald-500" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />
      case 'pending':
        return <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
      default:
        return <AlertCircle className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20'
      case 'failed':
        return 'border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/20'
      case 'pending':
        return 'border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20'
      default:
        return 'border'
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold mb-4">Task History</h2>
        <p className="text-sm text-muted-foreground">
          Recent tasks performed by your agents
        </p>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={cn(
                "p-4 rounded-lg border transition-all",
                getStatusColor(task.status)
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  {getStatusIcon(task.status)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{task.agentName}</span>
                      <span className="text-sm text-muted-foreground">
                        {formatRelativeTime(task.timestamp)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2">
                      {task.result}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Duration: {task.duration}s</span>
                      <span>Credits: {task.credits}</span>
                    </div>
                  </div>
                </div>
                
                {task.logUrl && task.status !== 'pending' && (
                  <button 
                    className="p-1 hover:bg-accent rounded-md transition-colors"
                    title="Download log"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Load More */}
      <div className="pt-4">
        <button className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors border rounded-md hover:bg-accent/5">
          Load more tasks
        </button>
      </div>
    </div>
  )
}