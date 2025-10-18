'use client'

import type React from 'react'

import { cn } from '@/lib/utils'

const Section = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => {
  return (
    <div className="px-4 py-3">
      <h3 className="text-sm font-medium text-muted-foreground mb-2">
        {title}
      </h3>
      <div className="space-y-1">{children}</div>
    </div>
  )
}

const Item = ({
  children,
  active = false,
}: {
  children: React.ReactNode
  active?: boolean
}) => {
  return (
    <button
      className={cn(
        'w-full text-left rounded-md px-3 py-2 text-sm',
        'text-muted-foreground hover:text-foreground',
        'hover:bg-sidebar-accent transition-colors',
        active && 'bg-sidebar-accent text-foreground'
      )}
    >
      {children}
    </button>
  )
}

export default function Sidebar() {
  return (
    <nav className="h-full overflow-y-auto py-4">
      <Section title="Model">
        <Item active>GPT-5 Mini</Item>
        <Item>Claude Sonnet</Item>
        <Item>Grok-4 Fast</Item>
      </Section>

      <Section title="Recent">
        <Item>Refactor form validation</Item>
        <Item>Draft product update</Item>
        <Item>Plan Q4 roadmap</Item>
      </Section>

      <Section title="Templates">
        <Item>Bug report</Item>
        <Item>Standup summary</Item>
        <Item>PR review</Item>
      </Section>

      <Section title="Projects">
        <Item>Website Revamp</Item>
        <Item>Docs Cleanup</Item>
        <Item>Onboarding Flow</Item>
      </Section>
    </nav>
  )
}
