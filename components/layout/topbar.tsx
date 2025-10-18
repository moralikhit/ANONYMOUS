'use client'

import { Bell, Settings } from 'lucide-react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

import type { User } from '@/types'

interface TopbarProps {
  user: User
  currentPage: string
}

export default function Topbar({ user, currentPage }: TopbarProps) {
  const pageTitle = {
    home: 'Home Feed',
    post: 'Post an Issue',
    notifications: 'Notifications',
    account: 'My Account',
  }

  return (
    <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      <h1 className="text-2xl font-bold text-foreground">
        {pageTitle[currentPage as keyof typeof pageTitle]}
      </h1>

      <div className="flex items-center gap-4">
        <button className="relative p-2 hover:bg-muted rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-foreground" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
        </button>

        <button className="p-2 hover:bg-muted rounded-lg transition-colors">
          <Settings className="w-5 h-5 text-foreground" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-border">
          <div className="text-right">
            <p className="text-sm font-semibold text-foreground">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {user.role}
            </p>
          </div>
          <Avatar className="w-10 h-10 border-2 border-brand">
            <AvatarImage
              src={user.avatar || '/placeholder.svg'}
              alt={user.name}
            />
            <AvatarFallback>
              {user.name
                .split(' ')
                .map((n: string) => n[0])
                .join('')}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </div>
  )
}
