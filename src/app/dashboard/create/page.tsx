import { CreateAgentWizard } from '@/components/create-agent-wizard'
import { redirect } from 'next/navigation'

export default function CreateAgentPage() {
  async function handleCreate(data: any) {
    'use server'
    // Here you would actually create the agent via API
    console.log('Creating agent:', data)
    redirect('/dashboard')
  }

  async function handleCancel() {
    'use server'
    redirect('/dashboard')
  }

  return (
    <div className="flex h-[100dvh]">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0">
        <div className="flex flex-col h-full bg-card border-r">
          {/* ... simplified sidebar for create page */}
        </div>
      </div>

      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="h-16 border-b px-6 flex items-center">
          <h1 className="text-2xl font-semibold">Create New Agent</h1>
        </header>

        <div className="px-6 py-8">
          <CreateAgentWizard 
            onComplete={handleCreate}
            onCancel={handleCancel}
          />
        </div>
      </main>
    </div>
  )
}