'use client'

import type React from 'react'

import { useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'

function BotBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-start">
      <Card className="max-w-prose message-info text-card-foreground border border-border/60 px-4 py-3 rounded-lg opacity-90">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {children}
        </p>
      </Card>
    </div>
  )
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <Card className="max-w-prose message-info text-secondary-foreground border border-border px-4 py-3 rounded-lg opacity-90">
        <p className="text-sm leading-relaxed">{children}</p>
      </Card>
    </div>
  )
}

export default function MessageList() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' })
  }, [])
  return (
    <div
      ref={ref}
      className="h-full overflow-y-auto px-4 pb-40 pt-6"
      aria-label="Chat messages"
    >
      {/* Keep messages visually calm; input will be emphasized */}
      <BotBubble>
        Welcome! I’m here to help. What would you like to do today?
      </BotBubble>
      <div className="h-3" />
      <UserBubble>Summarize my meeting notes into 5 bullet points.</UserBubble>
      <div className="h-3" />
      <BotBubble>
        Sure — paste them below and I’ll create a clear summary for you.
      </BotBubble>
    </div>
  )
}
