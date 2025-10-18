'use client'

import type React from 'react'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function ChatInput() {
  const [value, setValue] = useState('')

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim()) return
    // For now, this is a UI-only stub.
    // You can wire this to an API route or AI SDK later.
    setValue('')
  }

  return (
    <div
      className="pointer-events-none sticky bottom-0 left-0 right-0 w-full pb-4"
      aria-label="Chat composer"
    >
      <div className="mx-auto flex w-full max-w-2xl justify-center px-4">
        <Card
          className="
            pointer-events-auto w-full border border-border/60 bg-card/95 backdrop-blur
            shadow-sm
          "
        >
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 p-2 md:p-3"
          >
            <Input
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder="Type your message..."
              aria-label="Type your message"
              className="
                flex-1 bg-background border-input
                focus-visible:ring-2 focus-visible:ring-primary
              "
            />
            <Button type="submit" variant="default" className="shrink-0">
              Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
