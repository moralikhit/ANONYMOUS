'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default function Topbar() {
  return (
    <header className="flex items-center justify-between border-b border-border px-4 py-3">
      <div className="min-w-0">
        <h1 className="text-pretty text-base font-medium text-muted-foreground">
          Assistant
        </h1>
        <p className="text-xs text-muted-foreground">
          Ask anything. Get focused help.
        </p>
      </div>

      {/* Profile picture (light blue circle) */}
      <div className="flex items-center">
        <Avatar className="size-8 ring-1 ring-border bg-avatar text-foreground">
          {/* If you have a user image, set it here */}
          <AvatarImage src="/placeholder.svg" alt="Profile" />
          <AvatarFallback className="bg-avatar text-foreground text-xs">
            ME
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
