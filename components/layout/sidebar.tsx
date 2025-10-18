'use client'

import { Home, FileText, Bell, User, Bolt, LogOut, Shield, Users } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import type { User as UserType, UserRole } from '@/types'
import { Badge } from '@/components/ui/badge'

interface SidebarProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  user: UserType
}

export default function Sidebar({
  currentPage,
  setCurrentPage,
  user,
}: SidebarProps) {
  const { logout } = useAuth()

  const getNavItems = () => {
    const baseItems = [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'account', label: 'Account', icon: User },
    ]

    // Only students and HODs can post issues
    if (user.role === 'student' || user.role === 'hod') {
      baseItems.splice(1, 0, { id: 'post', label: 'Post Issue', icon: FileText })
    }

    // All users can see notifications (but different content per role)
    baseItems.push({ id: 'notifications', label: 'Notifications', icon: Bell })

    return baseItems
  }

  const navItems = getNavItems()

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'student':
        return { label: 'Student', className: 'bg-blue-100 text-blue-800 border-blue-200' }
      case 'hod':
        return { label: 'HOD', className: 'bg-orange-100 text-orange-800 border-orange-200' }
      case 'department':
        return { label: 'Department', className: 'bg-green-100 text-green-800 border-green-200' }
      default:
        return { label: 'User', className: 'bg-gray-100 text-gray-800 border-gray-200' }
    }
  }

  const roleBadge = getRoleBadge(user.role)

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout()
    }
  }

  return (
    <div className="flex flex-col h-full p-xl gap-xl bg-sidebar border-r border-sidebar-border/30">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 friendly-gradient rounded-md flex items-center justify-center">
          <Bolt className="w-5 h-5 text-white" />
        </div>
        <span className="text-heading-medium text-sidebar-foreground">
          CampusHub
        </span>
      </div>

      {/* User Info */}
      <div className="flex items-center gap-3 p-3 bg-sidebar-accent/20 rounded-lg mb-4">
        <div className="flex items-center gap-2 flex-1">
          {user.role === 'hod' && <Shield className="w-4 h-4 text-orange-600" />}
          {user.role === 'department' && <Users className="w-4 h-4 text-green-600" />}
          <span className="text-sm font-medium text-sidebar-foreground truncate">
            {user.name}
          </span>
        </div>
        <Badge variant="secondary" className={`text-xs ${roleBadge.className}`}>
          {roleBadge.label}
        </Badge>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-3 flex-1 w-full">
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`nav-button group flex items-center gap-3 pl-6 pr-5 py-3 text-label-medium w-full justify-start focus-visible:outline-none focus-visible:ring-0 ${
                isActive ? 'active' : 'text-sidebar-foreground'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                className="h-4 w-4 flex-shrink-0 transition-colors"
                strokeWidth={isActive ? 2.4 : 2}
                fill="none"
              />
              <span
                className={`flex-1 text-left transition-colors ${isActive ? 'font-semibold' : ''}`}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Logout Button */}
      <div className="border-t border-sidebar-border/30 pt-4">
        <button
          onClick={handleLogout}
          className="nav-button flex items-center gap-3 pl-6 pr-5 py-3 text-label-medium w-full justify-start focus-visible:outline-none focus-visible:ring-0 text-destructive hover:bg-destructive/10"
        >
          <LogOut
            className="h-4 w-4 flex-shrink-0 transition-colors"
            strokeWidth={2}
            fill="none"
          />
          <span className="flex-1 text-left transition-colors">Logout</span>
        </button>
      </div>
    </div>
  )
}
