import { TaskHistory } from '@/components/task-history'
import { SidebarNav } from '@/components/sidebar-nav'

export default function HistoryPage() {
  return (
    <div className="flex h-[100dvh]">
      <SidebarNav className="w-64 flex-shrink-0" />
      
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="h-16 border-b px-6 flex items-center">
          <h1 className="text-2xl font-semibold">Task History</h1>
        </header>

        <div className="p-6">
          <TaskHistory />
        </div>
      </main>
    </div>
  )
}