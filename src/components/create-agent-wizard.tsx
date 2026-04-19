'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Check, Mail, Bot, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCredits } from '@/lib/utils'

interface CreateAgentData {
  name: string
  description: string
  prompt: string
  testEmail: string
  config: {
    maxExecutions: number
    timeoutMinutes: number
    rateLimit: string
    retryAttempts: number
  }
}

interface CreateAgentWizardProps {
  onComplete: (data: CreateAgentData) => void
  onCancel: () => void
}

export function CreateAgentWizard({ onComplete, onCancel }: CreateAgentWizardProps) {
  const [currentStep, setCurrentStep] = React.useState(0)
  const [data, setData] = React.useState<CreateAgentData>({
    name: '',
    description: '',
    prompt: '',
    testEmail: '',
    config: {
      maxExecutions: 1000,
      timeoutMinutes: 10,
      rateLimit: '1/minute',
      retryAttempts: 3
    }
  })

  const steps = ['Name & Description', 'Task Prompt', 'Test & Configure', 'Review']
  
  const next = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1))
  const previous = () => setCurrentStep(prev => Math.max(prev - 1, 0))
  
  const isStepValid = () => {
    switch (currentStep) {
      case 0: return data.name.trim() && data.description.trim()
      case 1: return data.prompt.trim()
      case 2: return data.testEmail.trim()
      case 3: return true
      default: return false
    }
  }

  const Step1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <label className="text-sm font-medium block mb-2">Agent Name</label>
        <input
          type="text"
          value={data.name}
          onChange={(e) => setData(prev => ({ ...prev, name: e.target.value }))}
          className="w-full px-3 py-2 border rounded-md bg-background"
          placeholder="e.g., Email Assistant"
          maxLength={50}
        />
        <p className="text-xs text-muted-foreground mt-1">Choose a descriptive name for your agent</p>
      </div>
      
      <div>
        <label className="text-sm font-medium block mb-2">Description</label>
        <textarea
          value={data.description}
          onChange={(e) => setData(prev => ({ ...prev, description: e.target.value }))}
          className="w-full px-3 py-2 border rounded-md bg-background resize-none"
          rows={3}
          placeholder="What does this agent do? Be specific about the tasks it will perform."
          maxLength={200}
        />
        <p className="text-xs text-muted-foreground mt-1">This helps you identify the agent later</p>
      </div>
    </motion.div>
  )

  const Step2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <label className="text-sm font-medium block mb-2">What should this agent do?</label>
        <textarea
          value={data.prompt}
          onChange={(e) => setData(prev => ({ ...prev, prompt: e.target.value }))}
          className="w-full px-3 py-2 border rounded-md bg-background resize-none font-mono text-sm"
          rows={8}
          placeholder="Example: When I receive an email from a potential client, read the email and respond with a polite thank you. If they want to schedule a call, include Calendly link. Keep responses under 200 words."
        />
        <p className="text-xs text-muted-foreground mt-1">
          Be specific! Include what triggers the agent, what data it should access, and what actions to take.
        </p>
      </div>
      
      <div className="bg-accent/10 p-4 rounded-lg">
        <h4 className="text-sm font-semibold mb-2">Anthropic JSON Preview</h4>
        <pre className="text-xs text-muted-foreground overflow-x-auto">
{`{
  "type": "function",
  "description": "${data.description}",
  "execute": {
    "task": "${data.prompt}".trim()
  }
}`}
        </pre>
      </div>
    </motion.div>
  )

  const Step3 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <label className="text-sm font-medium block mb-2">Test Email Address</label>
        <div className="relative">
          <Mail className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
          <input
            type="email"
            value={data.testEmail}
            onChange={(e) => setData(prev => ({ ...prev, testEmail: e.target.value }))}
            className="w-full pl-10 pr-3 py-2 border rounded-md bg-background"
            placeholder="your-email@company.com"
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Where should the agent send its results for your initial test?
        </p>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-semibold">Configuration</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium block mb-2">Max Executions</label>
            <input
              type="number"
              value={data.config.maxExecutions}
              onChange={(e) => setData(prev => ({ 
                ...prev, 
                config: { ...prev.config, maxExecutions: parseInt(e.target.value) || 1000 }
              }))}
              className="w-full px-3 py-2 border rounded-md bg-background"
              min={1}
              max={10000}
            />
          </div>
          
          <div>
            <label className="text-sm font-medium block mb-2">Timeout (minutes)</label>
            <input
              type="number"
              value={data.config.timeoutMinutes}
              onChange={(e) => setData(prev => ({ 
                ...prev, 
                config: { ...prev.config, timeoutMinutes: parseInt(e.target.value) || 10 }
              }))}
              className="w-full px-3 py-2 border rounded-md bg-background"
              min={1}
              max={60}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium block mb-2">Rate Limit</label>
          <select
            value={data.config.rateLimit}
            onChange={(e) => setData(prev => ({ 
              ...prev, 
              config: { ...prev.config, rateLimit: e.target.value }
            }))}
            className="w-full px-3 py-2 border rounded-md bg-background"
          >
            <option value="1/minute">1 per minute</option>
            <option value="5/minute">5 per minute</option>
            <option value="1/hour">1 per hour</option>
            <option value="1/day">1 per day</option>
          </select>
        </div>
      </div>
    </motion.div>
  )

  const Step4 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
          <Check className="w-8 h-8 text-emerald-500" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Ready to deploy?</h3>
        <p className="text-muted-foreground">
          Review your agent configuration before creation
        </p>
      </div>

      <div className="space-y-4 bg-muted/50 p-6 rounded-lg">
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Agent Name</h4>
          <p className="font-medium">{data.name}</p>
        </div>
        
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Description</h4>
          <p className="text-sm">{data.description}</p>
        </div>
        
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Test Email</h4>
          <p className="text-sm font-mono">{data.testEmail}</p>
        </div>
        
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-1">Estimated Daily Cost</h4>
          <p className="text-sm">{formatCredits(2.50)} - {formatCredits(5.00)}</p>
        </div>
      </div>
    </motion.div>
  )

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <Step1 />
      case 1: return <Step2 />
      case 2: return <Step3 />
      case 3: return <Step4 />
      default: return null
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold",
                index <= currentStep 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted text-muted-foreground"
              )}>
                {index < currentStep ? <Check className="w-3 h-3" /> : index + 1}
              </div>
              <span className={cn(
                "text-sm",
                index <= currentStep ? "text-foreground" : "text-muted-foreground"
              )}>
                {step}
              </span>
            </div>
          ))}
        </div>
        <div className="w-full bg-muted rounded-full h-1">
          <motion.div 
            className="bg-primary h-1 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {renderStep()}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        <Button 
          variant="outline" 
          onClick={currentStep === 0 ? onCancel : previous}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          {currentStep === 0 ? 'Cancel' : 'Back'}
        </Button>
        
        {currentStep < steps.length - 1 ? (
          <Button onClick={next} disabled={!isStepValid()}>
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button onClick={() => onComplete(data)}>
            Create Agent (${formatCredits(50)})
          </Button>
        )}
      </div>
    </div>
  )
}